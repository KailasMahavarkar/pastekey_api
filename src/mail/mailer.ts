import SibApiV3Sdk from "sib-api-v3-sdk";
import env from "../config/env";

export interface EmailConfig {
	senderEmail: string;
	appname: string;
	html: string;
	subject: string;
	receiverEmails: { email: string }[];
	plaintext: string;
}

export interface EmailResult {
	msg: string;
	status: "success" | "failed";
	data: { messageId?: string };
}

const sendEmail = async (config: EmailConfig): Promise<EmailResult> => {
	if (!env.sibApiKey) {
		throw new Error("SIB_APIKEY is not defined");
	}

	SibApiV3Sdk.ApiClient.instance.authentications["api-key"] = {
		apiKey: env.sibApiKey,
	};

	const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

	try {
		const result = await apiInstance.sendTransacEmail({
			sender: {
				email: config.senderEmail,
				name: config.appname,
			},
			to: config.receiverEmails,
			subject: config.subject,
			htmlContent: config.html,
			textContent: config.plaintext,
		});
		return {
			msg: "mail has been processed",
			status: "success",
			data: { messageId: result.messageId },
		};
	} catch {
		return {
			msg: "mail sending failed",
			status: "failed",
			data: {},
		};
	}
};

export default sendEmail;
