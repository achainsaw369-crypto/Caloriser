import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import versionInfo from './version.json';

/** Публикует version.json рядом с сайтом: по нему установленное приложение узнаёт о новой версии */
function publishVersion(): Plugin {
  const source = JSON.stringify(versionInfo);
  return {
    name: 'publish-version',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // «?import» — это загрузка файла как модуля самим приложением, её обрабатывает Vite
        const url = req.originalUrl ?? '';
        if (!url.startsWith('/version.json') || url.includes('import')) return next();
        res.setHeader('Content-Type', 'application/json');
        res.end(source);
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'version.json', source });
    },
  };
}

export default defineConfig({
  plugins: [react(), publishVersion()],
  // Относительные пути — работает на GitHub Pages по адресу https://<user>.github.io/<repo>/
  base: './',
  server: {
    port: 5173,
    // Диск S: не поддерживает нативное отслеживание файлов — используем опрос
    watch: { usePolling: true, interval: 300 },
  },
});
