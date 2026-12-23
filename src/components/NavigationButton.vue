<script setup>
defineProps({ href: String });
</script>

<template>
  <component :is="href ? 'a' : 'button'" :href="href" :type="href ? undefined : 'button'" class="nav-tab">
    <slot />
  </component>
</template>
