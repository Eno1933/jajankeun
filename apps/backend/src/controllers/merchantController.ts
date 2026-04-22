import { productService } from '../services/productService';
import { requireAuth } from '../middleware/authMiddleware';

export const merchantController = {
  // Produk - Read
  async getProducts({ params, set }: any) {
    try {
      const merchantId = Number(params.id);
      if (isNaN(merchantId)) {
        set.status = 400;
        return { error: 'ID merchant tidak valid' };
      }

      const products = await productService.getProductsByMerchant(merchantId);
      return { products };
    } catch (error: any) {
      set.status = 500;
      return { error: error.message };
    }
  },

  // Produk - Create (hanya merchant yang bersangkutan)
  async createProduct(context: any) {
    try {
      const user = requireAuth(context);
      const merchantId = Number(context.params.id);
      
      // Verifikasi user adalah merchant yang benar
      // (implementasi pengecekan ke database diperlukan)
      
      const product = await productService.createProduct(merchantId, context.body);
      context.set.status = 201;
      return { product };
    } catch (error: any) {
      context.set.status = error.message === 'Unauthorized' ? 401 : 500;
      return { error: error.message };
    }
  },

  // Produk - Update
  async updateProduct(context: any) {
    try {
      const user = requireAuth(context);
      const merchantId = Number(context.params.merchantId);
      const productId = Number(context.params.productId);
      
      const success = await productService.updateProduct(productId, merchantId, context.body);
      if (!success) {
        context.set.status = 404;
        return { error: 'Produk tidak ditemukan' };
      }
      return { success: true };
    } catch (error: any) {
      context.set.status = 500;
      return { error: error.message };
    }
  },

  // Produk - Delete
  async deleteProduct(context: any) {
    try {
      const user = requireAuth(context);
      const merchantId = Number(context.params.merchantId);
      const productId = Number(context.params.productId);
      
      const success = await productService.deleteProduct(productId, merchantId);
      if (!success) {
        context.set.status = 404;
        return { error: 'Produk tidak ditemukan' };
      }
      return { success: true };
    } catch (error: any) {
      context.set.status = 500;
      return { error: error.message };
    }
  },

  // Dashboard Merchant
  async getDashboard(context: any) {
    try {
      const user = requireAuth(context);
      if (user.role !== 'merchant') {
        context.set.status = 403;
        return { error: 'Hanya merchant yang dapat mengakses dashboard' };
      }

      // Dapatkan merchant_id dari user
      const connection = (await import('../db/connection')).default;
      const [merchantRows] = await connection.query(
        'SELECT id FROM merchants WHERE user_id = ?',
        [user.id]
      ) as any;
      
      if (merchantRows.length === 0) {
        context.set.status = 404;
        return { error: 'Merchant tidak ditemukan' };
      }
      const merchantId = merchantRows[0].id;

      // Statistik hari ini
      const today = new Date().toISOString().split('T')[0];
      const [stats] = await connection.query(
        `SELECT 
          COUNT(*) as total_orders,
          SUM(final_price) as total_revenue,
          AVG(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) * 100 as completion_rate
         FROM orders 
         WHERE merchant_id = ? AND DATE(created_at) = ?`,
        [merchantId, today]
      ) as any;

      // Pesanan terbaru
      const [orders] = await connection.query(
        `SELECT o.*, u.name as customer_name
         FROM orders o
         JOIN users u ON o.customer_id = u.id
         WHERE o.merchant_id = ? AND o.status IN ('PENDING_PAYMENT', 'PAID', 'PROCESSING', 'READY')
         ORDER BY o.created_at DESC
         LIMIT 20`,
        [merchantId]
      );

      return {
        stats: stats[0],
        recent_orders: orders,
      };
    } catch (error: any) {
      context.set.status = 500;
      return { error: error.message };
    }
  },
};