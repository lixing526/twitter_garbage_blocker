import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom', // 👈 告诉 Vitest 模拟浏览器环境
  },
});