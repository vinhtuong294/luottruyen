import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, BookMarked, Sun, Moon, Compass, Menu, X } from 'lucide-react'
import { readTheme } from '../lib/storage'

export default function Header() {
  const [keyword, setKeyword] = useState('')
  const [theme, setTheme] = useState(() => readTheme())
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // Ignore storage failures in private browsing modes.
    }
  }, [theme])

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const cleanKeyword = keyword.trim()
    if (cleanKeyword) {
      navigate(`/tim-kiem?keyword=${encodeURIComponent(cleanKeyword)}`)
      setMobileMenuOpen(false)
    }
  }

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'))
  }

  return (
    <header className="header glass-effect">
      <div className="header-container">
        <div className="header-left">
          <Link to="/" className="logo-container" onClick={() => setMobileMenuOpen(false)}>
            <div className="logo-icon">📖</div>
            <div className="logo-text">
              Lượt<span>Truyện</span>
              <span className="logo-badge">NoAds</span>
            </div>
          </Link>

          <nav className="desktop-nav">
            <Link to="/" className="nav-link">
              Trang chủ
            </Link>
            <Link to="/the-loai/action" className="nav-link">
              Thể loại
            </Link>
            <Link to="/tu-sach" className="nav-link">
              Tủ sách
            </Link>
          </nav>
        </div>

        <div className="header-right">
          <form onSubmit={handleSearchSubmit} className="search-form">
            <input
              type="text"
              placeholder="Tìm truyện..."
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-btn" aria-label="Tìm kiếm">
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
            onClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
            aria-label="Mở menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="mobile-drawer glass-effect">
          <form onSubmit={handleSearchSubmit} className="mobile-search-form">
            <input
              type="text"
              placeholder="Tìm truyện..."
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              className="mobile-search-input"
            />
            <button type="submit" className="mobile-search-btn" aria-label="Tìm kiếm">
              <Search size={18} />
            </button>
          </form>

          <nav className="mobile-nav">
            <Link to="/" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
              <Compass size={18} />
              Trang chủ
            </Link>
            <Link
              to="/the-loai/action"
              className="mobile-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Compass size={18} />
              Thể loại
            </Link>
            <Link to="/tu-sach" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
              <BookMarked size={18} />
              Tủ sách (Theo dõi)
            </Link>
            <button
              onClick={() => {
                toggleTheme()
                setMobileMenuOpen(false)
              }}
              className="mobile-nav-link-btn"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              {theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
            </button>
          </nav>
        </div>
      )}
    </header>
  )
}
