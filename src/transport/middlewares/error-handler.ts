import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../shared/errors";

export function errorHandler(
	error: unknown,
	_req: Request,
	res: Response,
	next: NextFunction,
): void {
	if (res.headersSent) {
		next(error);
		return;
	}
	if (error instanceof AppError) {
		res.status(error.statusCode).json({
			message: error.message,
			...(error.code ? { data: error.code } : undefined),
		});
		return;
	}

	if (error instanceof Error && "type" in error) {
		if (error.type === "entity.parse.failed") {
			res.status(400).json({
				message: "Invalid json",
			});
			return;
		}
		if (error.type === "entity.too.large") {
			res.status(413).json({
				message: "Request body is too large",
			});
			return;
		}
	}

	console.log(error);
	res.status(500).json({ message: "Internal server error" });
}
