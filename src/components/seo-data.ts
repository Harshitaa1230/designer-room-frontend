export const SITE_URL = 'https://designersroom.anviklabs.site'
export const SITE_NAME = 'Designers Room'
export const PARENT_COMPANY_NAME = 'Anvik Labs'
export const DEFAULT_DESCRIPTION =
  'Designers Room brings designers and developers together to build design systems, create reusable UI components and generate React and Tailwind CSS code in one integrated workspace.'

export const HOME_TITLE = 'Designers Room — Design Engineering Platform'
export const HOME_DESCRIPTION = DEFAULT_DESCRIPTION
export const HOME_OG_IMAGE = '/og/homepage.webp'
export const HOME_OG_IMAGE_ALT =
  'Designers Room design engineering platform for design systems and React and Tailwind CSS workflows'

export const OFFICIAL_BRAND_DEFINITION =
  'Designers Room is a Design Engineering platform by Anvik Labs that brings designers and developers together to build design systems, create reusable UI components and connect design workflows with frontend development.'

export const organizationJsonLd = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: SITE_URL,
  description: OFFICIAL_BRAND_DEFINITION,
  logo: {
    '@type': 'ImageObject',
    url: `${SITE_URL}/favicon.svg`,
  },
  parentOrganization: {
    '@type': 'Organization',
    name: PARENT_COMPANY_NAME,
  },
}

export const websiteJsonLd = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  description: OFFICIAL_BRAND_DEFINITION,
  publisher: { '@id': `${SITE_URL}/#organization` },
  inLanguage: 'en-US',
}

export function homepageJsonLd(canonicalUrl: string = `${SITE_URL}/`) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organizationJsonLd,
      websiteJsonLd,
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: HOME_TITLE,
        description: HOME_DESCRIPTION,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#organization` },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: `${SITE_URL}${HOME_OG_IMAGE}`,
        },
        inLanguage: 'en-US',
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${SITE_URL}/#product`,
        name: SITE_NAME,
        applicationCategory: 'DesignApplication',
        operatingSystem: 'Web',
        description: OFFICIAL_BRAND_DEFINITION,
        url: SITE_URL,
        publisher: { '@id': `${SITE_URL}/#organization` },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
    ],
  }
}
