import type { APIRoute, GetStaticPaths } from 'astro'
import { publications } from '../../lib/data'
import { bibtex } from '../../lib/format'

export const getStaticPaths: GetStaticPaths = () => publications.map(publication => ({
  params: { id: publication.id },
  props: { publication },
}))

export const GET: APIRoute = ({ props }) => new Response(bibtex(props.publication), {
  headers: { 'Content-Type': 'application/x-bibtex; charset=utf-8' },
})
