import { Outlet } from "react-router";
import { Footer } from "./components/index.ts";

function App() {
	return (
		<>
			<Outlet />
			<Footer />
		</>
	);
}

export default App;
