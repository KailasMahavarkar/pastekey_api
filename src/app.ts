import express from "express";
import cors from "cors";
import { requestContext } from "./http/context";
import accountRoutes from "./modules/account/account.routes";
import pasteRoutes from "./modules/paste/paste.routes";

const BODY_LIMIT = "0.5mb";

const app = express();

app.use(express.json({ limit: BODY_LIMIT }));
app.use(cors({ origin: "*" }));
app.use(requestContext);

app.use("/auth", accountRoutes);
app.use("/paste", pasteRoutes);

app.use((_req, res) => {
	res.status(404).send({
		msg: "no route found",
	});
});

export default app;
