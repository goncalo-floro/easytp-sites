<script setup>
import Title from '../parts/Title.vue';
import Prose from '../parts/Prose.vue';
defineProps(['v', 'b', 'i']);
</script>
<template>
  <Title :v :b :i />
  <div class="faq-list"><details v-for="(x, n) in b.items" :key="n"><summary>{{ v.t(x.question) }}</summary><Prose :v :text="x.answer" /></details></div>
</template>
