import { Router } from "express";
import { authController } from "./auth.controller";
import { validateRequest } from "../../middleware/validate_request.middleware";
import { RegisterSchema, LoginSchema } from "./auth.validation";

const authRouter = Router();

authRouter.post("/signup", validateRequest({ body: RegisterSchema }), authController.register);

authRouter.post("/login", validateRequest({ body: LoginSchema }), authController.loginUser);

export default authRouter;
