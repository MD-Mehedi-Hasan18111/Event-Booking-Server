import { Router } from "express";
import { authController } from "./auth.controller";
import { validateRequest } from "../../middleware/validate_request.middleware";
import { signupValidationSchema, loginValidationSchema } from "./auth.validation";

const authRouter = Router();

authRouter.post('/signup', validateRequest({body: signupValidationSchema}), authController.signup);
authRouter.post('/login', validateRequest({body: loginValidationSchema}), authController.login);

export default authRouter;
