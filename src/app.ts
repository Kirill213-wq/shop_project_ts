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

	app.get(ROUTES.AUTH, routers.AuthRouter);

	// app.use(ROUTES.HELP, routers.helpRouter);
	//app.use(ROUTES.REVIEW, routers.reviewRouter);
	// app.use(ROUTES.AUTH, routers.authRouter);
	// app.use(ROUTES.ADRESSES, routers.addressRouter);
	// app.use(ROUTES.CATEGORIES, routers.categoryRouter);
	// app.use(ROUTES.PRODUCTS, routers.productRouter);
	// app.use(ROUTES.CART, routers.cartRouter);
	// app.use(ROUTES.ORDERS, routers.orderRouter);

	app.use(errorHandler);

	return app;
}
