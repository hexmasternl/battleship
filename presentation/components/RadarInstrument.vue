<script setup lang="ts">
import { useId } from 'vue'

// The radar instrument of the design system (docs/design-system.md, section 9): range rings and a
// crosshair, a 60 degree sweep that rotates once per --bs-duration-sweep, two blips and one hit.
// Decoration: hidden from assistive technology, static under reduced motion and in print.
const id = useId()
</script>

<template>
  <svg class="radar" viewBox="0 0 400 400" aria-hidden="true">
    <defs>
      <linearGradient :id="`${id}-sweep`" x1="200" y1="200" x2="330" y2="90" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="var(--bs-color-accent)" stop-opacity="0" />
        <stop offset="1" stop-color="var(--bs-color-accent)" stop-opacity=".45" />
      </linearGradient>
      <filter :id="`${id}-glow`" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="4" result="b" />
        <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
    </defs>
    <circle cx="200" cy="200" r="190" class="face" />
    <g class="rings">
      <circle cx="200" cy="200" r="190" />
      <circle cx="200" cy="200" r="127" />
      <circle cx="200" cy="200" r="64" />
      <path d="M200 10 V390 M10 200 H390" />
    </g>
    <g class="sweep">
      <path d="M200 200 L390 200 A190 190 0 0 0 295 35.5 Z" :fill="`url(#${id}-sweep)`" />
      <path d="M200 200 L295 35.5" class="beam" :filter="`url(#${id}-glow)`" />
    </g>
    <circle cx="118" cy="142" r="5" class="blip" />
    <circle cx="262" cy="292" r="5" class="blip late" />
    <g class="hit" :filter="`url(#${id}-glow)`">
      <circle cx="286" cy="128" r="13" />
      <circle cx="286" cy="128" r="5" class="core" />
    </g>
  </svg>
</template>

<style scoped>
.radar { display: block; width: 100%; height: auto; }
.face { fill: var(--bs-color-surface); }
.rings { fill: none; stroke: var(--bs-color-primary-800); stroke-width: 1.5; }
.beam { stroke: var(--bs-color-primary-300); stroke-width: 2.5; stroke-linecap: round; }
.sweep { transform-origin: 200px 200px; animation: sweep var(--bs-duration-sweep) var(--bs-ease-linear) infinite; }
.blip { fill: var(--bs-color-accent); animation: blip var(--bs-duration-sweep) var(--bs-ease-linear) infinite; }
.blip.late { animation-delay: calc(var(--bs-duration-sweep) / -2); }
.hit { fill: none; stroke: var(--bs-color-danger); stroke-width: 2.5; }
.hit .core { fill: var(--bs-color-danger); stroke: none; }
@keyframes sweep { to { transform: rotate(360deg); } }
@keyframes blip { 0%, 100% { opacity: .25; } 50% { opacity: 1; } }
@media (prefers-reduced-motion: reduce), print {
  .sweep, .blip { animation: none; }
}
</style>
