import bcrypt from "bcrypt";
import { authRepository } from "./auth.repository";
import { ICreateUserInput, IUserResponse } from "./auth.interface";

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

export const authService = {
  signup,
};

export default authService;
