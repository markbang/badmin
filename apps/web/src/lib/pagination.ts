export type PaginationItem = number | 'ellipsis'

const EDGE_PAGE_COUNT = 1
const SIBLING_PAGE_COUNT = 1

export function buildPaginationItems(page: number, totalPages: number) {
  const pages = new Set<number>()

  for (let value = 1; value <= Math.min(EDGE_PAGE_COUNT, totalPages); value += 1) {
    pages.add(value)
  }

  for (
    let value = Math.max(1, page - SIBLING_PAGE_COUNT);
    value <= Math.min(totalPages, page + SIBLING_PAGE_COUNT);
    value += 1
  ) {
    pages.add(value)
  }

  for (
    let value = Math.max(1, totalPages - EDGE_PAGE_COUNT + 1);
    value <= totalPages;
    value += 1
  ) {
    pages.add(value)
  }

  const sortedPages = [...pages].sort((left, right) => left - right)
  const items: PaginationItem[] = []

  for (const currentPage of sortedPages) {
    const previousPage = items.at(-1)

    if (typeof previousPage === 'number' && currentPage - previousPage > 1) {
      items.push('ellipsis')
    }

    items.push(currentPage)
  }

  return items
}
