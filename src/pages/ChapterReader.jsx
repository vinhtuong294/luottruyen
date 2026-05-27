import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ArrowLeft, RotateCw } from 'lucide-react'
import Loader from '../components/Loader'

export default function ChapterReader() {
  const { slug, chapterName } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [mangaDetail, setMangaDetail] = useState(null)
  const [chapters, setChapters] = useState([])
  const [currentChapter, setCurrentChapter] = useState(null)
  const [images, setImages] = useState([])
  const [cdnDomain, setCdnDomain] = useState('')
  const [chapterPath, setChapterPath] = useState('')
  const [controlPanelVisible, setControlPanelVisible] = useState(true)
  const [failedImages, setFailedImages] = useState({})

  const lastScrollY = useRef(0)

  // Fetch manga detail to get chapters list for navigation
  useEffect(() => {
    const fetchManga = async () => {
      try {
        const response = await fetch(`https://otruyenapi.com/v1/api/truyen-tranh/${slug}`)
        const data = await response.json()
        if (data.status === 'success' && data.data && data.data.item) {
          const item = data.data.item
          setMangaDetail(item)
          
          let chaps = []
          if (item.chapters && item.chapters.length > 0) {
            chaps = item.chapters[0].server_data || []
          }
          // Sort chapters ascending to make it easy to find next/prev
          const sorted = [...chaps].sort((a, b) => {
            return (parseFloat(a.chapter_name) || 0) - (parseFloat(b.chapter_name) || 0)
          })
          setChapters(sorted)
        }
      } catch (e) {
        console.error('Error fetching manga detail for reader:', e)
      }
    }
    fetchManga()
  }, [slug])

  // Fetch current chapter content
  useEffect(() => {
    const fetchChapterContent = async () => {
      if (chapters.length === 0) return
      setLoading(true)
      setFailedImages({})

      const found = chapters.find(c => c.chapter_name === chapterName)
      if (!found) {
        setLoading(false)
        return
      }
      setCurrentChapter(found)

      try {
        const response = await fetch(found.chapter_api_data)
        const data = await response.json()
        
        if (data.status === 'success' && data.data) {
          setCdnDomain(data.data.domain_cdn || '')
          if (data.data.item) {
            setChapterPath(data.data.item.chapter_path || '')
            setImages(data.data.item.chapter_image || [])
            
            // Mark chapter as read & update history
            markAsReadAndHistory(found)
          }
        }
      } catch (e) {
        console.error('Error fetching chapter content:', e)
      } finally {
        setLoading(false)
        window.scrollTo(0, 0)
      }
    }

    fetchChapterContent()
  }, [chapterName, chapters])

  // Scroll handler to hide/show control panel
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      if (currentScrollY < 100) {
        setControlPanelVisible(true)
      } else if (currentScrollY > lastScrollY.current) {
        setControlPanelVisible(false) // scrolling down -> hide
      } else {
        setControlPanelVisible(true) // scrolling up -> show
      }
      lastScrollY.current = currentScrollY
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // LocalStorage logic for reading history & mark-read
  const markAsReadAndHistory = (chapterObj) => {
    if (!mangaDetail) return

    // 1. Mark as read
    const readKey = `read_${slug}`
    const readList = JSON.parse(localStorage.getItem(readKey) || '[]')
    if (!readList.includes(chapterName)) {
      localStorage.setItem(readKey, JSON.stringify([...readList, chapterName]))
    }

    // 2. Save reading history
    const historyList = JSON.parse(localStorage.getItem('history') || '[]')
    const updatedHistory = historyList.filter(item => item.slug !== slug) // Remove old duplicate
    
    const historyItem = {
      _id: mangaDetail._id,
      name: mangaDetail.name,
      slug: mangaDetail.slug,
      thumb_url: mangaDetail.thumb_url,
      lastReadChapter: {
        chapter_name: chapterName,
        chapter_title: chapterObj.chapter_title || '',
        filename: chapterObj.filename
      },
      readAt: new Date().toISOString()
    }
    
    localStorage.setItem('history', JSON.stringify([historyItem, ...updatedHistory]))
  }

  // Navigation handlers
  const getChapterIndex = () => {
    return chapters.findIndex(c => c.chapter_name === chapterName)
  }

  const handlePrevChapter = () => {
    const idx = getChapterIndex()
    if (idx > 0) {
      navigate(`/truyen-tranh/${slug}/${chapters[idx - 1].chapter_name}`)
    }
  }

  const handleNextChapter = () => {
    const idx = getChapterIndex()
    if (idx < chapters.length - 1 && idx !== -1) {
      navigate(`/truyen-tranh/${slug}/${chapters[idx + 1].chapter_name}`)
    }
  }

  const handleSelectChapter = (e) => {
    navigate(`/truyen-tranh/${slug}/${e.target.value}`)
  }

  // Image load error fallback retry
  const handleImageError = (index) => {
    setFailedImages(prev => ({ ...prev, [index]: true }))
  }

  const retryImage = (index) => {
    setFailedImages(prev => {
      const updated = { ...prev }
      delete updated[index]
      return updated
    })
  }

  const hasPrev = getChapterIndex() > 0
  const hasNext = getChapterIndex() < chapters.length - 1 && getChapterIndex() !== -1

  if (loading) return <Loader fullPage={true} />

  return (
    <div className="reader-container">
      {/* 1. Control Panel (Sticky Top) */}
      <div className={`reader-control-panel glass-effect ${controlPanelVisible ? '' : 'hidden'}`} style={{ borderBottomColor: 'rgba(255,255,255,0.08)' }}>
        <div className="reader-title-info">
          <Link to={`/truyen-tranh/${slug}`} className="reader-back-btn" title="Quay lại chi tiết">
            <ArrowLeft size={18} />
          </Link>
          <div className="reader-title-meta">
            <h2 className="reader-manga-title">{mangaDetail?.name || 'Đang tải...'}</h2>
            <div className="reader-chapter-title">Chương {chapterName}</div>
          </div>
        </div>

        <div className="reader-navigation">
          <button 
            disabled={!hasPrev} 
            onClick={handlePrevChapter} 
            className="reader-nav-btn"
            aria-label="Previous Chapter"
          >
            <ChevronLeft size={20} />
          </button>

          <select 
            value={chapterName} 
            onChange={handleSelectChapter} 
            className="reader-select"
          >
            {chapters.map(chap => (
              <option key={chap.chapter_name} value={chap.chapter_name}>
                Chương {chap.chapter_name}
              </option>
            ))}
          </select>

          <button 
            disabled={!hasNext} 
            onClick={handleNextChapter} 
            className="reader-nav-btn"
            aria-label="Next Chapter"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* 2. Reader Images (Vertical Scroll) */}
      {images.length > 0 ? (
        <div className="reader-image-list">
          {images.map((img, idx) => {
            const imgSrc = failedImages[idx] 
              ? '' // Triggers broken image reload click
              : `${cdnDomain}/${chapterPath}/${img.image_file}`
            
            return (
              <div key={idx} className="reader-image-wrapper">
                {failedImages[idx] ? (
                  <div style={{
                    width: '100%',
                    height: '240px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#121214',
                    border: '1px dashed #27272a',
                    color: 'var(--text-secondary)',
                    gap: '12px'
                  }}>
                    <p style={{ fontSize: '13px' }}>Ảnh trang {idx + 1} tải lỗi.</p>
                    <button 
                      onClick={() => retryImage(idx)} 
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: 'var(--accent)',
                        color: '#fff',
                        padding: '6px 12px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: 600
                      }}
                    >
                      <RotateCw size={14} /> Tải lại
                    </button>
                  </div>
                ) : (
                  <img 
                    src={imgSrc} 
                    alt={`Trang ${idx + 1}`} 
                    className="reader-image"
                    loading={idx > 3 ? "lazy" : "eager"}
                    onError={() => handleImageError(idx)}
                  />
                )}
                <div className="reader-page-num">{idx + 1} / {images.length}</div>
              </div>
            )
          })}
        </div>
      ) : (
        <div style={{ padding: '120px 20px', textAlign: 'center', color: '#a1a1aa' }}>
          <p>Không tải được nội dung hình ảnh của chương này.</p>
          <Link to={`/truyen-tranh/${slug}`} style={{ color: 'var(--accent)', textDecoration: 'underline', marginTop: '12px', display: 'inline-block' }}>
            Quay lại trang truyện
          </Link>
        </div>
      )}

      {/* 3. Bottom controls */}
      {images.length > 0 && (
        <div className="reader-bottom-nav">
          <p>Bạn đã đọc hết chương này.</p>
          <div className="reader-bottom-btns">
            <button 
              disabled={!hasPrev} 
              onClick={handlePrevChapter} 
              className="action-btn action-btn-secondary"
            >
              Chương Trước
            </button>
            <button 
              disabled={!hasNext} 
              onClick={handleNextChapter} 
              className="action-btn action-btn-primary"
            >
              Chương Sau
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
