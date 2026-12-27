<script setup>
import Title from '../parts/Title.vue';
import Picture from '../parts/Picture.vue';
defineProps(['v', 'b', 'i']);
</script>
<template>
  <Title :v :b :i />
  <ul class="gallery-list">
    <li v-for="(p, n) in (b.items ?? []).filter(p => p.image)" :key="n"><figure><a :href="v.src(p.image)"><Picture :v :file="p.image" :alt="p.alt" /></a><figcaption v-if="v.t(p.caption)">{{ v.t(p.caption) }}</figcaption></figure></li>
  </ul>
</template>
