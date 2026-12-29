import {
  defineDocuments,
  defineLocations,
  type PresentationPluginOptions,
} from 'sanity/presentation'
import {BASE_LANGUAGE, LANGUAGES} from '../languages'

/** Keep in step with the routes in web/src/app. */
function path(language: string, href: string) {
  if (language === BASE_LANGUAGE) return href
  return href === '/' ? `/${language}` : `/${language}${href}`
}

const pageHref = (slug: string) => (slug === 'home' ? '/' : `/${slug}`)

/** A location for one language document. */
const translated = (href: (key: string) => string) =>
  defineLocations({
    select: {title: 'title', key: 'key', language: 'language'},
    resolve: (doc) => ({
      locations: doc?.key
        ? [{title: doc.title ?? doc.key, href: path(doc.language ?? BASE_LANGUAGE, href(doc.key))}]
        : [],
    }),
  })

const located = (keyPath: string, href: (key: string) => string) => ({
  ...translated(href),
  select: {title: 'title', key: keyPath, language: 'language'},
})

// Which document a previewed address is mainly about.
// The first match wins, so prefixed languages go first: "/:slug" would also match "/es".
const mainDocuments = [...LANGUAGES].reverse().flatMap(({id}) => {
  const inLanguage = `coalesce(language, "${BASE_LANGUAGE}") == "${id}"`
  return [
    {route: path(id, '/'), filter: `_type == "page" && slug.current == "home" && ${inLanguage}`},
    {
      route: path(id, '/blog/:slug'),
      filter: `_type == "post" && slug.current == $slug && ${inLanguage}`,
    },
    {
      route: path(id, '/products/:handle'),
      filter: `_type == "productPage" && handle == $handle && ${inLanguage}`,
    },
    {
      route: path(id, '/collections/:handle'),
      filter: `_type == "collectionPage" && handle == $handle && ${inLanguage}`,
    },
    {route: path(id, '/:slug'), filter: `_type == "page" && slug.current == $slug && ${inLanguage}`},
  ]
})

export const resolve: PresentationPluginOptions['resolve'] = {
  mainDocuments: defineDocuments(mainDocuments),
  locations: {
    post: located('slug.current', (slug) => `/blog/${slug}`),
    page: located('slug.current', pageHref),
    productPage: located('handle', (handle) => `/products/${handle}`),
    collectionPage: located('handle', (handle) => `/collections/${handle}`),
    // Shared by every language; shown on the English site.
    category: defineLocations({
      select: {title: 'title', slug: 'slug.current'},
      resolve: (doc) => ({
        locations: doc?.slug
          ? [{title: doc.title ?? doc.slug, href: `/blog/category/${doc.slug}`}]
          : [],
      }),
    }),
    author: defineLocations({message: 'Shown on their articles', tone: 'positive'}),
    audience: defineLocations({
      select: {title: 'title', key: 'slug.current'},
      resolve: (doc) => ({
        locations: doc?.key
          ? [
              {
                title: `Preview as ${doc.title}`,
                href: `/personalization?previewAudience=${doc.key}`,
              },
            ]
          : [],
      }),
    }),
  },
}
