import { createApp } from './app.js';

const app = createApp();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 5000;

app.listen(PORT, () => {
  console.log(`[WebCheck API] Server running at http://localhost:${PORT}`);
  console.log(`[WebCheck API] Health check at http://localhost:${PORT}/api/health`);
});
