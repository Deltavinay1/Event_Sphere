type Conf = {
	oAuthClientID: string;
	baseUrl: string;
	googleMapsApiKey: string;
	googleMapId: string;
};

const conf: Conf = {
	oAuthClientID: import.meta.env.VITE_OAUTH_CLIENT_ID,
	baseUrl: "/api/v1",
	googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
	googleMapId: "",
};

export default conf;
