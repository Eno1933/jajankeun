import { Elysia } from 'elysia';
import { merchantController } from '../controllers/merchantController';
import { authMiddleware } from '../middleware/authMiddleware';

export const merchantRoutes = new Elysia({ prefix: '/merchants' })
  .derive(authMiddleware)
  
  // Public endpoints
  .get('/:id/products', merchantController.getProducts)
  
  // Protected endpoints (hanya merchant)
  .post('/:id/products', merchantController.createProduct)
  .put('/:merchantId/products/:productId', merchantController.updateProduct)
  .delete('/:merchantId/products/:productId', merchantController.deleteProduct)
  
  // Dashboard merchant
  .get('/dashboard', merchantController.getDashboard);