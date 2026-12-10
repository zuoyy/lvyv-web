<template>
  <footer id="contact" class="enc-home-footer">
    <img class="footer-hills" src="/images/home/foot-hills.webp" alt="" width="1200" height="164" loading="lazy">
    <div class="footer-inner">
      <div class="footer-top">
        <div>
          <h2>Start your journey<br>with LVYV</h2>
          <p>Subscribe for travel inspiration,<br>updates, and special offers.</p>
        </div>
        <div class="footer-subscribe">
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
              @input="state = 'idle'"
            >
            <button type="submit" :disabled="state === 'submitting' || state === 'done'">
              {{ buttonLabel }}
            </button>
          </form>
          <p v-if="message" id="enc-footer-feedback" class="feedback" :class="{ error: state === 'error' }" role="status">
            {{ message }}
          </p>
          <div class="social-links" aria-label="Social media">
            <a href="https://www.facebook.com/share/1GL3GD5YAS" target="_blank" rel="noopener noreferrer" aria-label="Facebook">f</a>
            <a href="https://pin.it/3S1tpsiOy" target="_blank" rel="noopener noreferrer" aria-label="Pinterest">p</a>
            <a href="https://www.instagram.com/lvyvofficial" target="_blank" rel="noopener noreferrer" aria-label="Instagram">ig</a>
            <a href="https://x.com/lvyvofficial" target="_blank" rel="noopener noreferrer" aria-label="X">x</a>
          </div>
        </div>
        <img class="footer-tag" src="/images/common/footer-slogan.svg" alt="Go, meet someone." width="382" height="91">
      </div>

      <div class="footer-divider"></div>
      <div class="footer-main">
        <div>
          <img class="footer-logo" src="/images/common/logo-footer.svg" alt="LVYV 旅遇">
          <p class="footer-line">The First Friends in China.</p>
          <p class="footer-line">© {{ currentYear }} Beijing LVYV International Travel Co., Ltd.</p>
          <p class="footer-record">京公网安备11011302008211号　京ICP备2026042546号-1</p>
        </div>
        <div class="footer-links">
          <div><h3>Explore</h3><ul><li><NuxtLink to="/cities/xian">All Cities</NuxtLink></li><li><NuxtLink to="/encounters">Top Experiences</NuxtLink></li><li><NuxtLink to="/">Luxury Collection</NuxtLink></li></ul></div>
          <div><h3>Community</h3><ul><li><NuxtLink to="/encounters">Encounters</NuxtLink></li><li><NuxtLink to="/wish">Wish Pool</NuxtLink></li><li><NuxtLink to="/about">Mission</NuxtLink></li></ul></div>
          <div><h3>Company</h3><ul><li><NuxtLink to="/about">About Us</NuxtLink></li><li><a href="#contact">Careers</a></li><li><a href="#contact">Contact</a></li></ul></div>
          <div><h3>Support</h3><ul><li><NuxtLink to="/en/faq/">FAQ</NuxtLink></li><li><NuxtLink to="/terms">Terms &amp; Conditions</NuxtLink></li><li><NuxtLink to="/intellectual-property-rights">Intellectual Property Rights</NuxtLink></li></ul></div>
        </div>
      </div>
      <ul class="payment-list" aria-label="Accepted payment methods">
        <li><img src="/images/payment/visa.webp" alt="Visa" width="320" height="200" loading="lazy"></li>
        <li><img src="/images/payment/mastercard.webp" alt="Mastercard" width="320" height="200" loading="lazy"></li>
        <li><img src="/images/payment/maestro.webp" alt="Maestro" width="320" height="200" loading="lazy"></li>
        <li><img src="/images/payment/discover.webp" alt="Discover" width="288" height="200" loading="lazy"></li>
        <li><img src="/images/payment/diners-club.webp" alt="Diners Club" width="276" height="200" loading="lazy"></li>
      </ul>
    </div>
    <a class="chat-fab" :class="{ show: showChat }" href="#contact" aria-label="Chat with a designer">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 01-8.5 8.5 8.9 8.9 0 01-3.7-.8L3 21l1.8-5.4A8.4 8.4 0 0112 3a8.4 8.4 0 019 8.5z" /></svg>
      <span>Chat with a designer</span>
    </a>
  </footer>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const currentYear = useState('home-footer-year', () => new Date().getFullYear())
const email = ref('')
const state = ref<'idle' | 'submitting' | 'done' | 'already' | 'error'>('idle')
const newsletter = useNewsletterSubscription()
const showChat = ref(false)
const buttonLabel = computed(() => state.value === 'submitting' ? 'Sending...' : state.value === 'done' || state.value === 'already' ? 'Subscribed' : 'Subscribe')
const message = computed(() => state.value === 'done' ? 'If confirmation is needed, check your inbox within 24 hours.' : state.value === 'already' ? 'This email is already subscribed.' : state.value === 'error' ? 'We could not start your subscription. Please try again.' : '')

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
  updateChatVisibility()
  window.addEventListener('scroll', updateChatVisibility, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', updateChatVisibility))
</script>

<style scoped>
.enc-home-footer{--deep:#0b3a30;--lime:#cff380;--lime-deep:#b9e45c;--ink:#16332a;--ease:cubic-bezier(.22,.7,.2,1);position:relative;overflow:hidden;padding:60px 0 0;background:var(--deep);color:#e9f2e6;font-family:Inter,Arial,sans-serif}
.footer-inner{position:relative;z-index:2;width:90%;max-width:1200px;margin:0 auto;padding-bottom:24px}
.footer-hills{position:absolute;right:0;bottom:0;width:62%;height:auto;opacity:.4;pointer-events:none}
.footer-top{display:grid;grid-template-columns:1fr 1.15fr .85fr;gap:44px;align-items:start}
.footer-top h2{margin:0;color:#fff;font-family:"Playfair Display",Georgia,serif;font-size:clamp(24px,2.15vw,31px);line-height:1.26}
.footer-top p{margin:14px 0 0;color:#a9c3ad;font-size:13px;line-height:1.72}
.footer-subscribe{padding-top:2px}.news-form{display:flex;max-width:440px;height:48px;overflow:hidden;border-radius:999px;background:#fff}.news-form input{flex:1;min-width:0;padding:0 20px;border:0;outline:none;background:transparent;color:var(--ink);font:13.5px Inter,Arial,sans-serif}.news-form input::placeholder{color:#8a9c90}.news-form button{height:100%;padding:0 26px;border:0;background:var(--lime);color:var(--deep);font:600 13.5px Inter,Arial,sans-serif;cursor:pointer}.news-form button:hover{background:var(--lime-deep)}.news-form button:disabled{cursor:default}.feedback{margin:10px 0 0!important;color:#d5efaa!important;font-size:12px!important}.feedback.error{color:#ffc1b5!important}.social-links{display:flex;gap:20px;margin-top:24px}.social-links a{display:grid;width:30px;height:30px;place-items:center;color:#fff;font-size:16px;font-weight:700;text-decoration:none}.social-links a:hover{color:var(--lime)}.footer-tag{display:block;align-self:end;width:min(100%,280px);height:auto;margin:0 0 2px auto}.footer-divider{height:1px;margin:46px 0 38px;background:rgba(255,255,255,.16)}.footer-main{display:grid;grid-template-columns:.95fr 1.55fr;gap:52px;align-items:start}.footer-logo{display:block;width:auto;height:38px}.footer-line{margin:10px 0 0;color:#a9c3ad;font-size:12.5px;line-height:1.85}.footer-record{margin:8px 0 0;color:#7f9a85;font-size:11.5px;line-height:1.8}.footer-links{display:grid;grid-template-columns:repeat(4,1fr);gap:30px}.footer-links h3{margin:0 0 14px;color:#fff;font-size:12.5px;font-family:Inter,Arial,sans-serif;font-weight:600}.footer-links ul{margin:0;padding:0;list-style:none}.footer-links li{margin-bottom:9px}.footer-links a{color:#b3c9b6;font-size:12.5px;line-height:1.6;text-decoration:none}.footer-links a:hover{color:#fff}.payment-list{display:flex;justify-content:flex-end;gap:8px;margin:34px 0 0;padding:0;list-style:none}.payment-list li{flex:0 0 48px;width:48px;height:30px;overflow:hidden;border-radius:3px;background:#fff}.payment-list img{display:block;width:100%;height:100%;object-fit:contain}.chat-fab{position:fixed;right:26px;bottom:26px;z-index:900;display:inline-flex;align-items:center;gap:9px;padding:13px 20px;transform:translateY(12px);border-radius:999px;background:#105446;color:#fff;font-size:13px;font-weight:600;opacity:0;pointer-events:none;text-decoration:none;transition:opacity .3s,transform .3s var(--ease),background .2s}.chat-fab.show{transform:none;opacity:1;pointer-events:auto}.chat-fab:hover{background:var(--deep)}.chat-fab svg{width:17px;height:17px;color:var(--lime)}
@media(max-width:991px){.enc-home-footer{padding-top:44px}.footer-top{grid-template-columns:1fr;gap:26px}.footer-top h2{font-size:23px}.news-form{max-width:none}.footer-tag{width:min(70%,220px);margin:2px auto 0 0}.footer-divider{margin:30px 0 28px}.footer-main{grid-template-columns:1fr;gap:30px}.footer-links{grid-template-columns:1fr 1fr;gap:24px}.payment-list{justify-content:flex-start;flex-wrap:wrap;margin-top:26px}.footer-hills{right:-25%;bottom:0;width:130%;opacity:.32}.chat-fab{right:14px;bottom:14px;padding:12px}.chat-fab span{display:none}}
</style>
