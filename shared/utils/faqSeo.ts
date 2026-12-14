interface FaqEntry {
  categoryKey: string
  contentKey: string
  indexable?: boolean
  canonicalUrl?: string
}
export function faqPath(locale: string, entry: FaqEntry) {
  return `/${locale}/faq/${encodeURIComponent(entry.categoryKey)}/${encodeURIComponent(entry.contentKey)}`
}

export function faqIndexable(locale: string, entry: FaqEntry) {
  return !!entry.categoryKey && !!entry.contentKey && entry.indexable !== false &&
    (!entry.canonicalUrl || entry.canonicalUrl === 'https://www.lvyv.com' + faqPath(locale, entry))
}
