// import { getTokenResponse } from "./client.ts";
import Client, { LoginPayload } from "./client.ts";
import User, { LoginPayload as UserLoginPayload } from "./user.ts";
import Event from "./event.ts";

const apiClient = {
	Client,
	User,
	Event,
};

export type { LoginPayload, UserLoginPayload };

export default apiClient;
