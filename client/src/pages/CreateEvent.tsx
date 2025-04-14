import { EventCreationForm } from "../components/index.ts";

const CreateEvent: React.FC = () => {
	return (
		<div className="min-h-screen bg-gray-50 py-12">
			<div className="container mx-auto px-4 max-w-2xl">
				<h1 className="text-3xl font-bold mb-8 text-center">
					Create New Event
				</h1>
				<EventCreationForm />
			</div>
		</div>
	);
};

export default CreateEvent;
