import conf from "../config/config";
import axios from "axios";
import { Event as EventType } from "../data/siteConfig.ts";

const baseURL = `${conf.baseUrl}/event`;

const create = async (payload: FormData) => {
	const response = await axios.post(`${baseURL}`, payload, {
		headers: {
			"Content-Type": "multipart/form-data",
		},
	});

	console.log("Response from server: ", response.data);
};

const getByID = async (id: number): Promise<EventType> => {
	const response = await axios.get(`${baseURL}/${id}`);

	return response.data.data;
};

const getPublished = async (): Promise<EventType[]> => {
	const response = await axios.get(`${baseURL}/published`);
	return response.data.data;
};

type AllEventsResponse = {
	pending?: Array<EventType>;
	published?: Array<EventType>;
	cancelled?: Array<EventType>;
};

const getAll = async (): Promise<AllEventsResponse | null> => {
	const response = await axios.get(`${baseURL}`);

	if (response.status !== 200) {
		return null;
	}

	return response.data.data;
};

const Event = {
	create,
	getByID,
	getPublished,
	getAll,
};

export default Event;
