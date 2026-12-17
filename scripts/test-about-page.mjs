import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'

const page = readFileSync('app/pages/about/index.vue', 'utf8')
const content = page.split('</template>')[0]
const styles = readFileSync('app/pages/about/design.css', 'utf8')
const footer = readFileSync('app/components/AboutDesignFooter.vue', 'utf8')
const home = readFileSync('app/pages/index.vue', 'utf8')
const newsletter = readFileSync('app/components/HomeFooterNewsletter.vue', 'utf8')
const layout = readFileSync('app/layouts/default.vue', 'utf8')

test('About page renders the approved design content and valid local image assets', () => {
  assert.match(content, /<main>/)
  assert.match(content, /We are a local Chinese team/)
  assert.match(content, /What we want to do/)
  assert.match(content, /From one sentence to a journey you can take/)
  assert.match(content, /Your language, from the first wish to the last mile/)
  const languageCard = content.match(/<div class="langs">([\s\S]*?)<\/div>/)?.[1]
  assert.ok(languageCard, 'Missing language labels')
  const languages = [...languageCard.matchAll(/<span lang="([^"]+)">([^<]+)<\/span>/g)].map(([, lang, label]) => ({ lang, label }))
  assert.deepEqual(languages, [
    { lang: 'zh', label: '中文' },
    { lang: 'en', label: 'English' },
    { lang: 'ja', label: '日本語' },
    { lang: 'ko', label: '한국어' },
    { lang: 'fr', label: 'Français' },
    { lang: 'de', label: 'Deutsch' },
    { lang: 'es', label: 'Español' },
    { lang: 'it', label: 'Italiano' },
    { lang: 'pt', label: 'Português' },
    { lang: 'ru', label: 'Русский' }
  ])
  assert.doesNotMatch(languageCard, /简体中文|繁體中文/)
  assert.match(styles, /\.about-design \.team-lang \.langs \[lang="ja"\]\{font-family:"Hiragino Sans"/)
  for (const [, src] of content.matchAll(/\bsrc="([^"]+)"/g)) {
    assert.ok(src.startsWith('/images/about/design/'), `Unexpected design image URL: ${src}`)
    assert.ok(existsSync(`public${src}`), `Missing local design image: ${src}`)
  }
  assert.doesNotMatch(content, /\.html|href="#/)
  assert.doesNotMatch(content, /Chat with a designer|chat-fab|showChat/)
  assert.doesNotMatch(styles, /chat-fab/)
  for (const [, target] of content.matchAll(/\b(?:href|to)="([^"]+)"/g)) {
    assert.match(target, /^(?:\/(?:encounters|cities|wish)(?:\?|$)|mailto:hello@lvyv\.com$)/, `Unexpected About content link: ${target}`)
  }
  assert.match(styles, /about-design \.hero/)
  assert.doesNotMatch(styles, /https?:\/\/fonts\.(?:googleapis|gstatic)\.com/)
})

test('About footer keeps site subscription, social, compliance, payment, and navigation links', () => {
  assert.match(layout, /<AboutDesignFooter v-if="isAboutPage"\s*\/>/)
  assert.match(layout, /<EncounterHomeFooter v-if="!hidesFooter && !isAboutPage"\s*\/>/)
  assert.match(footer, /<HomeFooterNewsletter\s*\/>/)
  assert.match(home, /<HomeFooterNewsletter\s*\/>/)
  assert.match(newsletter, /useNewsletterSubscription\(\)/)
  assert.equal([...newsletter.matchAll(/aria-label="(Facebook|Pinterest|Instagram|Twitter|TikTok|Reddit)"/g)].length, 6)
  for (const route of ['/cities', '/encounters', '/wish', '/about', '/en/faq/', '/terms', '/intellectual-property-rights']) {
    assert.ok(footer.includes(`to="${route}"`), `Missing footer route ${route}`)
  }
  for (const resource of ['/images/common/yyzz-48.webp', '/images/common/gongan.webp', '/images/payment/visa.webp', '/images/payment/mastercard.webp', '/images/payment/maestro.webp', '/images/payment/discover.webp', '/images/payment/diners-club.webp']) {
    assert.ok(footer.includes(resource), `Missing compliance or payment image ${resource}`)
    assert.ok(existsSync(`public${resource}`), `Missing local image ${resource}`)
  }
  assert.match(page, /image: '\/images\/about\/design\/about-hero\.webp'/)
  assert.match(page, /useLvyvSeo\(/)
  assert.match(page, /webPageJsonLd\(/)
})
