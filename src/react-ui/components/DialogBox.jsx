import React from "react";
import { useGameStore } from "../store/gameStore.js";

const DialogBox = () => {
    const isDialogOpen = useGameStore(state => state.isDialogOpen);
    const text = useGameStore(state => state.getDialogText());
    const closeDialog = useGameStore(state => state.closeDialog);

    if (!isDialogOpen) return null;

    return (
        <div
            onClick={closeDialog}
            style={{
                position: "absolute",
                bottom: 8,
                left: "50%",
                transform: "translateX(-50%)",
                maxWidth: "90%",
                background: "rgba(0,0,0,0.85)",
                color: "white",
                padding: "12px 16px",
                borderRadius: "8px",
                fontFamily: "sans-serif",
                cursor: "pointer"
            }}
        >
            <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{text}</p>
            <p style={{ margin: "4px 0 0", fontSize: "11px", opacity: 0.7 }}>
                click to continue
            </p>
        </div>
    );
};

export default DialogBox;
