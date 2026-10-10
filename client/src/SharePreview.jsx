import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import "./Style2.css";

function SharePreview() {

    const { token } = useParams();

    const [entry, setEntry] = useState(null);
    const [message, setMessage] = useState("Loading...");
    const [alreadyViewed, setAlreadyViewed] = useState(false);

    const requestStarted = useRef(false);


    useEffect(() => {

        if (requestStarted.current) {
            return;
        }

        requestStarted.current = true;

        const getSharedPassword = async () => {

            try {

                const response = await fetch(
                    `http://localhost:5000/api/share/${token}`
                );

                const data = await response.json();

                if (!response.ok) {

                    setMessage(data.message);

                    if (
                        data.message ===
                        "Share link already used"
                    ) {

                        setAlreadyViewed(true);
                    }

                    return;
                }

                setEntry(data);

            }
            catch (error) {

                console.log(error);

                setMessage(
                    "Something went wrong"
                );
            }
        };


        getSharedPassword();

    }, [token]);


    let content;


    if (alreadyViewed) {

        content = (
            <>
                <p className="share-label">
                    Already Viewed
                </p>

                <p className="share-note">
                    This password has already been viewed.
                </p>
            </>
        );

    }
    else if (!entry) {

        content = (
            <>
                <p className="share-label">
                    {message}
                </p>

                <p className="share-note">
                    This shared password does not exist,
                    may have expired, or may have already
                    been viewed.
                </p>
            </>
        );

    }
    else {

        content = (
            <>
                <p className="share-label">
                    {entry.label}
                </p>

                <div className="shared-password">
                    {entry.password}
                </div>

                <p className="share-note">
                    This password was shared with you securely.
                </p>
            </>
        );
    }


    return (
        <>

            <div className="navbar">

                <div className="brand">
                    🛡️ PasswordGenerator
                </div>

            </div>


            <div className="share-preview">

                <div className="share-icon">
                    🔗
                </div>

                <h2>
                    Shared Password
                </h2>

                {content}

            </div>

        </>
    );
}

export default SharePreview;
