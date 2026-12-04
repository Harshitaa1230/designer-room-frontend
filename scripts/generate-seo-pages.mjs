import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const siteUrl = (process.env.VITE_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || 'https://designersroom.anviklabs.site')
  .replace(/\/$/, '')
  .replace(/^((?!https?:\/\/).+)$/, 'https://$1')

const routes = [
  {
    path: '/login',
    title: 'Sign in · Designers Room',
    description: 'Sign in to continue your Designers Room practice.',
    heading: 'Sign in',
    body: 'Sign in to continue to Designers Room.',
    robots: 'noindex, nofollow',
    links: [{ href: '/', label: 'Back to Designers Room' }],
  },
  {
    path: '/craftroom',
    title: 'Color System Builder · Designers Room',
    description: 'Build, preview, and export a complete color system.',
    ogImage: '/og/craftroom.webp',
    heading: 'Craftroom',
    body: 'Open the app to build your color system.',
    robots: 'noindex, nofollow',
    links: [{ href: '/', label: 'Back to Designers Room' }],
  },
  {
    path: '/design-systems',
    title: 'My design systems · Designers Room',
    description: 'Open, share, and export the color palettes you have saved.',
    heading: 'My design systems',
    body: 'Sign in to open your saved color palettes.',
    robots: 'noindex, nofollow',
    links: [{ href: '/', label: 'Back to Designers Room' }],
  },
]

const escapeHtml = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

const template = await readFile('dist/index.html', 'utf8')

for (const route of routes) {
  const canonical = `${siteUrl}${route.path}`
  const ogImage = route.ogImage ? `${siteUrl}${route.ogImage}` : null
  const fallbackLinks = route.links.map((link) => `<a href="${link.href}">${escapeHtml(link.label)}</a>`).join(' · ')
  const fallback = `<main><h1>${escapeHtml(route.heading)}</h1><p>${escapeHtml(route.body)}</p><nav>${fallbackLinks}</nav></main>`
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: route.title,
    description: route.description,
    url: canonical,
  })
  const html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(route.title)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${escapeHtml(route.description)}" />`)
    .replace(/<meta property="og:title"[^>]*\/>/, `<meta property="og:title" content="${escapeHtml(route.title)}" />`)
    .replace(/<meta\s+property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${escapeHtml(route.description)}" />`)
    .replace(/<meta property="og:image"[^>]*\/>/, `<meta property="og:image" content="${escapeHtml(ogImage ?? `${siteUrl}/og/homepage.webp`)}" />`)
    .replace(/<meta name="twitter:card"[^>]*\/>/, `<meta name="twitter:card" content="${ogImage ? 'summary_large_image' : 'summary'}" />`)
    .replace(/<meta name="twitter:title"[^>]*\/>/, `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`)
    .replace(/<meta\s+name="twitter:description"[\s\S]*?\/>/, `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`)
    .replace(/<meta name="twitter:image"[^>]*\/>/, `<meta name="twitter:image" content="${escapeHtml(ogImage ?? `${siteUrl}/og/homepage.webp`)}" />`)
    .replace('</head>', `    <meta name="robots" content="${route.robots ?? 'index, follow'}" />\n  </head>`)
    .replace(/<link rel="canonical"[^>]*\/>/, `<link rel="canonical" href="${canonical}" />`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${jsonLd}</script>`)
    .replace(/<div id="root">[\s\S]*?<\/div>/, `<div id="root">${fallback}</div>`)

  const outputPath = join('dist', route.path, 'index.html')
  await mkdir(dirname(outputPath), { recursive: true })
  await writeFile(outputPath, html)
}
