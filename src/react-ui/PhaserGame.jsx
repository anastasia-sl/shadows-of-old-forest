import React, { useEffect, useRef } from "react";
import Phaser from "phaser";
import { phaserConfig } from "../phaser/config.js";

const PhaserGame = () => {
    const gameRef = useRef(null);
    const containerRef = useRef(null);

    useEffect(() => {
        if (!gameRef.current && containerRef.current) {
            const config = {
                ...phaserConfig,
                parent: containerRef.current
            };
            gameRef.current = new Phaser.Game(config);
        }

        return () => {
            if (gameRef.current) {
                gameRef.current.destroy(true);
                gameRef.current = null;
            }
        };
    }, []);

    return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />;
};

export default PhaserGame;
