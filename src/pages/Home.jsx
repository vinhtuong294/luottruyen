import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, BookOpen, ChevronLeft, ChevronRight, Tags } from 'lucide-react'
import MangaCard from '../components/MangaCard'
import Loader from '../components/Loader'
import { getComicImageUrl, getComicUrl, getGenres, getNewComics, getPagination } from '../lib/api'

export default function Home() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mangaList, setMangaList] = useState([])
  const [featuredComics, setFeaturedComics] = useState([])
  const [rankingComics, setRankingComics] = useState([])
  const [genres, setGenres] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [currentSlide, setCurrentSlide] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function fetchHomeData() {
      setLoading(true)
      setError('')

      try {
        const resData = await getNewComics(currentPage, { signal: controller.signal })
        if (!active) return

        const items = resData.data?.items || []
        setMangaList(items)
        setTotalPages(getPagination(resData.data).totalPages)

        if (currentPage === 1) {
          setFeaturedComics(items.slice(0, 4))
          setRankingComics(items.slice(4, 9))
          setCurrentSlide(0)
        }
      } catch (err) {
        if (err.name !== 'AbortError' && active) {
          setError('Không tải được danh sách truyện mới. Vui lòng thử lại sau.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchHomeData()
    return () => {
      active = false
      controller.abort()
    }
  }, [currentPage])

  useEffect(() => {
    const controller = new AbortController()

    async function fetchGenreList() {
      try {
        const data = await getGenres({ signal: controller.signal })
        setGenres((data.data?.items || []).slice(0, 15))
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error fetching genres:', err)
        }
      }
    }

    fetchGenreList()
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (featuredComics.length === 0) return undefined
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % featuredComics.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [featuredComics.length])

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
      window.scrollTo(0, 0)
    }
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + featuredComics.length) % featuredComics.length)
  }

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % featuredComics.length)
  }

  return (
    <div className="main-content">
      {currentPage === 1 && featuredComics.length > 0 && (
        <div className="featured-slider">
          {featuredComics.map((comic, index) => (
            <div key={comic._id} className={`slide ${index === currentSlide ? 'active' : ''}`}>
              <img src={getComicImageUrl(comic.thumb_url)} alt={comic.name} className="slide-image" />
              <div className="slide-overlay"></div>
              <div className="slide-content">
                <h2 className="slide-title">{comic.name}</h2>
                <p className="slide-description">
                  Thể loại: {comic.category?.map((cat) => cat.name).join(', ') || 'Đang cập nhật'} • Cập nhật ngày:{' '}
                  {new Date(comic.updatedAt).toLocaleDateString('vi-VN')}
                </p>
                <div className="slide-meta">
                  <Link to={getComicUrl(comic.slug)} className="slide-btn">
                    Đọc ngay
                  </Link>
                </div>
              </div>
            </div>
          ))}

          <button onClick={prevSlide} className="slide-nav-btn slide-nav-prev" aria-label="Slide trước">
            <ChevronLeft size={24} />
          </button>
          <button onClick={nextSlide} className="slide-nav-btn slide-nav-next" aria-label="Slide sau">
            <ChevronRight size={24} />
          </button>
        </div>
      )}

      <div className="home-layout">
        <div className="home-main-section">
          <h2 className="section-title">
            <BookOpen size={24} color="var(--accent)" />
            Truyện mới cập nhật
          </h2>

          {loading ? (
            <Loader />
          ) : (
            <>
              {error ? (
                <p style={{ color: 'var(--text-secondary)', padding: '24px 0' }}>{error}</p>
              ) : (
                <div className="manga-grid">
                  {mangaList.map((manga) => (
                    <MangaCard key={manga._id} manga={manga} />
                  ))}
                </div>
              )}

              {totalPages > 1 && !error && (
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

        <aside className="home-sidebar">
          {rankingComics.length > 0 && (
            <div className="sidebar-section">
              <h3 className="sidebar-title">
                <TrendingUp size={20} color="var(--accent)" />
                Bảng xếp hạng
              </h3>
              <div className="ranking-list">
                {rankingComics.map((comic, idx) => {
                  const rank = idx + 1
                  return (
                    <div key={comic._id} className="ranking-item">
                      <div className={`ranking-num rank-${rank}`}>{rank}</div>
                      <img src={getComicImageUrl(comic.thumb_url)} alt={comic.name} className="ranking-img" />
                      <div className="ranking-details">
                        <Link to={getComicUrl(comic.slug)} className="ranking-title">
                          {comic.name}
                        </Link>
                        {comic.chaptersLatest?.[0] && (
                          <div className="ranking-chap">Chap {comic.chaptersLatest[0].chapter_name}</div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {genres.length > 0 && (
            <div className="sidebar-section">
              <h3 className="sidebar-title">
                <Tags size={20} color="var(--accent)" />
                Thể loại nổi bật
              </h3>
              <div className="genre-tags">
                {genres.map((genre) => (
                  <Link key={genre._id} to={`/the-loai/${genre.slug}`} className="genre-tag">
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
