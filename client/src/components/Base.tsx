import { Outlet } from "react-router";
import { Auth0Provider } from "@auth0/auth0-react";

function Base() {
	return (
		<Auth0Provider
			domain={import.meta.env.VITE_AUTH0_DOMAIN}
			clientId={import.meta.env.VITE_AUTH0_CLIENT_ID}
			authorizationParams={{
				redirect_uri: window.location.origin + "/client/create-event",
			}}
		>
			<Outlet />
		</Auth0Provider>
	);
}

export default Base;
