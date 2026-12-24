import { sunrice } from '@imajiner/admin-sdk/vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// dist/admin.js and dist/admin.css, published to public/vendor/sunrice-tickets.
export default defineConfig({
    plugins: [react(), tailwindcss(), sunrice({ entry: 'resources/js/admin.tsx' })],
});
