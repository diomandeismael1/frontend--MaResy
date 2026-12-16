import { defineConfig, loadEnv } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const gscToken = (env.VITE_GOOGLE_SITE_VERIFICATION || '').trim();

  return {
  plugins: [
    {
      name: 'inject-google-site-verification',
      transformIndexHtml(html) {
        const metaTag = gscToken
          ? `<meta name="google-site-verification" content="${gscToken.replace(/"/g, '&quot;')}" />`
          : '';
        return html.replace('<!-- GOOGLE_SITE_VERIFICATION -->', metaTag);
      },
    },
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.ico',
        'favicon.svg',
        'favicon-16x16.png',
        'favicon-32x32.png',
        'apple-touch-icon.png',
        'icon-192.png',
        'icon-512.png',
      ],
      manifest: {
        name: 'IMOYA - Plateforme Immobilière',
        short_name: 'IMOYA',
        description: "L'immobilier à votre portée en Côte d'Ivoire",
        theme_color: '#123C32',
        background_color: '#F8F6F0',
        display: 'standalone',
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: '/favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any'
          }
        ]
      }
    })
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
    cors: true,
  },
  };
})
