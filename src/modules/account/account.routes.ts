import { Router } from "express";
import register from "./register.controller";
import verifyEmail from "./verify.controller";
import login from "./login.controller";
import resetPassword from "./reset.controller";
import renewToken from "./renew.controller";

const accountRoutes = Router();

accountRoutes.post("/register", register);
accountRoutes.post("/mailverify", verifyEmail);
accountRoutes.post("/login", login);
accountRoutes.post("/reset", resetPassword);
accountRoutes.post("/renewtoken", renewToken);

export default accountRoutes;
