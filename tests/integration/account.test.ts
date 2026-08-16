import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../../src/app";
import {
	clearCollections,
	startTestDatabase,
	stopTestDatabase,
} from "../helpers/db";

beforeAll(async () => {
	await startTestDatabase();
});

afterAll(async () => {
	await stopTestDatabase();
});

const USER = {
	username: "testuser",
	email: "testuser@example.com",
	password: "hunter22",
};

const registerAndVerify = async (): Promise<void> => {
	const registerResponse = await request(app)
		.post("/auth/register")
		.send(USER);
	expect(registerResponse.status).toBe(200);
	const token = registerResponse.body.dev.token as string;

	const verifyResponse = await request(app)
		.post("/auth/mailverify")
		.send({ token });
	expect(verifyResponse.status).toBe(200);
};

describe("account lifecycle", () => {
	beforeAll(async () => {
		await clearCollections();
		await registerAndVerify();
	});

	it("rejects registering an existing username", async () => {
		const response = await request(app).post("/auth/register").send(USER);
		expect(response.status).toBe(400);
		expect(response.body.msg).toBe("Username already exists");
	});

	it("logs in with correct credentials and returns both tokens", async () => {
		const response = await request(app).post("/auth/login").send({
			username: USER.username,
			password: USER.password,
		});
		expect(response.status).toBe(200);
		expect(typeof response.body.data.accessToken).toBe("string");
		expect(typeof response.body.data.refreshToken).toBe("string");
	});

	it("rejects a wrong password", async () => {
		const response = await request(app).post("/auth/login").send({
			username: USER.username,
			password: "wrong-password",
		});
		expect(response.status).toBe(400);
	});

	it("rejects a NoSQL operator injection login body", async () => {
		const response = await request(app)
			.post("/auth/login")
			.send({ username: { $ne: "" }, password: { $ne: "" } });
		expect(response.status).toBe(400);
		expect(response.body.msg).toBe("invalid schema");
	});

	it("renews an access token from a stored refresh token", async () => {
		const login = await request(app).post("/auth/login").send({
			username: USER.username,
			password: USER.password,
		});
		const refreshToken = login.body.data.refreshToken as string;

		const response = await request(app)
			.post("/auth/renewtoken")
			.send({ refreshToken });
		expect(response.status).toBe(200);
		expect(typeof response.body.data.accessToken).toBe("string");
	});

	it("rejects an unknown refresh token", async () => {
		const response = await request(app)
			.post("/auth/renewtoken")
			.send({ refreshToken: "garbage-token" });
		expect(response.status).toBe(400);
		expect(response.body.code).toBe("02");
	});

	it("resets the password and allows login with the new one", async () => {
		const resetRequest = await request(app)
			.post("/auth/reset")
			.send({ email: USER.email });
		expect(resetRequest.status).toBe(200);
		const token = resetRequest.body.dev.token as string;

		const resetConfirm = await request(app)
			.post("/auth/reset")
			.send({ token, password: "new-password-9" });
		expect(resetConfirm.status).toBe(200);

		const oldLogin = await request(app).post("/auth/login").send({
			username: USER.username,
			password: USER.password,
		});
		expect(oldLogin.status).toBe(400);

		const newLogin = await request(app).post("/auth/login").send({
			username: USER.username,
			password: "new-password-9",
		});
		expect(newLogin.status).toBe(200);
	});

	it("rejects a mail verification token of the wrong shape", async () => {
		const response = await request(app)
			.post("/auth/mailverify")
			.send({ token: "short" });
		expect(response.status).toBe(400);
	});
});
