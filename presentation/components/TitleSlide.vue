<script setup lang="ts">
// Title and closing slide, laid out like the welcome page of the game: a live panel on the left
// and a bridge instrument (the radar) on the right.
</script>

<template>
  <div class="title-slide">
    <div class="title-panel">
      <slot />
    </div>
    <div class="title-instrument">
      <RadarInstrument />
      <p class="readout">BEARING 060 · RANGE 12 NM · CONTACT A7</p>
    </div>
    <div class="title-brands">
      <img src="/brand/battleship.svg" alt="Battleship" />
      <img src="/brand/aspire.svg" alt="Aspire" />
    </div>
  </div>
</template>

<style scoped>
.title-slide {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  gap: 2.4rem;
  align-items: center;
  padding: 2.6rem 3rem;
  background: linear-gradient(180deg, var(--bs-color-bg) 0%, var(--bs-color-surface) 55%, var(--bs-color-bg) 100%);
  color: var(--bs-color-text);
  font-family: var(--bs-font-body);
}
.title-panel {
  background: var(--bs-color-surface);
  border: 1px solid var(--bs-color-border);
  border-top: 2px solid var(--bs-color-accent);
  border-radius: var(--bs-radius-lg);
  box-shadow: var(--bs-shadow-3);
  padding: 1.8rem 2rem;
}
.title-panel :deep(.eyebrow) {
  margin: 0 0 .8rem;
  font-family: var(--bs-font-heading);
  font-size: .8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: var(--bs-tracking-caps);
  color: var(--bs-color-accent);
  text-shadow: var(--bs-glow-text-primary);
}
.title-panel :deep(h1) {
  margin: 0;
  font-family: var(--bs-font-heading);
  font-size: 2.2rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: var(--bs-tracking-heading);
  line-height: var(--bs-leading-tight);
  color: var(--bs-color-text-strong);
}
.title-panel :deep(h1 span) { color: var(--bs-color-accent); }
.title-panel :deep(.lead) { margin: 1rem 0 0 !important; max-width: none; font-size: 1.15rem; line-height: 1.45; color: var(--bs-color-text); }
.title-panel :deep(.speakers) {
  margin: 1.5rem 0 0;
  padding-top: 1rem;
  border-top: 1px solid var(--bs-color-border);
  font-size: .95rem;
  line-height: 1.5;
  color: var(--bs-color-text-dim-raised);
}
.title-panel :deep(.speakers b) { color: var(--bs-color-text-strong); }
.title-panel :deep(.steps) { margin: 1.1rem 0 0; padding: 0; list-style: none; display: grid; gap: .45rem; }
.title-panel :deep(.steps li) { display: grid; grid-template-columns: 1.9rem 1fr; gap: .6rem; align-items: baseline; font-size: 1.02rem; line-height: 1.4; }
.title-panel :deep(.steps li > span:first-child) { font-family: var(--bs-font-heading); font-weight: 700; color: var(--bs-color-accent); }
.title-panel :deep(code) {
  font-family: var(--deck-font-code);
  font-size: .82em;
  color: var(--bs-color-primary-300);
  background: var(--bs-color-surface-raised);
  padding: .08rem .35rem;
  border-radius: var(--bs-radius-sm);
}
.title-instrument { display: grid; justify-items: center; gap: .9rem; }
.title-instrument :deep(.radar) { width: 300px; }
.readout { margin: 0; font-size: .78rem; letter-spacing: var(--bs-tracking-caps); color: var(--bs-color-text-dim-raised); }
.title-brands { position: absolute; right: 3rem; bottom: 1.3rem; display: flex; gap: .7rem; align-items: center; }
.title-brands img { width: 30px; height: 30px; }
</style>
