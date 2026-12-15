import z from "zod";

export const idParamsSchema = z.object({
	id: z.coerce.number().positive(),
});

export type idParams = z.infer<typeof idParamsSchema>;

export interface ValidationIssue {
	path: string;
	message: string;
}

interface ErrorResponse {
	message: string;
}

export interface ValidationErrorResponse extends ErrorResponse {
	errors: ValidationIssue[];
}
