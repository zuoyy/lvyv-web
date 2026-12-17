<template>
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
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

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
</script>

<style scoped>
.foot-hero {
  --newsletter-lime: #cff380;
  --newsletter-lime-deep: #b9e45c;
  --newsletter-ink: #16332a;
  --newsletter-forest-deep: #0b3a30;
  --newsletter-ui: "Inter Tight", "Inter", "PingFang SC", "Microsoft YaHei", sans-serif;
  font: 16px/1.6 "Inter", "Source Han Sans SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif;
  -webkit-font-smoothing: antialiased;
  display: grid;
  grid-template-columns: 1fr 1.15fr .85fr;
  gap: 44px;
  align-items: start;
}

.foot-cta h3 {
  font-family: "Didot", "Bodoni Moda", "Playfair Display", Georgia, "Songti SC", serif;
  font-weight: 700;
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
  font-family: var(--newsletter-ui);
  font-size: 13.5px;
  color: var(--newsletter-ink);
  background: transparent;
}

.news-form input::placeholder {
  color: #8a9c90;
}

.news-form button {
  border: none;
  cursor: pointer;
  height: 100%;
  padding: 0 26px;
  background: var(--newsletter-lime);
  color: var(--newsletter-forest-deep);
  font-family: var(--newsletter-ui);
  font-size: 13.5px;
  font-weight: 600;
  white-space: nowrap;
  transition: background .2s;
}

.news-form button:hover:not(:disabled) {
  background: var(--newsletter-lime-deep);
}

.news-form button:disabled {
  opacity: .75;
  cursor: default;
}

.news-feedback {
  margin-top: 10px;
  font-family: var(--newsletter-ui);
  font-size: 12px;
  line-height: 1.5;
  color: var(--newsletter-lime);
}

.news-feedback.is-error {
  color: #ffb7b7;
}

.social {
  padding: 0;
  list-style: none;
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
  color: var(--newsletter-lime);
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

.social a:focus-visible,
.news-form button:focus-visible {
  outline: 2px solid var(--newsletter-lime);
  outline-offset: 2px;
}

@media (max-width: 680px) {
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
}
</style>
