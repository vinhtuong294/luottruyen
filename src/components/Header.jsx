import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, BookMarked, Sun, Moon, Compass, Menu, X, Loader2 } from 'lucide-react'
import { getComicImageUrl, getComicUrl, PLACEHOLDER_IMAGE, searchComics } from '../lib/api'
import { readTheme } from '../lib/storage'

export default function Header() {
  const [keyword, setKeyword] = useState('')
  const [theme, setTheme] = useState(() => readTheme())
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [searching, setSearching] = useState(false)
  const suggestionsRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // Ignore storage failures in private browsing modes.
    }
  }, [theme])

  useEffect(() => {
    function handleClickOutside(event) {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const cleanKeyword = keyword.trim()
    if (cleanKeyword.length < 2) {
      setSuggestions([])
      setShowSuggestions(false)
      setSearching(false)
      return undefined
    }

    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      setSearching(true)
      try {
        const data = await searchComics(cleanKeyword, 1, { signal: controller.signal })
        setSuggestions((data.data?.items || []).slice(0, 5))
        setShowSuggestions(true)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setSuggestions([])
          console.error('Error fetching search suggestions:', err)
        }
      } finally {
        if (!controller.signal.aborted) setSearching(false)
      }
    }, 300)

    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [keyword])

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const cleanKeyword = keyword.trim()
    if (cleanKeyword) {
      navigate(`/tim-kiem?keyword=${encodeURIComponent(cleanKeyword)}`)
      setMobileMenuOpen(false)
      setShowSuggestions(false)
    }
  }

  const handleSuggestionClick = (slug) => {
    navigate(getComicUrl(slug))
    setKeyword('')
    setSuggestions([])
    setShowSuggestions(false)
    setMobileMenuOpen(false)
  }

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'))
  }

  const renderSuggestions = (mobile = false) => {
    if (!showSuggestions || suggestions.length === 0) return null

    return (
      <div
        className="search-suggestions glass-effect"
        style={mobile ? { width: 'calc(100% - 32px)', left: '16px', top: '100%', marginTop: '4px' } : undefined}
      >
        {suggestions.map((item) => (
          <button
            type="button"
            key={item._id}
            className="suggestion-item"
            onClick={() => handleSuggestionClick(item.slug)}
          >
            <img
              src={getComicImageUrl(item.thumb_url)}
              alt={item.name}
              className="suggestion-img"
              onError={(event) => {
                event.currentTarget.onerror = null
                event.currentTarget.src = PLACEHOLDER_IMAGE
              }}
            />
            <span className="suggestion-details">
              <span className="suggestion-title">{item.name}</span>
              {item.chaptersLatest?.[0]?.chapter_name && (
                <span className="suggestion-chapter">Chap {item.chaptersLatest[0].chapter_name}</span>
              )}
            </span>
          </button>
        ))}
      </div>
    )
  }

  return (
    <header className="header glass-effect" ref={suggestionsRef}>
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
          <form onSubmit={handleSearchSubmit} className="search-form" style={{ position: 'relative' }}>
            <input
              type="text"
              placeholder="Tìm truyện..."
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              onFocus={() => {
                if (suggestions.length > 0) setShowSuggestions(true)
              }}
              className="search-input"
            />
            <button type="submit" className="search-btn" aria-label="Tìm kiếm">
              {searching ? <Loader2 size={16} className="animate-spin" /> : <Search size={18} />}
            </button>
            {renderSuggestions()}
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
          <form onSubmit={handleSearchSubmit} className="mobile-search-form" style={{ position: 'relative' }}>
            <input
              type="text"
              placeholder="Tìm truyện..."
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              onFocus={() => {
                if (suggestions.length > 0) setShowSuggestions(true)
              }}
              className="mobile-search-input"
            />
            <button type="submit" className="mobile-search-btn" aria-label="Tìm kiếm">
              {searching ? <Loader2 size={16} className="animate-spin" /> : <Search size={18} />}
            </button>
            {renderSuggestions(true)}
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
