import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { BookOpen, Tags, ChevronLeft, ChevronRight } from 'lucide-react'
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

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
      window.scrollTo(0, 0)
    }
  }

  return (
    <div className="main-content">
      <div className="home-layout">
        <div className="home-main-section">
          <h2 className="section-title">
            <Tags size={24} color="var(--accent)" />
            Thể loại: {genreName}
          </h2>

          {loading ? (
            <Loader />
          ) : (
            <>
              {error ? (
                <p style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>{error}</p>
              ) : mangaList.length > 0 ? (
                <>
                  <div className="manga-grid">
                    {mangaList.map((manga) => (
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
                <p style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                  Không tìm thấy truyện nào thuộc thể loại này.
                </p>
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
