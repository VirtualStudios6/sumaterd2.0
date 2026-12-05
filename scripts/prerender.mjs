// Genera una página HTML por ruta pública y por artículo/autor publicados, después del build.
//
// GitHub Pages sirve /ruta como ruta.html con código 200. Sin estos archivos, las rutas de la
// SPA solo funcionan vía 404.html (código 404): Google no las indexa y WhatsApp/Facebook no
// muestran la vista previa. Cada página lleva su título, descripción e imagen (Open Graph).
//
// Uso: node scripts/prerender.mjs   (tras `npm run build`)
// Variables: VITE_FIREBASE_API_KEY, VITE_FIREBASE_PROJECT_ID, VITE_SITE_URL
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const dist = 'dist'
const siteUrl = (process.env.VITE_SITE_URL || 'https://sumaterd.do').replace(/\/$/, '')
const apiKey = process.env.VITE_FIREBASE_API_KEY
const projectId = process.env.VITE_FIREBASE_PROJECT_ID
const SITE = 'SumateRD'
const DEFAULT_DESCRIPTION = 'SumateRD: opinión, sociedad y actualidad de República Dominicana.'
const DEFAULT_IMAGE = `${siteUrl}/icons/icon-512.png`

const STATIC_ROUTES = [
  ['noticias', 'Noticias', 'Opinión, sociedad y actualidad de República Dominicana.'],
  ['categoria/opinion', 'Opinión', 'Un foro abierto para conversar con respeto.'],
  [
    'categoria/sociedad',
    'Sociedad y Política',
    'Comunidades, vida cotidiana y la política que nos afecta.',
  ],
  ['categoria/cultura', 'Cultura', 'Arte, música, tradiciones e identidad dominicana.'],
  ['categoria/cambio', 'Proyecto Cambio', 'Ideas y participación para construir una nueva opción.'],
  ['app', 'Descarga la app', 'Descarga la app de SumateRD para Android.'],
  ['sobre-nosotros', 'Sobre nosotros', DEFAULT_DESCRIPTION],
  ['privacidad', 'Privacidad', DEFAULT_DESCRIPTION],
  ['contacto', 'Contacto', DEFAULT_DESCRIPTION],
  ['buscar', 'Buscar', DEFAULT_DESCRIPTION],
  ['login', 'Iniciar sesión', DEFAULT_DESCRIPTION],
  ['registro', 'Crear cuenta', DEFAULT_DESCRIPTION],
  // start_url de la app de escritorio del admin (robots.txt ya excluye /admin).
  ['admin', 'Administración', DEFAULT_DESCRIPTION],
  ['admin/login', 'Administración', DEFAULT_DESCRIPTION],
]

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

function page(template, { title, description, image, url, type = 'website' }) {
  const fullTitle = `${title} — ${SITE}`
  const desc = (description || DEFAULT_DESCRIPTION).slice(0, 300)
  const tags = [
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(desc)}" />`,
    `<meta property="og:url" content="${escapeHtml(url)}" />`,
    `<meta property="og:image" content="${escapeHtml(image || DEFAULT_IMAGE)}" />`,
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(desc)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(image || DEFAULT_IMAGE)}" />`,
  ].join('\n    ')
  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(fullTitle)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${escapeHtml(desc)}" />`,
    )
    .replace('</head>', `    ${tags}\n  </head>`)
}

async function write(route, html) {
  const file = join(dist, `${route}.html`)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
}

const value = (field) =>
  field?.stringValue ?? field?.integerValue ?? field?.timestampValue ?? field?.booleanValue ?? ''

async function query(collectionId, where) {
  if (!apiKey || !projectId) return []
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery?key=${apiKey}`
  const structuredQuery = { from: [{ collectionId }], limit: 1000 }
  if (where) structuredQuery.where = where
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery }),
  })
  if (!response.ok) throw new Error(`${collectionId}: HTTP ${response.status}`)
  const rows = await response.json()
  return rows.filter((row) => row.document).map((row) => row.document.fields || {})
}

const template = await readFile(join(dist, 'index.html'), 'utf8')
let count = 0
for (const [route, title, description] of STATIC_ROUTES) {
  await write(route, page(template, { title, description, url: `${siteUrl}/${route}` }))
  count++
}

const sitemapUrls = []
try {
  const articles = await query('articles', {
    fieldFilter: {
      field: { fieldPath: 'status' },
      op: 'EQUAL',
      value: { stringValue: 'published' },
    },
  })
  for (const a of articles) {
    const slug = value(a.slug)
    if (!slug || !/^[a-z0-9-]+$/.test(slug)) continue
    const url = `${siteUrl}/articulo/${slug}`
    await write(
      `articulo/${slug}`,
      page(template, {
        title: value(a.seoTitle) || value(a.title),
        description: value(a.seoDescription) || value(a.summary),
        image: value(a.coverImage),
        url,
        type: 'article',
      }),
    )
    sitemapUrls.push(url)
    count++
  }
  const authors = await query('authors')
  for (const author of authors) {
    const slug = value(author.slug)
    if (!slug || !/^[a-z0-9-]+$/.test(slug)) continue
    const url = `${siteUrl}/autor/${slug}`
    await write(
      `autor/${slug}`,
      page(template, {
        title: value(author.name),
        description: value(author.bio) || value(author.role),
        image: value(author.photoUrl),
        url,
        type: 'profile',
      }),
    )
    sitemapUrls.push(url)
    count++
  }
} catch (error) {
  // Sin acceso a Firestore el sitio sigue funcionando vía 404.html; no se rompe el deploy.
  console.warn(`Prerender de contenido omitido: ${error.message}`)
}

// Añade artículos y autores al sitemap generado por Vite.
const sitemapFile = join(dist, 'sitemap.xml')
try {
  const sitemap = await readFile(sitemapFile, 'utf8')
  const extra = sitemapUrls.map((url) => `  <url><loc>${escapeHtml(url)}</loc></url>`).join('\n')
  if (extra) await writeFile(sitemapFile, sitemap.replace('</urlset>', `${extra}\n</urlset>`))
} catch {
  // sin sitemap
}

console.log(`Prerender: ${count} páginas generadas.`)
