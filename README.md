<div align="center">

# 🔑 PasteKey API

**Secure paste backend with client-side encryption support**

[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%206-47A248?logo=mongodb&logoColor=white)](https://mongoosejs.com/)
[![Vitest](https://img.shields.io/badge/tested%20with-Vitest-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)

</div>

PasteKey API is the Express + TypeScript backend for [pastekey.io](https://pastekey.io). It stores text pastes in MongoDB with a seed-based crypto scheme: clients encrypt private pastes themselves and the server only ever verifies seeds, so plaintext of a private paste never has to reach the database. It also handles member accounts (register, email verify, login, JWT refresh, password reset).

## 🚀 Quickstart

```bash
git clone https://github.com/KailasMahavarkar/pastekey_api.git
cd pastekey_api
pnpm install
cp .env.example .env   # then fill in the values below
pnpm dev               # tsx watch, serves on PORT (default 2000)
```

Prerequisites: Node.js 18+, pnpm, and a MongoDB deployment that supports transactions (replica set or Atlas - paste creation runs in a multi-document transaction and fails on a plain standalone `mongod`).

## 🧭 API surface

| Method | Route | Purpose |
|---|---|---|
| POST | `/auth/register` | start registration, mails a verify token |
| POST | `/auth/mailverify` | promote temp user to real account |
| POST | `/auth/login` | issue access + refresh JWTs |
| POST | `/auth/renewtoken` | trade a stored refresh token for a new access token |
| POST | `/auth/reset` | request reset mail, or confirm with token + new password |
| POST | `/paste` | create a paste (client or server crypto lane) |
| GET | `/paste` | read by `tag`; private pastes need `password` or `vseed` |
| PATCH | `/paste` | update, gated by `eseed` |
| DELETE | `/paste` | delete, gated by `eseed` (client) or `masterkey` (server lane) |
| GET | `/paste/tagcheck` | tag availability |

The server-side crypto lane (deriving seeds from `password`/`masterkey` on the server) is only enabled for requests whose `x-test-key` header hashes to `X_TEST_KEY`.

## ⚙️ Environment variables

```txt
MODE=dev                # dev | prod (dev echoes tokens/seeds in responses)
DB_MODE=dev             # picks DB_URL_DEV or DB_URL_PROD
EMAIL_MODE=dev          # mails are only sent when prod
PORT=2000

DB_URL_DEV=mongodb+srv://user:pass@cluster/pastekey_testing
DB_URL_PROD=mongodb+srv://user:pass@cluster/pastekey

SERVER_URL_DEV=http://localhost:3000
SERVER_URL_PROD=https://pastekey.io

PASSWORD_SALT=your-password-salt
ACCESS_TOKEN_SECRET=your-access-secret
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_SECRET=your-refresh-secret
REFRESH_TOKEN_EXPIRY=7d

X_TEST_KEY=sha512-hex-of-the-server-lane-key   # optional, enables server crypto lane
SIB_APIKEY=your-brevo-key                      # optional, needed when EMAIL_MODE=prod
```

`DB_URL` for the selected `DB_MODE`, `PASSWORD_SALT`, and the four token settings are required - startup fails fast without them.

## 🛠️ Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | watch mode via tsx |
| `pnpm build` | esbuild bundle to `dist/index.js` |
| `pnpm start` | build then run the bundle |
| `pnpm typecheck` | `tsc --noEmit` (strict, no `any`) |
| `pnpm test` | Vitest unit + supertest integration suite (spins up an in-memory MongoDB replica set; first run downloads the binary) |

## 📁 Layout

```
src/
├── config/      typed, fail-fast env
├── core/        pure helpers: crypto, time spans, responses
├── db/          mongoose connection
├── http/        request context + api-key middleware
├── mail/        Brevo mailer + email templates
└── modules/
    ├── account/ models, password hashing, JWT service, auth controllers
    └── paste/   model, AJV schemas, crypto lanes, CRUD controllers
```

## 📌 Boundaries

- Transactions required: paste creation increments a counter and saves atomically, so MongoDB must run as a replica set.
- Mail is Brevo-only (`sib-api-v3-sdk`) and skipped entirely unless `EMAIL_MODE=prod`.
- Passwords are salted SHA-512; migrating to a slow hash (bcrypt/argon2) needs a data migration and is not done here.

## 📄 License

MIT with Commons Clause restriction - free to use, not to sell. See [LICENSE](LICENSE).
