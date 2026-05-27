const ALLOWED_TAGS = new Set([
  'B',
  'BR',
  'EM',
  'I',
  'LI',
  'OL',
  'P',
  'STRONG',
  'U',
  'UL'
])

const DROP_TAGS = new Set(['IFRAME', 'OBJECT', 'SCRIPT', 'STYLE', 'TEMPLATE'])

function unwrap(node) {
  const fragment = document.createDocumentFragment()
  while (node.firstChild) {
    fragment.appendChild(node.firstChild)
  }
  node.replaceWith(fragment)
}

function sanitizeNode(node) {
  ;[...node.childNodes].forEach((child) => {
    if (child.nodeType === Node.ELEMENT_NODE) {
      if (DROP_TAGS.has(child.tagName)) {
        child.remove()
        return
      }

      if (!ALLOWED_TAGS.has(child.tagName)) {
        sanitizeNode(child)
        unwrap(child)
        return
      }

      ;[...child.attributes].forEach((attribute) => child.removeAttribute(attribute.name))
      sanitizeNode(child)
    }
  })
}

export function sanitizeHtml(dirtyHtml, fallback = '') {
  if (!dirtyHtml || typeof document === 'undefined') return fallback

  const template = document.createElement('template')
  template.innerHTML = dirtyHtml
  sanitizeNode(template.content)

  return template.innerHTML.trim() || fallback
}
