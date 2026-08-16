// importing models
import User from "@/models/user.model";
import refreshToken from "@/models/refreshtoken.model";
import SHA512 from "crypto-js/sha512";
import {
	generateAccessToken,
	generateRefreshToken,
} from "@/utils/auth";
import env from "@/env";

const memberLogin = async (req, res) => {
	try {
		const body = req.body as any;
		const username = body?.username;
		let password = body?.password;

		if (req.locals.encrypt) {
			password = SHA512(
				SHA512(password).toString() + env.PASSWORD_SALT
			).toString();
		}

		password = SHA512(password + env.PASSWORD_SALT).toString();

		const userInfo = await User.findOne({
			username: username,
		});

		if (userInfo !== null) {
			if (userInfo.status !== "active") {
				return res.status(400).send({
					msg: `Username has been ${userInfo.status}`,
					status: "exited",
				});
			}
			if (
				userInfo.username === username &&
				userInfo.password === password
			) {
				// payload with username and password
				const payload = userInfo.toJSON();

				// creating JWT access token and refresh token
				const accessTokenValue = generateAccessToken(payload);
				const refreshTokenValue = generateRefreshToken(payload);

				// adding refresh token to db
				try {
					const newRefreshToken = new refreshToken({
						token: refreshTokenValue,
					});
					await newRefreshToken.save();
				} catch (error) {
					return res.status(500).send({
						msg: "refresh token to db failed",
						status: "exited",
					});
				}

				// return access token and refresh token for 1st time
				return res.status(200).send({
					msg: "successfully fetched token data",
					status: "success",
					data: {
						accessToken: accessTokenValue,
						refreshToken: refreshTokenValue,
					},
				});
			}
		}

		return res.status(400).send({
			msg: "Username and Password does not match",
			status: "failed",
		});
	} catch (error) {
		// console.log(error);
		return res.status(500).send({
			msg: "Login Failed",
			status: "failed",
		});
	}
};

export default memberLogin;
