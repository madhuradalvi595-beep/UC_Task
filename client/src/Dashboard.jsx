import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import { useAuth } from "./context/authContext.jsx";
import apiRequest from "./api.js";

const Dashboard = () => {

    const { accessToken, setAccessToken } = useAuth();

    const [endpoints, setEndpoints] = useState([]);
    const [events, setEvents] = useState([]);

    useEffect(() => {

        const loadData = async () => {

            const endpointResponse = await apiRequest(
                "/api/endpoints",
                {},
                accessToken,
                setAccessToken
            );

            if (endpointResponse.ok) {
                setEndpoints(await endpointResponse.json());
            }

            const eventResponse = await apiRequest(
                "/api/events",
                {},
                accessToken,
                setAccessToken
            );

            if (eventResponse.ok) {
                setEvents(await eventResponse.json());
            }
        };

        if (accessToken) {
            loadData();
        }

    }, [accessToken]);

    const activeEndpoints =
        endpoints.filter((endpoint) => endpoint.active).length;

    return (
        <>
            <Navbar />

            <main className="page">

                <section className="hero">

                    <div>
                        <p className="eyebrow">
                            WEBHOOK DELIVERY PLATFORM
                        </p>

                        <h1>
                            Your webhooks,
                            <span> handled reliably.</span>
                        </h1>

                        <p>
                            Create endpoints, send events and
                            prevent duplicate requests.
                        </p>
                    </div>

                    <div className="hero-icon">
                        🪝
                    </div>

                </section>

                <section className="stats-grid">

                    <div className="stat-card">
                        <div className="stat-icon">🔗</div>

                        <div>
                            <p>Total Endpoints</p>
                            <h2>{endpoints.length}</h2>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon">🟢</div>

                        <div>
                            <p>Active Endpoints</p>
                            <h2>{activeEndpoints}</h2>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon">⚡</div>

                        <div>
                            <p>Events</p>
                            <h2>{events.length}</h2>
                        </div>
                    </div>

                </section>

                <section className="section-header">

                    <div>
                        <p className="eyebrow">
                            GET STARTED
                        </p>

                        <h2>Quick Actions</h2>
                    </div>

                </section>

                <section className="action-grid">

                    <Link
                        to="/endpoints"
                        className="action-card"
                    >
                        <span>🔗</span>

                        <div>
                            <h3>Manage Endpoints</h3>

                            <p>
                                Create and manage webhook URLs.
                            </p>
                        </div>

                        <b>→</b>
                    </Link>

                    <Link
                        to="/send-event"
                        className="action-card"
                    >
                        <span>⚡</span>

                        <div>
                            <h3>Send an Event</h3>

                            <p>
                                Send a reliable webhook event.
                            </p>
                        </div>

                        <b>→</b>
                    </Link>

                    <Link
                        to="/events"
                        className="action-card"
                    >
                        <span>📋</span>

                        <div>
                            <h3>Event History</h3>

                            <p>
                                View your recent events.
                            </p>
                        </div>

                        <b>→</b>
                    </Link>

                </section>

                <section className="info-card">

                    <div className="info-icon">
                        🛡️
                    </div>

                    <div>
                        <h3>API Safety</h3>

                        <p>
                            Hookshot uses authentication,
                            endpoint isolation, idempotency,
                            rate limiting and caching.
                        </p>
                    </div>

                </section>

            </main>
        </>
    );
};

export default Dashboard;