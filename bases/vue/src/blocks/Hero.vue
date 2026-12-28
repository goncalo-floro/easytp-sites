<script setup>
import Title from '../parts/Title.vue';
import Prose from '../parts/Prose.vue';
import Buttons from '../parts/Buttons.vue';
import Picture from '../parts/Picture.vue';
import Art from '../parts/Art.vue';
defineProps(['v', 'b', 'i']);
</script>
<template>
  <div class="words"><Title :v :b :i /><Prose :v :text="b.text" /><Buttons :v :list="b.buttons" /></div>
  <Picture :v :file="b.image" :alt="b.alt" :eager="i === 0" />
  <Art :b />
</template>
