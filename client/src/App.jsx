import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";
import Deliveries from "./Deliveries.jsx";
import Login from "./Login.jsx";
import Signup from "./Signup.jsx";
import Dashboard from "./Dashboard.jsx";
import Endpoints from "./Endpoints.jsx";
import SendEvent from "./SendEvent.jsx";
import Events from "./Events.jsx";
import VerifyEmail from "./VerifyEmail.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";

const App = () => {

    return (
        <BrowserRouter>

            <Routes>

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/signup"
                    element={<Signup />}
                />

                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/endpoints"
                    element={
                        <ProtectedRoute>
                            <Endpoints />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/send-event"
                    element={
                        <ProtectedRoute>
                            <SendEvent />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/events"
                    element={
                        <ProtectedRoute>
                            <Events />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/"
                    element={
                        <Navigate
                            to="/dashboard"
                            replace
                        />
                    }
                />

                <Route
                    path="*"
                    element={
                        <Navigate
                            to="/dashboard"
                            replace
                        />
                    }
                />
<Route
    path="/verify-email"
    element={<VerifyEmail />}
/>
<Route
    path="/deliveries"
    element={
        <ProtectedRoute>
            <Deliveries />
        </ProtectedRoute>
    }
/>
            </Routes>

        </BrowserRouter>
    );
};

export default App;