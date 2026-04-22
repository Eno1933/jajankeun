import { z } from 'zod';
import { authService } from '../services/authService';
import { GoogleAuthSchema } from '../utils/validation';

// Helper untuk handle error biar tidak repetitif
function handleError(error: any, set: any, defaultStatus = 400) {
  if (error instanceof z.ZodError) {
    set.status = 400;
    return {
      error: 'Validation Error',
      details: error.flatten(),
    };
  }

  set.status = defaultStatus;
  return {
    error: error.message || 'Internal Server Error',
  };
}

export const authController = {
  async googleAuth({ body, set }: any) {
    try {
      const validated = GoogleAuthSchema.parse(body);

      const googleData = await authService.verifyGoogleToken(
        validated.idToken
      );

      const user = await authService.findOrCreateUser({
        ...googleData,
        name: googleData.name || 'Unknown',
      });

      const token = authService.generateToken(user);

      return {
        success: true,
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          avatar_url: user.avatar_url,
          campus_domain: user.campus_domain,
        },
      };
    } catch (error) {
      return handleError(error, set, 401);
    }
  },

  async register({ body, set }: any) {
    try {
      const user = await authService.registerWithEmail(body);
      const token = authService.generateToken(user);

      set.status = 201;

      return {
        success: true,
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          campus_domain: user.campus_domain,
        },
      };
    } catch (error) {
      return handleError(error, set, 400);
    }
  },

  async login({ body, set }: any) {
    try {
      const user = await authService.loginWithEmail(body);
      const token = authService.generateToken(user);

      return {
        success: true,
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          campus_domain: user.campus_domain,
        },
      };
    } catch (error) {
      return handleError(error, set, 401);
    }
  },

  async me(context: any) {
    const user = context.user;

    if (!user) {
      context.set.status = 401;
      return { error: 'Unauthorized' };
    }

    return { user };
  },
};