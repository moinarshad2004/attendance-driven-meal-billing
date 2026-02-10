import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],

  ...(command === 'serve' && {
    server: {
      proxy: {
        '/api': {
          target: 'https://localhost:7158/', //Replace with server api
          changeOrigin: true,
          secure: true,
        },
      },
      port: 3000,
      open: true,
    },
  }),
}));