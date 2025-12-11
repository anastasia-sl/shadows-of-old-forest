import React from "react";
import PhaserGame from "./PhaserGame.jsx";
import HUD from "./components/HUD.jsx";
import DialogBox from "./components/DialogBox.jsx";

const App = () => {
    return (
        <div style={{ position: "relative", width: "640px", margin: "0 auto" }}>
            <PhaserGame />
            <HUD />
            <DialogBox />
        </div>
    );
};

export default App;
