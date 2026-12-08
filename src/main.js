import { createApp } from 'vue';
import './style.css';
import App from './App.vue';
import router from './router';
import { createPinia } from 'pinia';
import Toast from 'vue-toastification';
import 'vue-toastification/dist/index.css';
import { authService } from './utils/auth.js';
import { createHead } from '@unhead/vue/client';

async function bootstrap() {
  await authService.init();   // узнаём, залогинена ли сессия, до гвардов роутера
  createApp(App).use(router).use(createHead()).use(createPinia()).use(Toast).mount('#app');
}
bootstrap();