import { pool } from "../../db";
import type { IUser, IUserResponse, UserRole } from "./auth.interface";

const findByEmail = async (email: string): Promise<IUser | null> => {
  const result = await pool.query(
    "SELECT id, name, email, password, role, created_at, updated_at FROM users WHERE email = $1",
    [email]
  );
  if (result.rowCount === 0) {
    return null;
  }
  return result.rows[0];
};

const findById = async (id: number): Promise<IUser | null> => {
  const result = await pool.query(
    "SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = $1",
    [id]
  );
  if (result.rowCount === 0) {
    return null;
  }
  return result.rows[0];
};

const createUser = async (data: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}): Promise<IUserResponse> => {
  const result = await pool.query(
    "INSERT INTO users (name, email, password, role, created_at, updated_at) VALUES ($1, $2, $3, $4, NOW(), NOW()) RETURNING id, name, email, role, created_at, updated_at",
    [data.name, data.email, data.password, data.role]
  );
  return result.rows[0];
};

export const authRepository = {
  findByEmail,
  findById,
  createUser,
};
