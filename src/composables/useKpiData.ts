import { ref, onMounted } from 'vue';
// Note: Supabase client is imported from supabaseClient.js

// Supabase client (already configured in supabaseClient.js)
// We import the initialized client from that file
import { supabase } from '../supabaseClient';

/**
 * useKpiData composable
 * Attempts to fetch team KPI data from Supabase. If the table is missing or any error occurs,
 * falls back to a static mock dataset (same shape as original React demo).
 */
export function useKpiData() {
  const data = ref<Array<any> | null>(null);
  const loading = ref(true);
  const error = ref<string | null>(null);
  const isUsingMock = ref(false);

  const fetchData = async () => {
    try {
      const { data: fetched, error: supaError } = await supabase.from('team_kpis').select('*');
      if (supaError) throw supaError;
      if (fetched && fetched.length > 0) {
        data.value = fetched as any[];
      } else {
        // No remote data – use mock
        isUsingMock.value = true;
        data.value = getMockData();
      }
    } catch (e:any) {
      // Any failure → mock data
      isUsingMock.value = true;
      data.value = getMockData();
      error.value = e.message ?? 'Failed to load KPI data';
    } finally {
      loading.value = false;
    }
  };

  onMounted(fetchData);

  return { data, loading, error, isUsingMock };
}

function getMockData(): Array<any> {
  // Same mock shape used previously in the React version
  return [
    {
      id: 'EMP-1001',
      name: 'Alice Cooper',
      role: 'Senior Sales Rep',
      avatar_url: 'https://i.pravatar.cc/150?u=alice',
      email: 'alice.cooper@company.com',
      phone: '+1 555-0123',
      kpi_metrics: [
        { metric_name: 'Revenue', current_value: 80000, target_value: 120000, unit: '$' },
        { metric_name: 'Deals Closed', current_value: 12, target_value: 20, unit: 'count' },
      ],
    },
    {
      id: 'EMP-1002',
      name: 'Bob Marley',
      role: 'Junior Sales Rep',
      avatar_url: 'https://i.pravatar.cc/150?u=bob',
      email: 'bob.marley@company.com',
      phone: '+1 555-0456',
      kpi_metrics: [
        { metric_name: 'Revenue', current_value: 45000, target_value: 90000, unit: '$' },
        { metric_name: 'Deals Closed', current_value: 5, target_value: 12, unit: 'count' },
      ],
    },
    // Add more mock members as needed
  ];
}
