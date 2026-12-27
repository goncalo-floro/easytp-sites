<script setup>
import Title from '../parts/Title.vue';
import Prose from '../parts/Prose.vue';
defineProps(['v', 'b', 'i']);
</script>
<template>
  <Title :v :b :i />
  <ol class="timeline-list">
    <li v-for="(x, n) in b.items" :key="n"><p class="when">{{ v.t(x.when) }}</p><div><h3>{{ v.t(x.title) }}</h3><Prose :v :text="x.text" /></div></li>
  </ol>
</template>
