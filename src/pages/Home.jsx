import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, BookOpen, ChevronLeft, ChevronRight, Tags } from 'lucide-react'
import MangaCard from '../components/MangaCard'
import Loader from '../components/Loader'

export default function Home() {
  const [loading, setLoading] = useState(true)
  const [mangaList, setMangaList] = useState([])
  const [featuredComics, setFeaturedComics] = useState([])
  const [rankingComics, setRankingComics] = useState([])
  const [genres, setGenres] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [currentSlide, setCurrentSlide] = useState(0)

  // Fetch home / truyen-moi manga list
  useEffect(() => {
    const fetchHomeData = async () => {
      setLoading(true)
      try {
        const response = await fetch(`https://otruyenapi.com/v1/api/danh-sach/truyen-moi?page=${currentPage}`)
        const resData = await response.json()
        
        if (resData.status === 'success' && resData.data) {
          setMangaList(resData.data.items || [])
          
          const totalItems = resData.data.params?.pagination?.totalItems || 0
          const itemsPerPage = resData.data.params?.pagination?.totalItemsPerPage || 24
          setTotalPages(Math.ceil(totalItems / itemsPerPage))
          
          // Set featured slides if first page
          if (currentPage === 1 && resData.data.items) {
            setFeaturedComics(resData.data.items.slice(0, 4))
            setRankingComics(resData.data.items.slice(4, 9))
          }
        }
      } catch (e) {
        console.error('Error fetching truyen-moi:', e)
      } finally {
        setLoading(false)
      }
    }
    
    fetchHomeData()
  }, [currentPage])

  // Fetch genres
  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const response = await fetch('https://otruyenapi.com/v1/api/the-loai')
        const data = await response.json()
        if (data.status === 'success' && data.data) {
          setGenres(data.data.items.slice(0, 15) || []) // Get top 15 genres
        }
      } catch (e) {
        console.error('Error fetching genres:', e)
      }
    }
    fetchGenres()
  }, [])

  // Auto scroll featured banner slides
  useEffect(() => {
    if (featuredComics.length === 0) return
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % featuredComics.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [featuredComics])

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
      window.scrollTo(0, 0)
    }
  }

  const prevSlide = () => {
    setCurrentSlide(prev => (prev - 1 + featuredComics.length) % featuredComics.length)
  }

  const nextSlide = () => {
    setCurrentSlide(prev => (prev + 1) % featuredComics.length)
  }

  return (
    <div className="main-content">
      {/* 1. Featured Banner Slider */}
      {currentPage === 1 && featuredComics.length > 0 && (
        <div className="featured-slider">
          {featuredComics.map((comic, index) => {
            const bgUrl = `https://img.otruyenapi.com/uploads/comics/${comic.thumb_url}`
            return (
              <div 
                key={comic._id} 
                className={`slide ${index === currentSlide ? 'active' : ''}`}
              >
                <img src={bgUrl} alt={comic.name} className="slide-image" />
                <div className="slide-overlay"></div>
                <div className="slide-content">
                  <h2 className="slide-title">{comic.name}</h2>
                  <p className="slide-description">
                    Thể loại: {comic.category.map(cat => cat.name).join(', ')} • Cập nhật ngày: {new Date(comic.updatedAt).toLocaleDateString('vi-VN')}
                  </p>
                  <div className="slide-meta">
                    <Link to={`/truyen-tranh/${comic.slug}`} className="slide-btn">
                      Đọc Ngay
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
          
          <button onClick={prevSlide} className="slide-nav-btn slide-nav-prev" aria-label="Previous slide">
            <ChevronLeft size={24} />
          </button>
          <button onClick={nextSlide} className="slide-nav-btn slide-nav-next" aria-label="Next slide">
            <ChevronRight size={24} />
          </button>
        </div>
      )}

      {/* 2. Main content Layout (Grid + Sidebar) */}
      <div className="home-layout">
        {/* Left Column: Comic Grid */}
        <div className="home-main-section">
          <h2 className="section-title">
            <BookOpen size={24} color="var(--accent)" />
            Truyện Mới Cập Nhật
          </h2>
          
          {loading ? (
            <Loader />
          ) : (
            <>
              <div className="manga-grid">
                {mangaList.map(manga => (
                  <MangaCard key={manga._id} manga={manga} />
                ))}
              </div>
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination">
                  <button 
                    disabled={currentPage === 1} 
                    onClick={() => handlePageChange(currentPage - 1)}
                    className="pagination-btn"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum = currentPage - 2 + i
                    if (currentPage <= 2) pageNum = i + 1
                    if (currentPage >= totalPages - 1) pageNum = totalPages - 4 + i
                    if (pageNum < 1 || pageNum > totalPages) return null
                    
                    return (
                      <button 
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`pagination-btn ${currentPage === pageNum ? 'active' : ''}`}
                      >
                        {pageNum}
                      </button>
                    )
                  })}
                  
                  <button 
                    disabled={currentPage === totalPages} 
                    onClick={() => handlePageChange(currentPage + 1)}
                    className="pagination-btn"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Column: Sidebar */}
        <aside className="home-sidebar">
          {/* Top Rankings */}
          {rankingComics.length > 0 && (
            <div className="sidebar-section">
              <h3 className="sidebar-title">
                <TrendingUp size={20} color="var(--accent)" />
                Bảng Xếp Hạng
              </h3>
              <div className="ranking-list">
                {rankingComics.map((comic, idx) => {
                  const rank = idx + 1
                  const imgUrl = `https://img.otruyenapi.com/uploads/comics/${comic.thumb_url}`
                  return (
                    <div key={comic._id} className="ranking-item">
                      <div className={`ranking-num rank-${rank}`}>{rank}</div>
                      <img src={imgUrl} alt={comic.name} className="ranking-img" />
                      <div className="ranking-details">
                        <Link to={`/truyen-tranh/${comic.slug}`} className="ranking-title">
                          {comic.name}
                        </Link>
                        {comic.chaptersLatest && comic.chaptersLatest.length > 0 && (
                          <div className="ranking-chap">
                            Chap {comic.chaptersLatest[0].chapter_name}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Genre List Cloud */}
          {genres.length > 0 && (
            <div className="sidebar-section">
              <h3 className="sidebar-title">
                <Tags size={20} color="var(--accent)" />
                Thể Loại Nổi Bật
              </h3>
              <div className="genre-tags">
                {genres.map(genre => (
                  <Link 
                    key={genre._id} 
                    to={`/the-loai/${genre.slug}`} 
                    className="genre-tag"
                  >
                    {genre.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
