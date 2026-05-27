import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { BookOpen, Calendar, User, Eye, Info, List, ArrowUpDown, Bookmark, BookmarkCheck, Search } from 'lucide-react'
import Loader from '../components/Loader'

export default function MangaDetail() {
  const { slug } = useParams()
  const [loading, setLoading] = useState(true)
  const [manga, setManga] = useState(null)
  const [chapters, setChapters] = useState([])
  const [filteredChapters, setFilteredChapters] = useState([])
  const [chapterSearch, setChapterSearch] = useState('')
  const [sortAsc, setSortAsc] = useState(false) // default descending (newest first)
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [lastReadChapter, setLastReadChapter] = useState(null)
  const [readChapters, setReadChapters] = useState([])

  useEffect(() => {
    const fetchMangaDetail = async () => {
      setLoading(true)
      try {
        const response = await fetch(`https://otruyenapi.com/v1/api/truyen-tranh/${slug}`)
        const data = await response.json()
        
        if (data.status === 'success' && data.data && data.data.item) {
          const item = data.data.item
          setManga(item)
          
          // Get chapters list from servers
          let chaps = []
          if (item.chapters && item.chapters.length > 0) {
            // Usually there is Server #1, Server #2, etc. We take the first server
            chaps = item.chapters[0].server_data || []
          }
          setChapters(chaps)
          setFilteredChapters(sortChapters(chaps, sortAsc))
        }
      } catch (e) {
        console.error('Error fetching manga detail:', e)
      } finally {
        setLoading(false)
      }
    }

    fetchMangaDetail()
  }, [slug])

  // LocalStorage check for Bookmarks, History & Read chapters
  useEffect(() => {
    if (!slug) return

    // Bookmarks
    const bookmarks = JSON.parse(localStorage.getItem('bookmarks') || '[]')
    setIsBookmarked(bookmarks.some(item => item.slug === slug))

    // History (Resume reading)
    const history = JSON.parse(localStorage.getItem('history') || '[]')
    const foundHistory = history.find(item => item.slug === slug)
    if (foundHistory) {
      setLastReadChapter(foundHistory.lastReadChapter)
    } else {
      setLastReadChapter(null)
    }

    // Read chapters tracking
    const read = JSON.parse(localStorage.getItem(`read_${slug}`) || '[]')
    setReadChapters(read)
  }, [slug])

  const sortChapters = (chapsList, ascending) => {
    return [...chapsList].sort((a, b) => {
      const numA = parseFloat(a.chapter_name) || 0
      const numB = parseFloat(b.chapter_name) || 0
      return ascending ? numA - numB : numB - numA
    })
  }

  // Handle sort toggle
  const toggleSort = () => {
    const nextSort = !sortAsc
    setSortAsc(nextSort)
    setFilteredChapters(sortChapters(filteredChapters, nextSort))
  }

  // Handle chapter search and filtering
  useEffect(() => {
    if (!chapters) return
    let list = chapters
    if (chapterSearch.trim()) {
      list = chapters.filter(chap => 
        chap.chapter_name.toLowerCase().includes(chapterSearch.trim().toLowerCase()) ||
        chap.filename.toLowerCase().includes(chapterSearch.trim().toLowerCase())
      )
    }
    setFilteredChapters(sortChapters(list, sortAsc))
  }, [chapterSearch, chapters])

  // Bookmark Toggle logic
  const handleBookmarkToggle = () => {
    if (!manga) return
    const bookmarks = JSON.parse(localStorage.getItem('bookmarks') || '[]')
    let updatedBookmarks = []

    if (isBookmarked) {
      updatedBookmarks = bookmarks.filter(item => item.slug !== slug)
      setIsBookmarked(false)
    } else {
      const newBookmark = {
        _id: manga._id,
        name: manga.name,
        slug: manga.slug,
        thumb_url: manga.thumb_url,
        status: manga.status,
        updatedAt: manga.updatedAt,
        bookmarkedAt: new Date().toISOString()
      }
      updatedBookmarks = [newBookmark, ...bookmarks]
      setIsBookmarked(true)
    }
    localStorage.setItem('bookmarks', JSON.stringify(updatedBookmarks))
  }

  if (loading) return <Loader fullPage={true} />
  if (!manga) return <div className="main-content"><p>Không tìm thấy truyện tranh này.</p></div>

  const cdnImageDomain = 'https://img.otruyenapi.com/uploads/comics/'
  const imageUrl = manga.thumb_url.startsWith('http') 
    ? manga.thumb_url 
    : `${cdnImageDomain}${manga.thumb_url}`

  const statusText = manga.status === 'completed' 
    ? 'Hoàn thành' 
    : manga.status === 'coming_soon' 
      ? 'Sắp ra mắt' 
      : 'Đang tiến hành'

  // Determine starting chapter page link
  const getFirstChapterLink = () => {
    if (chapters.length === 0) return '#'
    // Find the chapter with minimum chapter_name number
    const sortedForFirst = [...chapters].sort((a, b) => {
      return (parseFloat(a.chapter_name) || 0) - (parseFloat(b.chapter_name) || 0)
    })
    return `/truyen-tranh/${slug}/${sortedForFirst[0].chapter_name}`
  }

  // Resume reading link
  const getResumeLink = () => {
    if (!lastReadChapter) return '#'
    return `/truyen-tranh/${slug}/${lastReadChapter.chapter_name}`
  }

  return (
    <div>
      {/* 1. Backdrop Banner */}
      <div className="manga-detail-banner-container">
        <img src={imageUrl} alt={manga.name} className="manga-detail-banner-bg" />
        <div className="manga-detail-info-overlay">
          <div className="manga-detail-info-container">
            <img src={imageUrl} alt={manga.name} className="manga-detail-cover" />
            <div className="manga-detail-meta">
              <h1 className="manga-detail-title">{manga.name}</h1>
              <div className="manga-detail-rows">
                <div><User size={14} style={{ marginRight: '6px' }} /> Tác giả: <span>{manga.author?.filter(x=>x).join(', ') || 'Đang cập nhật'}</span></div>
                <div><Info size={14} style={{ marginRight: '6px' }} /> Trạng thái: <span>{statusText}</span></div>
                <div><Calendar size={14} style={{ marginRight: '6px' }} /> Cập nhật: <span>{new Date(manga.updatedAt).toLocaleDateString('vi-VN')}</span></div>
                <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {manga.category?.map(cat => (
                    <Link key={cat.id} to={`/the-loai/${cat.slug}`} className="genre-tag" style={{ padding: '3px 8px', fontSize: '11px' }}>
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Content Layout */}
      <div className="main-content" style={{ marginTop: '0px' }}>
        <div className="detail-body">
          {/* Main Area */}
          <div className="detail-main-content">
            {/* Actions Panel */}
            <div className="detail-actions">
              {chapters.length > 0 && (
                <>
                  {lastReadChapter ? (
                    <Link to={getResumeLink()} className="action-btn action-btn-primary">
                      <BookOpen size={18} />
                      Đọc Tiếp (Chap {lastReadChapter.chapter_name})
                    </Link>
                  ) : (
                    <Link to={getFirstChapterLink()} className="action-btn action-btn-primary">
                      <BookOpen size={18} />
                      Đọc Từ Đầu
                    </Link>
                  )}
                </>
              )}
              
              <button 
                onClick={handleBookmarkToggle} 
                className={`action-btn action-btn-secondary ${isBookmarked ? 'bookmarked' : ''}`}
                style={{ borderColor: isBookmarked ? 'var(--accent)' : 'var(--border-color)', color: isBookmarked ? 'var(--accent)' : 'var(--text-secondary)' }}
              >
                {isBookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                {isBookmarked ? 'Đang Theo Dõi' : 'Theo Dõi'}
              </button>
            </div>

            {/* Description Section */}
            <div className="detail-section">
              <h3 className="detail-section-title">
                <Info size={18} color="var(--accent)" style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                Tóm Tắt Nội Dung
              </h3>
              <div 
                className="detail-description html-content"
                dangerouslySetInnerHTML={{ __html: manga.content || 'Đang cập nhật tóm tắt nội dung...' }}
              />
            </div>

            {/* Chapters Section */}
            <div className="detail-section">
              <h3 className="detail-section-title">
                <List size={18} color="var(--accent)" style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                Danh Sách Chương
              </h3>

              <div className="chapter-filter-bar">
                {/* Search */}
                <div className="chapter-search">
                  <Search size={16} color="var(--text-muted)" />
                  <input 
                    type="text" 
                    placeholder="Tìm nhanh số chương..." 
                    value={chapterSearch}
                    onChange={(e) => setChapterSearch(e.target.value)}
                  />
                </div>

                {/* Sort Toggle */}
                <button 
                  onClick={toggleSort} 
                  className="icon-btn" 
                  title={sortAsc ? 'Mới nhất xếp trước' : 'Cũ nhất xếp trước'}
                  style={{ borderRadius: '8px', width: 'auto', padding: '0 12px', display: 'flex', gap: '6px', fontSize: '13px' }}
                >
                  <ArrowUpDown size={16} />
                  {sortAsc ? 'Cũ nhất trước' : 'Mới nhất trước'}
                </button>
              </div>

              {/* Chapters list grid */}
              {filteredChapters.length > 0 ? (
                <div className="chapter-list">
                  {filteredChapters.map(chap => {
                    const isRead = readChapters.includes(chap.chapter_name)
                    return (
                      <Link 
                        key={chap.chapter_name} 
                        to={`/truyen-tranh/${slug}/${chap.chapter_name}`} 
                        className={`chapter-item-link ${isRead ? 'read' : ''}`}
                        title={chap.filename}
                      >
                        <span>Chương {chap.chapter_name}</span>
                      </Link>
                    )
                  })}
                </div>
              ) : (
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '20px' }}>
                  {chapters.length === 0 ? 'Hiện tại truyện chưa được tải chương.' : 'Không tìm thấy chương tương ứng.'}
                </p>
              )}
            </div>
          </div>

          {/* Sidebar Area */}
          <aside className="detail-sidebar">
            <div className="sidebar-section">
              <h3 className="sidebar-title">
                <Info size={18} color="var(--accent)" />
                Thông Tin Thêm
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                <div>Độc quyền: <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{manga.sub_docquyen ? 'Có' : 'Không'}</span></div>
                <div>Lượt xem: <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{manga.views || 'N/A'}</span></div>
                <div>ID truyện: <code style={{ background: 'var(--bg-primary)', padding: '2px 4px', borderRadius: '4px' }}>{manga._id}</code></div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
