<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';

defineProps({ image: String, dark: Boolean });

const banner = ref(null);
const visible = ref(false);
let observer;

onMounted(() => {
  if (!('IntersectionObserver' in window)) {
    visible.value = true;
    return;
  }

  observer = new IntersectionObserver(([entry]) => {
    visible.value = entry.isIntersecting;
  });
  observer.observe(banner.value);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <header ref="banner" class="camo-banner" :class="{ 'camo-banner--dark': dark, 'is-visible': visible }">
    <div class="camo-banner__clip" aria-hidden="true">
      <div class="camo-banner__texture" :style="image ? { backgroundImage: `url(${JSON.stringify(image)})` } : undefined"></div>
    </div>
    <slot />
  </header>
</template>

<style scoped>
.camo-banner {
  position: relative;
  isolation: isolate;
  background-color: #e0e1e3;
}

.camo-banner__clip {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: clip;
  pointer-events: none;
}

.camo-banner__texture {
  width: 100%;
  height: 100%;
  background: url("../assets/camuflajes/web/platino-topografico-claro.webp") center / cover no-repeat;
}

.camo-banner--dark {
  color: #fff;
  background-color: #222;
}

@media (prefers-reduced-motion: no-preference) {
  .camo-banner__texture {
    animation: camo-drift 11s ease-in-out infinite alternate;
    animation-play-state: paused;
  }

  .is-visible .camo-banner__texture {
    animation-play-state: running;
  }

  @keyframes camo-drift {
    from { transform: translate(1%, 0) scale(1.04); }
    to { transform: translate(-2%, 1%) scale(1.13); }
  }
}

@media (forced-colors: active) {
  .camo-banner__clip { display: none; }
}
</style>
