import { Outlet } from "react-router";
import ClientNavbar from "./ClientNavbar.tsx";

function ClientBase() {
	return (
		<>
			<ClientNavbar />
			<Outlet />
		</>
	);
}

export default ClientBase;
