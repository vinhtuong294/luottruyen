import React, { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ArrowLeft, RotateCw } from 'lucide-react'
import Loader from '../components/Loader'
import { getChapterContent, getChapterUrl, getComicDetail } from '../lib/api'
import { readJson, writeJson } from '../lib/storage'

function sortChaptersAsc(chapters) {
  return [...chapters].sort((a, b) => (parseFloat(a.chapter_name) || 0) - (parseFloat(b.chapter_name) || 0))
}

function LazyImage({ src, alt, pageLabel, failed, onError, onRetry }) {
  const [inView, setInView] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin: '400px' }
    )

    if (containerRef.current) observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={containerRef}
      className="reader-image-wrapper"
      style={{
        minHeight: '350px',
        width: '100%',
        alignItems: 'center',
        background: '#000'
      }}
    >
      {failed ? (
        <div
          style={{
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
          }}
        >
          <p style={{ fontSize: '13px' }}>Ảnh trang {pageLabel} tải lỗi.</p>
          <button
            onClick={onRetry}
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
      ) : inView ? (
        <>
          <img
            src={src}
            alt={alt}
            className="reader-image"
            onLoad={() => setIsLoaded(true)}
            onError={onError}
            style={{
              opacity: isLoaded ? 1 : 0.3,
              transition: 'opacity 0.3s ease-in-out'
            }}
          />
          <div className="reader-page-num">{pageLabel}</div>
        </>
      ) : (
        <div style={{ color: '#4a4a5a', fontSize: '12px', fontFamily: 'var(--font-title)' }}>
          Trang {pageLabel} đang chờ cuộn...
        </div>
      )}
    </div>
  )
}

export default function ChapterReader() {
  const { slug, chapterName } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mangaDetail, setMangaDetail] = useState(null)
  const [chapters, setChapters] = useState([])
  const [currentChapter, setCurrentChapter] = useState(null)
  const [images, setImages] = useState([])
  const [cdnDomain, setCdnDomain] = useState('')
  const [chapterPath, setChapterPath] = useState('')
  const [controlPanelVisible, setControlPanelVisible] = useState(true)
  const [failedImages, setFailedImages] = useState({})

  const lastScrollY = useRef(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function fetchManga() {
      try {
        const data = await getComicDetail(slug, { signal: controller.signal })
        if (!active) return

        const item = data.data?.item || null
        const serverChapters = item?.chapters?.flatMap((server) => server.server_data || []) || []
        const uniqueChapters = Array.from(
          new Map(serverChapters.map((chapter) => [chapter.chapter_name, chapter])).values()
        )
        setMangaDetail(item)
        setChapters(sortChaptersAsc(uniqueChapters))
      } catch (err) {
        if (err.name !== 'AbortError' && active) {
          setError('Không tải được thông tin truyện.')
          setLoading(false)
        }
      }
    }

    fetchManga()
    return () => {
      active = false
      controller.abort()
    }
  }, [slug])

  useEffect(() => {
    if (chapters.length === 0 || !mangaDetail) return undefined

    const controller = new AbortController()
    let active = true

    async function fetchChapterContent() {
      setLoading(true)
      setError('')
      setFailedImages({})

      const found = chapters.find((chapter) => chapter.chapter_name === chapterName)
      if (!found) {
        setImages([])
        setCurrentChapter(null)
        setError('Không tìm thấy chương này.')
        setLoading(false)
        return
      }

      setCurrentChapter(found)

      try {
        const data = await getChapterContent(found.chapter_api_data, { signal: controller.signal })
        if (!active) return

        setCdnDomain(data.data?.domain_cdn || '')
        setChapterPath(data.data?.item?.chapter_path || '')
        setImages(data.data?.item?.chapter_image || [])
        markAsReadAndHistory(found, mangaDetail)
        window.scrollTo(0, 0)
      } catch (err) {
        if (err.name !== 'AbortError' && active) {
          setImages([])
          setError('Không tải được nội dung chương. Vui lòng thử lại sau.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchChapterContent()
    return () => {
      active = false
      controller.abort()
    }
  }, [chapterName, chapters, mangaDetail, slug])

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      if (currentScrollY < 100) {
        setControlPanelVisible(true)
      } else if (currentScrollY > lastScrollY.current) {
        setControlPanelVisible(false)
      } else {
        setControlPanelVisible(true)
      }
      lastScrollY.current = currentScrollY
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const markAsReadAndHistory = (chapterObj, manga) => {
    const readKey = `read_${slug}`
    const readList = readJson(readKey, [])
    if (!readList.includes(chapterName)) {
      writeJson(readKey, [...readList, chapterName])
    }

    const historyList = readJson('history', [])
    const updatedHistory = historyList.filter((item) => item.slug !== slug)
    const historyItem = {
      _id: manga._id,
      name: manga.name,
      slug: manga.slug,
      thumb_url: manga.thumb_url,
      lastReadChapter: {
        chapter_name: chapterName,
        chapter_title: chapterObj.chapter_title || '',
        filename: chapterObj.filename
      },
      readAt: new Date().toISOString()
    }

    writeJson('history', [historyItem, ...updatedHistory])
  }

  const getChapterIndex = () => chapters.findIndex((chapter) => chapter.chapter_name === chapterName)

  const handlePrevChapter = () => {
    const idx = getChapterIndex()
    if (idx > 0) navigate(getChapterUrl(slug, chapters[idx - 1].chapter_name))
  }

  const handleNextChapter = () => {
    const idx = getChapterIndex()
    if (idx < chapters.length - 1 && idx !== -1) navigate(getChapterUrl(slug, chapters[idx + 1].chapter_name))
  }

  const handleSelectChapter = (event) => {
    navigate(getChapterUrl(slug, event.target.value))
  }

  const handleImageError = (index) => {
    setFailedImages((prev) => ({ ...prev, [index]: true }))
  }

  const retryImage = (index) => {
    setFailedImages((prev) => {
      const updated = { ...prev }
      delete updated[index]
      return updated
    })
  }

  const currentIndex = getChapterIndex()
  const hasPrev = currentIndex > 0
  const hasNext = currentIndex < chapters.length - 1 && currentIndex !== -1

  if (loading) return <Loader fullPage />

  return (
    <div className="reader-container">
      <div
        className={`reader-control-panel glass-effect ${controlPanelVisible ? '' : 'hidden'}`}
        style={{ borderBottomColor: 'rgba(255,255,255,0.08)' }}
      >
        <div className="reader-title-info">
          <Link to={`/truyen-tranh/${encodeURIComponent(slug)}`} className="reader-back-btn" title="Quay lại chi tiết">
            <ArrowLeft size={18} />
          </Link>
          <div className="reader-title-meta">
            <h2 className="reader-manga-title">{mangaDetail?.name || 'Đang tải...'}</h2>
            <div className="reader-chapter-title">Chương {chapterName}</div>
          </div>
        </div>

        <div className="reader-navigation">
          <button disabled={!hasPrev} onClick={handlePrevChapter} className="reader-nav-btn" aria-label="Chương trước">
            <ChevronLeft size={20} />
          </button>

          <select value={chapterName} onChange={handleSelectChapter} className="reader-select">
            {chapters.map((chap) => (
              <option key={`${chap.chapter_name}-${chap.filename || ''}`} value={chap.chapter_name}>
                Chương {chap.chapter_name}
              </option>
            ))}
          </select>

          <button disabled={!hasNext} onClick={handleNextChapter} className="reader-nav-btn" aria-label="Chương sau">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {images.length > 0 ? (
        <div className="reader-image-list">
          {images.map((img, idx) => {
            const imgSrc = `${cdnDomain}/${chapterPath}/${img.image_file}`

            return (
              <LazyImage
                key={`${img.image_file}-${idx}`}
                src={imgSrc}
                alt={`Trang ${idx + 1}`}
                pageLabel={`${idx + 1} / ${images.length}`}
                failed={failedImages[idx]}
                onError={() => handleImageError(idx)}
                onRetry={() => retryImage(idx)}
              />
            )
          })}
        </div>
      ) : (
        <div style={{ padding: '120px 20px', textAlign: 'center', color: '#a1a1aa' }}>
          <p>{error || 'Không tải được nội dung hình ảnh của chương này.'}</p>
          <Link
            to={`/truyen-tranh/${encodeURIComponent(slug)}`}
            style={{ color: 'var(--accent)', textDecoration: 'underline', marginTop: '12px', display: 'inline-block' }}
          >
            Quay lại trang truyện
          </Link>
        </div>
      )}

      {images.length > 0 && (
        <div className="reader-bottom-nav">
          <p>Bạn đã đọc hết chương này.</p>
          <div className="reader-bottom-btns">
            <button disabled={!hasPrev} onClick={handlePrevChapter} className="action-btn action-btn-secondary">
              Chương trước
            </button>
            <button disabled={!hasNext} onClick={handleNextChapter} className="action-btn action-btn-primary">
              Chương sau
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
