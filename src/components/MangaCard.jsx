import React from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Calendar } from 'lucide-react'

// Helper to format date
const formatRelativeTime = (dateString) => {
  if (!dateString) return ''
  try {
    const now = new Date()
    const updated = new Date(dateString)
    const diffMs = now - updated
    const diffSec = Math.floor(diffMs / 1000)
    const diffMin = Math.floor(diffSec / 60)
    const diffHr = Math.floor(diffMin / 60)
    const diffDay = Math.floor(diffHr / 24)

    if (diffDay > 30) {
      return updated.toLocaleDateString('vi-VN')
    } else if (diffDay > 0) {
      return `${diffDay} ngày trước`
    } else if (diffHr > 0) {
      return `${diffHr} giờ trước`
    } else if (diffMin > 0) {
      return `${diffMin} phút trước`
    } else {
      return 'Vừa cập nhật'
    }
  } catch (e) {
    return ''
  }
}

export default function MangaCard({ manga }) {
  const cdnImageDomain = 'https://img.otruyenapi.com/uploads/comics/'
  const imageUrl = manga.thumb_url.startsWith('http') 
    ? manga.thumb_url 
    : `${cdnImageDomain}${manga.thumb_url}`

  const latestChapter = manga.chaptersLatest && manga.chaptersLatest.length > 0 
    ? manga.chaptersLatest[0] 
    : null

  const getStatusBadge = (status) => {
    switch (status) {
      case 'coming_soon':
        return <span className="badge badge-info">Sắp ra mắt</span>
      case 'completed':
        return <span className="badge badge-success">Hoàn thành</span>
      case 'ongoing':
      default:
        return <span className="badge badge-accent">Đang tiến hành</span>
    }
  }

  return (
    <div className="manga-card">
      <Link to={`/truyen-tranh/${manga.slug}`} className="card-image-container">
        <img 
          src={imageUrl} 
          alt={manga.name} 
          className="card-image"
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null
            e.target.src = 'https://placehold.co/200x300/18181c/a1a1b0?text=No+Image'
          }}
        />
        <div className="card-badges">
          {getStatusBadge(manga.status)}
        </div>
      </Link>
      <div className="card-info">
        <Link to={`/truyen-tranh/${manga.slug}`} className="card-title" title={manga.name}>
          {manga.name}
        </Link>
        <div className="card-bottom">
          {latestChapter ? (
            <span className="card-chapter">
              Chap {latestChapter.chapter_name}
            </span>
          ) : (
            <span className="card-chapter" style={{ color: 'var(--text-muted)' }}>Chưa có</span>
          )}
          <span className="card-time">
            {formatRelativeTime(manga.updatedAt)}
          </span>
        </div>
      </div>
    </div>
  )
}
export { formatRelativeTime }
