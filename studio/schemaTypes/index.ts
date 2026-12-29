import {author} from './author'
import {callout, cta, dataTable} from './blocks'
import {category} from './category'
import {editorialProfile} from './editorialProfile'
import {post} from './post'
import {
  collectionPage,
  compareCardsSection,
  faqSection,
  productGridSection,
  productPage,
  selectedProductsSection,
} from './sections'

export const schemaTypes = [
  post,
  author,
  category,
  editorialProfile,
  productPage,
  collectionPage,
  productGridSection,
  selectedProductsSection,
  compareCardsSection,
  faqSection,
  callout,
  cta,
  dataTable,
]
