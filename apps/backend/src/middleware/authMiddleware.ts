import { authService } from '../services/authService';
import type { UserPayload } from '../services/authService';

export const authMiddleware = async (context: any) => {
  const authHeader = context.request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { user: null };
  }

  const token = authHeader.substring(7);
  const user = authService.verifyToken(token);
  
  return { user };
};

// Helper untuk memastikan user terotentikasi
export const requireAuth = (context: any) => {
  if (!context.user) {
    throw new Error('Unauthorized');
  }
  return context.user as UserPayload;
};