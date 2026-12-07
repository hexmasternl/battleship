import { defineShikiSetup } from '@slidev/types'

// Night Owl uses the same navy (#011627) as the Battleship background.
export default defineShikiSetup(() => ({
  themes: {
    dark: 'night-owl',
    light: 'night-owl',
  },
}))
