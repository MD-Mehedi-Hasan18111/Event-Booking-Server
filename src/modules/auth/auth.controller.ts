import { Request, Response } from "express";
import { UserRole } from "./auth.interface";
import authService from "./auth.service";

const signup = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({
        success: false,
        statusCode: 400,
        message: "Name, email, and password are required",
      });
      return;
    }

    if (role && !["attendee", "organizer"].includes(role)) {
      res.status(400).json({
        success: false,
        statusCode: 400,
        message: "Role must be either 'attendee' or 'organizer'",
      });
      return;
    }

    const userRole: UserRole = role || "attendee";

    const result = await authService.signup({
      name,
      email,
      password,
      role: userRole,
    });

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "User created successfully",
      data: result,
    });
  } catch (error: any) {
    const statusCode = error?.statusCode || 500;
    const message = error?.message || "Internal server error";

    res.status(statusCode).json({
      success: false,
      statusCode,
      message,
      error: error?.message ? { message: error.message } : error,
    });
  }
};

const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
      return;
    }

    const result = await authService.login({ email, password });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: any) {
    const statusCode = error?.statusCode || 500;
    const message = error?.message || "Internal server error";

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

export const authController = {
  signup,
  login,
};

export default authController;
