import { ref } from 'vue';
import { API_BASE } from '../orderBaseApi.js';
import { api } from '../../../utils/apiHelpers.js';

interface DailyStat {
  date: string;
  revenue: number;
  cost: number;
  profit: number;
}

interface TopProduct {
  id: number;
  name: string;
  quantity: number;
  revenue: number;
  cost: number;
  profit: number;
}

interface StatusCount {
  status: string;
  count: number;
}

interface AnalyticsData {
  summary: {
    gross_revenue: number;
    total_discount: number;
    revenue: number;
    cost: number;
    profit: number;
    margin_percent: number;
    orders_count: number;
    items_sold: number;
    avg_order_value: number;
  };
  daily: DailyStat[];
  top_products: TopProduct[];
  status_breakdown: StatusCount[];
}

interface AnalyticsFilters {
  dateFrom?: string;
  dateTo?: string;
  completedOnly?: boolean;
}

export function useAnalytics() {
  const data = ref<AnalyticsData | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const load = async (filters: AnalyticsFilters = {}) => {
    loading.value = true;
    error.value = null;
    try {
      const params = new URLSearchParams();
      if (filters.dateFrom) params.set('date_from', filters.dateFrom);
      if (filters.dateTo) params.set('date_to', filters.dateTo);
      if (filters.completedOnly !== undefined) {
        params.set('completed_only', String(filters.completedOnly));
      }
      const query = params.toString() ? `?${params.toString()}` : '';

      data.value = (await api.get(API_BASE + 'analytics/' + query)) as AnalyticsData;
    } catch (err: any) {
      error.value = err.message || 'Не удалось загрузить аналитику';
    } finally {
      loading.value = false;
    }
  };

  return { data, loading, error, load };
}
