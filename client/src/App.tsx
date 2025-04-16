import { Outlet } from "react-router";
import { Footer } from "./components/index.ts";
import { Toaster } from "sonner";

function App() {
	return (
		<>
			<Toaster richColors={true} visibleToasts={9} position="bottom-right" />
			<Outlet />
			<Footer />
		</>
	);
}

export default App;
