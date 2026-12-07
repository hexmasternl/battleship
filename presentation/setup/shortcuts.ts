import { defineShortcutsSetup } from '@slidev/types'
import type { NavOperations, ShortcutOptions } from '@slidev/types'

// Running out of time? Press L to jump straight to the labs (the slide with `routeAlias: labs`).
export default defineShortcutsSetup((nav: NavOperations, base: ShortcutOptions[]) => [
  ...base,
  { key: 'l', fn: () => nav.go('labs'), autoRepeat: false },
])
