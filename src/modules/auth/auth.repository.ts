import { pool } from "../../db";
import { ICreateUserInput, IUser, IUserResponse } from "./auth.interface";

const createUser = async (payload: ICreateUserInput): Promise<IUserResponse> => {
  const { name, email, password, role = "attendee" } = payload;
  const query = `
    INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, $4)
    RETURNING id, name, email, role, created_at, updated_at;
  `;
  const values = [name, email, password, role];
  const result = await pool.query(query, values);
  return result.rows[0];
};

const findUserByEmail = async (email: string): Promise<IUser | null> => {
  const query = `
    SELECT id, name, email, password, role, created_at, updated_at
    FROM users
    WHERE email = $1;
  `;
  const result = await pool.query(query, [email]);
  return result.rows[0] || null;
};

const findUserById = async (id: number): Promise<IUserResponse | null> => {
  const query = `
    SELECT id, name, email, role, created_at, updated_at
    FROM users
    WHERE id = $1;
  `;
  const result = await pool.query(query, [id]);
  return result.rows[0] || null;
};

export const authRepository = {
  createUser,
  findUserByEmail,
  findUserById,
};

export default authRepository;
