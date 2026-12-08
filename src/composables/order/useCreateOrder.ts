import { ref } from 'vue';
import { API_BASE } from './orderBaseApi.js';
import { User } from '../../models/user.js';
import { api, ApiError } from '../../utils/apiHelpers.js';

interface CartLine {
  productId: number;
  quantity: number;
}

interface CreateOrderPayload {
  user: User;
  paymentMethod: 'cash' | 'card';
  approvementMethod: 'call' | 'message';
  comment: string;
  promoCode?: string;
  items: CartLine[];
}


export function useCreateOrder() {
  const submitting = ref(false);
  const error = ref<string | null>(null);
  const success = ref(false);

  const submit = async (payload: CreateOrderPayload) => {
    submitting.value = true;
    error.value = null;
    success.value = false;

    try {
      const data = await api.post(API_BASE + 'create_order/', {
        payment_method: payload.paymentMethod,
        approvement_method: payload.approvementMethod,
        comment: payload.comment,
        promo_code: payload.promoCode,
        items: payload.items.map((i) => ({ product: i.productId, quantity: i.quantity })),
      });

      success.value = true;
      return data;
    } catch (err: any) {
      error.value = err instanceof ApiError
        ? err.message
        : (err.message || 'Ошибка при оформлении заказа');
      throw err;
    } finally {
      submitting.value = false;
    }
  };

  return { submitting, error, success, submit };
}