import { ref } from 'vue';
import { User } from '../models/user.js';
import { BASE_API } from '../composables/baseApi.js';
import { apiFetch, setUnauthorizedHandler } from './apiHelpers.js';

class AuthService {
  public currentUser = ref<User | null>(null);

  constructor() {
    setUnauthorizedHandler(() => this.clearLocal());
  }

  async init() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');

    try {
      const r = await apiFetch(BASE_API + 'api/users/me/');
      this.currentUser.value = r.ok ? (await r.json()).user : null;
    } catch {
      this.currentUser.value = null;   // бэк не ответил: сайт всё равно открывается
    }
  }

  setUser(user: User) {
    this.currentUser.value = user;
  }

  clearLocal() {
    this.currentUser.value = null;
  }

  async logout() {
    try {
      await apiFetch(BASE_API + 'api/users/logout/', { method: 'POST' });
    } catch { /* сеть недоступна: локально всё равно выходим */ }
    this.clearLocal();
  }

  isAuthenticated() {
    return !!this.currentUser.value;
  }
}

export const authService = new AuthService();