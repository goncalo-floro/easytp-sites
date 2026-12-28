<script setup>
import { drawArt } from '../lib.js';
defineProps(['b']);
</script>
<template><div v-if="!b.image && drawArt(b.art)" class="picture art" aria-hidden="true" v-html="drawArt(b.art)"></div></template>
