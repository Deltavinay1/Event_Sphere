// import { getTokenResponse } from "./client.ts";
import Client, { LoginPayload } from "./client.ts";
import Event from "./event.ts";

const apiClient = {
	Client,
	Event,
};

export type { LoginPayload };

export default apiClient;
