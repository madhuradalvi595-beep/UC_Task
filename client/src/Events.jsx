import { useEffect, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import { useAuth } from "./context/authContext.jsx";
import apiRequest from "./api.js";

const Events = () => {

    const { accessToken, setAccessToken } = useAuth();
    const [events, setEvents] = useState([]);

    useEffect(() => {

        const loadEvents = async () => {

            const response = await apiRequest(
                "/api/events",
                {},
                accessToken,
                setAccessToken
            );

            if (response.ok) {
                setEvents(await response.json());
            }
        };

        if (accessToken) {
            loadEvents();
        }

    }, [accessToken]);

    return (
        <>
            <Navbar />

            <main className="page">

                <div className="page-title">

                    <p className="eyebrow">
                        EVENT HISTORY
                    </p>

                    <h1>Events</h1>

                    <p>
                        Your latest webhook events.
                    </p>

                </div>

                {events.length === 0 ? (

                    <div className="empty-card">

                        <span>📋</span>

                        <h3>No events yet</h3>

                        <p>
                            Send your first event to see it here.
                        </p>

                    </div>

                ) : (

                    <div className="events-list">

                        {events.map((event) => (

                            <div
                                className="event-card"
                                key={event._id}
                            >

                                <div className="event-top">

                                    <div className="event-type">
                                        ⚡ {event.type}
                                    </div>

                                    <span className="event-success">
                                        Created
                                    </span>

                                </div>

                                <div className="event-details">

                                    <div>
                                        <label>
                                            Endpoints
                                        </label>

                                        <span>
                                            {event.endpointIds?.length || 0}
                                        </span>
                                    </div>

                                    <div>
                                        <label>
                                            Created
                                        </label>

                                        <span>
                                            {new Date(
                                                event.createdAt
                                            ).toLocaleString()}
                                        </span>
                                    </div>

                                </div>

                                <details>

                                    <summary>
                                        View event data
                                    </summary>

                                    <pre className="event-json">
                                        {JSON.stringify(
                                            event.data,
                                            null,
                                            2
                                        )}
                                    </pre>

                                </details>

                            </div>

                        ))}

                    </div>

                )}

            </main>
        </>
    );
};

export default Events;