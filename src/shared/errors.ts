export class AppError extends Error {
	public readonly statusCode: number;
	public readonly code: string | undefined;

	constructor(message: string, statusCode: number, code?: string) {
		super(message);
		this.statusCode = statusCode;
		this.code = code;
		Object.setPrototypeOf(this, new.target.prototype);
	}
}

export class BadRequestError extends AppError {
	constructor(message: string, code?: string) {
		super(message, 400, code);
		this.name = "BadRequestError";
	}
}

export class UnauthorizedError extends AppError {
	constructor(message: string, code?: string) {
		super(message, 401, code);
		this.name = "UnauthorizedError";
	}
}

export class ForbiddenError extends AppError {
	constructor(message: string, code?: string) {
		super(message, 403, code);
		this.name = "ForbiddenError";
	}
}

export class NotFoundError extends AppError {
	constructor(message: string, code?: string) {
		super(message, 404, code);
		this.name = "NotFoundError";
	}
}

export class InternalServerError extends AppError {
	constructor(message: string, code?: string) {
		super(message, 500, code);
		this.name = "InternalServerError";
	}
}

export class ConflictError extends AppError {
	constructor(message: string, code?: string) {
		super(message, 409, code);
		this.name = "ConflictError";
	}
}

export class UnprocessableEntityError extends AppError {
	constructor(message: string, code?: string) {
		super(message, 422, code);
		this.name = "UnprocessableEntityError";
	}
}
