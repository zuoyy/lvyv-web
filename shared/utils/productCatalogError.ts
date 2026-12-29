const retiredProductCode = 1005000000

export function productCatalogErrorStatus(error: unknown): 404 | 503 {
  const pending = [error]
  const seen = new Set<unknown>()

  while (pending.length) {
    const current = pending.pop()
    if (!current || typeof current !== 'object' || seen.has(current)) continue
    seen.add(current)

    const value = current as Record<string, unknown>
    const response = value.response && typeof value.response === 'object'
      ? value.response as Record<string, unknown>
      : undefined
    const body = value.data && typeof value.data === 'object'
      ? value.data as Record<string, unknown>
      : undefined
    const responseBody = response?._data && typeof response._data === 'object'
      ? response._data as Record<string, unknown>
      : undefined
    const status = Number(value.statusCode || value.status || response?.status)
    const code = Number(value.code || body?.code || responseBody?.code)

    if (status === 404 || code === 404 || code === retiredProductCode) return 404
    pending.push(value.cause, value.error, value.data, response, response?._data)
  }

  return 503
}
