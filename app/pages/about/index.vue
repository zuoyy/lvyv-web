<template>
  <div ref="aboutPage" class="about-design" :class="{ 'is-enhanced': observeReveals }">
    <main>
  <!-- ============ 1. HERO ============ -->
  <section class="hero" id="top">
    <div class="hero-media"><img src="/images/about/design/about-hero.webp" alt="Misty sandstone peaks rising through a sea of clouds in Zhangjiajie"></div>
    <div class="container">
      <div class="hero-inner">
        <span class="eyebrow">About LVYV</span>
        <h1>We are a local Chinese team, turning your trip to China into <em>encounters worth remembering.</em></h1>
        <p class="hero-lede">A China-based inbound travel and destination services company serving clients worldwide. We began with an encounter — from personalized journeys and premium travel experiences to niche local signature experiences, healthcare coordination and everyday local support, so that accidental discoveries no longer depend on luck.</p>
      </div>
    </div>
  </section>

  <!-- ============ 2. WHY WE EXIST ============ -->
  <section class="why" id="why">
    <div class="container">
      <div class="head-split reveal">
        <div>
          <span class="eyebrow">Why Lvyu exists</span>
          <h2 class="sec-title">We all love to travel.</h2>
        </div>
        <div class="side">
          <p class="sec-lead">The reason is nothing grand: travel lets us meet different people. People from different countries, carrying their own lives, their own troubles and joys, sit down on the same bench as us, at the same table — people whose paths would never cross ours in a lifetime, and yet in a single evening we understand each other.</p>
          <p class="sec-lead">The two people below are exactly whom we met this way, on the road. Their stories, we still tell each other to this day.</p>
        </div>
      </div>

      <div class="story-grid">
        <!-- Arthur -->
        <article class="story reveal">
          <div class="story-media">
            <img src="/images/about/design/why-01.webp" alt="A hand carving a stone seal, warm wood tones">
          </div>
          <div class="story-body">
            <span class="story-num">one</span>
            <h3>Arthur's <em>"bad knee and good mood."</em></h3>
            <p>One spring, in a park beside a hospital, we shared a bench with Arthur, a 64-year-old Englishman. He was three days past knee surgery in China; his daughter had gone to collect his medication, leaving him alone in the sun.</p>
            <p>He pointed at the old people doing tai chi in the square and told us: for the first two weeks of his stay, his world had been exactly the size of one hospital bed. That morning, unable to lie still a moment longer, he slipped out of the ward behind the nurses' backs and wandered, step by step, into this park. He stood at the edge of the crowd and watched the old people push hands for a whole morning; then, unable to help himself, he joined in and imitated them — every movement wrong, the whole square laughing. And laughing, he suddenly realized: for the first time in two weeks, he had forgotten his knee.</p>
            <p class="quote">"I came to China to fix my knee," he said. "But this morning, for the first time, my knee forgot me. This <b>'Chinese exercise'</b> of yours works better than physiotherapy."</p>
            <p>We laughed with him. But on the way back to our place, we couldn't laugh anymore: his best morning of the entire trip had been bought with "couldn't lie still" and "slipped out." If he hadn't slipped out that day, if there hadn't been this group of tai chi old people in the park, his two weeks in China would have been nothing but the corridor between ward and CT room. Between the consulting room and the hotel, those twenty-odd days of "life" — no one looks after them; no one even thinks to ask: besides the illness, wouldn't you like to see this city?</p>
          </div>
        </article>

        <!-- Sofía -->
        <article class="story reveal">
          <div class="story-media">
            <img src="/images/about/design/why-04.webp" alt="Two women in hanfu walking through a lantern-lit cultural street">
          </div>
          <div class="story-body">
            <span class="story-num">two</span>
            <h3>The bus <em>Sofía got wrong.</em></h3>
            <p>One summer evening, in a hostel, Sofía, a 29-year-old Spanish woman, sat across from us flipping through her phone, photos faster and faster: that day she had taken the wrong bus, gotten off at an unknown stop, and stumbled into a market — sheep, spices, an old man pressing a pomegranate into her hand.</p>
            <p class="quote">"The best day of my whole trip," she looked up and said, "was a <b>mistake</b>."</p>
            <p>That night she made us laugh, and she also stung us a little: eleven days in China, and the best one was the day she took the wrong bus. The other ten? Sights from the guidebook, poses for photos, menus with pictures. Between the real China and her there was always a pane of glass — visible, but unopenable.</p>
          </div>
        </article>
      </div>

      <div class="story-summary reveal">
        <span class="story-num">and so</span>
        <h3>What we want to do <em>grew out of these two evenings.</em></h3>
        <p>Arthur's tai chi morning, Sofía's wrong bus — neither was arranged by anyone; they were handed over by luck. But luck doesn't come every time.</p>
        <p>What we want is to make sure mornings like that don't have to be bought with "slipping out," that panes of glass like that get pushed open by someone: to catch every stretch of life between the consulting room and the hotel, between the guidebook and the mouth of the alley; to push open every door that should be opened, for everyone who crosses mountains and seas to come.</p>
        <p>This is what Lvyu wants to do — and where Lvyu comes from.</p>
      </div>

      <!-- Why the name -->
      <div class="name-band reveal">
        <div>
          <h3>Why the name <em>"Lvyu"?</em></h3>
          <p class="sec-lead" style="font-size:.92rem">We have always believed: the meaning of travel is not in the photo album, but in the encounters you never planned for. What Lvyu wants to do is just one thing — make these encounters happen.</p>
        </div>
        <ul class="nm">
          <li>
            <span class="cn">旅</span>
            <span class="en"><b>Lv</b> is the journey — the road you take across mountains and seas to China.</span>
          </li>
          <li>
            <span class="cn">遇</span>
            <span class="en"><b>Yu</b> is the encounter — the people you meet along the way, the flavors you taste, the moments that leave you a little bit different.</span>
          </li>
        </ul>
      </div>
    </div>
  </section>

  <!-- ============ 3. WHAT WE DO ============ -->
  <section class="svc" id="services">
    <div class="container">
      <div class="head-center reveal">
        <span class="eyebrow">What we do</span>
        <h2 class="sec-title">You bring the curiosity.<br>We bring the rest.</h2>
      </div>

      <div class="svc-grid">
        <article class="svc-card reveal">
          <div class="svc-card-media"><img src="/images/about/design/why-01.webp" alt="Local experiences"></div>
          <div class="svc-card-body">
            <span class="svc-card-tag"><i></i>Local experiences · Beijing · Xi'an</span>
            <h3>Hands-on, not watching</h3>
            <p>Gongfu tea, dumplings, tai chi at dawn, calligraphy, herbal markets, hanfu walks. We don't take you to watch — we put it in your hands.</p>
            <NuxtLink class="link-arrow" to="/encounters?category=local">Explore local experiences<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h14"></path><path d="M12.5 6.5L18 12l-5.5 5.5"></path></svg></NuxtLink>
          </div>
        </article>

        <article class="svc-card reveal">
          <div class="svc-card-media"><img src="/images/about/design/svc-care.webp" alt="Health and care"></div>
          <div class="svc-card-body">
            <span class="svc-card-tag"><i></i>Health &amp; care · Beijing · Xi'an</span>
            <h3>Care we'd trust our family with</h3>
            <p>Clinics and hospitals we send our own family to. We coordinate appointments, communication and travel arrangements around your healthcare needs; treatment is provided by licensed institutions — we do not diagnose or treat.</p>
            <NuxtLink class="link-arrow" to="/encounters?category=health">See health services<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h14"></path><path d="M12.5 6.5L18 12l-5.5 5.5"></path></svg></NuxtLink>
          </div>
        </article>

        <article class="svc-card reveal">
          <div class="svc-card-media"><img src="/images/about/design/svc-travel.webp" alt="Travel services"></div>
          <div class="svc-card-body">
            <span class="svc-card-tag"><i></i>Travel services · nationwide</span>
            <h3>Door to door, in your language</h3>
            <p>From the moment you land: China SIM, flights &amp; hotels, airport pickup, private charter, local guides, dedicated concierge.</p>
            <NuxtLink class="link-arrow" to="/encounters?category=travel">See travel services<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h14"></path><path d="M12.5 6.5L18 12l-5.5 5.5"></path></svg></NuxtLink>
          </div>
        </article>

        <article class="svc-card reveal">
          <div class="svc-card-media"><img src="/images/about/design/hero-xian.webp" alt="China itineraries"></div>
          <div class="svc-card-body">
            <span class="svc-card-tag"><i></i>China itineraries · nationwide</span>
            <h3>Ready-made, or made for you</h3>
            <p>We keep a set of ready-made standard travel routes — private guide, small group, no shopping stops. Book one as it is, or fold it into a wish and tailor it.</p>
            <NuxtLink class="link-arrow" to="/cities">View all itineraries<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h14"></path><path d="M12.5 6.5L18 12l-5.5 5.5"></path></svg></NuxtLink>
          </div>
        </article>
      </div>

      <p class="svc-note reveal">Every service can be booked on its own — or folded into a single wish.</p>
    </div>
  </section>

  <!-- ============ 4. HOW IT WORKS ============ -->
  <section class="how" id="how">
    <div class="container">
      <div class="head-center reveal">
        <span class="eyebrow">How it works</span>
        <h2 class="sec-title">From one sentence to a journey you can take.</h2>
      </div>

      <div class="how-grid">
        <article class="step reveal">
          <span class="step-num">01</span>
          <h3>Write it down</h3>
          <p>In your own words, as short as you like.</p>
          <span class="dur">about 1 min</span>
        </article>
        <article class="step reveal">
          <span class="step-num">02</span>
          <h3>A person reads it</h3>
          <p>Not a support queue — the person who'll build your plan.</p>
          <span class="dur">within 24 h · weekdays</span>
        </article>
        <article class="step reveal">
          <span class="step-num">03</span>
          <h3>Work it out by email</h3>
          <p>What you want, what you don't, what you can spend.</p>
          <span class="dur">a few emails</span>
        </article>
        <article class="step reveal">
          <span class="step-num">04</span>
          <h3>Plan and quote</h3>
          <p>One page: each day, the cost, what's not included. You pay only after you confirm.</p>
          <span class="dur">2–3 days</span>
        </article>
        <article class="step reveal">
          <span class="step-num">05</span>
          <h3>The day you land</h3>
          <p>Pickup, bookings, someone with you; if plans change, the same person handles it.</p>
          <span class="dur">throughout</span>
        </article>
      </div>
    </div>
  </section>

  <!-- ============ 5. SERVICE STANDARD ============ -->
  <section class="std" id="standard">
    <div class="container">
      <div class="head-center reveal">
        <span class="eyebrow">Our service standard</span>
        <h2 class="sec-title">It's the little things that make the difference.</h2>
        <p class="sec-lead">Our service philosophy is reflected in the details — how we communicate, how we prepare, and how we care for your individual needs.</p>
      </div>

      <div class="principles">
        <div class="prin reveal"><h4>Clarity</h4><p>Included, extra costs and booking conditions before you confirm.</p></div>
        <div class="prin reveal"><h4>Safety</h4><p>Safety first — before schedules and convenience.</p></div>
        <div class="prin reveal"><h4>Comfort</h4><p>Your pace, your temperature, your interaction preferences.</p></div>
        <div class="prin reveal"><h4>Professionalism</h4><p>Punctual, prepared, no compulsory shopping.</p></div>
        <div class="prin reveal"><h4>Respect</h4><p>Your culture, personal space, and privacy.</p></div>
        <div class="prin reveal"><h4>Accountability</h4><p>A clear point of contact and follow-up.</p></div>
      </div>

      <div class="promises">
        <div class="promise reveal"><h4>Free to wish</h4><p>You pay only after you approve the plan.</p></div>
        <div class="promise reveal"><h4>One designer</h4><p>The same person reads it, designs it, answers you.</p></div>
        <div class="promise reveal"><h4>24-hour reply</h4><p>Weekday wishes, answered by a human.</p></div>
        <div class="promise reveal"><h4>No shopping stops</h4><p>Our routes don't live on commissions.</p></div>
      </div>

      <div class="std-note reveal">
        <span class="t">Dedicated concierge</span>
        <span>Your dedicated concierge responds to you in real time, <b>8:00–20:00</b>.</span>
      </div>
    </div>
  </section>

  <!-- ============ 6. TEAM ============ -->
  <section class="team" id="team">
    <div class="container">
      <div class="head-center reveal">
        <span class="eyebrow">Our team</span>
        <h2 class="sec-title">Not a platform — a group of people.</h2>
        <p class="sec-lead">Around ten core members, doing seven kinds of work. We are all local Chinese — but language has never been a wall between us.</p>
      </div>

      <div class="team-grid">
        <div class="team-card reveal"><span class="ti">route</span><div><h3>Route design experts</h3><p>Turning "I want to see China" into an itinerary that actually walks — day by day, step by step.</p></div></div>
        <div class="team-card reveal"><span class="ti">product</span><div><h3>Product</h3><p>Deciding what belongs on the page and what doesn't, so that everything you see is useful.</p></div></div>
        <div class="team-card reveal"><span class="ti">design</span><div><h3>Design</h3><p>Putting warmth into the screen, so that before you set off, you already feel a little more at ease.</p></div></div>
        <div class="team-card reveal"><span class="ti">engineering</span><div><h3>Engineering</h3><p>Building systems and tools steady enough that no request ever falls through.</p></div></div>
        <div class="team-card reveal"><span class="ti">liaison</span><div><h3>Business liaison</h3><p>Knocking on doors one by one — hospitals, car fleets, hotels, and those little shops hidden in the alleys.</p></div></div>
        <div class="team-card reveal"><span class="ti">hosts</span><div><h3>Local hosts</h3><p>The ones who meet you at the airport and walk beside you.</p></div></div>
        <div class="team-card span reveal"><span class="ti">concierge</span><div><h3>Dedicated concierges</h3><p>From your first message to your safe return home, the same person all the way.</p></div></div>
      </div>

      <div class="team-lang reveal">
        <h3>Your language, from the first wish to the last mile.</h3>
        <div class="langs">
          <span lang="en">English</span><span lang="fr">Français</span><span lang="de">Deutsch</span><span lang="es">Español</span><span lang="it">Italiano</span><span lang="pt">Português</span><span lang="ru">Русский</span><span lang="ja">日本語</span><span lang="ko">한국어</span><span lang="zh">中文</span>
        </div>
        <p>You write your wish in whatever language you like — we reply in the same one. And one more thing: <b>the person who replies to you is the same person who designs your plan.</b></p>
      </div>
    </div>
  </section>

  <!-- ============ 7. CTA ============ -->
  <section class="cta" id="wish">
    <div class="container cta-inner">
      <h2>Write us your <em>wish.</em></h2>
      <p>How do you want your trip to China to feel — whether it's already on our list or not — it all starts with telling us. One message is enough; we'll take care of the rest.</p>
      <NuxtLink class="btn" to="/wish">Start your wish<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h14"></path><path d="M12.5 6.5L18 12l-5.5 5.5"></path></svg></NuxtLink>
    </div>
  </section>
    </main>
    <a v-if="showChat" class="chat-fab show" href="mailto:hello@lvyv.com" aria-label="Chat with a designer">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 01-8.5 8.5 8.9 8.9 0 01-3.7-.8L3 21l1.8-5.4A8.4 8.4 0 0112 3a8.4 8.4 0 019 8.5z" /></svg>
      <span>Chat with a designer</span>
    </a>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import './design.css'

const aboutPage = ref<HTMLElement | null>(null)
const observeReveals = ref(false)
const showChat = ref(false)
let revealObserver: IntersectionObserver | undefined
const title = 'About LVYV — A local Chinese team'
const description = 'LVYV is a China-based inbound travel and destination services company. We began with an encounter — turning your trip to China into encounters worth remembering.'

useLvyvSeo({
  title,
  description,
  path: '/about',
  image: '/images/about/design/about-hero.webp',
  imageAlt: 'Misty sandstone peaks rising through a sea of clouds in Zhangjiajie',
  jsonLd: [
    webPageJsonLd(title, description, '/about'),
    breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' }
    ])
  ]
})

const syncChatVisibility = () => { showChat.value = window.scrollY > 620 }

onMounted(() => {
  window.addEventListener('scroll', syncChatVisibility, { passive: true })
  syncChatVisibility()
  if (!('IntersectionObserver' in window)) return

  observeReveals.value = true
  revealObserver = new IntersectionObserver((entries, observer) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue
      target.classList.add('in')
      observer.unobserve(target)
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
  aboutPage.value?.querySelectorAll('.reveal').forEach(element => revealObserver?.observe(element))
})

onUnmounted(() => {
  window.removeEventListener('scroll', syncChatVisibility)
  revealObserver?.disconnect()
})
</script>
