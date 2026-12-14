<template>
  <footer id="contact" class="home-foot">
    <img class="foot-hills" src="/images/home/foot-hills.webp" alt="" width="1200" height="164" loading="lazy" decoding="async" aria-hidden="true">
    <div class="home-container">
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
          <div><h5>Explore</h5><ul><li><NuxtLink to="/cities">All Cities</NuxtLink></li><li><NuxtLink to="/encounters">Top Experiences</NuxtLink></li><li><NuxtLink to="/luxury/featured-routes">Luxury Collection</NuxtLink></li></ul></div>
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
  </footer>
</template>

<script setup lang="ts">
const currentYear = useState('home-footer-year', () => new Date().getFullYear())
</script>

<style scoped>
.home-foot{--forest-deep:#0b3a30;--lime:#cff380;position:relative;overflow:hidden;padding:64px 0 0;background:var(--forest-deep);color:#e9f2e6;font-family:Inter,Arial,sans-serif}
.home-foot *{box-sizing:border-box}.home-foot .home-container{position:relative;z-index:3;width:90%;max-width:1200px;margin:0 auto;padding-bottom:24px}.foot-hills{position:absolute;right:0;bottom:0;z-index:1;width:62%;height:auto;opacity:.4;pointer-events:none}
.foot-main{display:grid;grid-template-columns:.95fr 1.55fr;gap:52px;align-items:start}.foot-logo{display:block;width:auto;height:38px}.foot-line{margin:10px 0 0;color:#a9c3ad;font-size:.78rem;line-height:1.85}.foot-icp{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:8px 0 0;color:#7f9a85;font-size:.72rem;line-height:1.8}.home-foot .foot-record-link{display:inline-flex;align-items:center;gap:5px;color:#7f9a85;text-decoration:none;transition:color .2s}.home-foot .foot-record-link img{display:block;width:15px;height:15px;object-fit:contain}.home-foot .foot-record-link:hover,.home-foot .foot-record-link:focus-visible{color:#d0e2d3}
.home-foot a:focus-visible{outline:2px solid var(--lime);outline-offset:2px}.foot-links{display:grid;grid-template-columns:repeat(4,1fr);gap:30px}.foot-links h5{margin:0 0 14px;color:#fff;font:600 12.5px Inter,Arial,sans-serif}.foot-links ul{margin:0;padding:0;list-style:none}.foot-links li{margin-bottom:9px}.foot-links a{color:#b3c9b6;font-size:12.5px;line-height:1.6;text-decoration:none}.foot-links a:hover{color:#fff}.home-foot .foot-pay{display:flex;justify-content:flex-end;gap:8px;margin:34px 0 0;padding:0;list-style:none}.foot-pay li{flex:0 0 48px;width:48px;height:30px;overflow:hidden;border-radius:3px;background:#fff}.foot-pay img{display:block;width:100%;height:100%;object-fit:contain}
@media(max-width:991px){.home-foot{padding-top:48px}.foot-main{grid-template-columns:1fr;gap:30px}.foot-links{grid-template-columns:1fr 1fr;gap:24px}.home-foot .foot-pay{justify-content:flex-start;flex-wrap:wrap;margin-top:26px}.foot-hills{right:-25%;bottom:0;width:130%;opacity:.32}}
</style>
