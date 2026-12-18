import "dotenv/config";

function required(name: string) {
	if (!process.env[name]) {
		throw new Error(`${name} not found in .env file!`);
	}

	return process.env[name];
}

function optionalPositiveInt(name: string, fallback: number) {
	const val = process.env[name];

	if (!val || val === "") {
		return fallback;
	}

	const valNum = Number(val);

	if (!Number.isSafeInteger(valNum) || valNum <= 0) {
		throw new Error(`${name} not found or is not a valid positive integer.`);
	}

	return valNum;
}

export interface Config {
	databaseUrl: string;
	passwordPepper: Buffer;
	JWTAccessSecret: string;
	JWTRefreshSecret: string;
	corsOrigin: string;
	serverPort: number;
	JWTEmailSecret: string;
	appUrl: string;
	mailFrom: string;
	SMTPHost: string;
	SMTPPort: number;
	SMTPUser: string;
	SMTPPass: string;
}

export function createConfig(): Config {
	return {
		databaseUrl: required("DATABASE_URL"),
		passwordPepper: Buffer.from(required("PASSWORD_PEPPER"), "hex"),
		JWTAccessSecret: required("JWT_ACCESS_SECRET"),
		JWTRefreshSecret: required("JWT_REFRESH_SECRET"),
		corsOrigin: required("CORS_ORIGIN"),
		serverPort: optionalPositiveInt("SERVER_PORT", 8000),
		JWTEmailSecret: required("JWT_EMAIL_SECRET"),
		appUrl: required("APP_URL"),
		mailFrom: required("MAIL_FROM"),
		SMTPHost: required("SMTP_HOST"),
		SMTPPort: optionalPositiveInt("SMTP_PORT", 587),
		SMTPUser: required("SMTP_USER"),
		SMTPPass: required("SMTP_PASS"),
	};
}