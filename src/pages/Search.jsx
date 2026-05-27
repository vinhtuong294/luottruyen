import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search as SearchIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import MangaCard from '../components/MangaCard'
import Loader from '../components/Loader'
import { getPagination, searchComics } from '../lib/api'

export default function Search() {
  const [searchParams] = useSearchParams()
  const keyword = searchParams.get('keyword') || ''
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mangaList, setMangaList] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)

  useEffect(() => {
    setCurrentPage(1)
  }, [keyword])

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function fetchSearchResults() {
      if (!keyword.trim()) {
        setLoading(false)
        setMangaList([])
        setTotalItems(0)
        setTotalPages(1)
        return
      }

      setLoading(true)
      setError('')

      try {
        const data = await searchComics(keyword, currentPage, { signal: controller.signal })
        if (!active) return

        const { totalItems: total, totalPages: pages } = getPagination(data.data)
        setMangaList(data.data?.items || [])
        setTotalItems(total)
        setTotalPages(pages)
      } catch (err) {
        if (err.name !== 'AbortError' && active) {
          setError('Không tìm kiếm được lúc này. Vui lòng thử lại sau.')
          setMangaList([])
          setTotalItems(0)
          setTotalPages(1)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchSearchResults()
    return () => {
      active = false
      controller.abort()
    }
  }, [keyword, currentPage])

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
      window.scrollTo(0, 0)
    }
  }

  return (
    <div className="main-content">
      <h2 className="section-title">
        <SearchIcon size={24} color="var(--accent)" />
        Kết quả tìm kiếm cho: &ldquo;{keyword}&rdquo;
      </h2>

      {keyword.trim() ? (
        <p style={{ color: 'var(--text-secondary)', marginBottom: '20px', fontSize: '13px' }}>
          Tìm thấy <strong>{totalItems}</strong> kết quả phù hợp.
        </p>
      ) : null}

      {loading ? (
        <Loader />
      ) : (
        <>
          {error ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
              <p>{error}</p>
            </div>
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
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
              <p>
                {keyword.trim()
                  ? 'Không tìm thấy truyện tranh nào phù hợp với từ khóa.'
                  : 'Hãy nhập từ khóa vào thanh tìm kiếm ở trên để tìm truyện.'}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
