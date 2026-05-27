const API_BASE_URL = 'https://otruyenapi.com/v1/api'
export const CDN_IMAGE_DOMAIN = 'https://img.otruyenapi.com/uploads/comics/'

export const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 460">
      <rect width="320" height="460" fill="#18181c"/>
      <rect x="42" y="70" width="236" height="320" rx="14" fill="#24242e"/>
      <path d="M90 285l48-58 34 40 28-32 50 62" fill="none" stroke="#62627a" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="132" cy="162" r="24" fill="#62627a"/>
      <text x="160" y="420" fill="#a1a1b0" font-family="Arial, sans-serif" font-size="22" font-weight="700" text-anchor="middle">No Image</text>
    </svg>
  `)

async function fetchJson(url, { signal } = {}) {
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  const payload = await response.json()
  if (payload.status && payload.status !== 'success') {
    throw new Error(payload.message || 'API returned an unsuccessful response')
  }

  return payload
}

export function getComicImageUrl(thumbUrl) {
  if (!thumbUrl || typeof thumbUrl !== 'string') return PLACEHOLDER_IMAGE
  if (/^https?:\/\//i.test(thumbUrl)) return thumbUrl
  return `${CDN_IMAGE_DOMAIN}${thumbUrl.replace(/^\/+/, '')}`
}

export function getChapterUrl(slug, chapterName) {
  return `/truyen-tranh/${encodeURIComponent(slug)}/${encodeURIComponent(chapterName)}`
}

export function getComicUrl(slug) {
  return `/truyen-tranh/${encodeURIComponent(slug)}`
}

export function getPagination(data, fallbackPerPage = 24) {
  const totalItems = Number(data?.params?.pagination?.totalItems || 0)
  const itemsPerPage = Number(data?.params?.pagination?.totalItemsPerPage || fallbackPerPage)
  return {
    totalItems,
    totalPages: Math.max(1, Math.ceil(totalItems / itemsPerPage))
  }
}

export async function getNewComics(page = 1, options) {
  return fetchJson(`${API_BASE_URL}/danh-sach/truyen-moi?page=${page}`, options)
}

export async function getGenres(options) {
  return fetchJson(`${API_BASE_URL}/the-loai`, options)
}

export async function getGenreComics(genreSlug, page = 1, options) {
  return fetchJson(`${API_BASE_URL}/the-loai/${encodeURIComponent(genreSlug)}?page=${page}`, options)
}

export async function searchComics(keyword, page = 1, options) {
  return fetchJson(
    `${API_BASE_URL}/tim-kiem?keyword=${encodeURIComponent(keyword)}&page=${page}`,
    options
  )
}

export async function getComicDetail(slug, options) {
  return fetchJson(`${API_BASE_URL}/truyen-tranh/${encodeURIComponent(slug)}`, options)
}

export async function getChapterContent(chapterApiUrl, options) {
  return fetchJson(chapterApiUrl, options)
}
