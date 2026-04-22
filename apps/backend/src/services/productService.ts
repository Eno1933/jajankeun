import pool from '../db/connection';

export const productService = {
  async getProductsByMerchant(merchantId: number) {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.query(
        `SELECT id, name, price, description, image_url, category, stock, is_available
         FROM products 
         WHERE merchant_id = ? AND is_available = true
         ORDER BY category, name`,
        [merchantId]
      );
      return rows;
    } finally {
      connection.release();
    }
  },

  async getProductById(id: number) {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.query(
        `SELECT p.*, m.store_name, m.canteen_id
         FROM products p
         JOIN merchants m ON p.merchant_id = m.id
         WHERE p.id = ?`,
        [id]
      ) as any;
      return rows[0] || null;
    } finally {
      connection.release();
    }
  },

  async createProduct(merchantId: number, data: any) {
    const connection = await pool.getConnection();
    try {
      const [result] = await connection.query(
        `INSERT INTO products (merchant_id, name, price, description, image_url, category, stock)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [merchantId, data.name, data.price, data.description, data.image_url, data.category, data.stock]
      ) as any;
      return { id: result.insertId, ...data, merchant_id: merchantId };
    } finally {
      connection.release();
    }
  },

  async updateProduct(id: number, merchantId: number, data: any) {
    const connection = await pool.getConnection();
    try {
      const [result] = await connection.query(
        `UPDATE products 
         SET name = ?, price = ?, description = ?, image_url = ?, category = ?, stock = ?, is_available = ?
         WHERE id = ? AND merchant_id = ?`,
        [data.name, data.price, data.description, data.image_url, data.category, data.stock, data.is_available, id, merchantId]
      ) as any;
      return result.affectedRows > 0;
    } finally {
      connection.release();
    }
  },

  async deleteProduct(id: number, merchantId: number) {
    const connection = await pool.getConnection();
    try {
      const [result] = await connection.query(
        'DELETE FROM products WHERE id = ? AND merchant_id = ?',
        [id, merchantId]
      ) as any;
      return result.affectedRows > 0;
    } finally {
      connection.release();
    }
  },
};