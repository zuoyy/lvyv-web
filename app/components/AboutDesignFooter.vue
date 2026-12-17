<template>
  <footer id="contact" class="about-foot">
    <img class="about-foot__hills" src="/images/home/foot-hills.webp" alt="" width="1200" height="164" aria-hidden="true">
    <div class="about-foot__container">
      <HomeFooterNewsletter />

      <div class="about-foot__divider" />

      <div class="about-foot__main">
        <div class="about-foot__brand">
          <img class="about-foot__logo" src="/images/common/logo-footer.svg" alt="LVYV 旅遇" width="140" height="38">
          <p>The First Friends in China.</p>
          <p>© {{ currentYear }} Beijing LVYV International Travel Co., Ltd.</p>
          <p class="about-foot__records">
            <a href="https://zzlz.gsxt.gov.cn/businessCheck/verifKey.do?showType=p&amp;serial=91110101MAKF4XU185-SAIC_SHOW_10000091110101MAKF4XU1851784705248157&amp;signData=MEUCIQCAptI+6G+AsKo4TFSprcYjTn9cnGu+S+tBBIork1PibQIgD+GcoDzK3VA3WAIx3gz+ERcY6rtfCmm2AllRnoM44BM=" target="_blank" rel="noopener" referrerpolicy="origin" aria-label="电子营业执照">
              <img src="/images/common/yyzz-48.webp" alt="电子营业执照" width="16" height="16" loading="lazy">
            </a>
            <a href="https://beian.mps.gov.cn/#/query/webSearch?code=11011302008211" target="_blank" rel="noopener noreferrer">
              <img src="/images/common/gongan.webp" alt="公安备案图标" width="16" height="16" loading="lazy">
              <span>京公网安备11011302008211号</span>
            </a>
            <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">京ICP备2026042546号-1</a>
          </p>
        </div>
        <div class="about-foot__links">
          <div><h3>Explore</h3><ul><li><NuxtLink to="/cities">All Cities</NuxtLink></li><li><NuxtLink to="/encounters">Top Experiences</NuxtLink></li><li><NuxtLink to="/luxury/featured-routes">Luxury Collection</NuxtLink></li></ul></div>
          <div><h3>Community</h3><ul><li><NuxtLink to="/encounters">Encounters</NuxtLink></li><li><NuxtLink to="/wish">Wish Pool</NuxtLink></li><li><NuxtLink to="/about">Mission</NuxtLink></li></ul></div>
          <div><h3>Company</h3><ul><li><NuxtLink to="/about">About Us</NuxtLink></li><li><a href="mailto:hello@lvyv.com?subject=Careers">Careers</a></li><li><a href="mailto:hello@lvyv.com">Contact</a></li></ul></div>
          <div><h3>Support</h3><ul><li><NuxtLink to="/en/faq/">FAQ</NuxtLink></li><li><NuxtLink to="/terms">Terms &amp; Conditions</NuxtLink></li><li><NuxtLink to="/intellectual-property-rights">Intellectual Property Rights</NuxtLink></li></ul></div>
        </div>
      </div>

      <ul class="about-foot__pay" aria-label="Accepted payment methods">
        <li><img src="/images/payment/visa.webp" alt="Visa" width="320" height="200" loading="lazy"></li>
        <li><img src="/images/payment/mastercard.webp" alt="Mastercard" width="320" height="200" loading="lazy"></li>
        <li><img src="/images/payment/maestro.webp" alt="Maestro" width="320" height="200" loading="lazy"></li>
        <li><img src="/images/payment/discover.webp" alt="Discover" width="288" height="200" loading="lazy"></li>
        <li><img src="/images/payment/diners-club.webp" alt="Diners Club" width="276" height="200" loading="lazy"></li>
      </ul>
    </div>
  </footer>
</template>

<script setup lang="ts">
const currentYear = useState('home-footer-year', () => new Date().getFullYear())
</script>

<style scoped>
.about-foot{--forest-deep:#0b3a30;--lime:#cff380;position:relative;overflow:hidden;padding:60px 0 0;background:var(--forest-deep);color:#e9f2e6;font-family:Inter,Arial,sans-serif}
.about-foot *{box-sizing:border-box}.about-foot__container{position:relative;z-index:3;width:90%;max-width:1200px;margin:0 auto;padding-bottom:24px}.about-foot__hills{position:absolute;right:0;bottom:0;z-index:1;width:62%;height:auto;opacity:.4;pointer-events:none}
.about-foot__divider{height:1px;margin:46px 0 38px;background:rgba(255,255,255,.16)}.about-foot__main{display:grid;grid-template-columns:.95fr 1.55fr;gap:52px;align-items:start}.about-foot__logo{display:block;width:auto;height:38px}.about-foot__brand>p{margin-top:10px;color:#a9c3ad;font-size:.78rem;line-height:1.85}.about-foot__brand .about-foot__records{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin-top:8px;color:#7f9a85;font-size:.72rem}.about-foot__records a{display:inline-flex;align-items:center;gap:5px;color:#7f9a85;text-decoration:none}.about-foot__records img{display:block;width:15px;height:15px;object-fit:contain}.about-foot a:focus-visible{outline:2px solid #cff380;outline-offset:2px}
.about-foot__links{display:grid;grid-template-columns:repeat(4,1fr);gap:30px}.about-foot__links h3{margin:0 0 14px;color:#fff;font:600 12.5px "Inter Tight App",Inter,sans-serif}.about-foot__links ul{margin:0;padding:0;list-style:none}.about-foot__links li{margin-bottom:9px}.about-foot__links a{color:#b3c9b6;font-size:12.5px;line-height:1.6;text-decoration:none}.about-foot__links a:hover{color:#fff}.about-foot__pay{display:flex;justify-content:flex-end;gap:8px;margin:34px 0 0;padding:0;list-style:none}.about-foot__pay li{width:48px;height:30px;flex:0 0 48px;overflow:hidden;border-radius:3px;background:#fff}.about-foot__pay img{display:block;width:100%;height:100%;object-fit:contain}
@media(max-width:900px){.about-foot{padding-top:44px}.about-foot__divider{margin:30px 0 28px}.about-foot__main{grid-template-columns:1fr;gap:30px}.about-foot__links{grid-template-columns:1fr 1fr;gap:24px}.about-foot__pay{justify-content:flex-start;flex-wrap:wrap;margin-top:26px}.about-foot__hills{right:-25%;bottom:0;width:130%;opacity:.32}}
</style>
