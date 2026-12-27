<script setup>
import Title from '../parts/Title.vue';
import Prose from '../parts/Prose.vue';
import { videoOf } from '../lib.js';
defineProps(['v', 'b', 'i']);
</script>
<template>
  <Title :v :b :i />
  <iframe v-if="videoOf(b.url).frame" class="player" :src="videoOf(b.url).frame" :title="v.t(b.title) || 'Video'" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
  <video v-if="videoOf(b.url).file" class="player" :src="v.src(videoOf(b.url).file)" controls preload="metadata"></video>
  <Prose :v :text="b.text" />
</template>
