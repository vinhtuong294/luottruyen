import React, { useState, useEffect } from 'react'
import { useParams as useRouteParams, Link as RouterLink } from 'react-router-dom'
import { BookOpen, Tags, ChevronLeft, ChevronRight } from 'lucide-react'
import MangaCard from '../components/MangaCard'
import Loader from '../components/Loader'


export default function Genre() {
  const { genreSlug } = useRouteParams()
  const [loading, setLoading] = useState(true)
  const [mangaList, setMangaList] = useState([])
  const [genres, setGenres] = useState([])
  const [genreName, setGenreName] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  // Fetch all genres for sidebar list
  useEffect(() => {
    const fetchAllGenres = async () => {
      try {
        const response = await fetch('https://otruyenapi.com/v1/api/the-loai')
        const data = await response.json()
        if (data.status === 'success' && data.data) {
          setGenres(data.data.items || [])
        }
      } catch (e) {
        console.error('Error fetching genres list:', e)
      }
    }
    fetchAllGenres()
  }, [])

  // Reset page when switching genres
  useEffect(() => {
    setCurrentPage(1)
  }, [genreSlug])

  // Fetch manga in specific genre
  useEffect(() => {
    const fetchGenreManga = async () => {
      setLoading(true)
      try {
        const response = await fetch(`https://otruyenapi.com/v1/api/the-loai/${genreSlug}?page=${currentPage}`)
        const data = await response.json()
        
        if (data.status === 'success' && data.data) {
          setMangaList(data.data.items || [])
          setGenreName(data.data.titlePage || 'Thể Loại')
          
          const totalItems = data.data.params?.pagination?.totalItems || 0
          const itemsPerPage = data.data.params?.pagination?.totalItemsPerPage || 24
          setTotalPages(Math.ceil(totalItems / itemsPerPage))
        }
      } catch (e) {
        console.error('Error fetching genre manga:', e)
      } finally {
        setLoading(false)
      }
    }

    fetchGenreManga()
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
        {/* Left column - Grid of comics */}
        <div className="home-main-section">
          <h2 className="section-title">
            <Tags size={24} color="var(--accent)" />
            Thể loại: {genreName}
          </h2>

          {loading ? (
            <Loader />
          ) : (
            <>
              {mangaList.length > 0 ? (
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
              ) : (
                <p style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                  Không tìm thấy truyện nào thuộc thể loại này.
                </p>
              )}
            </>
          )}
        </div>

        {/* Right column - Sidebar listing all genres */}
        <aside className="home-sidebar">
          {genres.length > 0 && (
            <div className="sidebar-section">
              <h3 className="sidebar-title">
                <BookOpen size={20} color="var(--accent)" />
                Tất Cả Thể Loại
              </h3>
              <div className="genre-tags">
                {genres.map(genre => (
                  <RouterLink 
                    key={genre._id} 
                    to={`/the-loai/${genre.slug}`} 
                    className={`genre-tag ${genreSlug === genre.slug ? 'active' : ''}`}
                  >
                    {genre.name}
                  </RouterLink>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
