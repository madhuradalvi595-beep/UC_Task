
import { useEffect, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import { useAuth } from "./context/authContext.jsx";
import apiRequest from "./api.js";

const Deliveries = () => {

    const { accessToken, setAccessToken } = useAuth();

    const [deliveries, setDeliveries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const loadDeliveries = async () => {

        setLoading(true);
        setError("");

        try {
            const response = await apiRequest(
                "/api/deliveries",
                {},
                accessToken,
                setAccessToken
            );

            if (!response.ok) {
                setError("Could not load delivery history");
                setLoading(false);
                return;
            }

            const data = await response.json();
            setDeliveries(data);

        } catch (error) {
            setError("Unable to connect to server");
        }

        setLoading(false);
    };

    useEffect(() => {
        if (accessToken) {
            loadDeliveries();
        }
    }, [accessToken]);

    const handleRedelivery = async (deliveryId) => {

        setError("");
        setMessage("");

        try {

            const response = await apiRequest(
                `/api/deliveries/${deliveryId}/redeliver`,
                {
                    method: "POST",
                    headers: {
                        "Idempotency-Key": crypto.randomUUID()
                    }
                },
                accessToken,
                setAccessToken
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Redelivery failed");
                return;
            }

            setMessage("Redelivery queued successfully");

            await loadDeliveries();

        } catch (error) {
            setError("Unable to connect to server");
        }
    };

    return (
        <>
            <Navbar />

            <main className="page">

                <div className="page-title">
                    <p className="eyebrow">DELIVERY HISTORY</p>
                    <h1>Deliveries</h1>
                    <p>Track webhook deliveries and their attempts.</p>
                </div>

                {error && (
                    <div className="error-box">{error}</div>
                )}

                {message && (
                    <div className="success-box">{message}</div>
                )}

                {loading ? (
                    <p>Loading deliveries...</p>
                ) : deliveries.length === 0 ? (

                    <div className="empty-card">
                        <span>📦</span>
                        <h3>No deliveries yet</h3>
                        <p>Your webhook deliveries will appear here.</p>
                    </div>

                ) : (

                    <div className="events-list">

                        {deliveries.map((delivery) => (

                            <div className="event-card" key={delivery._id}>

                                <div className="event-top">

                                    <div className="event-type">
                                        {delivery.eventId?.type || "Unknown event"}
                                    </div>

                                    <span>
                                        {delivery.status.toUpperCase()}
                                    </span>

                                </div>

                                <div className="event-details">

                                    <div>
                                        <label>Endpoint</label>
                                        <span>
                                            {delivery.endpointId?.url || "Unavailable"}
                                        </span>
                                    </div>

                                    <div>
                                        <label>Attempts</label>
                                        <span>{delivery.attemptCount}</span>
                                    </div>

                                    <div>
                                        <label>Generation</label>
                                        <span>{delivery.generation}</span>
                                    </div>

                                    <div>
                                        <label>Created</label>
                                        <span>
                                            {new Date(delivery.createdAt).toLocaleString()}
                                        </span>
                                    </div>

                                </div>

                                <details>
                                    <summary>
                                        View attempt history ({delivery.attempts.length})
                                    </summary>

                                    {delivery.attempts.length === 0 ? (

                                        <p>No attempts recorded yet.</p>

                                    ) : (

                                        delivery.attempts.map((attempt, index) => (

                                            <div key={attempt._id} className="event-details">

                                                <div>
                                                    <label>Attempt</label>
                                                    <span>{index + 1}</span>
                                                </div>

                                                <div>
                                                    <label>Status Code</label>
                                                    <span>
                                                        {attempt.statusCode ?? "No response"}
                                                    </span>
                                                </div>

                                                <div>
                                                    <label>Duration</label>
                                                    <span>{attempt.duration} ms</span>
                                                </div>

                                                <div>
                                                    <label>Time</label>
                                                    <span>
                                                        {new Date(attempt.timestamp).toLocaleString()}
                                                    </span>
                                                </div>

                                                {attempt.error && (
                                                    <div>
                                                        <label>Error</label>
                                                        <span>{attempt.error}</span>
                                                    </div>
                                                )}

                                            </div>

                                        ))

                                    )}

                                </details>

                                {delivery.status === "dead" && (

                                    <button
                                        className="auth-button"
                                        onClick={() => handleRedelivery(delivery._id)}
                                    >
                                        Redeliver
                                    </button>

                                )}

                            </div>

                        ))}

                    </div>

                )}

            </main>
        </>
    );
};

export default Deliveries;
