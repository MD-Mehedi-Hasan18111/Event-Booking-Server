import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import config from "../../config";
import { authRepository } from "./auth.repository";
import {
  ICreateUserInput,
  ILoginResponse,
  ILoginUserInput,
  IUserResponse,
} from "./auth.interface";

const signup = async (payload: ICreateUserInput): Promise<IUserResponse> => {
  const { name, email, password, role = "attendee" } = payload;

  const existingUser = await authRepository.findUserByEmail(email);
  if (existingUser) {
    const error: any = new Error("User with this email already exists");
    error.statusCode = 409;
    throw error;
  }

  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  const newUser = await authRepository.createUser({
    name,
    email,
    password: hashedPassword,
    role,
  });

  return newUser;
};

const login = async (payload: ILoginUserInput): Promise<ILoginResponse> => {
  const { email, password } = payload;

  const user = await authRepository.findUserByEmail(email);
  if (!user || !user.password) {
    const error: any = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    const error: any = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const tokenPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  const token = jwt.sign(tokenPayload, config.jwt_secret, {
    expiresIn: (config.jwt_expires_in || "7d") as any,
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signup,
  login,
};

export default authService;
