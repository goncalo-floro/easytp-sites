<script setup>
// Texto com negrito, listas e ligações. O lib.js já o devolve seguro.
defineProps(['v', 'text']);
</script>
<template><div v-if="v.t(text)" class="prose" v-html="v.rich(text)"></div></template>
