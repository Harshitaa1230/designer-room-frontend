export type PageToken = number | 'ellipsis'

export function paginate(total: number, page: number, size: number, siblings = 1): PageToken[] {
  if (![total, page, size, siblings].every(Number.isInteger) || total < 0 || page < 1 || size < 1 || siblings < 0) throw new RangeError('Pagination inputs must be non-negative integers and page/size must be positive.')
  const pages = Math.ceil(total / size)
  if (!pages) return []
  const current = Math.min(page, pages)
  const left = Math.max(1, current - siblings), right = Math.min(pages, current + siblings)
  if (right - left + 1 >= pages - 2) return Array.from({ length: pages }, (_, index) => index + 1)
  const result: PageToken[] = []
  if (left > 2) result.push(1, 'ellipsis')
  else if (left === 2) result.push(1)
  for (let value = left; value <= right; value += 1) result.push(value)
  if (right < pages - 1) result.push('ellipsis', pages)
  else if (right === pages - 1) result.push(pages)
  return result
}
