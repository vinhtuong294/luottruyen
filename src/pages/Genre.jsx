import React, { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { BookOpen, Tags, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react'
import MangaCard from '../components/MangaCard'
import Loader from '../components/Loader'
import { getGenreComics, getGenres, getPagination } from '../lib/api'

export default function Genre() {
  const { genreSlug } = useParams()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mangaList, setMangaList] = useState([])
  const [genres, setGenres] = useState([])
  const [genreName, setGenreName] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('updated')

  useEffect(() => {
    const controller = new AbortController()

    async function fetchAllGenres() {
      try {
        const data = await getGenres({ signal: controller.signal })
        setGenres(data.data?.items || [])
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error fetching genres list:', err)
        }
      }
    }

    fetchAllGenres()
    return () => controller.abort()
  }, [])

  useEffect(() => {
    setCurrentPage(1)
    setStatusFilter('all')
    setSortBy('updated')
  }, [genreSlug])

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function fetchGenreManga() {
      setLoading(true)
      setError('')

      try {
        const data = await getGenreComics(genreSlug, currentPage, { signal: controller.signal })
        if (!active) return

        setMangaList(data.data?.items || [])
        setGenreName(data.data?.titlePage || 'Thể loại')
        setTotalPages(getPagination(data.data).totalPages)
      } catch (err) {
        if (err.name !== 'AbortError' && active) {
          setMangaList([])
          setError('Không tải được truyện trong thể loại này.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchGenreManga()
    return () => {
      active = false
      controller.abort()
    }
  }, [genreSlug, currentPage])

  const filteredMangaList = useMemo(() => {
    const nextList = [...mangaList]

    const filtered =
      statusFilter === 'all' ? nextList : nextList.filter((manga) => manga.status === statusFilter)

    if (sortBy === 'name') {
      filtered.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'vi'))
    } else {
      filtered.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0))
    }

    return filtered
  }, [mangaList, sortBy, statusFilter])

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
      window.scrollTo(0, 0)
    }
  }

  const resetFilters = () => {
    setStatusFilter('all')
    setSortBy('updated')
  }

  return (
    <div className="main-content">
      <div className="home-layout">
        <div className="home-main-section">
          <h2 className="section-title">
            <Tags size={24} color="var(--accent)" />
            Thể loại: {genreName}
          </h2>

          <div className="filter-options-bar glass-effect">
            <div className="filter-group">
              <SlidersHorizontal size={16} color="var(--accent)" />
              <span className="filter-label">Trạng thái:</span>
              <div className="filter-buttons">
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className={`filter-option-btn ${statusFilter === 'all' ? 'active' : ''}`}
                >
                  Tất cả
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('ongoing')}
                  className={`filter-option-btn ${statusFilter === 'ongoing' ? 'active' : ''}`}
                >
                  Đang dịch
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('completed')}
                  className={`filter-option-btn ${statusFilter === 'completed' ? 'active' : ''}`}
                >
                  Hoàn thành
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('coming_soon')}
                  className={`filter-option-btn ${statusFilter === 'coming_soon' ? 'active' : ''}`}
                >
                  Sắp ra mắt
                </button>
              </div>
            </div>

            <div className="filter-group sort-group">
              <span className="filter-label">Sắp xếp:</span>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="filter-select">
                <option value="updated">Mới cập nhật</option>
                <option value="name">Tên truyện (A-Z)</option>
              </select>
            </div>
          </div>

          {loading ? (
            <Loader />
          ) : (
            <>
              {error ? (
                <p style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>{error}</p>
              ) : filteredMangaList.length > 0 ? (
                <>
                  <div className="manga-grid">
                    {filteredMangaList.map((manga) => (
                      <MangaCard key={manga._id} manga={manga} />
                    ))}
                  </div>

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
              ) : (
                <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
                  <p>Không tìm thấy truyện nào thỏa mãn bộ lọc hiện tại.</p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    style={{
                      color: 'var(--accent)',
                      textDecoration: 'underline',
                      fontWeight: 600,
                      marginTop: '8px'
                    }}
                  >
                    Đặt lại bộ lọc
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <aside className="home-sidebar">
          {genres.length > 0 && (
            <div className="sidebar-section">
              <h3 className="sidebar-title">
                <BookOpen size={20} color="var(--accent)" />
                Tất cả thể loại
              </h3>
              <div className="genre-tags">
                {genres.map((genre) => (
                  <Link
                    key={genre._id}
                    to={`/the-loai/${genre.slug}`}
                    className={`genre-tag ${genreSlug === genre.slug ? 'active' : ''}`}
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
