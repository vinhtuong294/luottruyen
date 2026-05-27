import React from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation, Link } from 'react-router-dom'
import Header from './components/Header'
import Home from './pages/Home'
import MangaDetail from './pages/MangaDetail'
import ChapterReader from './pages/ChapterReader'
import Library from './pages/Library'
import Genre from './pages/Genre'
import Search from './pages/Search'

function NotFound() {
  return (
    <div className="main-content" style={{ textAlign: 'center', padding: '80px 16px' }}>
      <h1 style={{ fontFamily: 'var(--font-title)', marginBottom: '12px' }}>Không tìm thấy trang</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
        Đường dẫn này không tồn tại hoặc đã thay đổi.
      </p>
      <Link to="/" className="action-btn action-btn-primary" style={{ display: 'inline-flex' }}>
        Về trang chủ
      </Link>
    </div>
  )
}

function AppContent() {
  const location = useLocation()
  const isReaderPage = /^\/truyen-tranh\/[^/]+\/[^/]+$/.test(location.pathname)

  return (
    <div className="app-container" style={{ paddingTop: isReaderPage ? 0 : 'var(--header-height)' }}>
      {!isReaderPage && <Header />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/truyen-tranh/:slug" element={<MangaDetail />} />
        <Route path="/truyen-tranh/:slug/:chapterName" element={<ChapterReader />} />
        <Route path="/tu-sach" element={<Library />} />
        <Route path="/the-loai/:genreSlug" element={<Genre />} />
        <Route path="/tim-kiem" element={<Search />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      {!isReaderPage && (
        <footer
          style={{
            backgroundColor: 'var(--bg-secondary)',
            borderTop: '1px solid var(--border-color)',
            padding: '40px 16px',
            marginTop: '60px',
            textAlign: 'center',
            color: 'var(--text-secondary)',
            fontSize: '13px'
          }}
        >
          <div style={{ maxWidth: 'var(--max-width)', margin: '0 auto' }}>
            <p
              style={{
                fontFamily: 'var(--font-title)',
                fontWeight: 700,
                fontSize: '16px',
                color: 'var(--text-primary)',
                marginBottom: '10px'
              }}
            >
              LượtTruyện AdFree 📖
            </p>
            <p style={{ marginBottom: '16px', lineHeight: '1.6' }}>
              Giao diện đọc truyện tranh gọn, hiện đại và không quảng cáo.
              <br />
              Dữ liệu được tải qua API cấu hình trong dự án.
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
              © {new Date().getFullYear()} LuotTruyen AdFree.
            </p>
          </div>
        </footer>
      )}
    </div>
  )
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  )
}
