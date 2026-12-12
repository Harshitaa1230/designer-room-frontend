import { useEffect } from 'react'
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL } from '@/components/seo-data'

export { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL }

interface SeoProps {
  title: string
  description?: string
  noindex?: boolean
  type?: 'website' | 'article'
  ogImage?: string
  ogImageAlt?: string
  jsonLd?: Record<string, unknown>
}

function setMeta(name: string, content: string, attribute: 'name' | 'property' = 'name') {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, name)
    document.head.appendChild(element)
  }
  element.content = content
}

function removeMeta(name: string, attribute: 'name' | 'property' = 'name') {
  document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`)?.remove()
}

export function Seo({
  title,
  description = DEFAULT_DESCRIPTION,
  noindex = false,
  type = 'website',
  ogImage,
  ogImageAlt,
  jsonLd,
}: SeoProps) {
  useEffect(() => {
    const origin = window.location.origin || SITE_URL
    const canonicalUrl = `${origin}${window.location.pathname}`
    const absoluteOgImage = ogImage ? new URL(ogImage, origin).toString() : undefined
    const resolvedImageAlt = ogImageAlt ?? title

    document.title = title
    setMeta('description', description)
    setMeta(
      'robots',
      noindex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    )
    setMeta('author', SITE_NAME)
    setMeta('application-name', SITE_NAME)

    setMeta('og:site_name', SITE_NAME, 'property')
    setMeta('og:locale', 'en_US', 'property')
    setMeta('og:title', title, 'property')
    setMeta('og:description', description, 'property')
    setMeta('og:type', type, 'property')
    setMeta('og:url', canonicalUrl, 'property')

    setMeta('twitter:card', absoluteOgImage ? 'summary_large_image' : 'summary')
    setMeta('twitter:title', title)
    setMeta('twitter:description', description)

    if (absoluteOgImage) {
      setMeta('og:image', absoluteOgImage, 'property')
      setMeta('og:image:alt', resolvedImageAlt, 'property')
      setMeta('twitter:image', absoluteOgImage)
      setMeta('twitter:image:alt', resolvedImageAlt)
    } else {
      removeMeta('og:image', 'property')
      removeMeta('og:image:alt', 'property')
      removeMeta('twitter:image')
      removeMeta('twitter:image:alt')
    }

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = canonicalUrl

    const jsonLdText = jsonLd ? JSON.stringify(jsonLd) : null
    const scripts = Array.from(
      document.head.querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"]'),
    )
    const managed = scripts.find((s) => s.dataset.seoJsonLd === 'true') ?? scripts[0]

    if (jsonLdText) {
      const script = managed ?? document.createElement('script')
      script.type = 'application/ld+json'
      script.dataset.seoJsonLd = 'true'
      script.textContent = jsonLdText
      if (!script.parentNode) document.head.appendChild(script)
      for (const extra of scripts) {
        if (extra !== script) extra.remove()
      }
    } else if (managed) {
      managed.remove()
    }
  }, [description, jsonLd, noindex, ogImage, ogImageAlt, title, type])

  return null
}
