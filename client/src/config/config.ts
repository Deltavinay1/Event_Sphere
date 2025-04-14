const oAuthClientID = import.meta.env.VITE_OAUTH_CLIENT_ID;

type Conf = {
	oAuthClientID: string;
	baseUrl: string;
};

const conf: Conf = {
	oAuthClientID,
	baseUrl: "/api/v1",
};

export default conf;
