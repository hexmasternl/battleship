<script setup lang="ts">
import { useSlideContext } from '@slidev/client'
import { computed } from 'vue'

// Footer of every content slide: the workshop name and the slide number as a readout.
// Full-bleed slides (layout: none) have no footer.
const { $page, $frontmatter } = useSlideContext()
const visible = computed(() => $frontmatter.layout !== 'none')
const number = computed(() => String($page.value).padStart(2, '0'))
</script>

<template>
  <footer v-if="visible" class="deck-footer">
    <span><img src="/brand/battleship.svg" alt="" />Mastering Aspire in the Agentic Engineering Era</span>
    <span>{{ number }}</span>
  </footer>
</template>

<style scoped>
.deck-footer {
  position: absolute;
  left: 3rem;
  right: 3rem;
  bottom: .85rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: var(--bs-font-body);
  font-size: .72rem;
  letter-spacing: var(--bs-tracking-caps);
  text-transform: uppercase;
  color: var(--bs-color-text-dim-raised);
}
.deck-footer span { display: inline-flex; align-items: center; gap: .5rem; }
.deck-footer img { width: 18px; height: 18px; }
</style>
