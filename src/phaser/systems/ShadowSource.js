import Phaser from "phaser";
import { useGameStore } from "../../react-ui/store/gameStore.js";

export default class ShadowSource extends Phaser.GameObjects.Sprite {
    constructor(scene, x, y, texture, sourceId) {
        super(scene, x, y, texture);

        this.sourceId = sourceId;
        this.sealed = false;

        this.playerInRange = false;
        this.approachShown = false;

        scene.add.existing(this);
        scene.physics.add.existing(this, true);

        this.setOrigin(0.5, 0.5);
        this.setDepth(3);
        this.setDisplaySize(48, 48);

        if (this.body) {
            this.body.setSize(32, 32);
            this.body.setOffset(-16, -16);
        }

        this.interactionRadius = 40;
        this.keyInteract = scene.input.keyboard.addKey("E");
    }

    update(player) {
        if (this.sealed) return;

        const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
        const inRange = dist <= this.interactionRadius;

        const store = useGameStore.getState();

        if (inRange && !this.approachShown) {
            this.approachShown = true;
            store.openDialog(`${this.sourceId}.approach`);
        }

        if (inRange && Phaser.Input.Keyboard.JustDown(this.keyInteract)) {
            this.handleInteraction();
        }
    }

    handleInteraction() {
        const store = useGameStore.getState();

        store.openDialog(`${this.sourceId}.interact`);

        this.sealed = true;
        store.sealSource(this.sourceId);
        this.scene.sound.play("seal_source");

        /** @type {import("../MainScene").default} */
        const mainScene = this.scene;

        if (mainScene.removeOneEnemy) {
            mainScene.removeOneEnemy();
        }

        this.setVisible(false);
        this.setActive(false);
        if (this.body) {
            this.body.enable = false;
        }
    }
}
