import Phaser from "phaser";
import MainScene from "./mainScene.js";

export const phaserConfig = {
    type: Phaser.AUTO,
    width: 640,
    height: 384,
    pixelArt: false,
    physics: {
        default: "arcade",
        arcade: {
            debug: false
        }
    },
    scene: [MainScene]
};
