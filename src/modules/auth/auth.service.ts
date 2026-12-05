import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import config from "../../config";
import { AppError } from "../../utils/AppError";
import { authRepository } from "./auth.repository";
import type {
  IRegisterPayload,
  ILoginResponse,
  ILoginPayload,
  IUserResponse,
  UserRole,
} from "./auth.interface";

const createPasswordHash = async (plainText: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainText, salt);
};

const signAuthToken = (userId: number, email: string, role: UserRole): string => {
  return jwt.sign({ id: userId, email, role }, config.jwt_secret, {
    expiresIn: config.jwt_expires_in as jwt.SignOptions["expiresIn"],
  });
};

const registerUser = async (
  payload: IRegisterPayload
): Promise<IUserResponse> => {
  const { name, email, password, role = "attendee" } = payload;

  const existingAccount = await authRepository.getUserByEmail(email);
  if (existingAccount) {
    throw new AppError(409, "Email already registered");
  }

  const encryptedPassword = await createPasswordHash(password);

  return authRepository.insertUser(name, email, encryptedPassword, role);
};

const authenticateUser = async (
  payload: ILoginPayload
): Promise<ILoginResponse> => {
  const { email, password } = payload;

  const account = await authRepository.getUserByEmail(email);
  const passwordValid =
    account !== null &&
    typeof account.password === "string" &&
    (await bcrypt.compare(password, account.password));

  if (!account || !passwordValid) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = signAuthToken(account.id, account.email, account.role);

  return {
    token,
    user: {
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
    },
  };
};

export const authService = {
  registerUser,
  authenticateUser,
};
