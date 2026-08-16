import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../../src/app";
import {
	clearCollections,
	startTestDatabase,
	stopTestDatabase,
} from "../helpers/db";
import { RAW_TEST_KEY } from "../helpers/keys";

beforeAll(async () => {
	await startTestDatabase();
});

afterAll(async () => {
	await stopTestDatabase();
});

beforeEach(async () => {
	await clearCollections();
});

const PASSWORD = "paste-password";
const MASTERKEY = "paste-masterkey";

const createPrivatePaste = async (tag: string) => {
	return request(app)
		.post("/paste")
		.set("x-test-key", RAW_TEST_KEY)
		.send({
			tag,
			title: "private paste",
			privacy: "private",
			data: ["tab one content", "tab two content"],
			password: PASSWORD,
			masterkey: MASTERKEY,
		});
};

describe("tagcheck", () => {
	it("reports availability and rejects bad input", async () => {
		const free = await request(app).get("/paste/tagcheck?tag=freetag");
		expect(free.status).toBe(200);
		expect(free.body.available).toBe(true);

		const missing = await request(app).get("/paste/tagcheck");
		expect(missing.status).toBe(400);

		const tooLong = await request(app).get(
			`/paste/tagcheck?tag=${"x".repeat(30)}`
		);
		expect(tooLong.status).toBe(400);
	});
});

describe("public paste", () => {
	it("creates and reads a public paste without exposing seeds", async () => {
		const created = await request(app).post("/paste").send({
			tag: "pub1",
			title: "public paste",
			privacy: "public",
			data: ["hello world"],
		});
		expect(created.status).toBe(200);
		expect(created.body.data.tag).toBe("pub1");

		const read = await request(app).get("/paste?tag=pub1");
		expect(read.status).toBe(200);
		expect(read.body.data.data).toEqual(["hello world"]);
		expect(read.body.data.eseed).toBeUndefined();
		expect(read.body.data.vseed).toBeUndefined();
	});

	it("rejects duplicate tags", async () => {
		await request(app).post("/paste").send({ tag: "dup1", data: ["a"] });
		const second = await request(app)
			.post("/paste")
			.send({ tag: "dup1", data: ["b"] });
		expect(second.status).toBe(400);
	});

	it("assigns distinct auto tags from the counter", async () => {
		const first = await request(app).post("/paste").send({ data: ["a"] });
		const second = await request(app).post("/paste").send({ data: ["b"] });
		expect(first.status).toBe(200);
		expect(second.status).toBe(200);
		expect(first.body.data.tag).not.toBe(second.body.data.tag);
	});

	it("rejects a NoSQL operator injection read", async () => {
		const response = await request(app).get("/paste?tag[$gt]=");
		expect(response.status).toBe(400);
	});
});

describe("private paste", () => {
	it("hides data without credentials and reveals it with the password", async () => {
		const created = await createPrivatePaste("priv1");
		expect(created.status).toBe(200);

		const unauthorized = await request(app).get("/paste?tag=priv1");
		expect(unauthorized.status).toBe(403);
		expect(unauthorized.body.meta.data).toBeUndefined();
		expect(unauthorized.body.meta.eseed).toBeUndefined();

		const wrongPassword = await request(app).get(
			"/paste?tag=priv1&password=wrong"
		);
		expect(wrongPassword.status).toBe(403);

		const authorized = await request(app).get(
			`/paste?tag=priv1&password=${PASSWORD}`
		);
		expect(authorized.status).toBe(200);
		expect(Array.isArray(authorized.body.data.data)).toBe(true);
	});

	it("allows reading with the vseed", async () => {
		await createPrivatePaste("priv2");

		const unauthorized = await request(app).get("/paste?tag=priv2");
		const vseed = unauthorized.body.dev.vseed as string;

		const authorized = await request(app).get(
			`/paste?tag=priv2&vseed=${vseed}`
		);
		expect(authorized.status).toBe(200);
	});
});

describe("paste delete", () => {
	it("rejects deletion with a wrong eseed", async () => {
		await createPrivatePaste("del1");
		const response = await request(app)
			.delete("/paste")
			.send({ tag: "del1", eseed: "wrong-eseed" });
		expect(response.status).toBe(400);

		const stillThere = await request(app).get("/paste?tag=del1");
		expect(stillThere.status).toBe(403);
	});

	it("deletes with the correct eseed", async () => {
		await createPrivatePaste("del2");
		const unauthorized = await request(app).get("/paste?tag=del2");
		const eseed = unauthorized.body.dev.eseed as string;

		const response = await request(app)
			.delete("/paste")
			.send({ tag: "del2", eseed });
		expect(response.status).toBe(200);

		const gone = await request(app).get("/paste?tag=del2");
		expect(gone.status).toBe(404);
	});

	it("server lane requires the correct masterkey", async () => {
		await createPrivatePaste("del3");

		const wrong = await request(app)
			.delete("/paste")
			.set("x-test-key", RAW_TEST_KEY)
			.send({ tag: "del3", eseed: "ignored", masterkey: "wrong" });
		expect(wrong.status).toBe(400);

		const right = await request(app)
			.delete("/paste")
			.set("x-test-key", RAW_TEST_KEY)
			.send({ tag: "del3", eseed: "ignored", masterkey: MASTERKEY });
		expect(right.status).toBe(200);
	});
});

describe("paste update", () => {
	it("rejects a client update with a wrong eseed", async () => {
		await createPrivatePaste("upd1");
		const response = await request(app)
			.patch("/paste")
			.send({
				tag: "upd1",
				eseed: "wrong",
				updateProps: {
					vseed: "1".repeat(64),
					vct: "some-vct",
					title: "updated",
				},
			});
		expect(response.status).toBe(400);
	});

	it("updates title and data with the correct eseed", async () => {
		await createPrivatePaste("upd2");
		const unauthorized = await request(app).get("/paste?tag=upd2");
		const eseed = unauthorized.body.dev.eseed as string;

		const response = await request(app)
			.patch("/paste")
			.send({
				tag: "upd2",
				eseed,
				updateProps: {
					vseed: "1".repeat(64),
					vct: "client-generated-vct",
					title: "updated title",
					data: ["new content"],
				},
			});
		expect(response.status).toBe(200);

		const read = await request(app).get(
			`/paste?tag=upd2&vseed=${"1".repeat(64)}`
		);
		expect(read.status).toBe(200);
		expect(read.body.data.title).toBe("updated title");
		expect(read.body.data.data).toEqual(["new content"]);
	});
});
