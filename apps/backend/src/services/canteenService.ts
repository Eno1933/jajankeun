import pool from '../db/connection';

export const canteenService = {
  async getAllCanteens() {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.query(
        `SELECT id, name, location, open_time, close_time, is_active 
         FROM canteens 
         WHERE is_active = true 
         ORDER BY name`
      );
      return rows;
    } finally {
      connection.release();
    }
  },

  async getCanteenById(id: number) {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.query(
        `SELECT id, name, location, open_time, close_time, is_active 
         FROM canteens 
         WHERE id = ?`,
        [id]
      ) as any;
      return rows[0] || null;
    } finally {
      connection.release();
    }
  },

  async getMerchantsByCanteen(canteenId: number) {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.query(
        `SELECT 
          m.id, m.store_name, m.description, m.logo_url, 
          m.average_rating, m.total_rating_count,
          u.name as owner_name
         FROM merchants m
         JOIN users u ON m.user_id = u.id
         WHERE m.canteen_id = ?
         ORDER BY m.store_name`,
        [canteenId]
      );
      return rows;
    } finally {
      connection.release();
    }
  },
};