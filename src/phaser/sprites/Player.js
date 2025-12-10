import Phaser from "phaser";

export default class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, "player");

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.setSize(16, 24);
        this.setOffset(8, 8);

        this.speed = 120;

        this.cursors = scene.input.keyboard.createCursorKeys();
        this.keys = scene.input.keyboard.addKeys("W,A,S,D,E");

        console.log("PLAYER BODY:", this.body);
        console.log("PLAYER FRAMES TOTAL:", this.texture.frameTotal);

        this.setFrame(0);
    }

    createAnimations() {
        const anims = this.scene.anims;

        const makeAnim = (key, start, end) => {
            if (anims.exists(key)) return;
            anims.create({
                key,
                frames: anims.generateFrameNumbers("player", { start, end }),
                frameRate: 8,
                repeat: -1
            });
        };

        makeAnim("player-down", 0, 3);
        makeAnim("player-left", 4, 7);
        makeAnim("player-right", 8, 11);
        makeAnim("player-up", 12, 15);

        this.anims.play("player-down");
    }

    update() {
        if (!this.body) return;

        const left  = this.cursors.left;
        const right = this.cursors.right;
        const up    = this.cursors.up;
        const down  = this.cursors.down;
        const W = this.keys.W;
        const A = this.keys.A;
        const S = this.keys.S;
        const D = this.keys.D;

        let vx = 0;
        let vy = 0;

        if (left.isDown || A.isDown) {
            vx = -this.speed;
        } else if (right.isDown || D.isDown) {
            vx = this.speed;
        }

        if (up.isDown || W.isDown) {
            vy = -this.speed;
        } else if (down.isDown || S.isDown) {
            vy = this.speed;
        }

        this.body.setVelocity(vx, vy);

        if (vx !== 0 && vy !== 0) {
            this.body.velocity.normalize().scale(this.speed);
        }

        if (vx === 0 && vy === 0) {
            if (this.anims.currentAnim) {
                this.anims.stop();
            }
            return;
        }

        if (Math.abs(vx) > Math.abs(vy)) {
            if (vx > 0) {
                this.anims.play("player-right", true);
            } else {
                this.anims.play("player-left", true);
            }
        } else {
            if (vy > 0) {
                this.anims.play("player-down", true);
            } else {
                this.anims.play("player-up", true);
            }
        }

    }
}
