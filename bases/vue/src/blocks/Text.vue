<script setup>
import Title from '../parts/Title.vue';
import Prose from '../parts/Prose.vue';
defineProps(['v', 'b', 'i']);
</script>
<template>
  <Title :v :b :i />
  <Prose :v :text="b.text" />
</template>
