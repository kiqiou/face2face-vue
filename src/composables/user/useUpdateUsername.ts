import { ref } from 'vue';
import { authService } from '../../utils/auth.js';
import { BASE_API } from '../baseApi.js';
import { api } from '../../utils/apiHelpers.js';

export function useUpdateUserName() {
  const loading = ref(false);
  const error = ref<string | null>(null);

  const updateName = async (newName: string) => {
    loading.value = true;
    error.value = null;

    try {

      const response = await api.post(`${BASE_API}api/users/update-name/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: newName }),
      });

      const data = await response.json();

      if (!response.ok) {
        error.value = data.error || 'Не удалось изменить имя';
        return null;
      }
      return data.user;
    } catch (e) {
      error.value = 'Ошибка сети';
      return null;
    } finally {
      loading.value = false;
    }
  };

  return { updateName, loading, error };
}