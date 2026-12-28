<script setup>
// As formas soltas de um bloco. Escolhem-se em shapes, no site.json.
import { drawShapes } from '../lib.js';
defineProps(['v', 'b']);
</script>
<template><div v-if="drawShapes(v, b).length" class="shapes" aria-hidden="true"><span v-for="(s, n) in drawShapes(v, b)" :key="n" :class="s.class" :style="s.style" :data-grab="s.grab" v-html="s.html"></span></div></template>
