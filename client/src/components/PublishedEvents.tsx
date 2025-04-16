import React, { useEffect, useState } from 'react';
import Event from '../api/event';
import { Event as EventType } from '../data/siteConfig';

const PublishedEvents: React.FC = () => {
    const [events, setEvents] = useState<EventType[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchPublishedEvents = async () => {
            try {
                const publishedEvents = await Event.getPublished();
                setEvents(publishedEvents);
            } catch (err) {
                setError('Failed to fetch published events');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        

        fetchPublishedEvents();
    }, []);

    if (loading) return <div className="flex justify-center items-center h-64">Loading...</div>;
    if (error) return <div className="text-red-500 text-center p-4">{error}</div>;
    if (events.length === 0) return <div className="text-center p-4">No published events found</div>;

    return (
        <div className="container mx-auto px-4 py-8">
            <h2 className="text-3xl font-bold mb-8 text-center">Published Events</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map((event) => (
                    <div key={event.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                        {event.banner_pic && (
                            <img 
                                src={typeof event.banner_pic === 'string' ? event.banner_pic : URL.createObjectURL(event.banner_pic)} 
                                alt={event.title}
                                className="w-full h-48 object-cover"
                            />
                        )}
                        <div className="p-4">
                            <h3 className="text-xl font-semibold mb-2">{event.title}</h3>
                            <p className="text-gray-600 mb-2">{event.description}</p>
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm text-gray-500">{event.location}</span>
                                <span className="text-sm font-medium">₹{event.booking_price}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-500">
                                    {new Date(event.event_time).toLocaleDateString()}
                                </span>
                                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                                    {event.category}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PublishedEvents; 