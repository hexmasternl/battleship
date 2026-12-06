<script setup lang="ts">
import { useNav } from '@slidev/client'
import { computed, useId } from 'vue'

// The running parts of Battleship as the AppHost models them, revealed in four steps:
// 0 the request path, 1 table storage, 2 messaging, 3 the dev bot.
// Names are the resource names from AppHost.cs, so they match the dashboard.
const props = defineProps<{ clicks: number }>()
const id = useId()
const { isPrintMode } = useNav()
const step = computed(() => isPrintMode.value ? 3 : props.clicks)

const nodes = [
  { step: 0, x: 20, y: 158, w: 150, name: 'frontend', detail: 'Angular' },
  { step: 0, x: 232, y: 158, w: 130, name: 'gateway', detail: 'YARP' },
  { step: 0, x: 430, y: 38, w: 176, name: 'users-api', detail: 'ASP.NET Core' },
  { step: 0, x: 430, y: 158, w: 176, name: 'games-api', detail: 'ASP.NET Core' },
  { step: 0, x: 430, y: 278, w: 176, name: 'events-api', detail: 'Server-sent events' },
  { step: 1, x: 694, y: 78, w: 186, name: 'tables', detail: 'Storage emulator' },
  { step: 2, x: 694, y: 238, w: 186, name: 'messaging', detail: 'RabbitMQ' },
  { step: 3, x: 232, y: 298, w: 130, name: 'devbot', detail: 'Bot opponent' },
]

const edges = [
  { step: 0, d: 'M170 190 H228' },
  { step: 0, d: 'M362 178 C396 178 396 70 426 70' },
  { step: 0, d: 'M362 190 H426' },
  { step: 0, d: 'M362 202 C396 202 396 310 426 310' },
  { step: 1, d: 'M606 62 C650 62 650 100 690 100' },
  { step: 1, d: 'M606 182 C650 182 650 120 690 120' },
  { step: 2, d: 'M606 80 C664 80 640 258 690 258', event: true },
  { step: 2, d: 'M606 200 C650 200 650 270 690 270', event: true },
  { step: 2, d: 'M606 310 C650 310 650 284 690 284', event: true },
  { step: 3, d: 'M297 298 V226' },
]
</script>

<template>
  <svg class="architecture" viewBox="0 0 900 360" role="img" :aria-labelledby="`${id}-title ${id}-description`">
    <title :id="`${id}-title`">The running parts of Battleship</title>
    <desc :id="`${id}-description`">The Angular frontend calls a YARP gateway, which routes to the Users, Games and Events APIs. Users and Games store data in table storage. All three APIs exchange events through RabbitMQ, using Dapr sidecars. A dev bot plays through the gateway.</desc>
    <defs>
      <marker :id="`${id}-arrow`" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M1 1 8 5 1 9" class="arrow-head" />
      </marker>
      <marker :id="`${id}-arrow-event`" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M1 1 8 5 1 9" class="arrow-head event" />
      </marker>
    </defs>

    <template v-for="(edge, index) in edges" :key="`edge-${index}`">
      <path
        v-if="step >= edge.step"
        :d="edge.d"
        class="edge"
        :class="{ event: edge.event, current: step === edge.step }"
        :marker-end="`url(#${id}-arrow${edge.event ? '-event' : ''})`"
      />
    </template>

    <template v-for="node in nodes" :key="node.name">
      <g v-if="step >= node.step" :transform="`translate(${node.x} ${node.y})`" class="node" :class="{ current: step === node.step && step > 0 }">
        <rect :width="node.w" height="64" rx="8" />
        <text x="14" y="27" class="name">{{ node.name }}</text>
        <text x="14" y="47" class="detail">{{ node.detail }}</text>
      </g>
    </template>

    <g v-if="step >= 2" class="legend">
      <path d="M430 20 H470" class="edge event" />
      <text x="480" y="24" class="detail">Events, via Dapr sidecars</text>
    </g>
  </svg>
</template>

<style scoped>
.architecture { display: block; width: 100%; height: auto; margin-top: .2rem; overflow: visible; }
.node rect { fill: var(--bs-color-surface-raised); stroke: var(--bs-color-border-strong); stroke-width: 1.2; }
.node.current rect { stroke: var(--bs-color-accent); filter: drop-shadow(0 0 6px color-mix(in srgb, var(--bs-color-primary-400) 55%, transparent)); }
.name { fill: var(--bs-color-text-strong); font-family: var(--deck-font-code); font-size: 15px; font-weight: 700; }
.detail { fill: var(--bs-color-text-dim-raised); font-family: var(--bs-font-body); font-size: 13px; }
.edge { fill: none; stroke: var(--bs-color-primary-700); stroke-width: 1.8; }
.edge.current { stroke: var(--bs-color-accent); }
.edge.event { stroke: var(--bs-color-secondary-400); stroke-dasharray: 5 5; }
.arrow-head { fill: none; stroke: var(--bs-color-primary-600); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.arrow-head.event { stroke: var(--bs-color-secondary-400); }
</style>
