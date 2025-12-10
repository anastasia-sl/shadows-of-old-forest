import React from "react";
import { useGameStore } from "../store/gameStore.js";

const HUD = () => {
    const sealedSources = useGameStore(state => state.sealedSources);
    const maxSources = useGameStore(state => state.maxSources);

    return (
        <div
            style={{
                position: "absolute",
                top: 8,
                left: 8,
                padding: "4px 8px",
                background: "black",
                color: "#fff",
                fontFamily: "sans-serif",
                fontSize: "14px",
                borderRadius: "4px"
            }}
        >
            Shadows sealed: {sealedSources} / {maxSources}
        </div>
    );
};

export default HUD;
