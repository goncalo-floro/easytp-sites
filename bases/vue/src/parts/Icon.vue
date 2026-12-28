<script setup>
import { drawIcon } from '../lib.js';
defineProps(['name']);
</script>
<template><div v-if="drawIcon(name)" class="icon" aria-hidden="true" v-html="drawIcon(name)"></div></template>
