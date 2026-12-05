import type { Request, Response } from "express";
import { authService } from "./auth.service";
import sendResponse from "../../utils/sendReponse";

const register = async (req: Request, res: Response) => {
  try {
    const createdUser = await authService.registerUser(req.body);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: createdUser,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error?.statusCode || 500,
      success: false,
      message: error?.message || "Internal server error",
      error: error?.errors || error,
    });
  }
};

const loginUser = async (req: Request, res: Response) => {
  try {
    const authResult = await authService.authenticateUser(req.body);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data: authResult,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error?.statusCode || 500,
      success: false,
      message: error?.message || "Internal server error",
      error: error?.errors || error,
    });
  }
};

export const authController = {
  register,
  loginUser,
};
