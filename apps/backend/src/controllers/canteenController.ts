import { canteenService } from '../services/canteenService';

export const canteenController = {
  async getAllCanteens({ set }: any) {
    try {
      const canteens = await canteenService.getAllCanteens();
      return { canteens };
    } catch (error: any) {
      set.status = 500;
      return { error: error.message };
    }
  },

  async getCanteenById({ params, set }: any) {
    try {
      const id = Number(params.id);
      if (isNaN(id)) {
        set.status = 400;
        return { error: 'ID kantin tidak valid' };
      }

      const canteen = await canteenService.getCanteenById(id);
      if (!canteen) {
        set.status = 404;
        return { error: 'Kantin tidak ditemukan' };
      }

      return { canteen };
    } catch (error: any) {
      set.status = 500;
      return { error: error.message };
    }
  },

  async getMerchantsByCanteen({ params, set }: any) {
    try {
      const canteenId = Number(params.id);
      if (isNaN(canteenId)) {
        set.status = 400;
        return { error: 'ID kantin tidak valid' };
      }

      const merchants = await canteenService.getMerchantsByCanteen(canteenId);
      return { merchants };
    } catch (error: any) {
      set.status = 500;
      return { error: error.message };
    }
  },
};