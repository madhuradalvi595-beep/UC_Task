import { useRef, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import { useAuth } from "./context/authContext.jsx";
import apiRequest from "./api.js";

const SendEvent = () => {

    const { accessToken, setAccessToken } = useAuth();

    const [type, setType] = useState("");

    const [data, setData] = useState('{\n  "amount": 5000\n}');

    const [responseInfo, setResponseInfo] = useState(null);
    const [loading, setLoading] = useState(false);

    // Stores hidden idempotency keys for different events
    const idempotencyKeys = useRef(new Map());

    const sendEvent = async (e) => {

        e.preventDefault();

        setLoading(true);
        setResponseInfo(null);

        let parsedData;

        try {

            parsedData = JSON.parse(data);

        } catch (error) {

            setResponseInfo({
                status: 400,
                data: {
                    message: "Event data must contain valid JSON."
                }
            });

            setLoading(false);
            return;
        }

        // Create an identity for this event
        const eventKey = JSON.stringify({
            type: type,
            data: parsedData
        });

        // Get the existing hidden key for this event
        // or create a new one if this event is being sent for the first time
        if (!idempotencyKeys.current.has(eventKey)) {

            idempotencyKeys.current.set(
                eventKey,
                crypto.randomUUID()
            );
        }

        const idempotencyKey =
            idempotencyKeys.current.get(eventKey);

        const response = await apiRequest(
            "/api/events",
            {
                method: "POST",

                headers: {
                    "Idempotency-Key": idempotencyKey
                },

                body: JSON.stringify({
                    type: type,
                    data: parsedData
                })
            },
            accessToken,
            setAccessToken
        );

        const responseData = await response.json();

        setResponseInfo({
            status: response.status,
            data: responseData,
            retryAfter: response.headers.get("Retry-After")
        });

        setLoading(false);
    };

    return (
        <>
            <Navbar />

            <main className="page">

                <div className="page-title">

                    <p className="eyebrow">
                        EVENT DELIVERY
                    </p>

                    <h1>Send an Event</h1>

                    <p>
                        Send a reliable webhook event.
                    </p>

                </div>

                <div className="event-layout">

                    <section className="form-card">

                        <h2>Event Details</h2>

                        <form onSubmit={sendEvent}>

                            <div className="field">

                                <label>Event Type</label>

                                <input
                                    type="text"
                                    placeholder="invoice.paid"
                                    value={type}
                                    onChange={(e) =>
                                        setType(e.target.value)
                                    }
                                    required
                                />

                            </div>

                            <div className="field">

                                <label>Event Data</label>

                                <textarea
                                    rows="9"
                                    value={data}
                                    onChange={(e) =>
                                        setData(e.target.value)
                                    }
                                />

                            </div>

                            <button
                                type="submit"
                                className="primary-button full"
                                disabled={loading}
                            >
                                {loading
                                    ? "Sending..."
                                    : "⚡ Send Event"}
                            </button>

                        </form>

                    </section>

                    <section className="response-card">

                        <div className="response-header">

                            <div>

                                <p className="eyebrow">
                                    API RESPONSE
                                </p>

                                <h2>Response</h2>

                            </div>

                            {responseInfo && (

                                <span
                                    className={
                                        responseInfo.status >= 400
                                            ? "response-status error"
                                            : "response-status success"
                                    }
                                >
                                    {responseInfo.status}
                                </span>

                            )}

                        </div>

                        {!responseInfo ? (

                            <div className="response-empty">

                                <span>⚡</span>

                                <p>
                                    Your API response will appear here.
                                </p>

                            </div>

                        ) : (

                            <>

                                {responseInfo.status === 201 && (

                                    <div className="success-box">

                                        <strong>
                                            ✅ Event created successfully
                                        </strong>

                                        <p>
                                            A new event was created.
                                        </p>

                                    </div>

                                )}

                                {responseInfo.status === 200 && (

                                    <div className="idempotency-box">

                                        <strong>
                                            ♻️ Duplicate prevented
                                        </strong>

                                        <p>
                                            This event was already
                                            processed, so the existing
                                            event was returned.
                                        </p>

                                    </div>

                                )}

                                {responseInfo.status === 429 && (

                                    <div className="rate-limit-box">

                                        <strong>
                                            🛡️ Rate limit reached
                                        </strong>

                                        <p>
                                            Too many requests.
                                        </p>

                                        {responseInfo.retryAfter && (

                                            <p>
                                                Try again in{" "}
                                                <b>
                                                    {
                                                        responseInfo
                                                            .retryAfter
                                                    }
                                                </b>{" "}
                                                seconds.
                                            </p>

                                        )}

                                    </div>

                                )}

                                {responseInfo.status === 400 && (

                                    <div className="error-box">

                                        <strong>
                                            Request rejected
                                        </strong>

                                        <p>
                                            {
                                                responseInfo.data
                                                    ?.message
                                            }
                                        </p>

                                    </div>

                                )}

                                <pre className="response-json">
                                    {JSON.stringify(
                                        responseInfo.data,
                                        null,
                                        2
                                    )}
                                </pre>

                            </>

                        )}

                    </section>

                </div>

            </main>
        </>
    );
};

export default SendEvent;