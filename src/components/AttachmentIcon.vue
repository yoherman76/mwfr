<script setup>
defineProps({ slot: { type: String, required: true } });

const shapes = {
  muzzle: '0,28 75,28 75,40 100,40 100,60 75,60 75,72 0,72',
  barrel: '0,42 32,42 32,30 83,30 83,37 100,37 100,63 83,63 83,70 32,70 32,58 0,58',
  underbarrel: '8,12 94,12 94,34 70,34 32,90 12,90 41,34 8,34',
  optic: '0,21 24,21 35,35 63,35 74,21 100,21 100,64 64,64 64,82 36,82 36,64 0,64',
  stock: '3,20 87,20 97,37 97,94 83,94 63,63 38,52 3,52',
  magazine: '26,5 71,5 67,49 83,79 48,97 28,66',
  rearGrip: '27,12 76,12 58,89 21,89',
  laser: '0,43 43,43 43,29 100,29 100,71 43,71 43,57 0,57',
  perk: '50,0 65,35 100,50 65,65 50,100 35,65 0,50 35,35'
};
</script>

<template>
  <svg :class="slot === 'perk' ? 'size-[18px]' : 'h-5 w-[30px]'" viewBox="0 0 100 100" preserveAspectRatio="none" fill="currentColor" aria-hidden="true">
    <polygon :points="shapes[slot]" />
  </svg>
</template>
