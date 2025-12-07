import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createProxyMiddleware } from 'http-proxy-middleware';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;
const NODE_SERVICE_URL = process.env.NODE_SERVICE_URL || 'http://localhost:3001';

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'ok', 
    service: 'api-gateway', 
    port: PORT,
    nodeService: NODE_SERVICE_URL 
  });
});

// Proxy all requests to node-service
app.use('/', createProxyMiddleware({
  target: NODE_SERVICE_URL,
  changeOrigin: true,
  onProxyReq: (proxyReq, req, res) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} → ${NODE_SERVICE_URL}${req.url}`);
  },
  onError: (err, req, res) => {
    console.error('Proxy error:', err);
    res.writeHead(502, {
      'Content-Type': 'application/json'
    });
    res.end(JSON.stringify({ error: 'Bad Gateway - Node service unavailable' }));
  }
}));

app.listen(PORT, () => {
  console.log(`🌐 API Gateway running on http://localhost:${PORT}`);
  console.log(`📡 Proxying to Node Service: ${NODE_SERVICE_URL}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});
