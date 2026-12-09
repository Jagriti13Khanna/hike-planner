import { ref, watch } from 'vue'

export type ThemeChoice = 'system' | 'light' | 'dark'

// Stored as a raw string because index.html reads it before the app boots.
const KEY = 'hike-planner:theme'

function initial(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : 'system'
  } catch {
    return 'system'
  }
}

const theme = ref<ThemeChoice>(initial())

watch(theme, (t) => {
  const root = document.documentElement
  try {
    if (t === 'system') {
      delete root.dataset.theme
      localStorage.removeItem(KEY)
    } else {
      root.dataset.theme = t
      localStorage.setItem(KEY, t)
    }
  } catch {
    /* storage blocked: theme still applies for this visit */
  }
})

export function useTheme() {
  return { theme }
}
