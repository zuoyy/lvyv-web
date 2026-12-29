const retiredProductCode = 1005000000

export function productCatalogErrorStatus(error: unknown): 404 | 503 {
  const pending = [error]
  const seen = new Set<unknown>()
  const businessCodes: number[] = []
  let httpStatus: number | undefined
  let fallbackStatus: number | undefined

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
    const code = Number(value.code || body?.code || responseBody?.code)
    const originalStatus = Number(value.httpStatus || response?.status || value.status)
    const statusCode = Number(value.statusCode)

    if (Number.isFinite(originalStatus) && httpStatus === undefined) httpStatus = originalStatus
    if (Number.isFinite(statusCode) && fallbackStatus === undefined) fallbackStatus = statusCode
    if (Number.isFinite(code)) businessCodes.push(code)
    pending.push(value.cause, value.error, value.data, response, response?._data)
  }

  if (httpStatus !== undefined) {
    if (httpStatus === 404) return 404
    if (httpStatus >= 400) return 503
  } else if (fallbackStatus !== undefined) {
    if (fallbackStatus === 404) return 404
    if (fallbackStatus >= 400) return 503
  }

  if (businessCodes.includes(404) || businessCodes.includes(retiredProductCode)) return 404
  return 503
}
