import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookMarked, Trash2, Calendar, BookOpen } from 'lucide-react'
import { formatRelativeTime } from '../components/MangaCard'
import { getChapterUrl, getComicImageUrl, getComicUrl, PLACEHOLDER_IMAGE } from '../lib/api'
import { readJson, writeJson } from '../lib/storage'

export default function Library() {
  const [activeTab, setActiveTab] = useState('bookmarks')
  const [bookmarks, setBookmarks] = useState([])
  const [history, setHistory] = useState([])

  const loadData = () => {
    setBookmarks(readJson('bookmarks', []))
    setHistory(readJson('history', []))
  }

  useEffect(() => {
    loadData()
  }, [])

  const removeBookmark = (slug, event) => {
    event.preventDefault()
    event.stopPropagation()
    const updated = bookmarks.filter((item) => item.slug !== slug)
    writeJson('bookmarks', updated)
    setBookmarks(updated)
  }

  const removeHistoryItem = (slug, event) => {
    event.preventDefault()
    event.stopPropagation()
    const updated = history.filter((item) => item.slug !== slug)
    writeJson('history', updated)
    setHistory(updated)
  }

  const clearAllHistory = () => {
    if (window.confirm('Bạn có chắc muốn xóa toàn bộ lịch sử đọc truyện?')) {
      writeJson('history', [])
      setHistory([])
    }
  }

  return (
    <div className="main-content">
      <h2 className="section-title">
        <BookMarked size={24} color="var(--accent)" />
        Tủ sách cá nhân
      </h2>

      <div className="library-tabs">
        <button
          onClick={() => setActiveTab('bookmarks')}
          className={`library-tab ${activeTab === 'bookmarks' ? 'active' : ''}`}
        >
          Truyện đang theo dõi ({bookmarks.length})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`library-tab ${activeTab === 'history' ? 'active' : ''}`}
        >
          Lịch sử đọc ({history.length})
        </button>
      </div>

      {activeTab === 'bookmarks' && (
        <>
          {bookmarks.length > 0 ? (
            <div className="manga-grid">
              {bookmarks.map((manga) => {
                const imageUrl = getComicImageUrl(manga.thumb_url)
                return (
                  <div key={manga._id || manga.slug} className="manga-card" style={{ position: 'relative' }}>
                    <Link to={getComicUrl(manga.slug)} className="card-image-container">
                      <img
                        src={imageUrl}
                        alt={manga.name}
                        className="card-image"
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.onerror = null
                          event.currentTarget.src = PLACEHOLDER_IMAGE
                        }}
                      />
                    </Link>
                    <div className="card-info">
                      <Link to={getComicUrl(manga.slug)} className="card-title" title={manga.name}>
                        {manga.name}
                      </Link>
                      <div className="card-bottom" style={{ marginTop: 'auto' }}>
                        <button
                          onClick={(event) => removeBookmark(manga.slug, event)}
                          style={{
                            color: 'var(--text-muted)',
                            fontSize: '11px',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <Trash2 size={12} /> Bỏ theo dõi
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
              <p>Bạn chưa theo dõi bộ truyện nào.</p>
              <Link to="/" style={{ color: 'var(--accent)', textDecoration: 'underline', marginTop: '8px', display: 'inline-block' }}>
                Khám phá truyện mới
              </Link>
            </div>
          )}
        </>
      )}

      {activeTab === 'history' && (
        <>
          {history.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  onClick={clearAllHistory}
                  style={{
                    fontSize: '13px',
                    color: '#e74c3c',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: 'rgba(231, 76, 60, 0.08)',
                    padding: '8px 16px',
                    borderRadius: '8px'
                  }}
                >
                  <Trash2 size={15} /> Xóa toàn bộ lịch sử
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {history.map((item) => {
                  const imageUrl = getComicImageUrl(item.thumb_url)
                  const resumeChapter = item.lastReadChapter?.chapter_name

                  return (
                    <div key={item._id || item.slug} className="history-card">
                      <Link to={getComicUrl(item.slug)}>
                        <img
                          src={imageUrl}
                          alt={item.name}
                          className="history-img"
                          onError={(event) => {
                            event.currentTarget.onerror = null
                            event.currentTarget.src = PLACEHOLDER_IMAGE
                          }}
                        />
                      </Link>
                      <div className="history-info">
                        <Link to={getComicUrl(item.slug)} className="history-manga-link">
                          <h4 className="history-title">{item.name}</h4>
                        </Link>
                        <div className="history-meta">
                          <div>
                            Đã đọc: <span>Chương {resumeChapter || '?'}</span>
                          </div>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              marginTop: '4px',
                              fontSize: '11px',
                              color: 'var(--text-muted)'
                            }}
                          >
                            <Calendar size={12} /> {formatRelativeTime(item.readAt)}
                          </div>
                        </div>
                      </div>
                      {resumeChapter ? (
                        <Link
                          to={getChapterUrl(item.slug, resumeChapter)}
                          className="icon-btn"
                          title="Đọc tiếp"
                          style={{ marginRight: '8px' }}
                        >
                          <BookOpen size={16} />
                        </Link>
                      ) : null}
                      <button
                        onClick={(event) => removeHistoryItem(item.slug, event)}
                        className="history-delete-btn"
                        title="Xóa lịch sử truyện này"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
              <p>Bạn chưa đọc truyện nào gần đây.</p>
              <Link to="/" style={{ color: 'var(--accent)', textDecoration: 'underline', marginTop: '8px', display: 'inline-block' }}>
                Khám phá truyện mới
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  )
}
