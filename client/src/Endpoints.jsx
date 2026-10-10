import { useEffect, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import { useAuth } from "./context/authContext.jsx";
import apiRequest from "./api.js";

const Endpoints = () => {

    const { accessToken, setAccessToken } = useAuth();

    const [endpoints, setEndpoints] = useState([]);
    const [url, setUrl] = useState("");
    const [error, setError] = useState("");

    const loadEndpoints = async () => {

        const response = await apiRequest(
            "/api/endpoints",
            {},
            accessToken,
            setAccessToken
        );

        if (response.ok) {
            setEndpoints(await response.json());
        }
    };

    useEffect(() => {

        if (accessToken) {
            loadEndpoints();
        }

    }, [accessToken]);

    const addEndpoint = async (e) => {

        e.preventDefault();
        setError("");

        const response = await apiRequest(
            "/api/endpoints",
            {
                method: "POST",
                body: JSON.stringify({
                    url: url
                })
            },
            accessToken,
            setAccessToken
        );

        const data = await response.json();

        if (!response.ok) {
            setError(data.message || "Unable to create endpoint");
            return;
        }

        setUrl("");
        loadEndpoints();
    };

    const toggleEndpoint = async (endpoint) => {

        const response = await apiRequest(
            `/api/endpoints/${endpoint._id}`,
            {
                method: "PATCH",
                body: JSON.stringify({
                    active: !endpoint.active
                })
            },
            accessToken,
            setAccessToken
        );

        if (response.ok) {
            loadEndpoints();
        }
    };

    const editEndpoint = async (endpoint) => {

        const newUrl = window.prompt(
            "Enter new endpoint URL:",
            endpoint.url
        );

        if (!newUrl) {
            return;
        }

        const response = await apiRequest(
            `/api/endpoints/${endpoint._id}`,
            {
                method: "PATCH",
                body: JSON.stringify({
                    url: newUrl
                })
            },
            accessToken,
            setAccessToken
        );

        if (response.ok) {
            loadEndpoints();
        } else {
            const data = await response.json();
            setError(data.message || "Unable to update endpoint");
        }
    };

    const deleteEndpoint = async (id) => {

        if (!window.confirm("Delete this endpoint?")) {
            return;
        }

        const response = await apiRequest(
            `/api/endpoints/${id}`,
            {
                method: "DELETE"
            },
            accessToken,
            setAccessToken
        );

        if (response.ok) {
            loadEndpoints();
        }
    };

    return (
        <>
            <Navbar />

            <main className="page">

                <div className="page-title">

                    <p className="eyebrow">
                        WEBHOOK DESTINATIONS
                    </p>

                    <h1>Endpoints</h1>

                    <p>
                        Manage the URLs that receive your events.
                    </p>

                </div>

                <section className="form-card">

                    <h2>Add Endpoint</h2>

                    <p>
                        Enter a URL beginning with http:// or https://
                    </p>

                    {error && (
                        <div className="error-box">
                            {error}
                        </div>
                    )}

                    <form
                        className="endpoint-form"
                        onSubmit={addEndpoint}
                    >

                        <input
                            type="url"
                            placeholder="https://example.com/webhook"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            required
                        />

                        <button
                            type="submit"
                            className="primary-button"
                        >
                            + Add Endpoint
                        </button>

                    </form>

                </section>

                <section>

                    <div className="section-header">

                        <div>
                            <p className="eyebrow">
                                YOUR ENDPOINTS
                            </p>

                            <h2>
                                {endpoints.length} Endpoint
                                {endpoints.length !== 1 ? "s" : ""}
                            </h2>
                        </div>

                    </div>

                    {endpoints.length === 0 ? (

                        <div className="empty-card">

                            <span>🔗</span>

                            <h3>No endpoints yet</h3>

                            <p>
                                Add your first webhook destination above.
                            </p>

                        </div>

                    ) : (

                        <div className="endpoint-list">

                            {endpoints.map((endpoint) => (

                                <div
                                    className="endpoint-card"
                                    key={endpoint._id}
                                >

                                    <div className="endpoint-main">

                                        <div className="endpoint-icon">
                                            🔗
                                        </div>

                                        <div>
                                            <h3>{endpoint.url}</h3>

                                            <p>
                                                Created{" "}
                                                {new Date(
                                                    endpoint.createdAt
                                                ).toLocaleString()}
                                            </p>
                                        </div>

                                    </div>

                                    <div className="endpoint-actions">

                                        <span
                                            className={
                                                endpoint.active
                                                    ? "status active"
                                                    : "status inactive"
                                            }
                                        >
                                            {endpoint.active
                                                ? "Active"
                                                : "Inactive"}
                                        </span>

                                        <button
                                            className="small-button"
                                            onClick={() =>
                                                toggleEndpoint(endpoint)
                                            }
                                        >
                                            {endpoint.active
                                                ? "Disable"
                                                : "Enable"}
                                        </button>

                                        <button
                                            className="small-button"
                                            onClick={() =>
                                                editEndpoint(endpoint)
                                            }
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="small-button danger"
                                            onClick={() =>
                                                deleteEndpoint(endpoint._id)
                                            }
                                        >
                                            Delete
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

            </main>
        </>
    );
};

export default Endpoints;