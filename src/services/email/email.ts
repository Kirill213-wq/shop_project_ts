import nodemailer from "nodemailer";
import type { EmailMessage, EmailService } from "./email.types.js";

export interface EmailServiceConfig {
    from: string;
    host?: string;
    port?: number;
    secure?: boolean;
    user?: string;
    pass?: string;
}

export function createEmailService(config: EmailServiceConfig): EmailService {
    const hasSmtp = Boolean(config.host && config.port);

    const transporter = hasSmtp
        ? nodemailer.createTransport({
            host: config.host,
            port: config.port,
            secure: config.secure ?? config.port === 465,
            auth:
                config.user && config.pass
                    ? {
                        user: config.user,
                        pass: config.pass,
                    }
                    : undefined
        })
        : null;
    
    return {
        async sendEmail(message: EmailMessage): Promise<void> {
            const text = message.text ?? message.html.replace(/<[^>]*>/g, "").trim();

            if (!transporter) {
                console.info("[email:dev]", {
                    from: config.from,
                    to: message.to,
                    subject: message.subject,
                    text,
                });
                return;
            }

            await transporter.sendMail({
                from: config.from,
                to: message.to,
                subject: message.subject,
                html: message.html,
                text,
            });
        },
    };
}