import {author} from './author'
import {callout, cta, dataTable} from './blocks'
import {category} from './category'
import {audience, personalizedSection} from './personalization'
import {editorialProfile} from './editorialProfile'
import {post} from './post'
import {
  collectionPage,
  compareCardsSection,
  faqSection,
  heroSection,
  page,
  productGridSection,
  productPage,
  richTextSection,
  selectedProductsSection,
  sigilForgeSection,
} from './sections'

export const schemaTypes = [
  post,
  author,
  category,
  editorialProfile,
  productPage,
  collectionPage,
  page,
  heroSection,
  richTextSection,
  sigilForgeSection,
  productGridSection,
  selectedProductsSection,
  compareCardsSection,
  faqSection,
  callout,
  cta,
  dataTable,
  audience,
  personalizedSection,
]
