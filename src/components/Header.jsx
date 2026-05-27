import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, BookMarked, History, Sun, Moon, Compass, Menu, X } from 'lucide-react'

export default function Header() {
  const [keyword, setKeyword] = useState('')
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (keyword.trim()) {
      navigate(`/tim-kiem?keyword=${encodeURIComponent(keyword.trim())}`)
      setMobileMenuOpen(false)
    }
  }

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  }

  return (
    <header className="header glass-effect">
      <div className="header-container">
        {/* Left side: Logo & Navigation */}
        <div className="header-left">
          <Link to="/" className="logo-container" onClick={() => setMobileMenuOpen(false)}>
            <div className="logo-icon">📖</div>
            <div className="logo-text">
              Lượt<span>Truyện</span>
              <span className="logo-badge">NoAds</span>
            </div>
          </Link>

          <nav className="desktop-nav">
            <Link to="/" className="nav-link">Trang Chủ</Link>
            <Link to="/the-loai/action" className="nav-link">Thể Loại</Link>
            <Link to="/tu-sach" className="nav-link">Tủ Sách</Link>
          </nav>
        </div>

        {/* Right side: Search, Theme, Library buttons */}
        <div className="header-right">
          <form onSubmit={handleSearchSubmit} className="search-form">
            <input
              type="text"
              placeholder="Tìm truyện..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-btn" aria-label="Search">
              <Search size={18} />
            </button>
          </form>

          <button onClick={toggleTheme} className="icon-btn theme-btn" title="Đổi giao diện">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <Link to="/tu-sach" className="icon-btn library-btn" title="Tủ sách của tôi">
            <BookMarked size={20} />
          </Link>

          <button 
            className="mobile-menu-toggle" 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="mobile-drawer glass-effect">
          <form onSubmit={handleSearchSubmit} className="mobile-search-form">
            <input
              type="text"
              placeholder="Tìm truyện..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="mobile-search-input"
            />
            <button type="submit" className="mobile-search-btn">
              <Search size={18} />
            </button>
          </form>

          <nav className="mobile-nav">
            <Link to="/" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
              <Compass size={18} />
              Trang Chủ
            </Link>
            <Link to="/the-loai/action" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
              <Compass size={18} />
              Thể Loại
            </Link>
            <Link to="/tu-sach" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
              <BookMarked size={18} />
              Tủ Sách (Theo dõi)
            </Link>
            <button onClick={() => { toggleTheme(); setMobileMenuOpen(false); }} className="mobile-nav-link-btn">
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              {theme === 'dark' ? 'Giao diện Sáng' : 'Giao diện Tối'}
            </button>
          </nav>
        </div>
      )}
    </header>
  )
}
