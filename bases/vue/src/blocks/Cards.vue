<script setup>
import Title from '../parts/Title.vue';
import Prose from '../parts/Prose.vue';
import Picture from '../parts/Picture.vue';
import Icon from '../parts/Icon.vue';
const tags = (v, c) => v.t(c.tags).split(',').map(s => s.trim()).filter(Boolean);
defineProps(['v', 'b', 'i']);
</script>
<template>
  <Title :v :b :i />
  <Prose :v :text="b.text" />
  <ul class="cards-list">
    <li v-for="(c, n) in b.items" :key="n" class="card">
      <Picture :v :file="c.image" :alt="c.alt" />
      <Icon v-if="!c.image" :name="c.icon" />
      <h3>{{ v.t(c.title) }}</h3>
      <Prose :v :text="c.text" />
      <p v-if="tags(v, c).length" class="tags"><span v-for="(tag, k) in tags(v, c)" :key="k">{{ tag }}</span></p>
      <p v-for="l in c.url ? v.links([{ text: c.link, url: c.url }]) : []" :key="l.href" class="more"><a :href="l.href">{{ l.text }}</a></p>
    </li>
  </ul>
</template>
