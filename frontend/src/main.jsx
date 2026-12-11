import { StrictMode, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";

import App from "./App.jsx";
import Login from "./Login.jsx";
import TokenDisplay from "./TokenDisplay.jsx";

function Main() {

    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sessionError, setSessionError] = useState("");

    const isPublicDisplay =
        window.location.pathname === "/display";

    // Restore session after browser refresh
    useEffect(() => {

        if (isPublicDisplay) {
            setLoading(false);
            return;
        }

        const controller = new AbortController();

        const checkSession = async () => {

            try {

                const response = await fetch(
                    "http://localhost:8000/auth/me",
                    {
                        credentials: "include",
                        signal: controller.signal
                    }
                );

                if (response.ok) {

                    const data = await response.json();

                    if (!controller.signal.aborted) {
                        setSession(data.user);
                    }

                } else if (response.status === 401) {

                    setSession(null);

                } else {

                    throw new Error("Unable to restore session");

                }

            } catch (error) {

                if (error.name !== "AbortError") {
                    setSessionError(error.message);
                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            }
        };

        checkSession();

        return () => controller.abort();

    }, [isPublicDisplay]);

    // Login
    const handleLogin = (data) => {

        setSession(data.user);

    };

    // Logout
    const handleLogout = async () => {

        try {

            const response = await fetch(
                "http://localhost:8000/auth/logout",
                {
                    method: "POST",
                    credentials: "include"
                }
            );

            if (!response.ok) {
                throw new Error("Logout failed");
            }

            setSession(null);

        } catch (error) {

            alert(error.message);

        }
    };

    // Handle expired session
    const handleSessionExpired = () => {

        setSession(null);

    };

    if (isPublicDisplay) {
        return <TokenDisplay />;
    }

    if (loading) {

        return (
            <h2 style={{
                textAlign: "center",
                marginTop: "100px"
            }}>
                Checking session...
            </h2>
        );

    }

    if (sessionError) {

        return (
            <div style={{ padding: "30px" }}>
                <p>{sessionError}</p>
                <button onClick={() => window.location.reload()}>
                    Retry
                </button>
            </div>
        );

    }

    if (!session) {
        return <Login onLogin={handleLogin} />;
    }

    return (

        <App
            user={session}
            onLogout={handleLogout}
            onSessionExpired={handleSessionExpired}
        />

    );
}

createRoot(document.getElementById("root")).render(

    <StrictMode>
        <Main />
    </StrictMode>

);