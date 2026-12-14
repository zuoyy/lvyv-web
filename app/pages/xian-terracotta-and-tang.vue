<template>
  <main class="trip-landing">
    <header class="hero" style="--trip-photo: url('/images/cities/xian/encounter-warriors.webp')">
      <div>
        <h1>Xi’an · Terracotta Warriors & Tang Culture</h1>
        <p>4 days · 3 nights · Private, English-guided trip</p>
        <a href="#packages-title">See packages</a>
      </div>
    </header>
    <div class="trip-copy">
      <h2>Itinerary</h2>
      <ol>
        <li><strong>Arrival and dumpling workshop</strong><p>Meet your driver for a private transfer and make dumplings with a local host.</p></li>
        <li><strong>Silk Road collections and Tang Chang’an</strong><p>Visit the Shaanxi History Museum and walk around the Big Wild Goose Pagoda.</p></li>
        <li><strong>Terracotta Warriors and Huaqing Palace</strong><p>Explore the archaeological site and palace gardens in Lintong before an evening performance.</p></li>
        <li><strong>Morning market, Bell Tower and city wall</strong><p>Try a local breakfast and visit the old city before your departure transfer.</p></li>
      </ol>
      <StorePackagePicker product-code="xian_2" />
      <h2>Frequently asked questions</h2>
      <details><summary>What is included?</summary><p>Private transfers, an English-speaking guide, listed admissions and the dumpling workshop. Accommodation and flights are booked separately.</p></details>
      <details><summary>When will I receive my meeting details?</summary><p>Our team will share pickup and meeting details in My orders.</p></details>
    </div>
    <p><NuxtLink to="/cities">Explore more China tours</NuxtLink> · <NuxtLink to="/en/faq/">Plan your visit</NuxtLink></p>
  </main>
</template>

<script setup lang="ts">
const { title, description } = { title: 'Xi’an Terracotta Warriors & Tang Culture | LVYV', description: 'A private four-day Xi’an trip with the Terracotta Warriors, Tang culture and a local dumpling workshop.' }
const path = '/xian-terracotta-and-tang'
useLvyvSeo({
  title, description, path, image: '/images/cities/xian/encounter-warriors.webp',
  jsonLd: [webPageJsonLd(title, description, path), breadcrumbJsonLd([
    { name: 'Home', path: '/' }, { name: 'Cities', path: '/cities' }, { name: title, path }
  ])]
})
</script>

<style scoped src="~/assets/css/trip-landing.css"></style>
