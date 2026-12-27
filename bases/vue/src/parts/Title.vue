<script setup>defineProps(['v', 'b', 'i']);</script>
<template><component :is="i === 0 ? 'h1' : 'h2'" v-if="v.t(b.title)">{{ v.t(b.title) }}</component></template>
