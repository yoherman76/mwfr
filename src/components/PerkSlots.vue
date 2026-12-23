<script setup>
defineProps({
  perks: { type: Object, required: true },
  descriptions: Boolean
});
</script>

<template>
  <ol class="mt-2.5 grid gap-[7px]" role="list">
    <li v-for="(name, index) in perks.perks" :key="name" class="flex items-baseline gap-2.5">
      <span class="text-xs whitespace-nowrap text-(--control-muted)">Ventaja {{ index + 1 }}</span>
      <div><b class="wrap-anywhere">{{ name }}</b>{{ descriptions ? ` · ${perks.roles[index]}` : '' }}</div>
    </li>
  </ol>
</template>
