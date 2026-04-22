import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { authRoutes } from './routes/auth';
import { canteenRoutes } from './routes/canteens';
import { merchantRoutes } from './routes/merchants';

const app = new Elysia()
  .use(cors({
    origin: ['http://localhost:8081', 'exp://localhost:8081'],
    credentials: true,
  }))
  .onRequest(({ set }) => {
    set.headers['X-Content-Type-Options'] = 'nosniff';
    set.headers['X-Frame-Options'] = 'DENY';
    set.headers['X-XSS-Protection'] = '1; mode=block';
  })
  .use(authRoutes)
  .use(canteenRoutes)
  .use(merchantRoutes)
  .get('/', () => 'Selamat datang di API Jajankeun!')
  .listen(Bun.env.PORT || 3000);

console.log(`🦊 Server Jajankeun berjalan di http://localhost:${app.server?.port}`);