<script setup>defineProps(['v', 'file', 'alt', 'eager']);</script>
<template><img v-if="file" class="picture" :src="v.src(file)" :alt="v.t(alt)" v-bind="v.size(file)" :loading="eager ? undefined : 'lazy'"></template>
