export type UserRole = "attendee" | "organizer";

export interface IUser {
  id: number;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  created_at: string | Date;
  updated_at: string | Date;
}

export interface ICreateUserInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface ILoginUserInput {
  email: string;
  password: string;
}

export interface IUserResponse {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: string | Date;
  updated_at: string | Date;
}

export interface ILoginResponse {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: UserRole;
  };
}
