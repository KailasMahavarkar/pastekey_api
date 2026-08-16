import { Router } from "express";
import { apiKeyAuthLoose } from "../../http/api-key-auth";
import createPaste from "./create.controller";
import readPaste from "./read.controller";
import updatePaste from "./update.controller";
import deletePaste from "./delete.controller";
import tagCheck from "./tagcheck.controller";

const pasteRoutes = Router();

pasteRoutes.get("/tagcheck", tagCheck);
pasteRoutes.post("/", apiKeyAuthLoose, createPaste);
pasteRoutes.get("/", apiKeyAuthLoose, readPaste);
pasteRoutes.patch("/", apiKeyAuthLoose, updatePaste);
pasteRoutes.delete("/", apiKeyAuthLoose, deletePaste);

export default pasteRoutes;
