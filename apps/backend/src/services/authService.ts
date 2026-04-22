import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import bcrypt from 'bcryptjs';
import pool from '../db/connection';
import { RegisterSchema, LoginSchema } from '../utils/validation';

const JWT_SECRET = Bun.env.JWT_SECRET || 'secret';
const GOOGLE_CLIENT_ID = Bun.env.GOOGLE_CLIENT_ID || '';
const ALLOWED_DOMAINS = (Bun.env.ALLOWED_DOMAINS || '').split(',').map(d => d.trim());
const SALT_ROUNDS = Number(Bun.env.BCRYPT_SALT_ROUNDS) || 12;

const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

export interface UserPayload {
  id: number;
  email: string;
  name: string;
  role: 'customer' | 'merchant' | 'admin';
  campus_domain: string;
}

export const authService = {
  // Verifikasi Google Token (sama seperti sebelumnya)
  async verifyGoogleToken(idToken: string) {
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken,
        audience: GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      
      if (!payload || !payload.email) {
        throw new Error('Token Google tidak valid');
      }

      const domain = payload.hd;
      if (!domain) {
        throw new Error('Email harus menggunakan akun institusi (bukan gmail.com pribadi)');
      }
      if (!ALLOWED_DOMAINS.includes(domain)) {
        throw new Error(`Domain ${domain} tidak diizinkan. Hanya domain institusi terdaftar.`);
      }

      return {
        email: payload.email,
        name: payload.name || payload.email.split('@')[0],
        avatar_url: payload.picture,
        campus_domain: domain,
      };
    } catch (error) {
      throw error;
    }
  },

  async findOrCreateUser(googleData: {
    email: string;
    name: string;
    avatar_url?: string;
    campus_domain: string;
  }) {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.query(
        'SELECT * FROM users WHERE email = ?',
        [googleData.email]
      ) as any;

      if (rows.length > 0) {
        return rows[0];
      }

      const [result] = await connection.query(
        `INSERT INTO users (email, name, avatar_url, campus_domain, role)
         VALUES (?, ?, ?, ?, 'customer')`,
        [googleData.email, googleData.name, googleData.avatar_url, googleData.campus_domain]
      ) as any;

      return {
        id: result.insertId,
        email: googleData.email,
        name: googleData.name,
        avatar_url: googleData.avatar_url,
        campus_domain: googleData.campus_domain,
        role: 'customer',
      };
    } finally {
      connection.release();
    }
  },

  generateToken(user: any): string {
    const payload: UserPayload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      campus_domain: user.campus_domain,
    };
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
  },

  verifyToken(token: string): UserPayload | null {
    try {
      return jwt.verify(token, JWT_SECRET) as UserPayload;
    } catch {
      return null;
    }
  },

  // Register dengan hashing password
  async registerWithEmail(data: unknown) {
    // Validasi input
    const validated = RegisterSchema.parse(data);
    const { email, password, name, campus_domain } = validated;

    const connection = await pool.getConnection();
    try {
      // Cek email sudah ada
      const [existing] = await connection.query(
        'SELECT id FROM users WHERE email = ?', 
        [email]
      ) as any;
      if (existing.length > 0) {
        throw new Error('Email sudah terdaftar');
      }

      // Hash password
      const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

      const [result] = await connection.query(
        `INSERT INTO users (email, name, password_hash, campus_domain, role)
         VALUES (?, ?, ?, ?, 'customer')`,
        [email, name, password_hash, campus_domain]
      ) as any;

      return {
        id: result.insertId,
        email,
        name,
        campus_domain,
        role: 'customer',
      };
    } finally {
      connection.release();
    }
  },

  // Login dengan verifikasi bcrypt
  async loginWithEmail(data: unknown) {
    const validated = LoginSchema.parse(data);
    const { email, password } = validated;

    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.query(
        'SELECT * FROM users WHERE email = ?',
        [email]
      ) as any;

      if (rows.length === 0) {
        throw new Error('Email atau password salah');
      }

      const user = rows[0];
      
      // Verifikasi password hash
      const isValid = await bcrypt.compare(password, user.password_hash);
      if (!isValid) {
        throw new Error('Email atau password salah');
      }

      // Hapus password_hash dari objek yang dikembalikan
      delete user.password_hash;
      return user;
    } finally {
      connection.release();
    }
  },
};