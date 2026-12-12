import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const siteUrl = (process.env.VITE_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || 'https://designersroom.anviklabs.site')
  .replace(/\/$/, '')
  .replace(/^((?!https?:\/\/).+)$/, 'https://$1')

const SITE_NAME = 'Designers Room'
const PARENT_COMPANY_NAME = 'Anvik Labs'
const HOME_TITLE = 'Designers Room — Design Engineering Platform'
const HOME_DESCRIPTION =
  'Designers Room brings designers and developers together to build design systems, create reusable UI components and generate React and Tailwind CSS code in one integrated workspace.'
const HOME_IMAGE = `${siteUrl}/og/homepage.webp`
const HOME_IMAGE_ALT =
  'Designers Room design engineering platform for design systems and React and Tailwind CSS workflows'
const BRAND_DEFINITION =
  'Designers Room is a Design Engineering platform by Anvik Labs that brings designers and developers together to build design systems, create reusable UI components and connect design workflows with frontend development.'

const organization = {
  '@type': 'Organization',
  '@id': `${siteUrl}/#organization`,
  name: SITE_NAME,
  url: siteUrl,
  description: BRAND_DEFINITION,
  logo: { '@type': 'ImageObject', url: `${siteUrl}/favicon.svg` },
  parentOrganization: { '@type': 'Organization', name: PARENT_COMPANY_NAME },
}

const website = {
  '@type': 'WebSite',
  '@id': `${siteUrl}/#website`,
  name: SITE_NAME,
  url: siteUrl,
  description: BRAND_DEFINITION,
  publisher: { '@id': `${siteUrl}/#organization` },
  inLanguage: 'en-US',
}

const homeJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    organization,
    website,
    {
      '@type': 'WebPage',
      '@id': `${siteUrl}/#webpage`,
      url: `${siteUrl}/`,
      name: HOME_TITLE,
      description: HOME_DESCRIPTION,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      primaryImageOfPage: { '@type': 'ImageObject', url: HOME_IMAGE },
      inLanguage: 'en-US',
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${siteUrl}/#product`,
      name: SITE_NAME,
      applicationCategory: 'DesignApplication',
      operatingSystem: 'Web',
      description: BRAND_DEFINITION,
      url: siteUrl,
      publisher: { '@id': `${siteUrl}/#organization` },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  ],
}

const homeBody = `
  <main>
    <h1>Design Meets Engineering.</h1>
    <p>One workspace. From design systems to production-ready code.</p>
    <p>${escapeHtml(HOME_DESCRIPTION)}</p>
    <p><a href="/craftroom">Explore Designers Room</a></p>
    <p>Design Systems · Reusable Components · React · Tailwind CSS</p>

    <section>
      <h2>Everything You Need to Build Better Design Systems</h2>
      <p>Build and manage design systems with reusable UI components and clear visual decisions that designers and developers can share.</p>
    </section>

    <section>
      <h2>From Design Components to Production-Ready Code</h2>
      <p>Connect design workflows with frontend development by turning design system decisions into React and Tailwind CSS code.</p>
    </section>

    <section>
      <h2>Built for Designers and Developers</h2>
      <p>Designers Room gives designers and frontend developers a shared workspace for design systems, components, and implementation-ready output.</p>
    </section>

    <section>
      <h2>A Connected Design-to-Development Workflow</h2>
      <p>Move from design foundations to reusable components and development handoff in one connected workflow.</p>
    </section>

    <section>
      <h2>Frequently Asked Questions</h2>
      <h3>What is Designers Room?</h3>
      <p>Designers Room is a design engineering platform by Anvik Labs that brings designers and developers together to build design systems, create reusable UI components and connect design workflows with frontend development.</p>
      <h3>What is a design engineering platform?</h3>
      <p>A design engineering platform connects design decisions with implementation. Designers Room supports this with design systems, reusable UI components, and React and Tailwind CSS workflows.</p>
      <h3>What is a design system builder?</h3>
      <p>A design system builder helps teams create and manage the visual foundations of a product, such as color systems and reusable interface patterns.</p>
      <h3>How do designers and developers collaborate in Designers Room?</h3>
      <p>Designers and developers work from the same design system decisions, from visual foundations to implementation-ready components and code.</p>
      <h3>Can you generate React components from a design system?</h3>
      <p>Designers Room connects design systems with frontend development workflows, including reusable UI components and React and Tailwind CSS code generation.</p>
      <h3>What is the difference between a design system and a component library?</h3>
      <p>A design system defines the broader visual decisions and rules. A component library is the reusable UI components built from those decisions.</p>
    </section>

    <section>
      <h2>Bring Your Design and Engineering Workflow Together</h2>
      <p>Use Designers Room to connect design systems, reusable components, and frontend development in one workflow.</p>
      <p><a href="/craftroom">Explore the design workspace</a></p>
      <p><a href="/design-systems">Build and manage design systems</a></p>
      <p><a href="/gradient">Explore gradient tools</a></p>
      <p><a href="/login">Get started with Designers Room</a></p>
    </section>
  </main>`

const routes = [
  {
    path: '/',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    heading: 'Design Meets Engineering.',
    body: HOME_DESCRIPTION,
    ogImage: '/og/homepage.webp',
    ogImageAlt: HOME_IMAGE_ALT,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    jsonLd: homeJsonLd,
    htmlBody: homeBody,
    links: [
      { href: '/craftroom', label: 'Explore the design workspace' },
      { href: '/design-systems', label: 'Build and manage design systems' },
      { href: '/gradient', label: 'Explore gradient tools' },
      { href: '/login', label: 'Get started with Designers Room' },
    ],
  },
  {
    path: '/login',
    title: `Sign in — ${SITE_NAME}`,
    description: 'Sign in to Designers Room to save palettes, manage design systems, and continue your workflow.',
    heading: 'Sign in',
    body: 'Sign in to continue to Designers Room.',
    robots: 'noindex, nofollow',
    links: [{ href: '/', label: 'Back to Designers Room' }],
  },
  {
    path: '/craftroom',
    title: `Color System Builder — ${SITE_NAME}`,
    description: 'Build, preview, and export a complete color system in Designers Room.',
    ogImage: '/og/craftroom.webp',
    ogImageAlt: 'Designers Room Craftroom color system builder',
    heading: 'Craftroom',
    body: 'Open the Designers Room workspace to build your color system.',
    robots: 'noindex, nofollow',
    links: [{ href: '/', label: 'Back to Designers Room' }],
  },
  {
    path: '/design-systems',
    title: `My design systems — ${SITE_NAME}`,
    description: 'Open, share, and export the design systems you have saved in Designers Room.',
    heading: 'My design systems',
    body: 'Sign in to open your saved design systems.',
    robots: 'noindex, nofollow',
    links: [{ href: '/', label: 'Back to Designers Room' }],
  },
]

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

const template = await readFile('dist/index.html', 'utf8')

for (const route of routes) {
  const canonical = `${siteUrl}${route.path === '/' ? '/' : route.path}`
  const ogImage = route.ogImage ? `${siteUrl}${route.ogImage}` : `${siteUrl}/og/homepage.webp`
  const ogImageAlt = route.ogImageAlt ?? HOME_IMAGE_ALT
  const fallbackLinks = route.links.map((link) => `<a href="${link.href}">${escapeHtml(link.label)}</a>`).join(' · ')
  const fallback =
    route.htmlBody ??
    `<main><h1>${escapeHtml(route.heading)}</h1><p>${escapeHtml(route.body)}</p><nav>${fallbackLinks}</nav></main>`
  const jsonLd = JSON.stringify(
    route.jsonLd ?? {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: route.title,
      description: route.description,
      url: canonical,
      isPartOf: { '@id': `${siteUrl}/#website` },
      inLanguage: 'en-US',
    },
  )

  let html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(route.title)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${escapeHtml(route.description)}" />`)
    .replace(/<meta property="og:title"[^>]*\/>/, `<meta property="og:title" content="${escapeHtml(route.title)}" />`)
    .replace(/<meta\s+property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${escapeHtml(route.description)}" />`)
    .replace(/<meta property="og:image"[^>]*\/>/, `<meta property="og:image" content="${escapeHtml(ogImage)}" />`)
    .replace(/<meta name="twitter:card"[^>]*\/>/, `<meta name="twitter:card" content="summary_large_image" />`)
    .replace(/<meta name="twitter:title"[^>]*\/>/, `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`)
    .replace(/<meta\s+name="twitter:description"[\s\S]*?\/>/, `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`)
    .replace(/<meta name="twitter:image"[^>]*\/>/, `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`)
    .replace(/<link rel="canonical"[^>]*\/>/, `<link rel="canonical" href="${canonical}" />`)
    .replace(/<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/, `<script type="application/ld+json" data-seo-json-ld="true">${jsonLd}</script>`)
    .replace(/<div id="root">[\s\S]*?<\/div>/, `<div id="root">${fallback}</div>`)

  html = html.replace(/<meta\s+name="robots"[^>]*\/>\s*/g, '')
  html = html.replace(/<meta\s+property="og:image:alt"[^>]*\/>\s*/g, '')
  html = html.replace(/<meta\s+name="twitter:image:alt"[^>]*\/>\s*/g, '')
  html = html.replace(/<meta\s+property="og:url"[^>]*\/>\s*/g, '')
  html = html.replace(/<meta\s+property="og:locale"[^>]*\/>\s*/g, '')
  html = html.replace(
    '</head>',
    `    <meta name="robots" content="${route.robots ?? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'}" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image:alt" content="${escapeHtml(ogImageAlt)}" />
    <meta name="twitter:image:alt" content="${escapeHtml(ogImageAlt)}" />
  </head>`,
  )

  const outputPath = route.path === '/' ? join('dist', 'index.html') : join('dist', route.path, 'index.html')
  await mkdir(dirname(outputPath), { recursive: true })
  await writeFile(outputPath, html)
}
