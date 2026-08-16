import UserModel from "@/models/user.model";
import { randomToken, runDev, showError, withMode } from "@/helper";
import bindTemplate from "@/template.bind";
import sendEmail from "@/mailer";
import SHA512 from "crypto-js/sha512";
import env from "@/env";

const sendPasswordOTP = async (token, email) => {
	// bind email template
	const bindedTemplate = await bindTemplate("passwordReset", {
		company: "pastekey.io",
		href: `${withMode(env.SERVER_URL)}/reset-password?token=${token}`,
	});

	// send email to user
	return await sendEmail({
		senderEmail: "no-reply@pastekey.io",
		appname: "Pastekey.io",
		html: bindedTemplate.template,
		subject: "Pastekey.io, password reset link",
		receiverEmails: [
			{
				email: email,
			},
		],
		plaintext: bindedTemplate.plaintext,
	});
};

const resetPassword = async (req, res) => {
	const email = req.body.email;

	const token = req.body.token;
	let password = req.body.password;

	if (token && password) {
		try {
			const user = await UserModel.findOne({
				resetToken: token,
			});

			if (!user?._id) {
				return res.status(400).send({
					msg: "invalid token",
					status: "failed",
				});
			}

			// hash password the same way register/login do
			if (req.locals.encrypt) {
				password = SHA512(
					SHA512(password).toString() + env.PASSWORD_SALT
				).toString();
			}
			password = SHA512(password + env.PASSWORD_SALT).toString();

			// update password
			user.password = password;

			// remove token
			user.resetToken = undefined;

			// save user
			await user.save();

			return res.status(200).send({
				msg: "password updated",
				status: "success",
			});
		} catch (error) {
			return res.status(500).send({
				msg: "error updating password",
				status: "exited",
				error: showError(error),
			});
		}
	}

	// generate a random reset token
	const resetToken = randomToken();

	try {
		const user = await UserModel.findOne({
			email: email,
		});

		if (!user?._id) {
			return res.status(400).send({
				msg: "email does not exists in database",
				status: "failed",
			});
		}

		// attach reset token to user
		user.resetToken = resetToken;

		// save user
		await user.save();

		// send email to user
		if (env.EMAIL_MODE === "prod") {
			await sendPasswordOTP(resetToken, email);
		}

		return res.status(200).send({
			msg: "Verification mail sent",
			status: "success",
			dev: runDev({
				token: resetToken,
			}),
		});
	} catch (error) {
		return res.status(500).send({
			msg: "error resetting password",
			status: "exited",
			error: showError(error),
		});
	}
};

export default resetPassword;
