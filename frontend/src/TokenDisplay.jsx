import { useState, useEffect, useRef } from "react";
import "./TokenDisplay.css";

function TokenDisplay() {

    const [voiceEnabled, setVoiceEnabled] = useState(false);

    const previousToken = useRef(null);

    const [tokens, setTokens] = useState({
        currentToken: null,
        nextToken: null,
        waitingCount: 0
    });

    const [connected, setConnected] = useState(false);

    const announceToken = (token) => {

        const message = new SpeechSynthesisUtterance(
            `Token number ${token}, please proceed to the consultation room.`
        );

        message.lang = "en-IN";
        message.rate = 0.9;
        message.pitch = 1;
        message.volume = 1;

        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(message);

    };

   const fetchTokens = async () => {

    try {

        const response = await fetch(
            "/api/patients/display"
        );

        if (!response.ok) {
            throw new Error("Unable to fetch tokens");
        }

        const data = await response.json();

        setTokens(data);
        setConnected(true);

    } catch (error) {

        console.log(error.message);
        setConnected(false);

    }
};

    useEffect(() => {

        fetchTokens();

        const interval = setInterval(fetchTokens, 5000);

        return () => clearInterval(interval);

    }, []);

    useEffect(() => {

        if (!connected) {
            return;
        }

        if (
            voiceEnabled &&
            tokens.currentToken !== null &&
            tokens.currentToken !== previousToken.current
        ) {

            announceToken(tokens.currentToken);

            previousToken.current = tokens.currentToken;

        }

        if (tokens.currentToken === null) {
            previousToken.current = null;
        }

    }, [tokens.currentToken, voiceEnabled, connected]);

    return (

        <div className="public-display">

            <h1>ClinicCare</h1>

            <p>Patient Queue Display</p>

            <p className="connection-status">
                {connected ? "Live" : "Connecting / Offline"}
            </p>

            <button onClick={() => {

                if (!("speechSynthesis" in window)) {
                    alert("Voice announcements are not supported");
                    return;
                }

                const message = new SpeechSynthesisUtterance(
                    "Voice announcements enabled"
                );

                window.speechSynthesis.speak(message);

                setVoiceEnabled(true);

            }} disabled={voiceEnabled}>

                {voiceEnabled
                    ? "Voice Enabled"
                    : "Enable Voice Announcements"}

            </button>

            <div className="serving-box">

                <h2>NOW SERVING</h2>

                <h1>
                    {connected
                        ? tokens.currentToken ?? "--"
                        : "--"}
                </h1>

                <p>Please wait for your token number</p>

            </div>

            <div className="display-details">

                <div className="display-card">

                    <h2>NEXT TOKEN</h2>

                    <h1>
                        {connected
                            ? tokens.nextToken ?? "--"
                            : "--"}
                    </h1>

                </div>

                <div className="display-card">

                    <h2>WAITING PATIENTS</h2>

                    <h1>
                        {connected ? tokens.waitingCount : "--"}
                    </h1>

                </div>

            </div>

            <footer>
                Thank you for your patience.
            </footer>

        </div>
    );
}

export default TokenDisplay;