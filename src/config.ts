import "dotenv/config";

function required(name: string) {
	if (!process.env[name]) {
		throw new Error(`${name} not found in .env file!`);
	}

	return process.env[name];
}

/*
function optionalInt(name: string, fallback: integer) {
    const val = process.env[name];

    if(!val || val == "") {
        return fallback;
    }

    const valNum = Number(v);

    if(!Number.isSafeInteger(valNum)) {
        throw new Error(`${name} not found or is not a valid integer.`);
    }

    return valNum;
}
*/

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
	SMTP: string;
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
		SMTP: required("SMTP*")
	};
}
