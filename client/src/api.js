const API_URL = "http://localhost:5000";

const apiRequest = async (url, options = {}, accessToken, setAccessToken) => {

    const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
};

    if (accessToken) {
        headers.Authorization = accessToken;
    }

    let response = await fetch(
        API_URL + url,
        {
            ...options,
            headers: headers,
            credentials: "include"
        }
    );

    if (response.status === 401) {

        const refreshResponse = await fetch(
            API_URL + "/api/auth/refresh",
            {
                method: "POST",
                credentials: "include"
            }
        );

        if (refreshResponse.ok) {

            const data = await refreshResponse.json();

            setAccessToken(data.accessToken);

            headers.Authorization = data.accessToken;

            response = await fetch(
                API_URL + url,
                {
                    ...options,
                    headers: headers,
                    credentials: "include"
                }
            );
        }
    }

    return response;
};

export default apiRequest;