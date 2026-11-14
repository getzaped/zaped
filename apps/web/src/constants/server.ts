import { ENV } from "@/config/env";

export const SERVER_URL = ENV.VITE_SERVER_URL.replace(/\/$/, "");

export const RPC_URL = `${SERVER_URL}/rpc`;

export const AUTH_URL = `${SERVER_URL}/api/auth`;
