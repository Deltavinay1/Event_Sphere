import conf from "../config/config.ts";
import axios from "axios";

const baseURL = `${conf.baseUrl}/user`;

export type LoginPayload = {
	email: string;
	full_name: string;
	profile_pic: string | null;
};

const login = async (payload: LoginPayload) => {
	const response = await axios.post(`${baseURL}`, payload);

	console.log("Response from server: ", response.data);
};

const logout = async () => {
	const response = await axios.post(`${baseURL}/logout`);

	console.log("Response from server: ", response.data);
};

const User = {
	login,
	logout,
};

export default User;
