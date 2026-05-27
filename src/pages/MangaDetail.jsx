import React, { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  BookOpen,
  Calendar,
  User,
  Info,
  List,
  ArrowUpDown,
  Bookmark,
  BookmarkCheck,
  Search
} from 'lucide-react'
import Loader from '../components/Loader'
import { getChapterUrl, getComicDetail, getComicImageUrl } from '../lib/api'
import { readJson, writeJson } from '../lib/storage'
import { sanitizeHtml } from '../lib/sanitize'

function sortChapters(chapsList, ascending) {
  return [...chapsList].sort((a, b) => {
    const numA = parseFloat(a.chapter_name) || 0
    const numB = parseFloat(b.chapter_name) || 0
    return ascending ? numA - numB : numB - numA
  })
}

export default function MangaDetail() {
  const { slug } = useParams()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [manga, setManga] = useState(null)
  const [chapters, setChapters] = useState([])
  const [chapterSearch, setChapterSearch] = useState('')
  const [sortAsc, setSortAsc] = useState(false)
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [lastReadChapter, setLastReadChapter] = useState(null)
  const [readChapters, setReadChapters] = useState([])

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function fetchMangaDetail() {
      setLoading(true)
      setError('')

      try {
        const data = await getComicDetail(slug, { signal: controller.signal })
        if (!active) return

        const item = data.data?.item || null
        const chapterList = item?.chapters?.[0]?.server_data || []
        setManga(item)
        setChapters(chapterList)
      } catch (err) {
        if (err.name !== 'AbortError' && active) {
          setError('Không tải được thông tin truyện. Vui lòng thử lại sau.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchMangaDetail()
    return () => {
      active = false
      controller.abort()
    }
  }, [slug])

  useEffect(() => {
    if (!slug) return

    const bookmarks = readJson('bookmarks', [])
    setIsBookmarked(bookmarks.some((item) => item.slug === slug))

    const history = readJson('history', [])
    const foundHistory = history.find((item) => item.slug === slug)
    setLastReadChapter(foundHistory?.lastReadChapter || null)

    setReadChapters(readJson(`read_${slug}`, []))
  }, [slug])

  const filteredChapters = useMemo(() => {
    const keyword = chapterSearch.trim().toLowerCase()
    const list = keyword
      ? chapters.filter((chap) => {
          const name = String(chap.chapter_name || '').toLowerCase()
          const filename = String(chap.filename || '').toLowerCase()
          return name.includes(keyword) || filename.includes(keyword)
        })
      : chapters

    return sortChapters(list, sortAsc)
  }, [chapterSearch, chapters, sortAsc])

  const safeDescription = useMemo(
    () => sanitizeHtml(manga?.content, 'Đang cập nhật tóm tắt nội dung...'),
    [manga?.content]
  )

  const toggleSort = () => {
    setSortAsc((current) => !current)
  }

  const handleBookmarkToggle = () => {
    if (!manga) return
    const bookmarks = readJson('bookmarks', [])

    if (isBookmarked) {
      writeJson(
        'bookmarks',
        bookmarks.filter((item) => item.slug !== slug)
      )
      setIsBookmarked(false)
      return
    }

    const newBookmark = {
      _id: manga._id,
      name: manga.name,
      slug: manga.slug,
      thumb_url: manga.thumb_url,
      status: manga.status,
      updatedAt: manga.updatedAt,
      bookmarkedAt: new Date().toISOString()
    }
    writeJson('bookmarks', [newBookmark, ...bookmarks.filter((item) => item.slug !== slug)])
    setIsBookmarked(true)
  }

  if (loading) return <Loader fullPage />

  if (error) {
    return (
      <div className="main-content">
        <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
      </div>
    )
  }

  if (!manga) {
    return (
      <div className="main-content">
        <p>Không tìm thấy truyện tranh này.</p>
      </div>
    )
  }

  const imageUrl = getComicImageUrl(manga.thumb_url)

  const statusText =
    manga.status === 'completed'
      ? 'Hoàn thành'
      : manga.status === 'coming_soon'
        ? 'Sắp ra mắt'
        : 'Đang tiến hành'

  const getFirstChapterLink = () => {
    if (chapters.length === 0) return '#'
    const sortedForFirst = sortChapters(chapters, true)
    return getChapterUrl(slug, sortedForFirst[0].chapter_name)
  }

  const getResumeLink = () => {
    if (!lastReadChapter) return '#'
    return getChapterUrl(slug, lastReadChapter.chapter_name)
  }

  return (
    <div>
      <div className="manga-detail-banner-container">
        <img src={imageUrl} alt={manga.name} className="manga-detail-banner-bg" />
        <div className="manga-detail-info-overlay">
          <div className="manga-detail-info-container">
            <img src={imageUrl} alt={manga.name} className="manga-detail-cover" />
            <div className="manga-detail-meta">
              <h1 className="manga-detail-title">{manga.name}</h1>
              <div className="manga-detail-rows">
                <div>
                  <User size={14} style={{ marginRight: '6px' }} /> Tác giả:{' '}
                  <span>{manga.author?.filter(Boolean).join(', ') || 'Đang cập nhật'}</span>
                </div>
                <div>
                  <Info size={14} style={{ marginRight: '6px' }} /> Trạng thái: <span>{statusText}</span>
                </div>
                <div>
                  <Calendar size={14} style={{ marginRight: '6px' }} /> Cập nhật:{' '}
                  <span>{new Date(manga.updatedAt).toLocaleDateString('vi-VN')}</span>
                </div>
                <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {manga.category?.map((cat) => (
                    <Link
                      key={cat.id || cat.slug}
                      to={`/the-loai/${cat.slug}`}
                      className="genre-tag"
                      style={{ padding: '3px 8px', fontSize: '11px' }}
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="main-content" style={{ marginTop: '0px' }}>
        <div className="detail-body">
          <div className="detail-main-content">
            <div className="detail-actions">
              {chapters.length > 0 && (
                <>
                  {lastReadChapter ? (
                    <Link to={getResumeLink()} className="action-btn action-btn-primary">
                      <BookOpen size={18} />
                      Đọc tiếp (Chap {lastReadChapter.chapter_name})
                    </Link>
                  ) : (
                    <Link to={getFirstChapterLink()} className="action-btn action-btn-primary">
                      <BookOpen size={18} />
                      Đọc từ đầu
                    </Link>
                  )}
                </>
              )}

              <button
                onClick={handleBookmarkToggle}
                className={`action-btn action-btn-secondary ${isBookmarked ? 'bookmarked' : ''}`}
                style={{
                  borderColor: isBookmarked ? 'var(--accent)' : 'var(--border-color)',
                  color: isBookmarked ? 'var(--accent)' : 'var(--text-secondary)'
                }}
              >
                {isBookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                {isBookmarked ? 'Đang theo dõi' : 'Theo dõi'}
              </button>
            </div>

            <div className="detail-section">
              <h3 className="detail-section-title">
                <Info size={18} color="var(--accent)" style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                Tóm tắt nội dung
              </h3>
              <div className="detail-description html-content" dangerouslySetInnerHTML={{ __html: safeDescription }} />
            </div>

            <div className="detail-section">
              <h3 className="detail-section-title">
                <List size={18} color="var(--accent)" style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                Danh sách chương
              </h3>

              <div className="chapter-filter-bar">
                <div className="chapter-search">
                  <Search size={16} color="var(--text-muted)" />
                  <input
                    type="text"
                    placeholder="Tìm nhanh số chương..."
                    value={chapterSearch}
                    onChange={(event) => setChapterSearch(event.target.value)}
                  />
                </div>

                <button
                  onClick={toggleSort}
                  className="icon-btn"
                  title={sortAsc ? 'Mới nhất xếp trước' : 'Cũ nhất xếp trước'}
                  style={{
                    borderRadius: '8px',
                    width: 'auto',
                    padding: '0 12px',
                    display: 'flex',
                    gap: '6px',
                    fontSize: '13px'
                  }}
                >
                  <ArrowUpDown size={16} />
                  {sortAsc ? 'Cũ nhất trước' : 'Mới nhất trước'}
                </button>
              </div>

              {filteredChapters.length > 0 ? (
                <div className="chapter-list">
                  {filteredChapters.map((chap) => {
                    const isRead = readChapters.includes(chap.chapter_name)
                    return (
                      <Link
                        key={`${chap.chapter_name}-${chap.filename || ''}`}
                        to={getChapterUrl(slug, chap.chapter_name)}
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
                  {chapters.length === 0
                    ? 'Hiện tại truyện chưa được tải chương.'
                    : 'Không tìm thấy chương tương ứng.'}
                </p>
              )}
            </div>
          </div>

          <aside className="detail-sidebar">
            <div className="sidebar-section">
              <h3 className="sidebar-title">
                <Info size={18} color="var(--accent)" />
                Thông tin thêm
              </h3>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  fontSize: '13px',
                  color: 'var(--text-secondary)'
                }}
              >
                <div>
                  Độc quyền:{' '}
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                    {manga.sub_docquyen ? 'Có' : 'Không'}
                  </span>
                </div>
                <div>
                  Lượt xem:{' '}
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{manga.views || 'N/A'}</span>
                </div>
                <div>
                  ID truyện:{' '}
                  <code style={{ background: 'var(--bg-primary)', padding: '2px 4px', borderRadius: '4px' }}>
                    {manga._id}
                  </code>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
