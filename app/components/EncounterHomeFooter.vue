<template>
  <footer id="contact" class="home-foot">
    <img class="foot-hills" src="/images/home/foot-hills.webp" alt="" width="1200" height="164" loading="lazy" decoding="async" aria-hidden="true">
    <div class="home-container">
      <div class="foot-hero">
        <div class="foot-cta">
          <h3>Start your journey<br>with LVYV</h3>
          <p>Subscribe for travel inspiration,<br>updates, and special offers.</p>
        </div>
        <div class="foot-sub">
          <form class="news-form" @submit.prevent="subscribe">
            <input
              v-model="email"
              type="email"
              placeholder="Enter your email"
              aria-label="Enter your email"
              autocomplete="email"
              maxlength="254"
              required
              :aria-describedby="message ? 'enc-footer-feedback' : undefined"
              :aria-invalid="state === 'error'"
              @input="resetFeedback"
            >
            <button type="submit" :disabled="state === 'submitting' || state === 'done' || state === 'already'">
              {{ buttonLabel }}
            </button>
          </form>
          <p v-if="message" id="enc-footer-feedback" class="news-feedback" :class="{ 'is-error': state === 'error' }" role="status">
            {{ message }}
          </p>
          <ul class="social" aria-label="Social media">
            <li><a href="https://www.facebook.com/share/1GL3GD5YAS" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><svg viewBox="0 0 320 512" aria-hidden="true"><path d="M80 299.3V512H196V299.3h86.5l18-97.8H196V166.9c0-51.7 20.3-71.5 72.7-71.5c16.3 0 29.4 .4 37 1.2V7.9C291.4 4 256.4 0 236.2 0C129.3 0 80 50.5 80 159.4v42.1H14v97.8H80z" /></svg></a></li>
            <li><a href="https://pin.it/3S1tpsiOy" target="_blank" rel="noopener noreferrer" aria-label="Pinterest"><svg viewBox="0 0 496 512" aria-hidden="true"><path d="M496 256c0 137-111 248-248 248-25.6 0-50.2-3.9-73.4-11.1 10.1-16.5 25.2-43.5 30.8-65 3-11.6 15.4-59 15.4-59 8.1 15.4 31.7 28.5 56.8 28.5 74.8 0 128.7-68.8 128.7-154.3 0-81.9-66.9-143.2-152.9-143.2-107 0-163.9 71.8-163.9 150.1 0 36.4 19.4 81.7 50.3 96.1 4.7 2.2 7.2 1.2 8.3-3.3.8-3.4 5-20.3 6.9-28.1.6-2.5.3-4.7-1.7-7.1-10.1-12.5-18.3-35.3-18.3-56.6 0-54.7 41.4-107.6 112-107.6 60.9 0 103.6 41.5 103.6 100.9 0 67.1-33.9 113.6-78 113.6-24.3 0-42.6-20.1-36.7-44.8 7-29.5 20.5-61.3 20.5-82.6 0-19-10.2-34.9-31.4-34.9-24.9 0-44.9 25.7-44.9 60.2 0 22 7.4 36.8 7.4 36.8s-24.5 103.8-29 123.2c-5 21.4-3 51.6-.9 71.2C65.4 450.9 0 361.1 0 256 0 119 111 8 248 8s248 111 248 248z" /></svg></a></li>
            <li><a href="https://www.instagram.com/lvyvofficial" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><svg viewBox="0 0 448 512" aria-hidden="true"><path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z" /></svg></a></li>
            <li><a href="https://x.com/lvyvofficial" target="_blank" rel="noopener noreferrer" aria-label="Twitter"><svg viewBox="0 0 512 512" aria-hidden="true"><path d="M459.37 151.716c.325 4.548.325 9.097.325 13.645 0 138.72-105.583 298.558-298.558 298.558-59.452 0-114.68-17.219-161.137-47.106 8.447.974 16.568 1.299 25.34 1.299 49.055 0 94.213-16.568 130.274-44.832-46.132-.975-84.792-31.188-98.112-72.772 6.498.974 12.995 1.624 19.818 1.624 9.421 0 18.843-1.3 27.614-3.573-48.081-9.747-84.143-51.98-84.143-102.985v-1.299c13.969 7.797 30.214 12.67 47.431 13.319-28.264-18.843-46.781-51.005-46.781-87.391 0-19.492 5.197-37.36 14.294-52.954 51.655 63.675 129.3 105.258 216.365 109.807-1.624-7.797-2.599-15.918-2.599-24.04 0-57.828 46.782-104.934 104.934-104.934 30.213 0 57.502 12.67 76.67 33.137 23.715-4.548 46.456-13.32 66.599-25.34-7.798 24.366-24.366 44.833-46.132 57.827 21.117-2.273 41.584-8.122 60.426-16.243-14.292 20.791-32.161 39.308-52.628 54.253z" /></svg></a></li>
            <li><a href="https://www.tiktok.com/@lvyvofficial" target="_blank" rel="noopener noreferrer" aria-label="TikTok"><svg viewBox="0 0 448 512" aria-hidden="true"><path d="M448,209.91a210.06,210.06,0,0,1-122.77-39.25V349.38A162.55,162.55,0,1,1,185,188.31V278.2a74.62,74.62,0,1,0,52.23,71.18V0l88,0a121.18,121.18,0,0,0,1.86,22.17h0A122.18,122.18,0,0,0,381,102.39a121.43,121.43,0,0,0,67,20.14Z" /></svg></a></li>
            <li><a href="https://www.reddit.com/r/lvyvchina" target="_blank" rel="noopener noreferrer" aria-label="Reddit"><svg viewBox="0 0 512 512" aria-hidden="true"><path d="M0 256C0 114.6 114.6 0 256 0S512 114.6 512 256s-114.6 256-256 256L37.1 512c-13.7 0-20.5-16.5-10.9-26.2L75 437C28.7 390.7 0 326.7 0 256zM349.6 153.6c23.6 0 42.7-19.1 42.7-42.7s-19.1-42.7-42.7-42.7c-20.6 0-37.8 14.6-41.8 34c-34.5 3.7-61.4 33-61.4 68.4l0 .2c-37.5 1.6-71.8 12.3-99 29.1c-10.1-7.8-22.8-12.5-36.5-12.5c-33 0-59.8 26.8-59.8 59.8c0 24 14.1 44.6 34.4 54.1c2 69.4 77.6 125.2 170.6 125.2s168.7-55.9 170.6-125.3c20.2-9.6 34.1-30.2 34.1-54c0-33-26.8-59.8-59.8-59.8c-13.7 0-26.3 4.6-36.4 12.4c-27.4-17-62.1-27.7-100-29.1l0-.2c0-25.4 18.9-46.5 43.4-49.9l0 0c4.4 18.8 21.3 32.8 41.5 32.8zM177.1 246.9c16.7 0 29.5 17.6 28.5 39.3s-13.5 29.6-30.3 29.6s-31.4-8.8-30.4-30.5s15.4-38.3 32.1-38.3zm190.1 38.3c1 21.7-13.7 30.5-30.4 30.5s-29.3-7.9-30.3-29.6c-1-21.7 11.8-39.3 28.5-39.3s31.2 16.6 32.1 38.3zm-48.1 56.7c-10.3 24.6-34.6 41.9-63 41.9s-52.7-17.3-63-41.9c-1.2-2.9 .8-6.2 3.9-6.5c18.4-1.9 38.3-2.9 59.1-2.9s40.7 1 59.1 2.9c3.1 .3 5.1 3.6 3.9 6.5z" /></svg></a></li>
          </ul>
        </div>
        <img class="foot-tag" src="/images/common/footer-slogan.svg" alt="Go, meet someone." width="382" height="91">
      </div>

      <div class="foot-divider"></div>
      <div class="foot-main">
        <div class="foot-brand">
          <img class="foot-logo" src="/images/common/logo-footer.svg" alt="LVYV 旅遇">
          <p class="foot-line">The First Friends in China.</p>
          <p class="foot-line">© {{ currentYear }} Beijing LVYV International Travel Co., Ltd.</p>
          <p class="foot-icp">
            <a href="https://zzlz.gsxt.gov.cn/businessCheck/verifKey.do?showType=p&amp;serial=91110101MAKF4XU185-SAIC_SHOW_10000091110101MAKF4XU1851784705248157&amp;signData=MEUCIQCAptI+6G+AsKo4TFSprcYjTn9cnGu+S+tBBIork1PibQIgD+GcoDzK3VA3WAIx3gz+ERcY6rtfCmm2AllRnoM44BM=" target="_blank" rel="noopener" referrerpolicy="origin" class="foot-record-link" aria-label="电子营业执照"><img src="/images/common/yyzz-48.webp" alt="电子营业执照" width="16" height="16" loading="lazy"></a>
            <a href="https://beian.mps.gov.cn/#/query/webSearch?code=11011302008211" rel="noopener noreferrer" target="_blank" class="foot-record-link"><img src="/images/common/gongan.webp" alt="公安备案图标" width="16" height="16" loading="lazy"><span>京公网安备11011302008211号</span></a>
            <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer" class="foot-record-link">京ICP备2026042546号-1</a>
          </p>
        </div>
        <div class="foot-links">
          <div><h5>Explore</h5><ul><li><NuxtLink to="/#hero">All Cities</NuxtLink></li><li><NuxtLink to="/#services">Top Experiences</NuxtLink></li><li><NuxtLink to="/#services">Luxury Collection</NuxtLink></li></ul></div>
          <div><h5>Community</h5><ul><li><NuxtLink to="/encounters">Encounters</NuxtLink></li><li><NuxtLink to="/wish">Wish Pool</NuxtLink></li><li><NuxtLink to="/about">Mission</NuxtLink></li></ul></div>
          <div><h5>Company</h5><ul><li><NuxtLink to="/about">About Us</NuxtLink></li><li><a href="#contact">Careers</a></li><li><a href="#contact">Contact</a></li></ul></div>
          <div><h5>Support</h5><ul><li><NuxtLink to="/en/faq/">FAQ</NuxtLink></li><li><NuxtLink to="/terms">Terms &amp; Conditions</NuxtLink></li><li><NuxtLink to="/intellectual-property-rights">Intellectual Property Rights</NuxtLink></li></ul></div>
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
    <a v-if="props.showChatFab" class="chat-fab" :class="{ show: showChat }" href="#contact" aria-label="Chat with a designer">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 01-8.5 8.5 8.9 8.9 0 01-3.7-.8L3 21l1.8-5.4A8.4 8.4 0 0112 3a8.4 8.4 0 019 8.5z" /></svg>
      <span>Chat with a designer</span>
    </a>
  </footer>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = withDefaults(defineProps<{ showChatFab?: boolean }>(), { showChatFab: true })
const currentYear = useState('home-footer-year', () => new Date().getFullYear())
const email = ref('')
const state = ref<'idle' | 'submitting' | 'done' | 'already' | 'error'>('idle')
const newsletter = useNewsletterSubscription()
const showChat = ref(false)
const buttonLabel = computed(() => state.value === 'submitting' ? 'Sending...' : state.value === 'done' || state.value === 'already' ? 'Subscribed' : 'Subscribe')
const message = computed(() => state.value === 'done' ? 'If confirmation is needed, check your inbox within 24 hours.' : state.value === 'already' ? 'This email is already subscribed.' : state.value === 'error' ? 'We could not start your subscription. Please try again.' : '')

function resetFeedback() {
  if (state.value !== 'submitting') state.value = 'idle'
}

async function subscribe() {
  if (!email.value.trim() || ['submitting', 'done', 'already'].includes(state.value)) return
  state.value = 'submitting'
  try {
    const result = await newsletter.subscribe(email.value.trim())
    state.value = result.status === 'ALREADY_SUBSCRIBED' ? 'already' : 'done'
    if (state.value === 'done') email.value = ''
  } catch {
    state.value = 'error'
  }
}

function updateChatVisibility() {
  showChat.value = window.scrollY > 620
}

onMounted(() => {
  if (!props.showChatFab) return
  updateChatVisibility()
  window.addEventListener('scroll', updateChatVisibility, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', updateChatVisibility))
</script>

<style scoped>
.home-foot{--forest-deep:#0b3a30;--forest:#105446;--lime:#cff380;--lime-deep:#b9e45c;--ink:#16332a;position:relative;overflow:hidden;padding:60px 0 0;background:var(--forest-deep);color:#e9f2e6;font-family:Inter,Arial,sans-serif}
.home-foot *{box-sizing:border-box}.home-foot .home-container{position:relative;z-index:3;width:90%;max-width:1200px;margin:0 auto;padding-bottom:24px}.foot-hills{position:absolute;right:0;bottom:0;z-index:1;width:62%;height:auto;opacity:.4;pointer-events:none}
.foot-hero{display:grid;grid-template-columns:1fr 1.15fr .85fr;gap:44px;align-items:start}.foot-cta h3{margin:0;color:#fff;font:400 clamp(1.5rem,2.15vw,1.95rem)/1.26 "Playfair Display",Georgia,serif;letter-spacing:0}.foot-cta p{margin:14px 0 0;color:#a9c3ad;font-size:.8rem;line-height:1.72}
.foot-sub{padding-top:2px}.home-foot .news-form{display:flex;align-items:center;max-width:440px;height:48px;overflow:hidden;border-radius:999px;background:#fff}.home-foot .news-form input{flex:1;min-width:0;padding:0 20px;border:0;outline:none;background:transparent;color:var(--ink);font:13.5px Inter,Arial,sans-serif}.home-foot .news-form input::placeholder{color:#8a9c90}.home-foot .news-form button{height:100%;padding:0 26px;border:0;background:var(--lime);color:var(--forest-deep);font:600 13.5px Inter,Arial,sans-serif;white-space:nowrap;cursor:pointer}.home-foot .news-form button:hover:not(:disabled){background:var(--lime-deep)}.home-foot .news-form button:disabled{opacity:.75;cursor:default}.news-feedback{margin:10px 0 0!important;color:var(--lime);font-size:12px;line-height:1.5}.news-feedback.is-error{color:#ffb7b7}
.home-foot .social{display:flex;align-items:center;gap:24px;margin:24px 0 0;padding:0;list-style:none}.home-foot .social a{display:grid;width:30px;height:30px;place-items:center;color:#fff;opacity:.92;transition:color .2s,transform .2s,opacity .2s}.home-foot .social a:hover{color:var(--lime);opacity:1;transform:translateY(-2px)}.home-foot .social svg{display:block;width:auto;height:22px;fill:currentColor}
.foot-tag{display:block;align-self:end;width:min(100%,280px);height:auto;aspect-ratio:382/91;margin:0 0 2px auto}.foot-divider{height:1px;margin:46px 0 38px;background:rgba(233,242,230,.12)}.foot-main{display:grid;grid-template-columns:.95fr 1.55fr;gap:52px;align-items:start}.foot-logo{display:block;width:auto;height:38px}.foot-line{margin:10px 0 0;color:#a9c3ad;font-size:.78rem;line-height:1.85}.foot-icp{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:8px 0 0;color:#7f9a85;font-size:.72rem;line-height:1.8}.home-foot .foot-record-link{display:inline-flex;align-items:center;gap:5px;color:#7f9a85;text-decoration:none;transition:color .2s}.home-foot .foot-record-link img{display:block;width:15px;height:15px;object-fit:contain}.home-foot .foot-record-link:hover,.home-foot .foot-record-link:focus-visible{color:#d0e2d3}
.home-foot a:focus-visible,.home-foot .news-form button:focus-visible{outline:2px solid var(--lime);outline-offset:2px}
.foot-links{display:grid;grid-template-columns:repeat(4,1fr);gap:30px}.foot-links h5{margin:0 0 14px;color:#fff;font:600 12.5px Inter,Arial,sans-serif}.foot-links ul{margin:0;padding:0;list-style:none}.foot-links li{margin-bottom:9px}.foot-links a{color:#b3c9b6;font-size:12.5px;line-height:1.6;text-decoration:none}.foot-links a:hover{color:#fff}.home-foot .foot-pay{display:flex;justify-content:flex-end;gap:8px;margin:34px 0 0;padding:0;list-style:none}.foot-pay li{flex:0 0 48px;width:48px;height:30px;overflow:hidden;border-radius:3px;background:#fff}.foot-pay img{display:block;width:100%;height:100%;object-fit:contain}
.home-foot .chat-fab{position:fixed;right:26px;bottom:26px;z-index:900;display:inline-flex;align-items:center;gap:9px;padding:13px 20px;transform:translateY(12px);border-radius:999px;background:var(--forest);color:#fff;font-size:13px;font-weight:600;opacity:0;pointer-events:none;text-decoration:none;transition:opacity .3s,transform .3s cubic-bezier(.22,.7,.2,1),background .2s}.home-foot .chat-fab.show{transform:none;opacity:1;pointer-events:auto}.home-foot .chat-fab:hover{background:var(--forest-deep)}.home-foot .chat-fab svg{width:17px;height:17px;color:var(--lime)}
@media(max-width:991px){.home-foot{padding-top:44px}.foot-hero{grid-template-columns:1fr;gap:26px}.foot-cta h3{font-size:1.45rem}.home-foot .news-form{max-width:none}.foot-tag{width:min(70%,220px);margin:2px auto 0 0}.foot-divider{margin:30px 0 28px}.foot-main{grid-template-columns:1fr;gap:30px}.foot-links{grid-template-columns:1fr 1fr;gap:24px}.home-foot .foot-pay{justify-content:flex-start;flex-wrap:wrap;margin-top:26px}.foot-hills{right:-25%;bottom:0;width:130%;opacity:.32}.home-foot .chat-fab{right:14px;bottom:14px;padding:12px}.home-foot .chat-fab span{display:none}}
</style>
