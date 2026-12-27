<script setup>defineProps(['v', 'list']);</script>
<template><p v-if="v.links(list).length" class="buttons"><a v-for="(l, n) in v.links(list)" :key="n" class="button" :href="l.href">{{ l.text }}</a></p></template>
