<script setup>
import { computed } from 'vue';

const props = defineProps({
  attachments: { type: Array, default: () => [] },
  baseStats: { type: Object, required: true }
});

const metrics = [
  ['rangeThresholdsM', 'Umbral de alcance', 'm', 100],
  ['adsMs', 'Apuntado (ADS)', 'ms', 400],
  ['damage', 'Daño máximo', '', 100],
  ['headshotDamage', 'Daño a la cabeza', '', 100],
  ['maxFireRateRpm', 'Cadencia máxima', 'rpm', 1200],
  ['moveSpeedPercent', 'Movimiento', '%', 100],
  ['adsStrafeSpeedPercent', 'Movimiento en ADS', '%', 100],
  ['sprintToFireMs', 'Esprint a disparo', 'ms', 400],
  ['reloadAddSeconds', 'Recarga efectiva', 's', 3]
];
const number = new Intl.NumberFormat('es', { maximumFractionDigits: 2 });

function format(value, unit) {
  return unit ? `${number.format(value)} ${unit}` : number.format(value);
}

const comparing = computed(() => props.attachments.length > 0);
const withoutMeasurements = computed(() => props.attachments.filter(({ effects }) => !effects?.length));
const rows = computed(() => metrics.flatMap(([stat, label, unit, scale]) => {
  const base = props.baseStats[stat];
  if (base == null) return [];
  const modifiers = props.attachments.flatMap(attachment => attachment.effects ?? [])
    .filter(effect => effect.stat === stat);
  const replacement = modifiers.find(({ operation }) => operation === 'replace');
  const percent = modifiers.filter(({ operation }) => operation === 'multiply')
    .reduce((sum, { value }) => sum + (value - 1), 0);
  const frames = modifiers.filter(effect => effect.unit === 'frames').reduce((sum, { value }) => sum + value, 0);
  const bonus = modifiers.filter(effect => effect.operation === 'add' && !effect.unit)
    .reduce((sum, { value }) => sum + value, 0);
  const isRange = stat === 'rangeThresholdsM';
  const baseValues = isRange ? base : [Array.isArray(base) ? Math.max(...base) : base];
  return baseValues.map((value, index) => {
    const adjusted = replacement?.value ?? value * (1 + percent) + bonus + frames * 1000 / 60;
    const estimated = modifiers.length > 1 || frames !== 0;
    return {
      id: `${stat}-${index}`,
      label: isRange ? `${label} ${index + 1}` : label,
      base: value,
      adjusted,
      scale: Math.max(scale, value, adjusted),
      baseText: format(value, unit),
      adjustedText: `${estimated ? '≈ ' : ''}${format(adjusted, unit)}`,
      estimated,
      frames: frames !== 0
    };
  });
}));
</script>

<template>
  <div aria-live="polite">
    <div v-if="comparing" class="legend flex flex-wrap gap-x-4 gap-y-1 text-xs text-(--control-muted)">
      <span class="inline-flex items-center gap-1.5"><span class="size-2 rounded-full bg-(--control-muted)"></span>Base</span>
      <span class="inline-flex items-center gap-1.5"><span class="size-2 rounded-full bg-(--nav-accent)"></span>Con accesorios</span>
    </div>
    <dl class="stat-list grid grid-cols-1">
      <div v-for="row in rows" :key="row.id" class="stat-row grid"
        :title="comparing ? `Base ${row.baseText} · Con accesorios ${row.adjustedText}` : row.baseText">
        <dt>{{ row.label }}<span v-if="row.estimated" aria-hidden="true"> ≈</span></dt>
        <dd class="stat-bars grid">
          <div role="meter" :aria-label="`${row.label}, base`" :aria-valuenow="row.base" :aria-valuemax="row.scale"
            :aria-valuetext="row.baseText" class="overflow-hidden rounded-full bg-(--control-border)"
            :class="{ 'base-only': !comparing }">
            <span class="block h-full rounded-full" :class="comparing ? 'bg-(--control-muted)' : 'bg-(--nav-accent)'"
              :style="{ width: `${row.base / row.scale * 100}%` }"></span>
          </div>
          <div v-if="comparing" role="meter" :aria-label="`${row.label}, con accesorios`" :aria-valuenow="row.adjusted" :aria-valuemax="row.scale"
            :aria-valuetext="row.adjustedText" class="overflow-hidden rounded-full bg-(--control-border)">
            <span class="block h-full rounded-full bg-(--nav-accent) motion-safe:transition-[width]"
              :style="{ width: `${row.adjusted / row.scale * 100}%` }"></span>
          </div>
        </dd>
      </div>
    </dl>
    <div v-if="comparing" class="stat-notes grid content-start gap-0.5 text-xs leading-tight text-(--control-muted)">
      <p v-if="rows.some(row => row.estimated)">≈ Estimación<span v-if="rows.some(row => row.frames)"> · ADS a 60 fps</span></p>
      <p v-if="withoutMeasurements.length">Sin datos: {{ withoutMeasurements.map(({ name }) => name).join(', ') }}</p>
    </div>
  </div>
</template>

<style scoped>
.legend { margin-bottom: clamp(8px, 2cqh, 16px); }

.stat-list {
  font-size: clamp(0.875rem, 2.3cqh, 1rem);
  line-height: 1.2;
  gap: clamp(2px, calc(5.5cqh - 22px), 18px);
}

.stat-row { gap: clamp(2px, 0.6cqh, 5px); }
.stat-bars {
  --bar-height: clamp(5px, 1cqh, 8px);
  grid-template-rows: clamp(3px, 0.7cqh, 5px) var(--bar-height);
  gap: 2px;
}

.base-only {
  grid-row: 1 / -1;
  align-self: center;
  height: var(--bar-height);
}

.stat-notes {
  min-height: 2rem;
  margin-top: clamp(8px, 2cqh, 16px);
}

@container class-panel (height >= 600px) and (width > 740px) {
  .legend, .stat-notes { font-size: 0.875rem; }
  .stat-notes { min-height: 2.375rem; }
}

@container class-panel (height < 380px) {
  .stat-list { font-size: 0.75rem; gap: clamp(2px, calc(10cqh - 28px), 10px); }
  .stat-bars { grid-template-rows: 5px; }
}

@media (max-width: 740px), (max-height: 580px) {
  .legend { margin-bottom: 6px; }
  .stat-list { font-size: 0.75rem; gap: clamp(2px, calc(1cqh - 2px), 6px); }
  .stat-row { grid-template-columns: 11em 1fr; align-items: center; gap: 6px; }
  .stat-bars { grid-template-rows: 3px 4px; gap: 1px; }
  .stat-notes { margin-top: 6px; }
}
</style>
