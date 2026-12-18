import type { RequestHandler } from "express";
import type { Config } from "./config";
// import { createPasswordHasher } from "./lib/password.js";
import { createTokenService } from "./lib/tokens.js";
import { createDb, type Database } from "./prisma/db";
import type { TokenService } from "./services/user/user.types";

// TODO(спринт 2): розкоментувати, коли файли будуть реалізовані
// import { createAddressRepository } from "./repositories/address.js";
// import { createCartRepository } from "./repositories/cart.js";
// import { createCategoryRepository } from "./repositories/categories.js";
// import { createOrderRepository } from "./repositories/orders.js";
// import { createProductRepository } from "./repositories/products.js";
// import { createRefreshSessionRepository } from "./repositories/refresh-session.js";
// import { createReviewRepository } from "./repositories/review.js";
// import { createUserRepository } from "./repositories/user.js";
// import { createAddressService } from "./services/address/address.js";
// import { createCartService } from "./services/cart/cart.js";
// import { createCategoryService } from "./services/category/categories.js";
// import { createOrderService } from "./services/order/orders.js";
// import { createProductService } from "./services/product/products.js";
// import { createReviewService } from "./services/review/review.js";
// import { createAuthService } from "./services/user/user.js";

// import { createAddressHandler } from "./transport/handlers/address/address.js";
// import { createAuthHandler } from "./transport/handlers/auth/auth.js";
// import { createCartHandler } from "./transport/handlers/cart/cart.js";
// import { createCategoryHandler } from "./transport/handlers/category/category.js";
// import { createOrderHandler } from "./transport/handlers/order/order.js";
// import { createProductHandler } from "./transport/handlers/product/product.js";
// import { createReviewHandler } from "./transport/handlers/review/review.js";

import { createRequireAuth } from "./transport/middlewares/require-auth.js";

// import { createAddressRouter } from "./transport/routers/address.js";
import { createAuthRouter } from "./transport/routers/auth.js";
// import { createCartRouter } from "./transport/routers/cart.js";
// import { createCategoryRouter } from "./transport/routers/category.js";
// import { createOrderRouter } from "./transport/routers/order.js";
// import { createProductRouter } from "./transport/routers/product.js";
// import { createReviewRouter } from "./transport/routers/review.js";

export interface AppContainer {
	db: Database;
	tokens: TokenService;
	requireAuth: RequestHandler;
	routers: Any;
}

export function createContainer(config: Config): AppContainer {
	const db = createDb(config.databaseUrl);
	// const users = createUserRepository(db);
	// const sessions = createRefreshSessionRepository(db);
	// const categories = createCategoryRepository(db);
	// const products = createProductRepository(db);
	// const carts = createCartRepository(db);
	// const orders = createOrderRepository(db);
	// const reviews = createReviewRepository(db);
	// const addresses = createAddressRepository(db);

	// const passwords = createPasswordHasher();
	const tokens = createTokenService({
        accessSecret: config.JWTAccessSecret,
        refreshSecret: config.JWTRefreshSecret,
        emailSecret: ""
    });

	// const authService = createAuthService({ users, passwords, tokens, sessions });
	// const categoryService = createCategoryService(categories);
	// const productService = createProductService(products, categories);
	// const cartService = createCartService(carts, products);
	// const orderService = createOrderService(orders, carts, addresses);
	// const reviewService = createReviewService(reviews, products);
	// const addressService = createAddressService(addresses);

	const requireAuth = createRequireAuth(tokens.verifyAccessToken);

	const authRouter = createAuthRouter(createAuthHandler(authService));
	// const categoryRouter = createCategoryRouter(createCategoryHandler(categoryService));
	// const productRouter = createProductRouter(createProductHandler(productService));
	// const cartRouter = createCartRouter(createCartHandler(cartService));
	// const orderRouter = createOrderRouter(createOrderHandler(orderService));
	// const reviewRouter = createReviewRouter(createReviewHandler(reviewService));
	// const addressRouter = createAddressRouter(createAddressHandler(addressService));

	return { db, tokens, requireAuth, routers: { authRouter: authRouter }};
}
