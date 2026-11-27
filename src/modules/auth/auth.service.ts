import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import config from "../../config";
import { authRepository } from "./auth.repository";
import type {
  ICreateUserInput,
  ILoginResponse,
  ILoginUserInput,
  IUserResponse,
} from "./auth.interface";
import { AppError } from "../../utils/AppError";

const signup = async (payload: ICreateUserInput): Promise<IUserResponse> => {
  const existingUser = await authRepository.findByEmail(payload.email);
  if (existingUser) {
    throw new AppError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(payload.password, 10);
  const role = payload.role || "attendee";

  const user = await authRepository.createUser({
    name: payload.name,
    email: payload.email,
    password: hashedPassword,
    role,
  });

  return user;
};

const login = async (payload: ILoginUserInput): Promise<ILoginResponse> => {
  const user = await authRepository.findByEmail(payload.email);
  if (!user || !user.password) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordMatch = await bcrypt.compare(payload.password, user.password);
  if (!isPasswordMatch) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    config.jwt_secret,
    {
      expiresIn: config.jwt_expires_in as any,
    }
  );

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
