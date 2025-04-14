import { Calendar } from "lucide-react";

function Logo() {
	return (
		<div className="flex items-center gap-2 font-bold text-xl">
			<Calendar className="h-6 w-6" />
			<span>EventSphere</span>
		</div>
	);
}

export default Logo;
