<script setup>
import Prose from '../parts/Prose.vue';
defineProps(['v', 'b', 'i']);
</script>
<template>
  <blockquote><Prose :v :text="b.text" /></blockquote>
  <p v-if="v.t(b.author)" class="by">{{ v.t(b.author) }}</p>
</template>
