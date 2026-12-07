<script setup lang="ts">
// Section divider: the section number as a grid coordinate, the title, and one line of stage-setting
// text in the panel face (Bitcount Single, the only place it is used) next to a sonar.
defineProps<{
  number: string
  title: string
  brief: string
}>()
</script>

<template>
  <div class="section-slide">
    <div class="section-text">
      <p class="section-number">Section {{ number }}</p>
      <h1>{{ title }}</h1>
      <p class="section-brief">{{ brief }}</p>
    </div>
    <svg class="sonar" viewBox="0 0 300 300" aria-hidden="true">
      <circle cx="150" cy="150" r="140" class="range" />
      <circle cx="150" cy="150" r="93" class="range" />
      <circle cx="150" cy="150" r="46" class="range" />
      <circle v-for="ring in 3" :key="ring" cx="150" cy="150" r="140" class="ping" :style="{ animationDelay: `${(ring - 1) * -0.8}s` }" />
      <circle cx="150" cy="150" r="5" class="centre" />
    </svg>
  </div>
</template>

<style scoped>
.section-slide {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: 2rem;
  align-items: center;
  padding: 2.6rem 3rem;
  background: linear-gradient(180deg, var(--bs-color-bg) 0%, var(--bs-color-surface) 55%, var(--bs-color-bg) 100%);
  color: var(--bs-color-text);
}
.section-number {
  margin: 0 0 .8rem;
  font-family: var(--bs-font-heading);
  font-size: .85rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: var(--bs-tracking-caps);
  color: var(--bs-color-accent);
  text-shadow: var(--bs-glow-text-primary);
}
h1 {
  margin: 0;
  font-family: var(--bs-font-heading);
  font-size: 3rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: var(--bs-tracking-heading);
  line-height: var(--bs-leading-tight);
  color: var(--bs-color-text-strong);
}
.section-brief {
  margin: 1.4rem 0 0;
  max-width: 30rem;
  font-family: var(--bs-font-panel);
  font-weight: var(--bs-font-weight-panel);
  font-size: 1.5rem;
  line-height: var(--bs-leading-panel);
  color: var(--bs-color-accent);
  text-shadow: var(--bs-glow-text-primary);
}
.sonar { width: 260px; justify-self: center; overflow: visible; }
.range { fill: none; stroke: var(--bs-color-primary-900); stroke-width: 1.5; }
.ping {
  fill: none;
  stroke: var(--bs-color-accent);
  stroke-width: 2;
  transform-origin: 150px 150px;
  animation: ping var(--bs-duration-ping) var(--bs-ease-linear) infinite;
}
.centre { fill: var(--bs-color-accent); }
@keyframes ping {
  from { transform: scale(0); opacity: .9; }
  to { transform: scale(1); opacity: 0; }
}
@media (prefers-reduced-motion: reduce), print {
  .ping { animation: none; opacity: .35; }
  .ping:nth-of-type(5) { transform: scale(.66); }
  .ping:nth-of-type(6) { transform: scale(.33); }
}
</style>
