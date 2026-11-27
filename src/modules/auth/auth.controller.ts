import type { Request, Response } from "express";
import { authService } from "./auth.service";
import sendResponse from "../../utils/sendReponse";

const signup = async (req: Request, res: Response) => {
  try {
    const result = await authService.signup(req.body);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: result,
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

const login = async (req: Request, res: Response) => {
  try {
    const result = await authService.login(req.body);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data: result,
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
  signup,
  login,
};
