<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import AppIcon from './components/AppIcon.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import { useOnline } from './composables/useOnline'
import { useHikesStore } from './stores/hikes'
import { useSavedStore } from './stores/saved'
import { useWeatherStore } from './stores/weather'

const hikes = useHikesStore()
const saved = useSavedStore()
const weather = useWeatherStore()
const online = useOnline()

onMounted(() => weather.load(hikes.all))
// Coming back online: refresh straight away.
watch(online, (on) => on && weather.load(hikes.all, true))
</script>

<template>
  <a href="#main" class="skip">Skip to content</a>
  <header class="site-header">
    <div class="wrap bar">
      <RouterLink to="/" class="brand">
        <AppIcon name="mountain" :size="26" />
        <span>Rockies Hike Planner</span>
      </RouterLink>
      <nav aria-label="Main">
        <RouterLink to="/" class="nav-link"><span class="label">Hikes</span></RouterLink>
        <RouterLink to="/saved" class="nav-link">
          <span class="label">My list</span><span v-if="saved.ids.length" class="count"><span class="visually-hidden">, </span>{{ saved.ids.length }}<span class="visually-hidden"> saved</span></span>
        </RouterLink>
      </nav>
      <ThemeToggle class="theme" />
    </div>
  </header>

  <p v-if="!online" class="offline" role="status">
    <AppIcon name="offline" :size="18" />
    You're offline. Showing the last forecast this device saw.
  </p>

  <main id="main" class="wrap">
    <RouterView />
  </main>

  <footer class="wrap footer">
    <p>
      Weather from <a href="https://open-meteo.com/" rel="noopener">Open-Meteo</a>. Trail numbers are approximate.
      Always check official trail reports, closures and avalanche conditions before you go.
    </p>
  </footer>
</template>

<style scoped>
.skip {
  position: absolute;
  left: 8px;
  top: -100px;
  z-index: 10;
  padding: 10px 16px;
  border-radius: var(--radius-sm);
  background: var(--brand);
  color: var(--brand-ink);
  font-weight: 600;
}
.skip:focus {
  top: 8px;
}
.site-header {
  position: sticky;
  top: 0;
  z-index: 5;
  background: color-mix(in srgb, var(--bg) 88%, transparent);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border);
}
.bar {
  display: grid;
  grid-template-columns: 1fr auto;
  grid-template-areas: 'brand theme' 'nav nav';
  align-items: center;
  gap: 4px 12px;
  padding-block: 8px;
}
.brand {
  grid-area: brand;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  color: var(--text);
  font-weight: 700;
  font-size: 1.05rem;
  text-decoration: none;
}
.brand svg {
  color: var(--brand);
}
.theme {
  grid-area: theme;
}
nav {
  grid-area: nav;
  display: flex;
  gap: 4px;
  margin-inline: -12px;
}
.nav-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 999px;
  color: var(--muted);
  font-weight: 600;
  text-decoration: none;
}
.nav-link:hover {
  color: var(--text);
}
.nav-link.router-link-exact-active {
  color: var(--text);
}
.nav-link.router-link-exact-active .label {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 8px;
  text-decoration-color: var(--brand);
}
.count {
  display: inline-grid;
  place-items: center;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--brand);
  color: var(--brand-ink);
  font-size: 0.75rem;
}
.offline {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin: 0;
  padding: 10px 16px;
  background: var(--caution-bg);
  color: var(--caution);
  font-weight: 600;
  text-align: center;
}
main {
  padding-block: 20px 48px;
  min-height: 60dvh;
}
.footer {
  padding-block: 24px 40px;
  border-top: 1px solid var(--border);
  color: var(--muted);
  font-size: 0.875rem;
}
.footer p {
  margin: 0;
  max-width: 60ch;
}
@media (min-width: 720px) {
  .bar {
    grid-template-columns: auto 1fr auto;
    grid-template-areas: 'brand nav theme';
  }
  nav {
    margin-inline: 16px 0;
  }
}
</style>
