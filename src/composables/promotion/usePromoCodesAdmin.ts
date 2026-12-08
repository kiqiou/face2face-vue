import { ref } from 'vue';
import { PromoCodeAdmin } from '../../models/promoCode.js';
import { PROMOTION_API_BASE } from './promotionBaseApi.js';
import { mapPromoCodeAdmin } from '../../utils/mapPromoCodeAdmin.js';
import { api, ApiError } from '../../utils/apiHelpers.js';

export function usePromoCodesAdmin() {
  const promoCodes = ref<PromoCodeAdmin[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const load = async () => {
    loading.value = true;
    error.value = null;
    try {
      const data = await api.get(PROMOTION_API_BASE + 'promo-codes/');
      promoCodes.value = data.map(mapPromoCodeAdmin);
    } catch (e: any) {
      error.value = e.message || 'Не удалось загрузить промокоды';
    } finally {
      loading.value = false;
    }
  };

  const create = async (payload: Partial<{
    code: string; discountPercent: number; isFirstOrderOnly: boolean;
    validUntil: string | null; usageLimit: number | null;
  }>) => {
    try {
      const data = await api.post(PROMOTION_API_BASE + 'promo-codes/', {
        code: payload.code,
        discount_percent: payload.discountPercent,
        is_first_order_only: payload.isFirstOrderOnly ?? false,
        valid_until: payload.validUntil || null,
        usage_limit: payload.usageLimit || null,
      });
      const created = mapPromoCodeAdmin(data);
      promoCodes.value.unshift(created);
      return created;
    } catch (e) {
      // DRF отдаёт ошибки валидации вида {field: ["текст"]}
      if (e instanceof ApiError && e.data && typeof e.data === 'object') {
        const msg = Object.values(e.data).flat().join(', ');
        if (msg) throw new Error(msg);
      }
      throw new Error('Не удалось создать промокод');
    }
  };

  const toggleActive = async (promo: PromoCodeAdmin) => {
    await api.patch(PROMOTION_API_BASE + `promo-codes/${promo.id}/`, {
      is_active: !promo.isActive,
    });
    promo.isActive = !promo.isActive;
  };

  const remove = async (id: number) => {
    await api.delete(PROMOTION_API_BASE + `promo-codes/${id}/`);
    promoCodes.value = promoCodes.value.filter((p) => p.id !== id);
  };

  return { promoCodes, loading, error, load, create, toggleActive, remove };
}