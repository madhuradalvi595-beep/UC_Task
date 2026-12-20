
import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";

const VerifyEmail = () => {

    const location = useLocation();
    const navigate = useNavigate();

    const [email, setEmail] = useState(location.state?.email || "");
    const [otp, setOtp] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const handleVerify = async (e) => {

        e.preventDefault();
        setError("");
        setMessage("");

        try {

            const response = await fetch(
                "http://localhost:5000/api/auth/verify-email",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        email,
                        otp
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "OTP verification failed");
                return;
            }

            setMessage(data.message || "Email verified successfully!");

            setTimeout(() => {
                navigate("/login");
            }, 1500);

        } catch (error) {
            setError("Unable to connect to server");
        }
    };

    return (
        <div className="auth-page">

            <div className="auth-card">

                <div className="auth-logo">🪝</div>

                <h1>Verify Email</h1>

                <p className="auth-subtitle">
                    Enter the OTP sent to your email address.
                </p>

                {error && (
                    <div className="error-box">{error}</div>
                )}

                {message && (
                    <div className="success-box">{message}</div>
                )}

                <form onSubmit={handleVerify}>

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
                        <label>OTP</label>
                        <input
                            type="text"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            maxLength={6}
                            required
                        />
                    </div>

                    <button type="submit" className="auth-button">
                        Verify Email
                    </button>

                </form>

                <p className="auth-bottom">
                    <Link to="/login">Back to Login</Link>
                </p>

            </div>

        </div>
    );
};

export default VerifyEmail;
