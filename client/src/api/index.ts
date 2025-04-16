// import { getTokenResponse } from "./client.ts";
import Admin, { LoginPayload as AdminLoginPayload } from "./admin.ts";
import Client, { LoginPayload } from "./client.ts";
import User, { LoginPayload as UserLoginPayload } from "./user.ts";
import Event from "./event.ts";

const apiClient = {
	Admin,
	Client,
	User,
	Event,
};

export type { LoginPayload, UserLoginPayload, AdminLoginPayload };

export default apiClient;
