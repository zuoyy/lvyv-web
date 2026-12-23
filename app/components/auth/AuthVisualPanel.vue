<template>
  <aside class="modern-auth-visual" aria-label="Christmas 2027 China trip presale">
    <div class="modern-auth-visual-stage">
      <img
        :src="heroAuthChristmasWebp"
        alt="This Christmas, book your 2027 China trip. For $69, lock in a China trip bundle worth $171."
        width="1532"
        height="1640"
        class="modern-auth-visual-poster"
      >
      <NuxtLink
        to="/campaigns/christmas"
        class="modern-auth-visual-cta"
        aria-label="Get the bundle for $69"
      />
    </div>
  </aside>
</template>

<script setup lang="ts">
import heroAuthChristmasWebp from '~/assets/generated/auth/hero-auth-christmas.webp'
</script>
