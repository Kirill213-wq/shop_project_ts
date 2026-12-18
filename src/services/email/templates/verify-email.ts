import type { EmailMessage } from "../email.types.js";

export interface VerifyEmailTemplateParams {
    to: string;
    code?: string;
    expiresInMinute?: number;
    verifyUrl?: string;
    appName?: string;
}

export function escapeHtml(value: string): string{
    return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

export function buildVerifyEmailessage(params: VerifyEmailTemplateParams): EmailMessage{
    const appName = params.appName ?? "App";
    const expiresInMinute = params.expiresInMinute ?? 30;

    const safeAppName = escapeHtml(appName);
    const safeCode = params.code ? escapeHtml(params.code) : "";
    const safeVerifyUrl = params.verifyUrl ? escapeHtml(params.verifyUrl): null;

    const subject = `Підтвердження електронної пошти - ${appName}`;

    const codeBlockHtml = safeCode
        ? `<p style="margin: 16px 0 6px;">Код підтвердження:</p>
            <div style="font-size: 24px; font-weight: 700; letter-spacing: 5px; padding: 10px 14px; background: #f3f4f6; border-radius: 8px; display: inline-block;">
            ${safeCode}
            </div>`
        : "";

    const html = `
        <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #111827; max-width: 520px;">
            <h2 style="margin-bottom: 8px;">${safeAppName}</h2>
            <p>Перейдіть за посиланням, щоб підтвердити вашу електронну пошту:</p>
            <p style="margin: 16px 0;">
                <a href="${safeVerifyUrl}" style="display: inline-block; padding: 10px 18px; background: #111827; color: #ffffff; text-decoration: none; border-radius: 6px;">
                    Підтвердити пошту
                </a>
            </p>
            ${codeBlockHtml}
            <p style="font-size: 13px; color: #6b7280; margin-top: 16px;">
                Якщо кнопка не працює, скопіюйте посилання у браузер:<br />
                ${safeVerifyUrl}
            </p>
            <p style="font-size: 13px; color: #6b7280;">
                Посилання дійсне ${expiresInMinute} хв. Якщо ви не реєструвалися, просто проігноруйте цей лист.
            </p>
        </div>
    `.trim();

    const textLines = [
        `${appName} - підтвердження електронної пошти`,
        "",
        `Посилання для підтвердження: ${params.verifyUrl}`,
        ...(params.code ? [`Код підтвердження: ${params.code}`] : []),
        "",
        `Посилання дійсне ${expiresInMinute} хв. Якщо ви не реєструвалися, просто проігноруйте цей лист`,
    ];

    return {
        to: params.to,
        subject,
        html,
        text: textLines.join("\n")
    };
}