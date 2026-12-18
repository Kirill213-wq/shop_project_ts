import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import type { Config } from "./config";
import { createContainer } from "./container";
import { ROUTES } from "./shared/constants/routes";
import { errorHandler } from "./transport/middlewares/error-handler";

export function createApp(config: Config) {
	const { routers } = createContainer(config);
	const app = express();

	app.use(
		cors({
			origin: config.corsOrigin,
			credentials: true,
		}),
	);

	app.use(express.json());
	app.use(cookieParser());

	app.get(ROUTES.HEALTH, (_req, res) => {
		res.json({ status: "ok" });
	});

	app.use(ROUTES.AUTH, routers.authRouter);

	app.use(errorHandler);

	return app;
}