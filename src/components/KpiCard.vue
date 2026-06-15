<template>
  <div class="kpi-card glass-panel">
    <div class="icon-wrapper">
      <component :is="iconComponent" class="icon" />
    </div>
    <div class="content">
      <h3 class="title">{{ title }}</h3>
      <p class="value">{{ value }}</p>
      <span class="trend" v-if="trend">{{ trend }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, computed } from 'vue';
import * as Icons from '@lucide/vue';

const props = defineProps({
  title: { type: String, required: true },
  icon: { type: String, required: true },
  value: { type: [String, Number], required: true },
  trend: { type: String, default: '' },
});

const iconComponent = computed(() => {
  // lucide-vue-next exports PascalCase names matching icon prop
  const key = props.icon as keyof typeof Icons;
  return Icons[key] ?? Icons['AlertCircle'];
});
</script>

<style scoped>
.kpi-card {
  display: flex;
  align-items: center;
  padding: 1rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(8px);
  transition: transform 0.2s;
}
.kpi-card:hover { transform: translateY(-2px); }
.icon-wrapper { margin-right: 1rem; }
.icon { width: 32px; height: 32px; color: var(--accent-primary); }
.title { font-size: 0.9rem; color: var(--text-muted); margin: 0; }
.value { font-size: 1.4rem; font-weight: 600; margin: 0; color: var(--text-primary); }
.trend { font-size: 0.8rem; color: var(--accent-secondary); }
</style>
