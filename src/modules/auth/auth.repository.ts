import { pool } from "../../config/db";
import type { IUser, IUserResponse, UserRole } from "./auth.interface";

const getUserByEmail = async (email: string): Promise<IUser | null> => {
  const { rows } = await pool.query<IUser>(
    `SELECT id, name, email, password, role, created_at, updated_at
     FROM users
     WHERE email = $1
     LIMIT 1`,
    [email]
  );
  return rows[0] ?? null;
};

const getUserById = async (id: number): Promise<IUser | null> => {
  const { rows } = await pool.query<IUser>(
    `SELECT id, name, email, role, created_at, updated_at
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [id]
  );
  return rows[0] ?? null;
};

const insertUser = async (
  name: string,
  email: string,
  hashedPassword: string,
  role: UserRole
): Promise<IUserResponse> => {
  const { rows } = await pool.query<IUserResponse>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role]
  );
  return rows[0];
};

export const authRepository = {
  getUserByEmail,
  getUserById,
  insertUser,
};
