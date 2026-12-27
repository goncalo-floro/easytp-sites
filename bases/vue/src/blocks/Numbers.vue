<script setup>
import Title from '../parts/Title.vue';
defineProps(['v', 'b', 'i']);
</script>
<template>
  <Title :v :b :i />
  <dl class="numbers-list"><div v-for="(x, n) in b.items" :key="n"><dt>{{ v.t(x.label) }}</dt><dd>{{ v.t(x.value) }}</dd></div></dl>
</template>
