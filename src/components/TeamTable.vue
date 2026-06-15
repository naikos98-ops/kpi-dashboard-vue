<template>
  <div class="team-table glass-panel">
    <table>
      <thead>
        <tr>
          <th>Avatar</th>
          <th>Name</th>
          <th>Role</th>
          <th>Revenue</th>
          <th>Deals</th>
          <th>Progress</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="member in team" :key="member.id">
          <td><img :src="member.avatar_url" alt="avatar" class="avatar" /></td>
          <td>{{ member.name }}</td>
          <td>{{ member.role }}</td>
          <td>{{ formatCurrency(member.kpi_metrics?.find(k => k.metric_name === 'Revenue')?.current_value) }}</td>
          <td>{{ member.kpi_metrics?.find(k => k.metric_name === 'Deals Closed')?.current_value }}</td>
          <td>
            <div class="progress-bar">
              <div class="filled" :style="{ width: progressPct(member) + '%' }"></div>
            </div>
            <small>{{ progressPct(member).toFixed(0) }}%</small>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { PropType } from 'vue';

interface KpiMetric {
  metric_name: string;
  current_value: number;
  target_value: number;
  unit: string;
}
interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar_url: string;
  kpi_metrics: KpiMetric[];
}

const props = defineProps({
  team: {
    type: Array as PropType<TeamMember[]>,
    required: true,
  },
});

function formatCurrency(val: number | undefined) {
  if (val == null) return '-';
  return `$${Number(val).toLocaleString()}`;
}

function progressPct(member: TeamMember) {
  const rev = member.kpi_metrics?.find(k => k.metric_name === 'Revenue');
  if (!rev || rev.target_value === 0) return 0;
  return (rev.current_value / rev.target_value) * 100;
}
</script>

<style scoped>
.team-table {
  width: 100%;
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0 0.5rem;
}
th, td {
  padding: 0.75rem 1rem;
  text-align: left;
  font-size: 0.9rem;
}
th {
  color: var(--text-muted);
  font-weight: 600;
}
.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}
.progress-bar {
  background: rgba(255,255,255,0.1);
  height: 6px;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 4px;
}
.filled {
  background: var(--accent-primary);
  height: 100%;
}
</style>
