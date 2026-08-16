declare module "qqid" {
	const qqid: () => string;
	export = qqid;
}

declare module "base62" {
	export function encode(value: number): string;
	export function decode(value: string): number;
	export function setCharacterSet(characters: string): void;
}

declare module "sib-api-v3-sdk" {
	interface ApiKeyAuthentication {
		apiKey: string;
	}

	interface ApiClientInstance {
		authentications: Record<string, ApiKeyAuthentication>;
	}

	interface SendSmtpEmailRecipient {
		email: string;
		name?: string;
	}

	interface SendSmtpEmail {
		sender: SendSmtpEmailRecipient;
		to: SendSmtpEmailRecipient[];
		subject: string;
		htmlContent: string;
		textContent?: string;
	}

	interface SendTransacEmailResult {
		messageId?: string;
	}

	class TransactionalEmailsApi {
		sendTransacEmail(
			email: SendSmtpEmail
		): Promise<SendTransacEmailResult>;
	}

	const SibApiV3Sdk: {
		ApiClient: { instance: ApiClientInstance };
		TransactionalEmailsApi: typeof TransactionalEmailsApi;
	};

	export = SibApiV3Sdk;
}
