import React from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Home from './pages/Home'
import MangaDetail from './pages/MangaDetail'
import ChapterReader from './pages/ChapterReader'
import Library from './pages/Library'
import Genre from './pages/Genre'
import Search from './pages/Search'

function AppContent() {
  const location = useLocation()
  
  // Regex to check if we are on the reading page: /truyen-tranh/:slug/:chapterName
  // It matches /truyen-tranh/some-slug/some-chapter
  const isReaderPage = /^\/truyen-tranh\/[^/]+\/[^/]+$/.test(location.pathname)

  return (
    <div className="app-container" style={{ paddingTop: isReaderPage ? 0 : 'var(--header-height)' }}>
      {/* Conditionally render header */}
      {!isReaderPage && <Header />}
      
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/truyen-tranh/:slug" element={<MangaDetail />} />
        <Route path="/truyen-tranh/:slug/:chapterName" element={<ChapterReader />} />
        <Route path="/tu-sach" element={<Library />} />
        <Route path="/the-loai/:genreSlug" element={<Genre />} />
        <Route path="/tim-kiem" element={<Search />} />
      </Routes>

      {/* Conditionally render footer */}
      {!isReaderPage && (
        <footer style={{
          backgroundColor: 'var(--bg-secondary)',
          borderTop: '1px solid var(--border-color)',
          padding: '40px 16px',
          marginTop: '60px',
          textAlign: 'center',
          color: 'var(--text-secondary)',
          fontSize: '13px'
        }}>
          <div style={{ maxWidth: 'var(--max-width)', margin: '0 auto' }}>
            <p style={{
              fontFamily: 'var(--font-title)',
              fontWeight: 700,
              fontSize: '16px',
              color: 'var(--text-primary)',
              marginBottom: '10px'
            }}>
              Lượt Truyện AdFree 📖
            </p>
            <p style={{ marginBottom: '16px', lineHeight: '1.6' }}>
              Một phiên bản clone sạch sẽ, giao diện tối giản hiện đại và cam kết KHÔNG QUẢNG CÁO.<br />
              Dữ liệu được cung cấp miễn phí thông qua cộng đồng phát triển OTruyen API.
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
              © {new Date().getFullYear()} LuotTruyen AdFree. All Rights Reserved. Pair-programmed with Antigravity.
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
