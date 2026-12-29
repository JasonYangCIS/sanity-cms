// Point links that target the old Builder site at this site instead. Only those values are
// patched, so other edits made in the Studio are kept.
//   npx sanity exec scripts/relink.ts --with-user-token            (dry run)
//   npx sanity exec scripts/relink.ts --with-user-token -- --write
// Set SANITY_STUDIO_DATASET to run against another dataset.
import {getCliClient} from 'sanity/cli'

const OLD_ORIGIN = 'https://builder-nextjs-shopify-sandbox.vercel.app'
const write = process.argv.includes('--write')

type Link = {_key: string; url?: string; actionHref?: string}
type Post = {
  _id: string
  _rev: string
  canonicalUrl?: string
  cta?: {actionHref?: string}
  body?: Link[]
  citations?: Link[]
}

const isOld = (url?: string): url is string =>
  url === OLD_ORIGIN || Boolean(url?.startsWith(`${OLD_ORIGIN}/`))
const relative = (url: string) => url.slice(OLD_ORIGIN.length) || '/'

async function main() {
  const client = getCliClient({apiVersion: '2026-01-01'}).withConfig({
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
    perspective: 'raw',
  })
  const posts = await client.fetch<Post[]>(
    '*[_type == "post"]{_id, _rev, canonicalUrl, cta, body, citations}',
  )
  const transaction = client.transaction()
  let changed = 0

  for (const post of posts) {
    const set: Record<string, string> = {}
    // Without a canonical URL the site uses the post's own address.
    const unset = isOld(post.canonicalUrl) ? ['canonicalUrl'] : []
    if (isOld(post.cta?.actionHref)) set['cta.actionHref'] = relative(post.cta.actionHref)
    for (const block of post.body ?? []) {
      if (isOld(block.actionHref)) {
        set[`body[_key=="${block._key}"].actionHref`] = relative(block.actionHref)
      }
    }
    for (const citation of post.citations ?? []) {
      if (isOld(citation.url)) {
        set[`citations[_key=="${citation._key}"].url`] = relative(citation.url)
      }
    }
    const count = Object.keys(set).length + unset.length
    if (!count) continue
    changed += 1
    console.log(post._id, `${count} link(s)`)
    transaction.patch(post._id, (patch) => patch.ifRevisionId(post._rev).set(set).unset(unset))
  }

  if (write && changed) await transaction.commit()
  console.log(`${changed} post(s) ${write ? 'updated' : 'would change (dry run)'}`)
}

main()
