<script setup>
import blocks from './blocks/index.js';
import { blockClass, motionOf } from './lib.js';
import Prose from './parts/Prose.vue';
import Shapes from './parts/Shapes.vue';
defineProps(['v']);
</script>
<template>
  <a class="skip" href="#content">{{ v.words.skip }}</a>
  <header class="top">
    <a class="brand" :href="v.home"><img v-if="v.logo" :src="v.logo" :alt="v.t(v.site.name)"><template v-else>{{ v.t(v.site.name) }}</template></a>
    <nav v-if="v.menu.length" class="menu"><a v-for="(m, n) in v.menu" :key="n" :href="m.href" :aria-current="m.current ? 'page' : undefined">{{ m.text }}</a></nav>
    <div v-if="v.languages.length || v.toggle" class="tools">
      <nav v-if="v.languages.length" class="languages" :aria-label="v.words.language">
        <a v-for="l in v.languages" :key="l.code" :href="l.href" :lang="l.code" :title="l.name" :data-language="l.code" :aria-current="l.current ? 'true' : undefined">{{ l.code.toUpperCase() }}</a>
      </nav>
      <button v-if="v.toggle" type="button" class="theme" data-theme-button :aria-label="v.words.theme"></button>
    </div>
  </header>
  <main id="content">
    <section v-for="(b, i) in v.page.blocks" :id="b.id" :key="i" :class="blockClass(b, i)" :data-motion="motionOf(v.site, b)"><Shapes :v :b /><div class="in"><component :is="blocks[b.type]" :v :b :i /></div></section>
  </main>
  <footer class="end">
    <Prose :v :text="v.site.footer" />
    <p v-if="v.site.counter" class="visits" :data-visits="v.site.counter" :data-one="v.words.visit" :data-many="v.words.visits" hidden></p>
  </footer>
</template>
