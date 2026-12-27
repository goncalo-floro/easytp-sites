<script setup>
import Title from '../parts/Title.vue';
import Prose from '../parts/Prose.vue';
defineProps(['v', 'b', 'i']);
</script>
<template>
  <Title :v :b :i />
  <Prose :v :text="b.text" />
  <p v-if="b.email" class="email"><a :href="v.href(b.email)">{{ b.email }}</a></p>
  <ul v-if="v.links(b.links).length" class="links"><li v-for="(l, n) in v.links(b.links)" :key="n"><a :href="l.href">{{ l.text }}</a></li></ul>
</template>
