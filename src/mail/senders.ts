import env from "../config/env";
import sendEmail, { type EmailResult } from "./mailer";
import * as verifyTemplate from "./templates/verify.template";
import * as passwordResetTemplate from "./templates/password-reset.template";

const COMPANY = "pastekey.io";
const APP_NAME = "Pastekey.io";
const SENDER_EMAIL = "no-reply@pastekey.io";

export const sendVerificationMail = (
	token: string,
	email: string
): Promise<EmailResult> => {
	const config = {
		company: COMPANY,
		href: `${env.serverUrl}/register?mailtoken=${token}`,
	};
	return sendEmail({
		senderEmail: SENDER_EMAIL,
		appname: APP_NAME,
		html: verifyTemplate.render(config),
		subject: "Verify your email",
		receiverEmails: [{ email }],
		plaintext: verifyTemplate.renderPlaintext(config),
	});
};

export const sendPasswordResetMail = (
	token: string,
	email: string,
	username: string
): Promise<EmailResult> => {
	const config = {
		company: COMPANY,
		href: `${env.serverUrl}/reset-password?token=${token}`,
		username,
	};
	return sendEmail({
		senderEmail: SENDER_EMAIL,
		appname: APP_NAME,
		html: passwordResetTemplate.render(config),
		subject: "Pastekey.io, password reset link",
		receiverEmails: [{ email }],
		plaintext: passwordResetTemplate.renderPlaintext(config),
	});
};
