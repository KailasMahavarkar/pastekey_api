import SHA512 from "crypto-js/sha512";
import { RAW_TEST_KEY } from "./helpers/keys";

process.env.MODE = "dev";
process.env.DB_MODE = "dev";
process.env.EMAIL_MODE = "dev";
process.env.DB_URL_DEV = "mongodb://127.0.0.1:27017/pastekey_placeholder";
process.env.PASSWORD_SALT = "test-salt";
process.env.ACCESS_TOKEN_SECRET = "test-access-secret";
process.env.ACCESS_TOKEN_EXPIRY = "15m";
process.env.REFRESH_TOKEN_SECRET = "test-refresh-secret";
process.env.REFRESH_TOKEN_EXPIRY = "7d";
process.env.X_TEST_KEY = SHA512(RAW_TEST_KEY).toString();
