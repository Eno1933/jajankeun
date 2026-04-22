import { Elysia } from 'elysia';
import { canteenController } from '../controllers/canteenController';
import { authMiddleware } from '../middleware/authMiddleware';

export const canteenRoutes = new Elysia({ prefix: '/canteens' })
  .derive(authMiddleware)
  .get('/', canteenController.getAllCanteens)
  .get('/:id', canteenController.getCanteenById)
  .get('/:id/merchants', canteenController.getMerchantsByCanteen);