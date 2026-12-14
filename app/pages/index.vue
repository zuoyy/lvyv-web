<template>
  <div class="home-page" :class="{ 'has-reveal': revealReady }">
    <main>
      <!-- ============ 1. HERO ============ -->
      <section
        id="hero"
        class="hero"
        :class="{ 'is-paused': heroPaused }"
        aria-roledescription="carousel"
        aria-label="LVYV introduction"
        @mouseenter="pauseHero"
        @mouseleave="resumeHero"
        @touchstart.passive="onHeroTouchStart"
        @touchend.passive="onHeroTouchEnd"
      >
        <article
          v-for="(slide, index) in heroSlides"
          :key="slide.id"
          class="slide"
          :class="[slide.variantClass, { 'is-active': activeSlide === index }]"
          :aria-hidden="activeSlide === index ? 'false' : 'true'"
        >
          <div class="slide-media">
            <img
              :src="slide.image"
              :alt="slide.alt"
              :width="slide.width"
              :height="slide.height"
              :style="slide.objectPosition ? { objectPosition: slide.objectPosition } : undefined"
              loading="eager"
              :fetchpriority="index === 0 ? 'high' : 'low'"
              decoding="async"
            >
          </div>
          <div class="home-container slide-inner">
            <h1 v-if="index === 0" class="slide-heading">
              {{ slide.headingPrefix }}<span class="hw">{{ slide.headingHighlight }}</span>{{ slide.headingSuffix }}
            </h1>
            <h2 v-else class="slide-heading">
              {{ slide.headingPrefix }}<span class="hw">{{ slide.headingHighlight }}</span>{{ slide.headingSuffix }}
            </h2>
            <p class="slide-copy">{{ slide.copy }}</p>
            <p class="slide-lede" :style="slide.ledeMaxWidth ? { maxWidth: slide.ledeMaxWidth } : undefined">
              {{ slide.lede }}
            </p>
            <div class="slide-actions">
              <a
                class="btn btn-lime"
                :href="`#${slide.ctaTarget}`"
                :tabindex="activeSlide === index ? undefined : -1"
                @click.prevent="scrollToHeroTarget(slide.ctaTarget)"
              >
                {{ slide.ctaLabel }}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M4 12h14" />
                  <path d="M12.5 6.5L18 12l-5.5 5.5" />
                </svg>
              </a>
            </div>
          </div>
        </article>

        <div class="hero-dots" role="tablist" aria-label="Slides">
          <button
            v-for="(slide, index) in heroSlides"
            :key="slide.id"
            type="button"
            class="hero-dot"
            :class="{ 'is-active': activeSlide === index }"
            role="tab"
            :aria-selected="activeSlide === index ? 'true' : 'false'"
            :aria-label="`Slide ${index + 1}`"
            @click="goSlide(index)"
          >
            <i />
          </button>
        </div>
      </section>

      <!-- ============ CITY TICKER ============ -->
      <div class="ticker" aria-hidden="true">
        <div class="ticker-track">
          <div v-for="copy in 2" :key="copy" class="ticker-group">
            <template v-for="city in tickerCities" :key="`${copy}-${city}`">
              <span>{{ city }}</span>
              <em aria-hidden="true">
                <svg viewBox="0 0 16 16" role="presentation">
                  <rect x=".7" y=".7" width="14.6" height="14.6" rx="1.1" fill="currentColor" />
                  <text x="8" y="11.7" text-anchor="middle" font-size="10.6" fill="#fff" font-family="Songti SC,STSong,'Noto Serif SC',serif">遇</text>
                </svg>
              </em>
            </template>
          </div>
        </div>
      </div>

      <!-- ============ 2. SERVICES ============ -->
      <section id="services" class="services" tabindex="-1">
        <div class="home-container">
          <div class="jx-head reveal" :class="{ in: revealed['jx-head'] }" data-reveal="jx-head">
            <div>
              <span class="eyebrow">Our services</span>
              <h2 class="sec-title sec-title--wide">
                You bring the curiosity.<br>We bring <span class="hl">the rest</span>.
              </h2>
            </div>
            <div class="jx-controls">
              <div class="jx-tabs" role="tablist" aria-label="Service categories">
                <button
                  v-for="(panel, index) in servicePanels"
                  :key="panel.id"
                  type="button"
                  class="jx-tab"
                  :class="{ 'is-active': activeService === index }"
                  role="tab"
                  :aria-selected="activeService === index ? 'true' : 'false'"
                  :aria-controls="panel.id"
                  @click="selectService(index)"
                >
                  {{ panel.tabLabel }}
                </button>
                <NuxtLink class="jx-all" to="/encounters">
                  View all
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </NuxtLink>
              </div>
            </div>
          </div>

          <div
            ref="svcCardRef"
            class="jx-card reveal"
            :class="{ in: revealed['jx-card'] }"
            data-reveal="jx-card"
            @mouseenter="pauseServiceCycle"
            @mouseleave="resumeServiceCycle"
          >
            <article
              v-for="(panel, index) in servicePanels"
              :id="panel.id"
              :key="panel.id"
              class="jx-panel"
              :class="{ 'is-active': activeService === index }"
              role="tabpanel"
            >
              <figure class="jx-media">
                <img
                  :src="panel.image"
                  :alt="panel.imageAlt"
                  :width="panel.width"
                  :height="panel.height"
                  loading="eager"
                  decoding="async"
                >
                <figcaption class="jx-caption">
                  <h3>{{ panel.title }}</h3>
                  <p>{{ panel.subtitle }}</p>
                </figcaption>
              </figure>
              <aside class="jx-aside">
                <span class="jx-label">Top services</span>
                <ul>
                  <li v-for="item in panel.items" :key="item.label">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <template v-for="(shape, sIdx) in item.shapes" :key="sIdx">
                        <path v-if="shape.tag === 'path'" :d="shape.d" :stroke-dasharray="shape.dash" />
                        <circle v-else-if="shape.tag === 'circle'" :cx="shape.cx" :cy="shape.cy" :r="shape.r" />
                        <rect v-else-if="shape.tag === 'rect'" :x="shape.x" :y="shape.y" :width="shape.width" :height="shape.height" :rx="shape.rx" />
                      </template>
                    </svg>
                    {{ item.label }}
                  </li>
                </ul>
                <NuxtLink class="jx-btn" :to="`/encounters?category=${panel.category}#list`">
                  {{ panel.ctaLabel }}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </NuxtLink>
                <span class="jx-meta">{{ panel.meta }}</span>
              </aside>
            </article>
          </div>

          <p class="svc-note">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v.01M11 12h1v4h1" />
            </svg>
            Every service can be booked on its own — or folded into a single wish.
          </p>

          <div class="routes reveal" :class="{ in: revealed['routes'] }" data-reveal="routes">
            <div class="rt-head">
              <h3>Start your journey now</h3>
              <p>The routes we run most often — private guide, small group, no shopping stops.</p>
              <NuxtLink class="rt-all" to="/encounters">
                View all China itineraries
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </NuxtLink>
            </div>
            <div class="rt-wrap">
              <div ref="rtTrackRef" class="rt-track" @scroll.passive="updateRoutesNav">
                <article v-for="routeCard in routeCards" :key="routeCard.activityCode" class="rt-card">
                  <img
                    :src="routeCard.image"
                    :alt="routeCard.alt"
                    width="760"
                    height="1013"
                    loading="lazy"
                    decoding="async"
                  >
                  <span class="rt-badge">{{ routeCard.duration }}</span>
                  <div class="rt-body">
                    <h4>{{ routeCard.city }}</h4>
                    <b class="rt-route">{{ routeCard.title }}</b>
                    <span v-if="routeCard.price">{{ routeCard.price }}</span>
                    <a class="rt-btn" :href="routeCard.href">Explore trip</a>
                  </div>
                </article>
              </div>
              <button
                type="button"
                class="rt-nav prev"
                :disabled="rtPrevDisabled"
                aria-label="Previous routes"
                @click="scrollRoutes(-440)"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M15 6l-6 6 6 6" />
                </svg>
              </button>
              <button
                type="button"
                class="rt-nav next"
                :disabled="rtNextDisabled"
                aria-label="Next routes"
                @click="scrollRoutes(440)"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- ============ 3. WISH ============ -->
      <section id="wish" class="wish" tabindex="-1">
        <div class="wish-band">
          <div class="home-container">
            <div class="head-center reveal" :class="{ in: revealed['wish-head'] }" data-reveal="wish-head">
              <span class="eyebrow">How it works</span>
              <h2 class="sec-title sec-title--wide">
                From one sentence to<br><span class="hl">a journey you can take</span>
              </h2>
              <p class="sec-lead">No forty-field forms. One sentence, then a real person builds it — and you see every step.</p>
            </div>

            <div class="flow reveal" :class="{ in: revealed['wish-flow'] }" data-reveal="wish-flow">
              <article v-for="step in flowSteps" :key="step.num" class="flow-step">
                <span class="flow-num">{{ step.num }}</span>
                <h3>{{ step.title }}</h3>
                <p>{{ step.copy }}</p>
                <em>{{ step.badge }}</em>
              </article>
            </div>

            <div class="flow-cta reveal" :class="{ in: revealed['wish-cta'] }" data-reveal="wish-cta">
              <NuxtLink class="flow-btn" to="/wish">
                Start your wish
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </NuxtLink>
            </div>
          </div>
        </div>

        <div class="home-container wish-rest">
          <div class="belief reveal" :class="{ in: revealed['belief'] }" data-reveal="belief">
            <p class="belief-quote">“A journey should begin with a <em>feeling</em>,<br>not with a form.”</p>
            <div class="belief-grid">
              <article v-for="card in beliefCards" :key="card.title">
                <h3>{{ card.title }}</h3>
                <p>{{ card.copy }}</p>
              </article>
            </div>
          </div>

          <div class="example reveal" :class="{ in: revealed['example'] }" data-reveal="example">
            <span class="ex-head">A real wish, twenty-four hours later</span>

            <div class="ex-visual">
              <figure class="ex-photo">
                <img
                  src="/images/home/wish-terracotta.webp"
                  alt="A family making terracotta warriors with a local host at the HAN workshop in Xi’an"
                  width="1200"
                  height="900"
                  loading="lazy"
                  decoding="async"
                >
                <figcaption>HAN Terracotta Workshop · Xi’an</figcaption>
              </figure>
              <div class="wish-note">
                <p class="wish-quote">“I want to come to Xi’an — and make a terracotta warrior with my own hands.”</p>
                <div class="wish-meta">
                  <span>Wish <b>#291</b></span>
                  <span>Amelia · Australia</span>
                  <span>Received <b>14:32</b></span>
                </div>
              </div>
            </div>

            <div class="ex-arrow">
              <span class="circle">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
              <span>24 h later</span>
            </div>

            <div class="plan">
              <div class="plan-head">
                <h4>Day 2 · Xi’an</h4>
                <span>3 hours, private</span>
              </div>
              <div class="plan-row">
                <span class="plan-time">09:10</span>
                <span><b>Ms. Yang meets you at the workshop</b><i>Clay on the table before you sit down.</i></span>
              </div>
              <div class="plan-row">
                <span class="plan-time">09:40</span>
                <span><b>Press, trim, stand him up</b><i>Two warriors each — the moulds are 2,000 years old.</i></span>
              </div>
              <div class="plan-row">
                <span class="plan-time">11:20</span>
                <span><b>Paint the armour, pack the kiln</b><i>Yours is fired and shipped home.</i></span>
              </div>
              <div class="plan-foot">¥480 per person · English host · no shopping stops</div>
            </div>
          </div>

          <div class="assure reveal" :class="{ in: revealed['assure'] }" data-reveal="assure">
            <div v-for="item in assurances" :key="item.title">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M20 6L9 17l-5-5" />
              </svg>
              <span><b>{{ item.title }}</b><span>{{ item.copy }}</span></span>
            </div>
          </div>
        </div>
      </section>

      <!-- ============ 4. THREE KINDS OF SERVICE ============ -->
      <section id="catalog" class="kinds" tabindex="-1">
        <div class="home-container">
          <div class="kinds-head reveal" :class="{ in: revealed['kinds-head'] }" data-reveal="kinds-head">
            <span class="eyebrow">What you can book</span>
            <h2>Three kinds of services.<br>Each one booked <em>on its own</em>.</h2>
            <p>Seven of each, priced one by one — book a single piece of the trip, or fold all of it into one wish.</p>
          </div>

          <div class="kinds-grid">
            <article
              v-for="(kind, index) in serviceKinds"
              :key="kind.letter"
              class="kinds-item reveal"
              :class="{ in: revealed[`kind-${index}`] }"
              :data-reveal="`kind-${index}`"
            >
              <figure>
                <img
                  :src="kind.image"
                  :alt="kind.alt"
                  :width="kind.width"
                  :height="kind.height"
                  :style="kind.imageFilter ? { filter: kind.imageFilter } : undefined"
                  loading="lazy"
                  decoding="async"
                >
              </figure>
              <span class="kinds-letter">{{ kind.letter }}</span>
              <h3>{{ kind.title }}</h3>
              <span class="kinds-sub">{{ kind.sub }}</span>
              <p>{{ kind.copy }}</p>
              <div class="kinds-foot">
                <span class="kinds-pill">{{ kind.pill }}</span>
                <b>{{ kind.price }}</b>
              </div>
            </article>
          </div>

          <div class="kinds-note reveal" :class="{ in: revealed['kinds-note'] }" data-reveal="kinds-note">
            <p>These three are what we do most. A city you want, a thing you want to try, or something that isn’t on any list — just say it.</p>
            <NuxtLink class="link-arrow" to="/wish">
              Tell us your wish
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </NuxtLink>
          </div>
        </div>
      </section>
    </main>

    <!-- ============ 5. FOOTER ============ -->
    <footer id="contact" class="home-foot">
      <img
        class="foot-hills"
        src="/images/home/foot-hills.webp"
        alt=""
        width="1200"
        height="164"
        loading="lazy"
        decoding="async"
        aria-hidden="true"
      >
      <div class="home-container">
        <div class="foot-hero">
          <div class="foot-cta">
            <h3>Start your journey<br>with LVYV</h3>
            <p>Subscribe for travel inspiration,<br>updates, and special offers.</p>
          </div>

          <div class="foot-sub">
            <form id="newsletterForm" class="news-form" @submit.prevent="handleSubscribe">
              <input
                v-model="newsletterEmail"
                type="email"
                placeholder="Enter your email"
                aria-label="Enter your email"
                autocomplete="email"
                maxlength="254"
                required
                :aria-describedby="newsletterMessage ? 'newsletter-feedback' : undefined"
                :aria-invalid="newsletterState === 'error'"
                @input="resetNewsletterFeedback"
              >
              <button
                type="submit"
                :disabled="newsletterSubmitting || newsletterResolved"
              >
                {{ newsletterButtonLabel }}
              </button>
            </form>
            <p
              v-if="newsletterMessage"
              id="newsletter-feedback"
              class="news-feedback"
              :class="{ 'is-error': newsletterState === 'error' }"
              role="status"
            >
              {{ newsletterMessage }}
            </p>
            <ul class="social">
              <li>
                <a href="https://www.facebook.com/share/1GL3GD5YAS" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  <svg viewBox="0 0 320 512" aria-hidden="true"><path d="M80 299.3V512H196V299.3h86.5l18-97.8H196V166.9c0-51.7 20.3-71.5 72.7-71.5c16.3 0 29.4 .4 37 1.2V7.9C291.4 4 256.4 0 236.2 0C129.3 0 80 50.5 80 159.4v42.1H14v97.8H80z" /></svg>
                </a>
              </li>
              <li>
                <a href="https://pin.it/3S1tpsiOy" target="_blank" rel="noopener noreferrer" aria-label="Pinterest">
                  <svg viewBox="0 0 496 512" aria-hidden="true"><path d="M496 256c0 137-111 248-248 248-25.6 0-50.2-3.9-73.4-11.1 10.1-16.5 25.2-43.5 30.8-65 3-11.6 15.4-59 15.4-59 8.1 15.4 31.7 28.5 56.8 28.5 74.8 0 128.7-68.8 128.7-154.3 0-81.9-66.9-143.2-152.9-143.2-107 0-163.9 71.8-163.9 150.1 0 36.4 19.4 81.7 50.3 96.1 4.7 2.2 7.2 1.2 8.3-3.3.8-3.4 5-20.3 6.9-28.1.6-2.5.3-4.7-1.7-7.1-10.1-12.5-18.3-35.3-18.3-56.6 0-54.7 41.4-107.6 112-107.6 60.9 0 103.6 41.5 103.6 100.9 0 67.1-33.9 113.6-78 113.6-24.3 0-42.6-20.1-36.7-44.8 7-29.5 20.5-61.3 20.5-82.6 0-19-10.2-34.9-31.4-34.9-24.9 0-44.9 25.7-44.9 60.2 0 22 7.4 36.8 7.4 36.8s-24.5 103.8-29 123.2c-5 21.4-3 51.6-.9 71.2C65.4 450.9 0 361.1 0 256 0 119 111 8 248 8s248 111 248 248z" /></svg>
                </a>
              </li>
              <li>
                <a href="https://www.instagram.com/lvyvofficial" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <svg viewBox="0 0 448 512" aria-hidden="true"><path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z" /></svg>
                </a>
              </li>
              <li>
                <a href="https://x.com/lvyvofficial" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                  <svg viewBox="0 0 512 512" aria-hidden="true"><path d="M459.37 151.716c.325 4.548.325 9.097.325 13.645 0 138.72-105.583 298.558-298.558 298.558-59.452 0-114.68-17.219-161.137-47.106 8.447.974 16.568 1.299 25.34 1.299 49.055 0 94.213-16.568 130.274-44.832-46.132-.975-84.792-31.188-98.112-72.772 6.498.974 12.995 1.624 19.818 1.624 9.421 0 18.843-1.3 27.614-3.573-48.081-9.747-84.143-51.98-84.143-102.985v-1.299c13.969 7.797 30.214 12.67 47.431 13.319-28.264-18.843-46.781-51.005-46.781-87.391 0-19.492 5.197-37.36 14.294-52.954 51.655 63.675 129.3 105.258 216.365 109.807-1.624-7.797-2.599-15.918-2.599-24.04 0-57.828 46.782-104.934 104.934-104.934 30.213 0 57.502 12.67 76.67 33.137 23.715-4.548 46.456-13.32 66.599-25.34-7.798 24.366-24.366 44.833-46.132 57.827 21.117-2.273 41.584-8.122 60.426-16.243-14.292 20.791-32.161 39.308-52.628 54.253z" /></svg>
                </a>
              </li>
              <li>
                <a href="https://www.tiktok.com/@lvyvofficial" target="_blank" rel="noopener noreferrer" aria-label="TikTok">
                  <svg viewBox="0 0 448 512" aria-hidden="true"><path d="M448,209.91a210.06,210.06,0,0,1-122.77-39.25V349.38A162.55,162.55,0,1,1,185,188.31V278.2a74.62,74.62,0,1,0,52.23,71.18V0l88,0a121.18,121.18,0,0,0,1.86,22.17h0A122.18,122.18,0,0,0,381,102.39a121.43,121.43,0,0,0,67,20.14Z" /></svg>
                </a>
              </li>
              <li>
                <a href="https://www.reddit.com/r/lvyvchina" target="_blank" rel="noopener noreferrer" aria-label="Reddit">
                  <svg viewBox="0 0 512 512" aria-hidden="true"><path d="M0 256C0 114.6 114.6 0 256 0S512 114.6 512 256s-114.6 256-256 256L37.1 512c-13.7 0-20.5-16.5-10.9-26.2L75 437C28.7 390.7 0 326.7 0 256zM349.6 153.6c23.6 0 42.7-19.1 42.7-42.7s-19.1-42.7-42.7-42.7c-20.6 0-37.8 14.6-41.8 34c-34.5 3.7-61.4 33-61.4 68.4l0 .2c-37.5 1.6-71.8 12.3-99 29.1c-10.1-7.8-22.8-12.5-36.5-12.5c-33 0-59.8 26.8-59.8 59.8c0 24 14.1 44.6 34.4 54.1c2 69.4 77.6 125.2 170.6 125.2s168.7-55.9 170.6-125.3c20.2-9.6 34.1-30.2 34.1-54c0-33-26.8-59.8-59.8-59.8c-13.7 0-26.3 4.6-36.4 12.4c-27.4-17-62.1-27.7-100-29.1l0-.2c0-25.4 18.9-46.5 43.4-49.9l0 0c4.4 18.8 21.3 32.8 41.5 32.8zM177.1 246.9c16.7 0 29.5 17.6 28.5 39.3s-13.5 29.6-30.3 29.6s-31.4-8.8-30.4-30.5s15.4-38.3 32.1-38.3zm190.1 38.3c1 21.7-13.7 30.5-30.4 30.5s-29.3-7.9-30.3-29.6c-1-21.7 11.8-39.3 28.5-39.3s31.2 16.6 32.1 38.3zm-48.1 56.7c-10.3 24.6-34.6 41.9-63 41.9s-52.7-17.3-63-41.9c-1.2-2.9 .8-6.2 3.9-6.5c18.4-1.9 38.3-2.9 59.1-2.9s40.7 1 59.1 2.9c3.1 .3 5.1 3.6 3.9 6.5z" /></svg>
                </a>
              </li>
            </ul>
          </div>

          <img class="foot-tag" src="/images/common/footer-slogan.svg" alt="Go, meet someone." width="382" height="91">
        </div>

        <div class="foot-divider" />

        <div class="foot-main">
          <div class="foot-brand">
            <img class="foot-logo" src="/images/common/logo-footer.svg" alt="LVYV 旅遇">
            <p class="foot-line">The First Friends in China.</p>
            <p class="foot-line">&copy; {{ currentYear }} Beijing LVYV International Travel Co., Ltd.</p>
            <p class="foot-icp">
              <a
                href="https://zzlz.gsxt.gov.cn/businessCheck/verifKey.do?showType=p&amp;serial=91110101MAKF4XU185-SAIC_SHOW_10000091110101MAKF4XU1851784705248157&amp;signData=MEUCIQCAptI+6G+AsKo4TFSprcYjTn9cnGu+S+tBBIork1PibQIgD+GcoDzK3VA3WAIx3gz+ERcY6rtfCmm2AllRnoM44BM="
                target="_blank"
                rel="noopener"
                referrerpolicy="origin"
                class="foot-record-link"
                aria-label="电子营业执照"
              >
                <img src="/images/common/yyzz-48.webp" alt="电子营业执照" width="16" height="16" loading="lazy">
              </a>
              <a
                href="https://beian.mps.gov.cn/#/query/webSearch?code=11011302008211"
                rel="noopener noreferrer"
                target="_blank"
                class="foot-record-link"
              >
                <img src="/images/common/gongan.webp" alt="公安备案图标" width="16" height="16" loading="lazy">
                <span>京公网安备11011302008211号</span>
              </a>
              <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer" class="foot-record-link">
                京ICP备2026042546号-1
              </a>
            </p>
          </div>

          <div class="foot-links">
            <div>
              <h5>Explore</h5>
              <ul>
                <li><NuxtLink to="/cities">All Cities</NuxtLink></li>
                <li><NuxtLink to="/encounters">Top Experiences</NuxtLink></li>
                <li><NuxtLink to="/luxury/featured-routes">Luxury Collection</NuxtLink></li>
              </ul>
            </div>
            <div>
              <h5>Community</h5>
              <ul>
                <li><NuxtLink to="/encounters">Encounters</NuxtLink></li>
                <li><a href="#wish">Wish Pool</a></li>
                <li><NuxtLink to="/about">Mission</NuxtLink></li>
              </ul>
            </div>
            <div>
              <h5>Company</h5>
              <ul>
                <li><NuxtLink to="/about">About Us</NuxtLink></li>
                <li><a href="#contact">Careers</a></li>
                <li><a href="#contact">Contact</a></li>
              </ul>
            </div>
            <div>
              <h5>Support</h5>
              <ul>
                <li><NuxtLink to="/en/faq/">FAQ</NuxtLink></li>
                <li><NuxtLink to="/terms">Terms &amp; Conditions</NuxtLink></li>
                <li><NuxtLink to="/intellectual-property-rights">Intellectual Property Rights</NuxtLink></li>
              </ul>
            </div>
          </div>
        </div>

        <ul class="foot-pay" aria-label="Accepted payment methods">
          <li><img src="/images/payment/visa.webp" alt="Visa" width="320" height="200" loading="lazy"></li>
          <li><img src="/images/payment/mastercard.webp" alt="Mastercard" width="320" height="200" loading="lazy"></li>
          <li><img src="/images/payment/maestro.webp" alt="Maestro" width="320" height="200" loading="lazy"></li>
          <li><img src="/images/payment/discover.webp" alt="Discover" width="288" height="200" loading="lazy"></li>
          <li><img src="/images/payment/diners-club.webp" alt="Diners Club" width="276" height="200" loading="lazy"></li>
        </ul>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { activityLink } from '~~/shared/utils/luxurySite'

interface PublicActivity {
  activityCode: string
  title: string
  shareTitle?: string
  shareImageUrl?: string
  archiveImageUrl?: string
  city?: string
  priceDescription?: string
  durationDescription?: string
}

interface PublicActivityPage {
  list: PublicActivity[]
  total: number
}

interface ApiResult<T> {
  code: number
  data: T
}

const runtimeConfig = useRuntimeConfig()
const activityApiBase = String(import.meta.server ? runtimeConfig.contentApiBase : runtimeConfig.public.apiBase || '/web-api').replace(/\/$/, '')
const { data: homepageActivities } = await useFetch<ApiResult<PublicActivityPage>>(
  `${activityApiBase}/luxury/activity/published?homeVisible=true&language=en-US&page=1&size=5`,
  { key: 'homepage-english-featured-activities', timeout: 10_000, retry: 0 }
)
onMounted(async () => {
  try {
    const response = await $fetch<ApiResult<PublicActivityPage>>(
      `${runtimeConfig.public.apiBase || '/web-api'}/luxury/activity/published?homeVisible=true&language=en-US&page=1&size=5`,
      { timeout: 10_000, retry: 0 }
    )
    homepageActivities.value = response
  } catch {
    // 保留 SSR 首屏数据；运行时接口暂时不可用时不清空活动卡片。
  }
})
const routeCards = computed(() => {
  const result = homepageActivities.value
  if (!result || (result.code !== 0 && result.code !== 200)) return []
  return (result.data?.list ?? []).map(activity => ({
    activityCode: activity.activityCode,
    city: activity.city?.trim() || '',
    title: activity.title?.trim() || activity.shareTitle?.trim() || '',
    duration: activity.durationDescription?.trim() || '',
    price: activity.priceDescription?.trim() || '',
    image: activity.shareImageUrl || activity.archiveImageUrl || '/images/encounters/hero-design.webp',
    alt: activity.title,
    href: activityLink(activity.activityCode)
  }))
})

type SvgShape =
  | { tag: 'path'; d: string; dash?: string }
  | { tag: 'circle'; cx: string; cy: string; r: string }
  | { tag: 'rect'; x: string; y: string; width: string; height: string; rx?: string }

interface HeroSlide {
  id: string
  variantClass: string
  image: string
  alt: string
  width: number
  height: number
  objectPosition?: string
  headingPrefix: string
  headingHighlight: string
  headingSuffix: string
  copy: string
  lede: string
  ledeMaxWidth?: string
  ctaLabel: string
  ctaTarget: 'services' | 'catalog' | 'wish'
}

interface ServiceItem {
  label: string
  shapes: SvgShape[]
}

interface ServicePanel {
  id: string
  category: 'health' | 'local' | 'travel'
  tabLabel: string
  title: string
  subtitle: string
  image: string
  imageAlt: string
  width: number
  height: number
  items: ServiceItem[]
  ctaLabel: string
  meta: string
}

const homeTitle = 'Private China Tours & Local Experiences | LVYV Travel'
const homeDescription = 'LVYV handcrafts encounters across China: private guides, cars and stays, English-speaking clinics, and hands-on hours with the people who keep the crafts alive. Start with a wish.'

useLvyvSeo({
  title: homeTitle,
  description: homeDescription,
  path: '/',
  image: '/images/home/hero-wall.webp',
  jsonLd: [
    organizationJsonLd(),
    websiteJsonLd(),
    webPageJsonLd(homeTitle, homeDescription, '/')
  ]
})

useHead({
  link: [
    {
      rel: 'preload',
      as: 'image',
      type: 'image/webp',
      href: '/images/home/hero-wall.webp',
      fetchpriority: 'high'
    }
  ]
})

const currentYear = useState('home-footer-year', () => new Date().getFullYear())

const heroSlides: HeroSlide[] = [
  {
    id: 'wall',
    variantClass: 'slide--dense',
    image: '/images/home/hero-wall.webp',
    alt: 'A stone stairway running along the Great Wall toward its watchtower, above a sea of green ridges',
    width: 1440,
    height: 1920,
    objectPosition: 'center 46%',
    headingPrefix: 'Go, ',
    headingHighlight: 'Meet',
    headingSuffix: ' China.',
    copy: 'Discover China, Your Way.',
    lede: 'One wish in. A real trip out.',
    ctaLabel: 'Explore China',
    ctaTarget: 'services'
  },
  {
    id: 'temple',
    variantClass: 'slide--dim',
    image: '/images/home/hero-temple.webp',
    alt: 'The painted eaves and red columns of a temple hall, in late afternoon light',
    width: 1440,
    height: 900,
    headingPrefix: 'Our ',
    headingHighlight: 'Services',
    headingSuffix: '',
    copy: 'You bring the curiosity. We bring the rest.',
    lede: 'Local experiences, easy rides, real wellness — and the little things in between.',
    ctaLabel: 'Explore Our Services',
    ctaTarget: 'catalog'
  },
  {
    id: 'xian',
    variantClass: 'slide--pagoda',
    image: '/images/home/hero-xian.webp',
    alt: "A lit pagoda at night above a crowd in Xi'an's Tang-era quarter",
    width: 1800,
    height: 1012,
    objectPosition: '32% center',
    headingPrefix: 'The ',
    headingHighlight: 'Wish',
    headingSuffix: '',
    copy: 'One sentence in. A real trip out.',
    lede: 'No forty-field forms. One sentence, then a real person builds it — and you see every step.',
    ledeMaxWidth: '50ch',
    ctaLabel: 'Make a wish',
    ctaTarget: 'wish'
  }
]

const tickerCities = [
  'Xi’an',
  'Chengdu',
  'Chongqing',
  'Beijing',
  'Shanghai',
  'Suzhou',
  'Jingdezhen',
  'Quanzhou',
  'Guilin',
  'Dali'
] as const

const servicePanels: ServicePanel[] = [
  {
    id: 'jx-0',
    category: 'local',
    tabLabel: 'Local experiences',
    title: 'Local experiences',
    subtitle: 'Hands-on hours with the people who keep the crafts alive.',
    image: '/images/home/svc-experience.webp',
    imageAlt: 'Hands folding dumplings on a flour-dusted table',
    width: 1200,
    height: 960,
    items: [
      {
        label: 'Gongfu tea ceremony workshop',
        shapes: [
          { tag: 'path', d: 'M4.6 9.8h11.2v3.9a4.6 4.6 0 0 1-4.6 4.6h-2a4.6 4.6 0 0 1-4.6-4.6z' },
          { tag: 'path', d: 'M15.8 11.4h1.5a2.3 2.3 0 0 1 0 4.6h-1.5' },
          { tag: 'path', d: 'M3.4 20.2h14.6' }
        ]
      },
      {
        label: 'Dumpling master class',
        shapes: [
          { tag: 'path', d: 'M3.8 13.9c0-4.1 3.7-7.3 8.2-7.3s8.2 3.2 8.2 7.3c0 1.6-1.2 2.6-2.9 2.6H6.7c-1.7 0-2.9-1-2.9-2.6z' },
          { tag: 'path', d: 'M9.2 8.3c-.4 1.2-.6 2.6-.6 4M12 7.7v4.6M14.8 8.3c.4 1.2.6 2.5.6 3.9' }
        ]
      },
      {
        label: 'Tai chi at the Temple of Heaven',
        shapes: [
          { tag: 'circle', cx: '12', cy: '4.9', r: '1.9' },
          { tag: 'path', d: 'M12 6.9v5.4' },
          { tag: 'path', d: 'M6.2 9.4l5.8 1.8 5.8-1.8' },
          { tag: 'path', d: 'M12 12.3l-3.4 6.9M12 12.3l3.4 6.9' }
        ]
      },
      {
        label: 'Calligraphy & ink brush workshop',
        shapes: [
          { tag: 'path', d: 'M19.6 4.4l-3.4 3.4' },
          { tag: 'path', d: 'M17.7 2.5l3.8 3.8' },
          { tag: 'path', d: 'M11.9 12.1l-2.2 2.2c-1.5 1.5-2.2 3.3-2.7 5.7 2.4-.5 4.2-1.2 5.7-2.7l2.2-2.2z' },
          { tag: 'path', d: 'M9.7 14.3l.9.9' }
        ]
      },
      {
        label: 'Herbal medicine market walk',
        shapes: [
          { tag: 'path', d: 'M3.8 10.4h16.4l-1.5 7.4a2 2 0 0 1-2 1.6H7.3a2 2 0 0 1-2-1.6z' },
          { tag: 'path', d: 'M8.6 10.4a3.4 3.4 0 0 1 6.8 0' },
          { tag: 'path', d: 'M9.2 10.2l-1.2-3.2M12 10.2V6.6M14.8 10.2l1.2-3.2' }
        ]
      },
      {
        label: 'Herbal foot soak & massage',
        shapes: [
          { tag: 'path', d: 'M3.8 13.4h16.4l-1.2 5.2a2 2 0 0 1-1.9 1.5H6.9a2 2 0 0 1-1.9-1.5z' },
          { tag: 'path', d: 'M8.6 10.6c.9-.9.9-1.9 0-2.8M12 10.6c.9-.9.9-1.9 0-2.8M15.4 10.6c.9-.9.9-1.9 0-2.8' }
        ]
      },
      {
        label: 'Biang Biang noodle master class',
        shapes: [
          { tag: 'path', d: 'M3.8 12.4h16.4a8.2 8.2 0 0 1-8.2 8.2 8.2 8.2 0 0 1-8.2-8.2z' },
          { tag: 'path', d: 'M9.3 9.5L15.8 4M11.7 9.5L18.2 4' }
        ]
      }
    ],
    ctaLabel: 'Explore local experiences',
    meta: '7 experiences · Beijing & Xi’an'
  },
  {
    id: 'jx-1',
    category: 'health',
    tabLabel: 'Health & care',
    title: 'Health & care',
    subtitle: 'Clinics and hospitals we send our own family to.',
    image: '/images/home/svc-tcm-panel.webp',
    imageAlt: 'A practitioner taking a pulse at the wrist during a TCM consultation',
    width: 1000,
    height: 1000,
    items: [
      {
        label: 'Dental cleaning + checkup',
        shapes: [
          { tag: 'path', d: 'M12 5.6c-1.2 0-1.7.6-3 .6-1.7 0-2.9 1.4-2.9 3 0 2.5 1 3.7 1.4 5.7.3 1.5.5 3.9 1.6 5.6.5.8 1.5.6 1.7-.4l.6-3.2c.1-.7 1-.7 1.1 0l.6 3.2c.2 1 1.2 1.2 1.7.4 1.1-1.7 1.3-4.1 1.6-5.6.4-2 1.4-3.2 1.4-5.7 0-1.6-1.2-3-2.9-3-1.3 0-1.8-.6-3-.6z' }
        ]
      },
      {
        label: 'Eye exam + custom glasses',
        shapes: [
          { tag: 'circle', cx: '6.5', cy: '14.4', r: '3.1' },
          { tag: 'circle', cx: '17.5', cy: '14.4', r: '3.1' },
          { tag: 'path', d: 'M9.6 13.8c.9-.7 1.9-.7 2.8 0' },
          { tag: 'path', d: 'M3.4 13.2l1.5-2.4M20.6 13.2l-1.5-2.4' }
        ]
      },
      {
        label: 'TCM pulse + acupuncture',
        shapes: [
          { tag: 'path', d: 'M12 3.2v12.2' },
          { tag: 'path', d: 'M10.1 3.2h3.8' },
          { tag: 'circle', cx: '12', cy: '18.2', r: '1.9' }
        ]
      },
      {
        label: 'Basic health checkup',
        shapes: [
          { tag: 'path', d: 'M8.2 5H6.8a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10.4a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H16.6' },
          { tag: 'rect', x: '8.2', y: '3', width: '7.6', height: '4', rx: '1.4' },
          { tag: 'path', d: 'M8.8 12.4l1.9 1.9 3.4-3.4' },
          { tag: 'path', d: 'M8.8 17h6.4' }
        ]
      },
      {
        label: 'Direct moxibustion',
        shapes: [
          { tag: 'path', d: 'M12 3.2c1.4 1.6 2.1 2.8 2.1 3.6a2.1 2.1 0 0 1-4.2 0c0-.8.7-2 2.1-3.6z' },
          { tag: 'path', d: 'M8.6 11.8h6.8l-1.7 6a1.3 1.3 0 0 1-1.3 1h-.9a1.3 1.3 0 0 1-1.3-1z' },
          { tag: 'path', d: 'M6.6 20.4h10.8' }
        ]
      },
      {
        label: 'Tuina massage & physio',
        shapes: [
          { tag: 'path', d: 'M6.4 15.4v-1.2a1.6 1.6 0 0 1 2.7-1.1l1.4 1.4V7.2a1.6 1.6 0 0 1 3.2 0v4.4' },
          { tag: 'path', d: 'M13.7 8.6a1.6 1.6 0 0 1 3.2 0v3' },
          { tag: 'path', d: 'M16.9 9.8a1.6 1.6 0 0 1 3.2 0v4.6a5.8 5.8 0 0 1-5.8 5.8h-1.4a5.8 5.8 0 0 1-4.1-1.7l-2.4-2.5' }
        ]
      },
      {
        label: 'Pharmacy run & prescriptions',
        shapes: [
          { tag: 'path', d: 'M13.6 4.6l5.8 5.8a3.4 3.4 0 0 1-4.8 4.8l-5.8-5.8a3.4 3.4 0 0 1 4.8-4.8z' },
          { tag: 'path', d: 'M10.2 8l4.8 4.8' }
        ]
      }
    ],
    ctaLabel: 'See health services',
    meta: '7 services · Beijing & Xi’an'
  },
  {
    id: 'jx-2',
    category: 'travel',
    tabLabel: 'Travel services',
    title: 'Travel services',
    subtitle: 'Door to door, in English, from the moment you land.',
    image: '/images/home/svc-cars.webp',
    imageAlt: 'A black Alphard van waiting outside a hotel entrance',
    width: 1400,
    height: 700,
    items: [
      {
        label: 'SIM card purchase & setup',
        shapes: [
          { tag: 'rect', x: '6.4', y: '3.6', width: '11.2', height: '16.8', rx: '2' },
          { tag: 'path', d: 'M11 3.6v4.4h4.4' },
          { tag: 'rect', x: '9.3', y: '11', width: '5.4', height: '4.8', rx: '.9' },
          { tag: 'path', d: 'M12 11v4.8M9.3 13.4h5.4' }
        ]
      },
      {
        label: 'Flights & hotels, booked for you',
        shapes: [
          { tag: 'path', d: 'M3.8 7.6h16.4v2.2a2.2 2.2 0 0 0 0 4.4v2.2H3.8v-2.2a2.2 2.2 0 0 0 0-4.4z' },
          { tag: 'path', d: 'M14.6 7.6v9' }
        ]
      },
      {
        label: 'Airport pickup & drop-off',
        shapes: [
          { tag: 'path', d: 'M20.6 4.2L3.8 11.1l6.4 2.7 2.7 6.4z' },
          { tag: 'path', d: 'M20.6 4.2L10.2 13.8' }
        ]
      },
      {
        label: 'Private car with driver',
        shapes: [
          { tag: 'path', d: 'M4 15.4v-2l1.9-3.6A2 2 0 0 1 7.7 8.7h8.6a2 2 0 0 1 1.8 1.1L20 13.4v2' },
          { tag: 'path', d: 'M4 15.4h16' },
          { tag: 'circle', cx: '7.6', cy: '17.2', r: '1.7' },
          { tag: 'circle', cx: '16.4', cy: '17.2', r: '1.7' }
        ]
      },
      {
        label: 'Local guide booking',
        shapes: [
          { tag: 'circle', cx: '7.2', cy: '6.6', r: '2.2' },
          { tag: 'path', d: 'M7.2 8.8v5.4' },
          { tag: 'path', d: 'M7.2 14.2l-2.4 5.2M7.2 14.2l2.4 5.2' },
          { tag: 'path', d: 'M14.2 16.6V4' },
          { tag: 'path', d: 'M14.2 4h6l-1.7 2.7 1.7 2.7h-6' }
        ]
      },
      {
        label: 'Train tickets, booked for you',
        shapes: [
          { tag: 'rect', x: '3.4', y: '6.2', width: '17.2', height: '11.6', rx: '1.6' },
          { tag: 'path', d: 'M9.4 6.2v11.6', dash: '1.8 1.8' }
        ]
      },
      {
        label: 'Dedicated Concierge Consulting & Assistance',
        shapes: [
          { tag: 'path', d: 'M4.6 14.4v-2.4a7.4 7.4 0 0 1 14.8 0v2.4' },
          { tag: 'rect', x: '3.2', y: '13.8', width: '3.6', height: '5.2', rx: '1.5' },
          { tag: 'rect', x: '17.2', y: '13.8', width: '3.6', height: '5.2', rx: '1.5' },
          { tag: 'path', d: 'M19 19.4c0 1.3-1.5 2-3.2 2' }
        ]
      }
    ],
    ctaLabel: 'See travel services',
    meta: '7 services · nationwide · 24 h'
  }
]

const flowSteps = [
  {
    num: '01',
    title: 'Write it down',
    copy: 'In your own words. As short as you like; getting it wrong is fine.',
    badge: 'about 1 min'
  },
  {
    num: '02',
    title: 'A person reads it',
    copy: 'Not a support queue — the person who’ll build your plan. They answer with something real first.',
    badge: 'within 24 h'
  },
  {
    num: '03',
    title: 'Work it out by email',
    copy: 'What you want, what you don’t, what you can spend — write it over, we answer point by point.',
    badge: 'a few emails'
  },
  {
    num: '04',
    title: 'Plan and quote',
    copy: 'One page: what happens each day, what it costs, what’s not included. You pay only after you confirm.',
    badge: '2–3 days'
  },
  {
    num: '05',
    title: 'The day you land',
    copy: 'Pickup, bookings, someone with you. If plans change, the same person handles it.',
    badge: 'throughout'
  }
] as const

const beliefCards = [
  {
    title: 'A wish isn’t a form',
    copy: 'No packages to pick, no boxes to tick. One sentence, an old photograph, a conversation — any of them is a place to start.'
  },
  {
    title: 'You don’t need to know China first',
    copy: 'Not knowing where to go, how many days, or what it should cost is normal. That’s ours to work out, not yours.'
  },
  {
    title: 'Half a sentence is enough',
    copy: '“I want to take my dad back to the factory where he worked when he was young.” That’s enough for us to start — which city, how many days, how to get there, we work out as we talk.'
  }
] as const

const assurances = [
  { title: 'Free to wish', copy: 'You pay only after you approve the plan.' },
  { title: 'One designer', copy: 'Same person reads it, designs it, answers you.' },
  { title: '24-hour reply', copy: 'Weekday wishes, answered by a human.' }
] as const

const serviceKinds = [
  {
    letter: 'A',
    title: 'Local experiences',
    sub: 'Beijing · Xi’an',
    copy: 'Gongfu tea, dumplings, tai chi at dawn, calligraphy, herbal markets, hanfu walks. We don’t take you to watch — we put it in your hands.',
    pill: '7 experiences',
    price: '$24 – $99',
    image: '/images/home/svc-else.webp',
    alt: 'A tea table laid out with leaves for a Gongfu tasting',
    width: 1200,
    height: 960,
    imageFilter: ''
  },
  {
    letter: 'B',
    title: 'Health & care',
    sub: 'Beijing · Xi’an',
    copy: 'Dental cleaning, eye exams, full checkups, TCM pulse and moxibustion. We work with the city’s leading clinics and hospitals — in English, start to finish.',
    pill: '7 services',
    price: '$45 – $670',
    image: '/images/home/svc-tcm.webp',
    alt: 'A practitioner taking a pulse at the wrist during a TCM consultation',
    width: 1200,
    height: 750,
    imageFilter: 'brightness(1.15) saturate(1.04)'
  },
  {
    letter: 'C',
    title: 'Travel services',
    sub: 'Nationwide',
    copy: 'SIM cards, flights and hotels, airport pickups, private cars, local guides, 24-hour support. Hand us the days after you land.',
    pill: '7 services',
    price: 'Quoted per trip',
    image: '/images/home/svc-travel.webp',
    alt: 'Cars passing the lit Bell Tower in Xi’an at night',
    width: 1200,
    height: 960,
    imageFilter: ''
  }
] as const

/* ================= Hero carousel ================= */
const activeSlide = ref(0)
const heroPaused = ref(false)
const HERO_DUR = 3000
let heroTimer: ReturnType<typeof setInterval> | null = null
let heroTouchStartX = 0

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const stopHeroTimer = () => {
  if (heroTimer) {
    clearInterval(heroTimer)
    heroTimer = null
  }
}

const restartHeroTimer = () => {
  stopHeroTimer()
  if (heroPaused.value || document.hidden || prefersReducedMotion()) return
  heroTimer = setInterval(() => {
    activeSlide.value = (activeSlide.value + 1) % heroSlides.length
  }, HERO_DUR)
}

const goSlide = (index: number) => {
  activeSlide.value = (index + heroSlides.length) % heroSlides.length
  restartHeroTimer()
}

const scrollToHeroTarget = (id: HeroSlide['ctaTarget']) => {
  const section = document.getElementById(id)
  if (!section) return

  const navbarHeight = Number.parseFloat(getComputedStyle(section).getPropertyValue('--home-scrolled-nav-height'))
  const top = section.getBoundingClientRect().top + window.scrollY - navbarHeight
  section.focus({ preventScroll: true })
  window.scrollTo({ top, behavior: prefersReducedMotion() ? 'instant' : 'smooth' })
}

const pauseHero = () => {
  heroPaused.value = true
  stopHeroTimer()
}

const resumeHero = () => {
  heroPaused.value = false
  restartHeroTimer()
}

const onHeroKeydown = (event: KeyboardEvent) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const target = event.target as HTMLElement | null
  if (target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)) return
  if (window.scrollY > window.innerHeight * 0.8) return
  if (event.key === 'ArrowRight') goSlide(activeSlide.value + 1)
  if (event.key === 'ArrowLeft') goSlide(activeSlide.value - 1)
}

const onHeroTouchStart = (event: TouchEvent) => {
  heroTouchStartX = event.touches[0]?.clientX ?? 0
}

const onHeroTouchEnd = (event: TouchEvent) => {
  const endX = event.changedTouches[0]?.clientX ?? heroTouchStartX
  const dx = endX - heroTouchStartX
  if (Math.abs(dx) > 55) {
    goSlide(activeSlide.value + (dx < 0 ? 1 : -1))
  }
}

/* ================= Services tabs ================= */
const activeService = ref(0)
const svcCardRef = ref<HTMLElement | null>(null)
const JX_MS = 3800
let jxTimer: ReturnType<typeof setInterval> | null = null
let jxHold = false
let jxVisible = false
let svcCardObserver: IntersectionObserver | null = null

const stopServiceTimer = () => {
  if (jxTimer) {
    clearInterval(jxTimer)
    jxTimer = null
  }
}

const syncServiceCycle = () => {
  stopServiceTimer()
  if (jxHold || !jxVisible || document.hidden || servicePanels.length < 2 || prefersReducedMotion()) return
  jxTimer = setInterval(() => {
    activeService.value = (activeService.value + 1) % servicePanels.length
  }, JX_MS)
}

const selectService = (index: number) => {
  activeService.value = index
  syncServiceCycle()
}

const pauseServiceCycle = () => {
  jxHold = true
  stopServiceTimer()
}

const resumeServiceCycle = () => {
  jxHold = false
  syncServiceCycle()
}

const onVisibilityChange = () => {
  if (document.hidden) {
    stopHeroTimer()
    stopServiceTimer()
  } else {
    restartHeroTimer()
    syncServiceCycle()
  }
}

/* ================= Routes horizontal strip ================= */
const rtTrackRef = ref<HTMLElement | null>(null)
const rtPrevDisabled = ref(true)
const rtNextDisabled = ref(false)

const updateRoutesNav = () => {
  const el = rtTrackRef.value
  if (!el) return
  rtPrevDisabled.value = el.scrollLeft <= 2
  rtNextDisabled.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2
}

const scrollRoutes = (delta: number) => {
  rtTrackRef.value?.scrollBy({ left: delta, behavior: 'smooth' })
}

/* ================= Scroll reveal ================= */
const revealReady = ref(false)
const revealed = reactive<Record<string, boolean>>({})
let revealObserver: IntersectionObserver | null = null
let revealTargets: HTMLElement[] = []

const revealVisibleOrPassed = () => {
  if (!revealTargets.length) return
  const thresholdY = window.innerHeight * 0.94
  const remaining: HTMLElement[] = []
  for (const el of revealTargets) {
    const key = el.dataset.reveal
    if (!key || revealed[key]) continue
    if (el.getBoundingClientRect().top <= thresholdY) {
      revealed[key] = true
      revealObserver?.unobserve(el)
    } else {
      remaining.push(el)
    }
  }
  revealTargets = remaining
}

const onWindowScroll = () => {
  revealVisibleOrPassed()
}

/* ================= Newsletter subscription ================= */
const newsletterEmail = ref('')
const newsletterState = ref<'idle' | 'submitting' | 'confirmation_sent' | 'already_subscribed' | 'error'>('idle')
const newsletter = useNewsletterSubscription()
const newsletterSubmitting = computed(() => newsletterState.value === 'submitting')
const newsletterResolved = computed(() => ['confirmation_sent', 'already_subscribed'].includes(newsletterState.value))
const newsletterButtonLabel = computed(() => {
  if (newsletterState.value === 'submitting') return 'Sending...'
  if (newsletterState.value === 'confirmation_sent') return 'Subscribed'
  if (newsletterState.value === 'already_subscribed') return 'Subscribed'
  return 'Subscribe'
})
const newsletterMessage = computed(() => {
  if (newsletterState.value === 'confirmation_sent') return 'If confirmation is needed, check your inbox within 24 hours.'
  if (newsletterState.value === 'already_subscribed') return 'This email is already subscribed.'
  if (newsletterState.value === 'error') return 'We could not start your subscription. Please try again.'
  return ''
})

const resetNewsletterFeedback = () => {
  if (newsletterState.value !== 'submitting') newsletterState.value = 'idle'
}

const handleSubscribe = async () => {
  if (!newsletterEmail.value.trim() || newsletterSubmitting.value || newsletterResolved.value) return
  newsletterState.value = 'submitting'
  try {
    const result = await newsletter.subscribe(newsletterEmail.value.trim())
    newsletterState.value = result.status === 'ALREADY_SUBSCRIBED' ? 'already_subscribed' : 'confirmation_sent'
    if (newsletterState.value === 'confirmation_sent') newsletterEmail.value = ''
  } catch {
    newsletterState.value = 'error'
  }
}

onMounted(() => {
  restartHeroTimer()
  document.addEventListener('keydown', onHeroKeydown)
  document.addEventListener('visibilitychange', onVisibilityChange)

  if (svcCardRef.value) {
    if ('IntersectionObserver' in window) {
      svcCardObserver = new IntersectionObserver((entries) => {
        jxVisible = Boolean(entries[0]?.isIntersecting)
        syncServiceCycle()
      }, { threshold: 0.25 })
      svcCardObserver.observe(svcCardRef.value)
    } else {
      jxVisible = true
      syncServiceCycle()
    }
  }

  updateRoutesNav()
  window.addEventListener('resize', updateRoutesNav)

  onWindowScroll()
  window.addEventListener('scroll', onWindowScroll, { passive: true })

  revealTargets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
  if ('IntersectionObserver' in window && !prefersReducedMotion()) {
    revealVisibleOrPassed()
    revealReady.value = true
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const key = (entry.target as HTMLElement).dataset.reveal
          if (key) revealed[key] = true
          revealObserver?.unobserve(entry.target)
        }
      })
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 })
    revealTargets.forEach(el => revealObserver?.observe(el))
  } else {
    revealTargets.forEach((el) => {
      if (el.dataset.reveal) revealed[el.dataset.reveal] = true
    })
    revealTargets = []
  }
})

onBeforeUnmount(() => {
  stopHeroTimer()
  stopServiceTimer()
  document.removeEventListener('keydown', onHeroKeydown)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  window.removeEventListener('resize', updateRoutesNav)
  window.removeEventListener('scroll', onWindowScroll)
  svcCardObserver?.disconnect()
  revealObserver?.disconnect()
})
</script>

<style scoped>
/* ================= tokens — white canvas, colour comes from the photos ================= */
.home-page {
  --white: #fff;
  --cream: #fdfff3;
  --lime: #cff380;
  --lime-deep: #b9e45c;
  --forest: #105446;
  --forest-deep: #0b3a30;
  --forest-ink: #0d2c25;
  --ink: #16332a;
  --muted: #54685c;
  --line: #e2e9e0;
  --line-soft: #eef3ec;
  --hp-heading: "Didot", "Bodoni Moda", "Playfair Display", Georgia, "Songti SC", serif;
  --hp-body: "Inter", "Source Han Sans SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif;
  --hp-ui: "Inter Tight", "Inter", "PingFang SC", "Microsoft YaHei", sans-serif;
  --hp-cursive: "Caveat", "Snell Roundhand", cursive;
  --max: 1200px;
  --ease: cubic-bezier(.22, .7, .2, 1);
  --navh: 78px;

  font-family: var(--hp-body);
  background: var(--white);
  color: var(--ink);
  font-size: 16px;
  line-height: 1.6;
  overflow-x: clip;
  -webkit-font-smoothing: antialiased;
}

h1,
h2,
h3,
h4 {
  font-family: var(--hp-heading);
  font-weight: 700;
  letter-spacing: -.018em;
  color: var(--ink);
}

a {
  font-family: inherit;
  color: inherit;
  text-decoration: none;
}

#services,
#catalog,
#wish {
  /* Match .navbar.scrolled; native anchors already include html's scroll-padding. */
  --home-scrolled-nav-height: 68px;
  scroll-margin-top: calc(var(--home-scrolled-nav-height) - 78px);
}

@media (max-width: 680px) {
  #services,
  #catalog,
  #wish {
    --home-scrolled-nav-height: var(--mobile-navbar-height, 64px);
    scroll-margin-top: 0;
  }
}

img {
  display: block;
  max-width: 100%;
}

button {
  font: inherit;
  color: inherit;
  background: none;
  border: none;
  cursor: pointer;
}

ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.home-container {
  width: 90%;
  max-width: var(--max);
  margin: 0 auto;
  position: relative;
}

.home-page ::selection {
  background: var(--lime);
  color: var(--forest-ink);
}

.hl {
  color: var(--forest);
  font-style: italic;
}

.eyebrow {
  display: inline-block;
  background: none;
  color: var(--forest);
  font-family: var(--hp-ui);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: .22em;
  text-transform: uppercase;
  padding: 0;
}

h2.sec-title {
  font-size: clamp(2rem, 3.3vw, 2.95rem);
  line-height: 1.16;
  margin: 22px 0 0;
  max-width: 19ch;
}

h2.sec-title--wide {
  max-width: 26ch;
}

.sec-lead {
  font-size: 1rem;
  line-height: 1.8;
  color: var(--muted);
  max-width: 50ch;
}

.link-arrow {
  font-family: var(--hp-ui);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .11em;
  text-transform: uppercase;
  color: var(--forest);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 4px;
  white-space: nowrap;
  border-bottom: 1.5px solid var(--lime);
  transition: gap .25s var(--ease), border-color .25s;
}

.link-arrow svg {
  width: 13px;
  height: 13px;
  flex: 0 0 13px;
}

.link-arrow:hover {
  gap: 14px;
  border-color: var(--forest);
}

/* ================= hero ================= */
.hero {
  position: relative;
  height: 100svh;
  min-height: 640px;
  max-height: 940px;
  padding: 0;
  overflow: hidden;
  background: var(--forest-deep);
}

.slide {
  position: absolute;
  inset: 0;
  opacity: 0;
  visibility: hidden;
  transition: opacity .7s var(--ease), visibility .7s;
}

.slide.is-active {
  opacity: 1;
  visibility: visible;
}

.slide-media {
  position: absolute;
  inset: 0;
}

.slide-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  filter: brightness(1.02) contrast(1.02) saturate(1.06);
}

.slide--pagoda .slide-media {
  inset: var(--navh) 0 calc(var(--navh) * -1);
}

.slide::after {
  content: "";
  position: absolute;
  inset: 0;
  background: rgba(9, 20, 17, .2);
  pointer-events: none;
}

.slide--dense .slide-media img {
  filter: brightness(.84) contrast(1.04) saturate(1.02);
}

.slide--dense::after {
  background: rgba(9, 20, 17, .34);
}

.slide--dim .slide-media img {
  filter: brightness(.86) contrast(1.04) saturate(1.02);
}

.slide--dim::after {
  background: rgba(9, 20, 17, .36);
}

.slide--pagoda::after {
  background: rgba(9, 20, 17, .34);
}

.slide-inner {
  position: relative;
  z-index: 2;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding-top: 78px;
  padding-bottom: 60px;
}

.slide-inner > * {
  margin-left: auto;
  margin-right: auto;
}

.slide-heading {
  color: var(--white) !important;
  text-transform: uppercase;
  font-family: var(--hp-heading) !important;
  font-weight: 700 !important;
  font-size: clamp(1.7rem, 3.5vw, 3rem) !important;
  line-height: 1.16 !important;
  letter-spacing: .03em !important;
  margin: 0 auto;
  max-width: 30ch;
  opacity: 0;
  transform: translateY(14px);
  transition: opacity .7s var(--ease) .2s, transform .7s var(--ease) .2s;
}

.slide-heading .hw {
  font-family: var(--hp-heading);
  font-style: italic;
  font-weight: 700;
  text-transform: none;
  letter-spacing: -.01em;
  color: var(--lime);
  text-shadow: 0 2px 20px rgba(4, 14, 11, .45);
  font-size: 1.14em;
  line-height: 1;
  display: inline-block;
  padding: 0 .03em;
}

.slide-copy {
  color: rgba(255, 255, 255, .92);
  font-size: 1.08rem;
  line-height: 1.65;
  margin: 20px auto 0;
  max-width: 56ch;
  white-space: nowrap;
  text-shadow: 0 1px 3px rgba(4, 14, 11, .7), 0 2px 18px rgba(4, 14, 11, .55);
  opacity: 0;
  transform: translateY(14px);
  transition: opacity .7s var(--ease) .3s, transform .7s var(--ease) .3s;
}

.slide-lede {
  color: rgba(255, 255, 255, .88);
  font-size: .9rem;
  line-height: 1.75;
  margin: 22px auto 0;
  max-width: 66ch;
  text-shadow: 0 1px 3px rgba(4, 14, 11, .7), 0 2px 18px rgba(4, 14, 11, .6);
  opacity: 0;
  transform: translateY(14px);
  transition: opacity .7s var(--ease) .38s, transform .7s var(--ease) .38s;
}

.slide-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 30px;
  opacity: 0;
  transform: translateY(14px);
  transition: opacity .7s var(--ease) .4s, transform .7s var(--ease) .4s;
}

.slide.is-active .slide-heading,
.slide.is-active .slide-copy,
.slide.is-active .slide-lede,
.slide.is-active .slide-actions {
  opacity: 1;
  transform: none;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  border-radius: 999px;
  padding: 14px 25px;
  font-family: var(--hp-ui);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: .01em;
  transition: background .2s, color .2s, border-color .2s;
  cursor: pointer;
}

.slide .btn {
  border-radius: 3px;
  text-transform: uppercase;
  font-size: 11.5px;
  letter-spacing: .14em;
  font-weight: 600;
  padding: 15px 26px;
  min-width: 172px;
  justify-content: center;
}

.btn svg {
  width: 15px;
  height: 15px;
  transition: transform .25s var(--ease);
}

.btn:hover svg {
  transform: translateX(3px);
}

.slide .btn-lime {
  background: var(--forest);
  color: var(--lime);
  border: 1px solid var(--forest);
}

.slide .btn-lime:hover {
  background: var(--forest-deep);
  border-color: var(--forest-deep);
  color: var(--lime);
}

/* hero indicators */
.hero-dots {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: 42px;
  z-index: 4;
  display: flex;
  gap: 10px;
  align-items: center;
}

.hero-dot {
  padding: 10px 0;
  display: block;
  width: 46px;
}

.hero-dot i {
  display: block;
  height: 2px;
  width: 100%;
  background: rgba(255, 255, 255, .45);
  transition: background .25s, transform .25s;
}

.hero-dot:hover i {
  background: rgba(255, 255, 255, .7);
}

.hero-dot.is-active i {
  background: #fff;
  transform: scaleY(1.5);
}

/* city strip */
.ticker {
  background: var(--white);
  border-bottom: 1px solid var(--line);
  overflow: hidden;
  padding: 14px 0;
  position: relative;
}

.ticker-track {
  display: flex;
  width: max-content;
  align-items: center;
  animation: home-marquee 40s linear infinite;
  will-change: transform;
}

.ticker-group {
  display: flex;
  align-items: center;
  gap: 30px;
  padding-right: 30px;
}

.ticker:hover .ticker-track {
  animation-play-state: paused;
}

@keyframes home-marquee {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}

.ticker-track span {
  font-family: var(--hp-ui);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: .3em;
  text-transform: uppercase;
  color: #8b9d92;
  white-space: nowrap;
}

.ticker-track em {
  font-style: normal;
  color: var(--lime);
  display: inline-flex;
  align-items: center;
  opacity: .9;
}

.ticker-track em svg {
  display: block;
  width: 15px;
  height: 15px;
}

/* ================= shared heads ================= */
.head-center {
  text-align: center;
  max-width: 760px;
  margin: 0 auto;
}

.head-center h2.sec-title {
  margin-left: auto;
  margin-right: auto;
}

.head-center .sec-lead {
  margin: 20px auto 0;
}

/* ================= services — journey card ================= */
.services {
  position: relative;
  background: var(--white);
  padding: 120px 0 96px;
}

.jx-head {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 48px;
  align-items: end;
}

.jx-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 6px;
}

.jx-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.jx-tab {
  border: 1px solid var(--line);
  border-radius: 4px;
  padding: 9px 16px;
  background: #fff;
  font-family: var(--hp-ui);
  font-size: 12.5px;
  color: var(--muted);
  transition: background .2s, color .2s, border-color .2s;
}

.jx-tab:hover {
  border-color: var(--forest);
  color: var(--forest);
}

.jx-tab.is-active {
  background: var(--forest);
  border-color: var(--forest);
  color: #fff;
}

.jx-all {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: 1px solid var(--line);
  border-radius: 4px;
  padding: 9px 15px;
  font-family: var(--hp-ui);
  font-size: 12px;
  color: var(--muted);
  white-space: nowrap;
  flex: 0 0 auto;
  transition: border-color .2s, color .2s;
}

.jx-all:hover {
  border-color: var(--forest);
  color: var(--forest);
}

.jx-all svg {
  width: 12px;
  height: 12px;
}

.jx-card {
  margin-top: 32px;
  border-radius: 6px;
  overflow: hidden;
  background: var(--forest-deep);
}

.jx-panel {
  display: none;
  grid-template-columns: 1fr 340px;
}

.jx-panel.is-active {
  display: grid;
  animation: home-panel-in .5s var(--ease) both;
}

@keyframes home-panel-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}

.jx-media {
  position: relative;
  margin: 0;
  overflow: hidden;
  min-height: 430px;
}

.jx-media img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.jx-media::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: rgba(9, 22, 18, .34);
}

.jx-caption {
  position: absolute;
  left: 38px;
  bottom: 34px;
  z-index: 2;
  color: #fff;
  max-width: 32ch;
  text-shadow: 0 1px 16px rgba(6, 20, 16, .55);
}

.jx-caption h3 {
  font-size: clamp(1.7rem, 2.5vw, 2.15rem);
  color: #fff;
  line-height: 1.1;
  letter-spacing: -.01em;
}

.jx-caption p {
  font-family: var(--hp-heading);
  font-style: italic;
  font-size: .92rem;
  line-height: 1.5;
  color: #fff;
  margin-top: 9px;
  opacity: .92;
}

.jx-aside {
  background: var(--forest-deep);
  color: #e9f2e6;
  padding: 38px 32px 32px;
  display: flex;
  flex-direction: column;
}

.jx-label {
  font-family: var(--hp-ui);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: .22em;
  text-transform: uppercase;
  color: #8fae96;
}

.jx-aside ul {
  margin-top: 20px;
  flex: 1;
}

.jx-aside li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  font-family: var(--hp-ui);
  font-size: 13px;
  color: #dbe8da;
}

.jx-aside li svg {
  width: 15px;
  height: 15px;
  color: #8fb69a;
  flex-shrink: 0;
}

.jx-btn {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  margin-top: 26px;
  border: 1px solid var(--lime);
  border-radius: 3px;
  padding: 11px 17px;
  color: var(--lime);
  font-family: var(--hp-ui);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .13em;
  text-transform: uppercase;
  transition: background .2s, color .2s;
}

.jx-btn:hover {
  background: var(--lime);
  color: var(--forest-deep);
}

.jx-btn svg {
  width: 13px;
  height: 13px;
}

.jx-meta {
  font-family: var(--hp-ui);
  font-size: 9.5px;
  letter-spacing: .13em;
  text-transform: uppercase;
  color: #7c9a84;
  margin-top: 12px;
}

.svc-note {
  margin-top: 26px;
  padding-top: 20px;
  border-top: 1px solid var(--line);
  font-size: .85rem;
  color: var(--muted);
  display: flex;
  align-items: center;
  gap: 9px;
}

.svc-note svg {
  width: 15px;
  height: 15px;
  color: var(--forest);
  flex-shrink: 0;
}

/* routes strip */
.routes {
  margin-top: 72px;
  padding-top: 54px;
  border-top: 1px solid var(--line);
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 26px;
  align-items: stretch;
}

.rt-head {
  display: flex;
  flex-direction: column;
  padding-right: 6px;
}

.rt-head h3 {
  font-size: clamp(1.35rem, 1.9vw, 1.7rem);
  line-height: 1.26;
  letter-spacing: -.015em;
  max-width: 12ch;
}

.rt-head p {
  font-size: .83rem;
  line-height: 1.72;
  color: var(--muted);
  margin-top: 14px;
  max-width: 26ch;
}

.rt-all {
  margin-top: auto;
  padding-top: 22px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--hp-ui);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: .13em;
  text-transform: uppercase;
  color: var(--forest);
}

.rt-all svg {
  width: 12px;
  height: 12px;
  transition: transform .2s;
}

.rt-all:hover svg {
  transform: translateX(3px);
}

.rt-wrap {
  position: relative;
  min-width: 0;
}

.rt-track {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  -ms-overflow-style: none;
  padding-bottom: 2px;
}

.rt-track::-webkit-scrollbar {
  display: none;
}

.rt-card {
  position: relative;
  flex: 0 0 182px;
  height: 262px;
  border-radius: 8px;
  overflow: hidden;
  scroll-snap-align: start;
  background: var(--forest-deep);
  isolation: isolate;
}

.rt-card img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform .55s var(--ease);
}

.rt-card:hover img {
  transform: scale(1.04);
}

.rt-card::after {
  content: "";
  position: absolute;
  inset: 0;
  background: rgba(8, 20, 17, .58);
}

.rt-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 2;
  background: rgba(8, 20, 17, .62);
  color: #fff;
  border-radius: 2px;
  padding: 4px 8px;
  font-family: var(--hp-ui);
  font-size: 9px;
  letter-spacing: .1em;
  text-transform: uppercase;
}

.rt-body {
  position: absolute;
  left: 15px;
  right: 15px;
  bottom: 14px;
  z-index: 2;
  color: #fff;
  text-shadow: 0 1px 3px rgba(6, 18, 14, .8);
}

.rt-body h4 {
  font-size: 1.02rem;
  line-height: 1.2;
  color: #fff;
  letter-spacing: -.01em;
}

.rt-route {
  display: block;
  margin-top: 5px;
  color: rgba(255, 255, 255, .92);
  font: 500 9.5px/1.55 var(--hp-ui);
  text-shadow: 0 1px 3px rgba(6, 18, 14, .9);
}

.rt-body span {
  display: block;
  font-family: var(--hp-ui);
  font-size: .68rem;
  line-height: 1.4;
  color: rgba(255, 255, 255, .92);
  margin-top: 5px;
}

.rt-btn {
  display: inline-flex;
  align-items: center;
  margin-top: 9px;
  border: 1px solid rgba(255, 255, 255, .55);
  border-radius: 2px;
  padding: 6px 11px;
  font-family: var(--hp-ui);
  font-size: 9px;
  letter-spacing: .13em;
  text-transform: uppercase;
  color: #fff;
  transition: background .2s, border-color .2s, color .2s;
}

.rt-btn:hover {
  background: #fff;
  border-color: #fff;
  color: var(--forest-deep);
}

.rt-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 6;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(255, 255, 255, .86);
  color: var(--forest);
  display: grid;
  place-items: center;
  transition: background .2s, opacity .2s;
}

.rt-nav:hover {
  background: #fff;
}

.rt-nav svg {
  width: 14px;
  height: 14px;
}

.rt-nav.prev {
  left: 8px;
}

.rt-nav.next {
  right: 8px;
}

.rt-nav[disabled] {
  opacity: .25;
  pointer-events: none;
}

/* ================= wish ================= */
.wish {
  position: relative;
  background: var(--white);
  padding: 0;
}

.wish-band {
  background: var(--forest-deep);
  padding: 104px 0 96px;
}

.wish-band .eyebrow {
  color: var(--lime);
}

.wish-band h2.sec-title {
  color: #fff;
}

.wish-band h2.sec-title .hl {
  color: var(--lime);
}

.wish-band .sec-lead {
  color: rgba(226, 238, 224, .64);
}

.wish-rest {
  padding: 84px 0 124px;
}

/* booking flow — five steps on a hairline grid */
.flow {
  margin-top: 52px;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 1px;
  background: rgba(255, 255, 255, .18);
  border-top: 1px solid rgba(255, 255, 255, .18);
  border-bottom: 1px solid rgba(255, 255, 255, .18);
}

.flow-step {
  position: relative;
  text-align: left;
  padding: 28px 24px 30px;
  background: var(--forest-deep);
  display: flex;
  flex-direction: column;
  height: 100%;
}

.flow-num {
  display: block;
  font-family: var(--hp-heading);
  font-style: italic;
  font-weight: 700;
  font-size: 1.42rem;
  line-height: 1;
  color: var(--lime);
  letter-spacing: .03em;
}

.flow-step h3 {
  font-size: 1.02rem;
  line-height: 1.32;
  margin-top: 15px;
  letter-spacing: -.005em;
  color: #fff;
}

.flow-step p {
  font-size: .8rem;
  line-height: 1.7;
  color: rgba(226, 238, 224, .6);
  margin-top: 9px;
  margin-bottom: 18px;
}

.flow-step em {
  display: inline-block;
  align-self: flex-start;
  margin-top: auto;
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid rgba(207, 243, 128, .32);
  font-family: var(--hp-ui);
  font-size: 9px;
  font-weight: 600;
  letter-spacing: .12em;
  text-transform: uppercase;
  font-style: normal;
  color: rgba(207, 243, 128, .86);
}

.flow-cta {
  text-align: center;
  margin-top: 52px;
}

.flow-cta .flow-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: var(--lime);
  color: var(--forest-deep);
  border: 1px solid var(--lime);
  border-radius: 3px;
  padding: 14px 26px;
  font-family: var(--hp-ui);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .14em;
  text-transform: uppercase;
  transition: background .2s, border-color .2s;
}

.flow-cta .flow-btn:hover {
  background: var(--lime-deep);
  border-color: var(--lime-deep);
}

.flow-cta .flow-btn svg {
  width: 13px;
  height: 13px;
}

/* wish belief — quote + three plain statements */
.belief {
  margin-bottom: 64px;
  text-align: center;
}

.belief-quote {
  font-family: var(--hp-heading);
  font-weight: 700;
  font-size: clamp(1.5rem, 2.55vw, 2.05rem);
  line-height: 1.36;
  letter-spacing: -.012em;
  color: var(--forest);
  max-width: 26ch;
  margin: 0 auto;
}

.belief-quote em {
  font-style: italic;
}

.belief-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  margin-top: 44px;
  text-align: left;
}

.belief-grid article {
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--white);
  padding: 28px 26px 30px;
}

.belief-grid h3 {
  font-size: 1.05rem;
  line-height: 1.36;
  letter-spacing: -.005em;
}

.belief-grid p {
  font-size: .85rem;
  line-height: 1.8;
  color: var(--muted);
  margin-top: 13px;
}

/* wish -> day */
.example {
  margin-top: 0;
  background: var(--white);
  border: 1px solid var(--line);
  padding: 42px 40px 40px;
  display: grid;
  grid-template-columns: 1.16fr 64px 1fr;
  gap: 24px;
  align-items: center;
  position: relative;
}

.ex-head {
  position: absolute;
  top: -11px;
  left: 30px;
  background: var(--white);
  padding: 0 10px;
  font-family: var(--hp-ui);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .16em;
  text-transform: uppercase;
  color: var(--forest);
}

.ex-visual {
  min-width: 0;
}

.ex-photo {
  position: relative;
  overflow: hidden;
  border-radius: 4px;
  background: var(--line-soft);
  margin: 0;
}

.ex-photo img {
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}

.ex-photo figcaption {
  position: absolute;
  left: 14px;
  top: 14px;
  z-index: 2;
  color: #fff;
  background: rgba(8, 20, 17, .55);
  border-radius: 2px;
  padding: 4px 8px;
  font-family: var(--hp-ui);
  font-size: 9px;
  letter-spacing: .14em;
  text-transform: uppercase;
}

.wish-note {
  position: relative;
  z-index: 3;
  margin: -48px 36px 0 14px;
  background: var(--cream);
  border: 1px solid var(--line);
  border-left: 3px solid var(--lime);
  padding: 22px 24px 18px;
  transform: rotate(-1.3deg);
  box-shadow: 0 18px 34px -26px rgba(13, 44, 37, .55);
}

.wish-quote {
  font-family: var(--hp-cursive);
  font-size: 1.9rem;
  line-height: 1.26;
  color: var(--forest-ink);
}

.wish-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
  font-family: var(--hp-ui);
  font-size: 9.5px;
  letter-spacing: .09em;
  text-transform: uppercase;
  color: #8b9d92;
}

.wish-meta b {
  color: var(--forest);
  font-weight: 700;
}

.ex-arrow {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.ex-arrow .circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--lime);
  display: grid;
  place-items: center;
  color: var(--forest-deep);
}

.ex-arrow .circle svg {
  width: 17px;
  height: 17px;
}

.ex-arrow span {
  font-family: var(--hp-ui);
  font-size: 9px;
  letter-spacing: .12em;
  text-transform: uppercase;
  color: #8b9d92;
  text-align: center;
  line-height: 1.5;
}

.plan {
  border: 1px solid var(--line);
  padding: 22px 22px 18px;
  background: var(--white);
}

.plan-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  padding-bottom: 13px;
  border-bottom: 1px solid var(--line);
}

.plan-head h4 {
  font-size: 1.1rem;
}

.plan-head span {
  font-family: var(--hp-ui);
  font-size: 9.5px;
  letter-spacing: .12em;
  text-transform: uppercase;
  color: #8b9d92;
  white-space: nowrap;
}

.plan-row {
  display: grid;
  grid-template-columns: 52px 1fr;
  gap: 14px;
  padding: 10px 0;
  border-bottom: 1px solid var(--line-soft);
}

.plan-row:last-of-type {
  border-bottom: none;
}

.plan-time {
  font-family: var(--hp-ui);
  font-size: 11px;
  font-weight: 700;
  color: var(--forest);
  padding-top: 2px;
}

.plan-row b {
  display: block;
  font-family: var(--hp-ui);
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
}

.plan-row i {
  font-style: normal;
  display: block;
  font-size: 11.5px;
  color: var(--muted);
  margin-top: 2px;
}

.plan-foot {
  margin-top: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
  font-family: var(--hp-ui);
  font-size: 10px;
  letter-spacing: .06em;
  color: var(--muted);
  text-transform: uppercase;
}

.assure {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22px;
  margin-top: 40px;
}

.assure div {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.assure svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  margin-top: 3px;
  color: var(--forest);
}

.assure b {
  display: block;
  font-family: var(--hp-ui);
  font-size: 12.5px;
  font-weight: 700;
  color: var(--forest-deep);
}

.assure span span {
  font-size: .8rem;
  color: var(--muted);
  line-height: 1.6;
}

/* ================= three kinds of service — on forest ================= */
.kinds {
  position: relative;
  background: var(--forest);
  padding: 104px 0 96px;
}

.kinds-head {
  max-width: 780px;
  margin: 0 auto;
  text-align: center;
}

.kinds-head .eyebrow {
  color: var(--lime);
}

.kinds-head h2 {
  color: #fff;
  font-size: clamp(1.85rem, 2.75vw, 2.4rem);
  line-height: 1.2;
  letter-spacing: -.012em;
}

.kinds-head h2 em {
  font-family: var(--hp-heading);
  font-style: italic;
  color: var(--lime);
}

.kinds-head p {
  margin-top: 16px;
  font-size: .86rem;
  line-height: 1.82;
  color: rgba(231, 239, 230, .6);
}

.kinds-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 26px;
  margin-top: 56px;
  position: relative;
}

.kinds-grid::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 1px;
  background: rgba(255, 255, 255, .16);
}

.kinds-item {
  position: relative;
  padding-top: 42px;
  display: flex;
  flex-direction: column;
}

.kinds-item::before {
  content: "";
  position: absolute;
  top: -4px;
  left: 50%;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--lime);
  transform: translateX(-50%);
  box-shadow: 0 0 0 5px rgba(207, 243, 128, .1);
}

.kinds-item figure {
  margin: 0;
}

.kinds-item img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  border-radius: 3px;
  filter: brightness(1.02) saturate(1.03);
}

.kinds-letter {
  display: block;
  margin-top: 22px;
  font-family: var(--hp-heading);
  font-style: italic;
  font-weight: 700;
  font-size: 1.34rem;
  line-height: 1;
  color: var(--lime);
  letter-spacing: .04em;
}

.kinds-item h3 {
  margin-top: 9px;
  font-size: 1.16rem;
  line-height: 1.3;
  color: #fff;
  letter-spacing: -.01em;
}

.kinds-sub {
  display: block;
  margin-top: 8px;
  font-family: var(--hp-ui);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: .15em;
  text-transform: uppercase;
  color: rgba(231, 239, 230, .44);
}

.kinds-item p {
  margin-top: 12px;
  font-size: .85rem;
  line-height: 1.8;
  color: rgba(231, 239, 230, .6);
  flex: 1;
}

.kinds-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 22px;
  padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, .14);
}

.kinds-pill {
  font-family: var(--hp-ui);
  font-size: 9.5px;
  letter-spacing: .1em;
  text-transform: uppercase;
  color: rgba(231, 239, 230, .66);
  border: 1px solid rgba(255, 255, 255, .18);
  border-radius: 999px;
  padding: 4px 10px;
  white-space: nowrap;
}

.kinds-foot b {
  font-family: var(--hp-ui);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--lime);
  white-space: nowrap;
}

.kinds-note {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 26px;
  margin-top: 36px;
  border: 1px solid rgba(255, 255, 255, .16);
  border-radius: 6px;
  padding: 20px 26px;
}

.kinds-note p {
  font-size: .85rem;
  line-height: 1.7;
  color: rgba(231, 239, 230, .66);
  max-width: 78ch;
}

.kinds-note .link-arrow {
  flex: 0 0 auto;
  color: var(--lime);
  border-bottom-color: rgba(207, 243, 128, .45);
}

.kinds-note .link-arrow:hover {
  color: #fff;
  border-bottom-color: #fff;
}

/* ================= footer ================= */
.home-foot {
  background: var(--forest-deep);
  color: #e9f2e6;
  font-family: var(--hp-body);
  padding: 60px 0 0;
  position: relative;
  overflow: hidden;
}

.home-foot .home-container {
  position: relative;
  z-index: 3;
  padding-bottom: 24px;
}

.foot-hills {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 62%;
  height: auto;
  z-index: 1;
  opacity: .4;
  pointer-events: none;
}

.foot-hero {
  display: grid;
  grid-template-columns: 1fr 1.15fr .85fr;
  gap: 44px;
  align-items: start;
}

.foot-cta h3 {
  font-size: clamp(1.5rem, 2.15vw, 1.95rem);
  line-height: 1.26;
  color: #fff;
  letter-spacing: -.01em;
}

.foot-cta p {
  font-size: .8rem;
  line-height: 1.72;
  color: #a9c3ad;
  margin-top: 14px;
}

.news-form {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 999px;
  overflow: hidden;
  height: 48px;
  max-width: 440px;
}

.news-form input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  padding: 0 20px;
  font-family: var(--hp-ui);
  font-size: 13.5px;
  color: var(--ink);
  background: transparent;
}

.news-form input::placeholder {
  color: #8a9c90;
}

.news-form button {
  height: 100%;
  padding: 0 26px;
  background: var(--lime);
  color: var(--forest-deep);
  font-family: var(--hp-ui);
  font-size: 13.5px;
  font-weight: 600;
  white-space: nowrap;
  transition: background .2s;
}

.news-form button:hover:not(:disabled) {
  background: var(--lime-deep);
}

.news-form button:disabled {
  opacity: .75;
  cursor: default;
}

.news-feedback {
  margin-top: 10px;
  font-family: var(--hp-ui);
  font-size: 12px;
  line-height: 1.5;
  color: var(--lime);
}

.news-feedback.is-error {
  color: #ffb7b7;
}

.home-foot .social {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-top: 24px;
}

.social a {
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  color: #fff;
  opacity: .92;
  transition: color .2s, transform .2s, opacity .2s;
}

.social a:hover {
  color: var(--lime);
  opacity: 1;
  transform: translateY(-2px);
}

.social svg {
  display: block;
  height: 22px;
  width: auto;
  fill: currentColor;
}

.foot-tag {
  display: block;
  align-self: end;
  width: min(100%, 280px);
  height: auto;
  aspect-ratio: 382 / 91;
  margin: 0 0 2px auto;
}

.foot-divider {
  height: 1px;
  background: rgba(255, 255, 255, .16);
  margin: 46px 0 38px;
}

.foot-main {
  display: grid;
  grid-template-columns: .95fr 1.55fr;
  gap: 52px;
  align-items: start;
}

.foot-logo {
  height: 38px;
  width: auto;
  display: block;
}

.foot-line {
  font-size: .78rem;
  line-height: 1.85;
  color: #a9c3ad;
  margin-top: 10px;
}

.foot-icp {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  font-size: .72rem;
  line-height: 1.8;
  color: #7f9a85;
  margin-top: 8px;
}

.home-foot .foot-record-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-family: var(--hp-body);
  color: #7f9a85;
  transition: color .2s;
}

.home-foot .foot-record-link:hover,
.home-foot .foot-record-link:focus-visible {
  color: #d0e2d3;
}

.home-foot .foot-record-link img {
  width: 15px;
  height: 15px;
  flex: 0 0 15px;
}

.foot-links {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 30px;
}

.foot-links h5 {
  font-family: var(--hp-ui);
  font-size: 12.5px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 14px;
}

.foot-links li {
  margin-bottom: 9px;
}

.foot-links a {
  font-family: var(--hp-body);
  font-size: 12.5px;
  color: #b3c9b6;
  line-height: 1.6;
  transition: color .2s;
}

.foot-links a:hover,
.foot-links a:focus-visible {
  color: #fff;
}

.home-foot a:focus-visible,
.news-form button:focus-visible {
  outline: 2px solid var(--lime);
  outline-offset: 2px;
}

.home-foot .foot-pay {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 34px;
  list-style: none;
  padding: 0;
}

.foot-pay li {
  width: 48px;
  height: 30px;
  background: #fff;
  border-radius: 3px;
  overflow: hidden;
  flex: 0 0 48px;
}

.foot-pay img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

/* ================= reveal ================= */
.reveal {
  transition: opacity .7s var(--ease), transform .7s var(--ease);
}

.home-page.has-reveal .reveal:not(.in) {
  opacity: 0;
  transform: translateY(14px);
}

.home-page.has-reveal .reveal.in {
  opacity: 1;
  transform: none;
}

/* ================= responsive ================= */
@media (max-width: 1080px) {
  .example {
    grid-template-columns: 1fr;
    padding: 34px 30px 30px;
    gap: 22px;
  }

  .ex-arrow {
    flex-direction: row;
    justify-content: center;
  }

  .wish-note {
    margin: -50px auto 0;
    max-width: 86%;
    transform: rotate(-1deg);
  }

  .kinds {
    padding: 88px 0 82px;
  }

  .kinds-grid {
    gap: 18px;
    margin-top: 46px;
  }

  .flow {
    grid-template-columns: repeat(3, 1fr);
  }

  .belief {
    margin-bottom: 52px;
  }
}

@media (max-width: 900px) {
  .services {
    padding: 84px 0 96px;
  }

  .jx-head {
    grid-template-columns: 1fr;
    gap: 26px;
    align-items: start;
  }

  .jx-controls {
    align-items: flex-start;
    gap: 10px;
  }

  .jx-tabs {
    justify-content: flex-start;
    flex-wrap: nowrap;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    padding-bottom: 2px;
  }

  .jx-tab {
    flex: 0 0 auto;
    white-space: nowrap;
  }

  .jx-all {
    display: none;
  }

  .jx-panel {
    grid-template-columns: 1fr;
  }

  .jx-media {
    min-height: 300px;
  }

  .jx-aside {
    padding: 28px 24px 26px;
  }

  .routes {
    grid-template-columns: 1fr;
    gap: 22px;
    margin-top: 54px;
    padding-top: 40px;
  }

  .rt-head h3,
  .rt-head p {
    max-width: 100%;
  }

  .rt-all {
    padding-top: 16px;
  }

  .rt-track {
    padding-right: 4px;
  }

  .rt-card {
    flex: 0 0 176px;
    height: 272px;
  }

  .rt-nav {
    display: none;
  }

  .slide-copy {
    white-space: normal;
    max-width: 40ch;
  }

  .slide-lede {
    max-width: 46ch;
    font-size: .87rem;
  }

  .slide-heading {
    font-size: clamp(1.7rem, 5.4vw, 2.5rem) !important;
  }

  .wish-band {
    padding: 76px 0 70px;
  }

  .wish-rest {
    padding: 64px 0 92px;
  }

  .example {
    padding: 28px 22px 26px;
  }

  .kinds {
    padding: 84px 0;
  }

  .kinds-grid {
    grid-template-columns: 1fr;
    gap: 34px;
    margin-top: 42px;
  }

  .kinds-grid::before {
    display: none;
  }

  .kinds-item {
    padding-top: 32px;
    border-top: 1px solid rgba(255, 255, 255, .12);
  }

  .kinds-item:first-child {
    padding-top: 0;
    border-top: none;
  }

  .kinds-item::before {
    display: none;
  }

  .belief-grid {
    grid-template-columns: 1fr;
    gap: 14px;
    margin-top: 34px;
  }

  .kinds-note {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    padding: 20px 22px;
  }
}

@media (max-width: 680px) {
  .home-page {
    --navh: 64px;
  }

  .jx-controls {
    width: 100%;
  }

  .jx-tabs {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;
    gap: 8px;
    overflow: visible;
  }

  .jx-tab,
  .jx-all {
    justify-content: center;
    min-width: 0;
    white-space: normal;
    text-align: center;
  }

  .jx-all {
    display: inline-flex;
  }

  .hero {
    height: auto;
    min-height: 0;
    max-height: none;
  }

  .slide {
    position: relative;
    inset: auto;
    opacity: 1;
    visibility: visible;
    display: none;
    min-height: min(80vh, 620px);
  }

  .slide.is-active {
    display: block;
  }

  .slide::after {
    background: rgba(8, 20, 17, .42);
  }

  .slide--pagoda .slide-media {
    inset: 0;
  }

  .slide-inner {
    height: auto;
    padding: 104px 0 64px;
    max-width: none;
    min-height: inherit;
    justify-content: center;
  }

  .slide-media {
    position: absolute;
    inset: 0;
  }

  .slide-heading {
    font-size: clamp(1.38rem, 5.05vw, 1.9rem) !important;
    max-width: 100%;
    margin-left: auto;
    margin-right: auto;
    letter-spacing: .02em !important;
  }

  .slide-copy {
    white-space: normal;
    font-size: 1.02rem;
    max-width: 40ch;
  }

  .slide-lede {
    font-size: .85rem;
    max-width: 100%;
    line-height: 1.7;
    margin-top: 14px;
  }

  .slide-actions {
    flex-direction: column;
    width: 100%;
    max-width: 320px;
    margin-top: 22px;
  }

  .slide .btn {
    width: 100%;
    min-width: 0;
    flex: none;
    padding: 14px 18px;
  }

  .hero-dots {
    bottom: 22px;
    gap: 8px;
  }

  .hero-dot {
    width: 34px;
  }

  .assure {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .flow {
    grid-template-columns: 1fr;
    margin-top: 40px;
  }

  .flow-step {
    padding: 24px 20px 26px;
  }

  .belief-grid article {
    padding: 24px 22px 26px;
  }

  .belief-quote {
    max-width: 100%;
  }

  .flow-cta {
    margin-top: 38px;
  }

  .flow-cta .flow-btn {
    width: 100%;
    justify-content: center;
  }

  .home-foot {
    padding: 44px 0 0;
  }

  .foot-hero {
    grid-template-columns: 1fr;
    gap: 26px;
  }

  .foot-cta h3 {
    font-size: 1.45rem;
  }

  .news-form {
    max-width: none;
  }

  .foot-tag {
    margin: 2px auto 0 0;
    width: min(70%, 220px);
  }

  .foot-divider {
    margin: 30px 0 28px;
  }

  .foot-main {
    grid-template-columns: 1fr;
    gap: 30px;
  }

  .foot-links {
    grid-template-columns: 1fr 1fr;
    gap: 24px;
  }

  .home-foot .foot-pay {
    justify-content: flex-start;
    flex-wrap: wrap;
    margin-top: 26px;
  }

  .foot-hills {
    width: 130%;
    right: -25%;
    bottom: 0;
    opacity: .32;
  }

  .example {
    padding: 26px 18px 22px;
  }

  .wish-note {
    margin: -38px auto 0;
    max-width: 94%;
  }

  .wish-quote {
    font-size: 1.62rem;
  }

  .kinds {
    padding: 72px 0 68px;
  }

  .kinds-head p {
    font-size: .82rem;
  }

  .kinds-item h3 {
    font-size: 1.04rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ticker-track {
    animation: none;
  }

  .home-page.has-reveal .reveal:not(.in) {
    opacity: 1;
    transform: none;
  }
}
</style>
