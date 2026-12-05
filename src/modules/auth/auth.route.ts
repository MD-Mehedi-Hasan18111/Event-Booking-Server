import { Router } from "express";
import { authController } from "./auth.controller";
import { ValidateRequestChecker } from "../../middleware/validate_request.middleware";
import { RegisterSchema, LoginSchema } from "./auth.validation";

const authRouter = Router();

authRouter.post("/signup", ValidateRequestChecker({ body: RegisterSchema }), authController.register);

authRouter.post("/login", ValidateRequestChecker({ body: LoginSchema }), authController.loginUser);

export default authRouter;
