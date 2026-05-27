import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BookMarked, History, Trash2, Calendar, BookOpen } from 'lucide-react'
import { formatRelativeTime } from '../components/MangaCard'

export default function Library() {
  const [activeTab, setActiveTab] = useState('bookmarks') // 'bookmarks' or 'history'
  const [bookmarks, setBookmarks] = useState([])
  const [history, setHistory] = useState([])

  // Load from LocalStorage
  const loadData = () => {
    const bookmarked = JSON.parse(localStorage.getItem('bookmarks') || '[]')
    const readHistory = JSON.parse(localStorage.getItem('history') || '[]')
    setBookmarks(bookmarked)
    setHistory(readHistory)
  }

  useEffect(() => {
    loadData()
  }, [])

  // Remove a single bookmark
  const removeBookmark = (slug, e) => {
    e.preventDefault()
    e.stopPropagation()
    const updated = bookmarks.filter(item => item.slug !== slug)
    localStorage.setItem('bookmarks', JSON.stringify(updated))
    setBookmarks(updated)
  }

  // Remove a single history item
  const removeHistoryItem = (slug, e) => {
    e.preventDefault()
    e.stopPropagation()
    const updated = history.filter(item => item.slug !== slug)
    localStorage.setItem('history', JSON.stringify(updated))
    setHistory(updated)
  }

  // Clear all history
  const clearAllHistory = () => {
    if (window.confirm('Bạn có chắc muốn xóa toàn bộ lịch sử đọc truyện?')) {
      localStorage.setItem('history', '[]')
      setHistory([])
    }
  }

  const cdnImageDomain = 'https://img.otruyenapi.com/uploads/comics/'

  return (
    <div className="main-content">
      <h2 className="section-title">
        <BookMarked size={24} color="var(--accent)" />
        Tủ Sách Cá Nhân
      </h2>

      {/* Tabs selector */}
      <div className="library-tabs">
        <button 
          onClick={() => setActiveTab('bookmarks')}
          className={`library-tab ${activeTab === 'bookmarks' ? 'active' : ''}`}
        >
          Truyện Đang Theo Dõi ({bookmarks.length})
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`library-tab ${activeTab === 'history' ? 'active' : ''}`}
        >
          Lịch Sử Đọc ({history.length})
        </button>
      </div>

      {/* Tab content: Bookmarks */}
      {activeTab === 'bookmarks' && (
        <>
          {bookmarks.length > 0 ? (
            <div className="manga-grid">
              {bookmarks.map(manga => {
                const imageUrl = manga.thumb_url.startsWith('http') 
                  ? manga.thumb_url 
                  : `${cdnImageDomain}${manga.thumb_url}`
                return (
                  <div key={manga._id} className="manga-card" style={{ position: 'relative' }}>
                    <Link to={`/truyen-tranh/${manga.slug}`} className="card-image-container">
                      <img src={imageUrl} alt={manga.name} className="card-image" loading="lazy" />
                    </Link>
                    <div className="card-info">
                      <Link to={`/truyen-tranh/${manga.slug}`} className="card-title" title={manga.name}>
                        {manga.name}
                      </Link>
                      <div className="card-bottom" style={{ marginTop: 'auto' }}>
                        <button 
                          onClick={(e) => removeBookmark(manga.slug, e)}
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

      {/* Tab content: History */}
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
                {history.map(item => {
                  const imageUrl = item.thumb_url.startsWith('http') 
                    ? item.thumb_url 
                    : `${cdnImageDomain}${item.thumb_url}`
                  
                  return (
                    <div key={item._id} className="history-card">
                      <Link to={`/truyen-tranh/${item.slug}`}>
                        <img src={imageUrl} alt={item.name} className="history-img" />
                      </Link>
                      <div className="history-info">
                        <Link to={`/truyen-tranh/${item.slug}`} className="history-manga-link">
                          <h4 className="history-title">{item.name}</h4>
                        </Link>
                        <div className="history-meta">
                          <div>Đã đọc: <span>Chương {item.lastReadChapter.chapter_name}</span></div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px', fontSize: '11px', color: 'var(--text-muted)' }}>
                            <Calendar size={12} /> {formatRelativeTime(item.readAt)}
                          </div>
                        </div>
                      </div>
                      <Link 
                        to={`/truyen-tranh/${item.slug}/${item.lastReadChapter.chapter_name}`} 
                        className="icon-btn" 
                        title="Đọc tiếp"
                        style={{ marginRight: '8px' }}
                      >
                        <BookOpen size={16} />
                      </Link>
                      <button 
                        onClick={(e) => removeHistoryItem(item.slug, e)}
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
