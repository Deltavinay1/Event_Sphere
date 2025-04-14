import conf from "../config/config.ts";
import axios from "axios";

const baseURL = `${conf.baseUrl}/client`;

const getTokenResponse = async (code: string) => {
	const response = await axios.get(`${baseURL}?code=${code}`);

	console.log("Response from server: ", response.data);
};

export { getTokenResponse };
