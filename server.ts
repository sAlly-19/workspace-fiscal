import path from 'path';
import express from 'express';
import { createServer as createViteServer } from 'vite';

import { initDatabase } from './src/db';
import { createApp } from './src/api/app';
import { resolvePrintStylesheet } from './src/api/services/document-print.service';

async function startServer() {
  await initDatabase();

  const isDevelopment = process.env.NODE_ENV !== 'production';
  const distPath = path.join(process.cwd(), 'dist');
  const app = createApp(resolvePrintStylesheet(distPath, isDevelopment));
  const PORT = Number(process.env.PORT) || 3000;
  const HOST = process.env.HOST ?? '127.0.0.1';

  // Vite middleware for development
  if (isDevelopment) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production serving of static files
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
  });
}

startServer().catch(console.error);
