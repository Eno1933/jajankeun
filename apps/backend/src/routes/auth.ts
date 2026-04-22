import { Elysia } from 'elysia';
import { authController } from '../controllers/authController';
import { authMiddleware } from '../middleware/authMiddleware';
import { rateLimitMiddleware } from '../middleware/rateLimit';

export const authRoutes = new Elysia({ prefix: '/auth' })
  // Terapkan rate limiting ke semua endpoint auth
  .onRequest(rateLimitMiddleware)
  // Middleware untuk mengekstrak user dari token
  .derive(authMiddleware)
  
  // Public endpoints
  .post('/google', authController.googleAuth)
  .post('/register', authController.register)
  .post('/login', authController.login)
  
  // Protected endpoint
  .get('/me', authController.me);