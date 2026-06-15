<template>
  <div class="app-container" :class="{ 'high-revenue-bg': hasHighRevenue }" :style="containerStyle">
    <!-- Sidebar -->
    <aside class="glass-panel sidebar">
      <h1 class="text-gradient">Dashboard</h1>
      <nav class="nav">
        <div class="nav-item">Overview</div>
        <div class="nav-item">Team</div>
        <div class="nav-item">Reports</div>
      </nav>
      <div v-if="hasHighRevenue" class="nano-banner glass-panel">
        <div class="text-success">🍌 NANO BANANA ACTIVE</div>
        <div class="text-muted">Asset ID: {{ currentAssetId }}</div>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="main-content">
      <header class="header glass-panel">
        <div>
          <h2>Overview</h2>
          <p class="text-muted">Welcome back, here’s what’s happening with your team today.</p>
        </div>
      </header>

      <section class="kpi-grid">
        <KpiCard title="Total Sales (Revenue)" icon="DollarSign" :value="totalRevenue.toLocaleString()" trend="+12%" />
        <KpiCard title="Total Deals Closed" icon="Award" :value="totalDeals" trend="+5%" />
        <KpiCard title="Target Achievement" icon="Target" :value="averageProgress.toFixed(1) + '%'" trend="Overall" />
        <KpiCard title="Active Team Members" icon="TrendingUp" :value="team.length" trend="All reps online" />
      </section>

      <section class="bottom-grid">
        <div class="glass-panel team-section">
          <h3>Team Performance</h3>
          <TeamTable :team="team" />
        </div>
        <AgentWidget :totalRevenue="totalRevenue" :team="team" @execute="handleExecuteCommand" />
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import * as Icons from '@lucide/vue';
import TeamTable from './components/TeamTable.vue';
import AgentWidget from './components/AgentWidget.vue';
import KpiCard from './components/KpiCard.vue';
import { ShieldAlert, DollarSign, Award, Target, TrendingUp } from '@lucide/vue';
import { useKpiData } from './composables/useKpiData';

const { data: initialTeam, loading, error, isUsingMock } = useKpiData();
const team = ref<Array<any>>([]);
const bgImage = ref<string>('/nano-banana.png');
const currentAssetId = ref<string | null>(null);
const prevHasHigh = ref(false);

watch(initialTeam, (val) => {
  if (val) team.value = val;
});

const totalRevenue = computed(() =>
  team.value.reduce((acc, m) => {
    const rev = m.kpi_metrics?.find((k: any) => k.metric_name === 'Revenue');
    return acc + (Number(rev?.current_value) || 0);
  }, 0)
);

const totalDeals = computed(() =>
  team.value.reduce((acc, m) => {
    const d = m.kpi_metrics?.find((k: any) => k.metric_name === 'Deals Closed');
    return acc + (Number(d?.current_value) || 0);
  }, 0)
);

const totalTarget = computed(() =>
  team.value.reduce((acc, m) => {
    const rev = m.kpi_metrics?.find((k: any) => k.metric_name === 'Revenue');
    return acc + (Number(rev?.target_value) || 0);
  }, 0)
);

const averageProgress = computed(() => (totalTarget.value > 0 ? (totalRevenue.value / totalTarget.value) * 100 : 0));

const hasHighRevenue = computed(() => totalRevenue.value > 200000);

watch(hasHighRevenue, (newVal, oldVal) => {
  if (newVal && !prevHasHigh.value) {
    const randomNum = Math.floor(Math.random() * 90000 + 10000);
    currentAssetId.value = `NANO-${randomNum}`;
    const prompt = encodeURIComponent(
      'A futuristic nano-tech banana, microscopic size, glowing yellow and gold cybernetic circuits in a dark lab setting, abstract tech grid, 3d render, octane render, premium aesthetic, 4k resolution'
    );
    bgImage.value = `https://image.pollinations.ai/prompt/${prompt}?width=1920&height=1080&nologo=true&seed=${randomNum}`;
    prevHasHigh.value = true;
  } else if (!newVal && prevHasHigh.value) {
    currentAssetId.value = null;
    bgImage.value = '/nano-banana.png';
    prevHasHigh.value = false;
  }
});

const containerStyle = computed(() =>
  hasHighRevenue.value && bgImage.value
    ? {
        backgroundImage: `linear-gradient(rgba(15,17,26,0.88), rgba(15,17,26,0.88)), url(${bgImage.value})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }
    : {}
);

function handleExecuteCommand(actionResult: any) {
  const { action, targetId, name, role, email, phone, amount } = actionResult;

  if (action === 'RESET') {
    team.value = initialTeam.value || [];
    return;
  }

  switch (action) {
    case 'FIRE':
      team.value = team.value.filter((m) => m.id !== targetId);
      break;
    case 'HIRE':
      const newId = `EMP-${Math.floor(Math.random() * 9000 + 1000)}`;
      const rnd = Math.floor(Math.random() * 1000);
      const newMember = {
        id: newId,
        name,
        role: role || 'Junior Sales Rep',
        avatar_url: `https://i.pravatar.cc/150?u=${rnd}`,
        email: email || `${name.toLowerCase().replace(/\s+/g, '')}@company.com`,
        phone: phone || `+1 555-0${Math.floor(Math.random() * 900 + 100)}`,
        kpi_metrics: [
          { metric_name: 'Revenue', current_value: 0, target_value: 30000, unit: '$' },
          { metric_name: 'Deals Closed', current_value: 0, target_value: 10, unit: 'count' },
        ],
      };
      team.value.push(newMember);
      break;
    case 'TRAIN':
      team.value = team.value.map((m) =>
        m.id === targetId
          ? {
              ...m,
              kpi_metrics: m.kpi_metrics.map((k: any) => {
                if (k.metric_name === 'Revenue') return { ...k, current_value: Number(k.current_value) + 5000 };
                if (k.metric_name === 'Deals Closed') return { ...k, current_value: Number(k.current_value) + 2 };
                return k;
              }),
            }
          : m
      );
      break;
    case 'PROMOTE':
      team.value = team.value.map((m) => (m.id === targetId ? { ...m, role } : m));
      break;
    case 'WARN':
      team.value = team.value.map((m) => {
        if (m.id === targetId) {
          const hasPip = m.role.includes('(PIP)');
          return { ...m, role: hasPip ? m.role : `${m.role} (PIP)` };
        }
        return m;
      });
      break;
    case 'RAISE_TARGET':
      team.value = team.value.map((m) =>
        m.id === targetId
          ? {
              ...m,
              kpi_metrics: m.kpi_metrics.map((k: any) =>
                k.metric_name === 'Revenue' ? { ...k, target_value: Number(k.target_value) + amount } : k
              ),
            }
          : m
      );
      break;
    default:
      break;
  }
}
</script>

<style scoped>
.app-container {
  display: grid;
  grid-template-columns: 260px 1fr;
  min-height: 100vh;
  color: var(--text-primary);
}
.sidebar {
  margin: 1rem;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
}
.main-content {
  display: flex;
  flex-direction: column;
  padding: 2rem;
}
.header {
  padding: 1rem 2rem;
  margin-bottom: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}
.bottom-grid {
  display: flex;
  gap: 1.5rem;
}
.team-section {
  flex: 1;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
}
.nano-banner {
  margin-top: auto;
  padding: 1rem;
  border: 1px solid rgba(16, 185, 129, 0.2);
  background: rgba(16, 185, 129, 0.05);
  border-radius: 12px;
  text-align: center;
}
</style>
