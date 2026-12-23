<script setup>
import SourceLink from './SourceLink.vue';
defineProps({ map: { type: Object, required: true } });
</script>

<template>
  <SourceLink :url="map.source">{{ map.sourceName }}</SourceLink>
  <SourceLink v-if="map.imageSource && map.imageSource !== map.source" :url="map.imageSource">Fuente del plano</SourceLink>
</template>
