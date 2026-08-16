import { v4 as uuidv4 } from "uuid";

export const randomToken = (): string => uuidv4().replace(/-/g, "");

export const RANDOM_TOKEN_LENGTH = 32;
