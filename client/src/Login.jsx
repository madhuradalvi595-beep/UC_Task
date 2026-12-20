import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./context/authContext.jsx";

const Login = () => {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e) => {

        e.preventDefault();
        setError("");

        try {

            const response = await fetch(
                "http://localhost:5000/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Login failed");
                return;
            }

            login(data.accessToken);
            navigate("/dashboard");

        } catch (error) {
            setError("Unable to connect to server");
        }
    };

    return (
        <div className="auth-page">

            <div className="auth-card">

                <div className="auth-logo">
                    🪝
                </div>

                <h1>Welcome Back</h1>

                <p className="auth-subtitle">
                    Login to access your Hookshot dashboard
                </p>

                {error && (
    <div className="error-box">
        {error}

        {error.toLowerCase().includes("verify") && (
            <p>
                <Link to="/verify-email" state={{ email }}>
                    Verify your email here
                </Link>
            </p>
        )}
    </div>
)}

                <form onSubmit={handleLogin}>

                    <div className="auth-input">
                        <label>Email</label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="auth-input">
                        <label>Password</label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="auth-button"
                    >
                        Login
                    </button>

                </form>

                <p className="auth-bottom">
                    Don't have an account?

                    <Link to="/signup">
                        Sign Up
                    </Link>
                </p>

            </div>

        </div>
    );
};

export default Login;