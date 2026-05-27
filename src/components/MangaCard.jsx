import React from 'react'
import { Link } from 'react-router-dom'
import { getComicImageUrl, getComicUrl, PLACEHOLDER_IMAGE } from '../lib/api'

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

    if (diffDay > 30) return updated.toLocaleDateString('vi-VN')
    if (diffDay > 0) return `${diffDay} ngày trước`
    if (diffHr > 0) return `${diffHr} giờ trước`
    if (diffMin > 0) return `${diffMin} phút trước`
    return 'Vừa cập nhật'
  } catch {
    return ''
  }
}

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

export default function MangaCard({ manga }) {
  const imageUrl = getComicImageUrl(manga?.thumb_url)
  const comicUrl = getComicUrl(manga?.slug || '')
  const latestChapter = manga?.chaptersLatest?.[0] || null

  return (
    <div className="manga-card">
      <Link to={comicUrl} className="card-image-container">
        <img
          src={imageUrl}
          alt={manga?.name || 'Ảnh truyện'}
          className="card-image"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null
            e.currentTarget.src = PLACEHOLDER_IMAGE
          }}
        />
        <div className="card-badges">{getStatusBadge(manga?.status)}</div>
      </Link>
      <div className="card-info">
        <Link to={comicUrl} className="card-title" title={manga?.name}>
          {manga?.name || 'Chưa có tên'}
        </Link>
        <div className="card-bottom">
          {latestChapter ? (
            <span className="card-chapter">Chap {latestChapter.chapter_name}</span>
          ) : (
            <span className="card-chapter" style={{ color: 'var(--text-muted)' }}>
              Chưa có
            </span>
          )}
          <span className="card-time">{formatRelativeTime(manga?.updatedAt)}</span>
        </div>
      </div>
    </div>
  )
}

export { formatRelativeTime }
