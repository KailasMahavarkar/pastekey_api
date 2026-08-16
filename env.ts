import dotenv from "dotenv";
dotenv.config({});

const env = {
    MODE: process.env.MODE,
    DB_MODE: process.env.DB_MODE,
    SERVER_URL: {
        dev: process.env.SERVER_URL_DEV,
        prod: process.env.SERVER_URL_PROD,
    },
    EMAIL_MODE: process.env.EMAIL_MODE,
    MACHINE: process.env.MACHINE,
    DB_URL: {
        dev: process.env.DB_URL_DEV,
        prod: process.env.DB_URL_PROD,
    },
    X_TEST_KEY: process.env.X_TEST_KEY,
    SIB_APIKEY: process.env.SIB_APIKEY,

    PASSWORD_SALT: process.env.PASSWORD_SALT,

    ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
    ACCESS_TOKEN_EXPIRY: process.env.ACCESS_TOKEN_EXPIRY,
    REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,
    REFRESH_TOKEN_EXPIRY: process.env.REFRESH_TOKEN_EXPIRY,
};

export default env;
