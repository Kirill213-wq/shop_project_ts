import type { RequestHandler } from "express";
import type { ZodError, ZodType } from "zod";
import type { ValidationIssue } from "../dto/common";

interface RequestSchema {
	body?: ZodType;
	params?: ZodType;
	query?: ZodType;
}

function toIssues(error: ZodError): ValidationIssue[] {
	return error.issues.map((e) => ({
		path: e.path.join("."),
		message: e.message,
	}));
}

export function validate(schemas: RequestSchema): RequestHandler {
	return (req, res, next) => {
		const { body, params, query } = req;

		if (schemas.body) {
			const result = schemas.body.safeParse(body);
			if (!result.success) {
				res
					.status(400)
					.json({ message: "Invalid body", errors: toIssues(result.error) });
				return;
			}
			req.body = result.data;
		}

		if (schemas.params) {
			const result = schemas.params.safeParse(params);
			if (!result.success) {
				res
					.status(400)
					.json({ message: "Invalid params", errors: toIssues(result.error) });
				return;
			}
			res.locals.params = result.data;
		}

		if (schemas.query) {
			const result = schemas.query.safeParse(query);
			if (!result.success) {
				res
					.status(400)
					.json({ message: "Invalid query", errors: toIssues(result.error) });
				return;
			}
			res.locals.query = result.data;
		}

		next();
	};
}
