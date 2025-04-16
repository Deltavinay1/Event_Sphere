import conf from "../config/config.ts";
import axios from "axios";

const baseURL = `${conf.baseUrl}/admin`;

export type LoginPayload = {
	email: string;
	password: string;
};

const login = async (payload: LoginPayload) => {
	const response = await axios.post(`${baseURL}`, {
		email: payload.email,
		password: payload.password,
	});

	return response.data.data;
};

const Admin = {
	login,
};

export default Admin;
