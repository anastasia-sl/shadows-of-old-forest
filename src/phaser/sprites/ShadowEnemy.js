import Phaser from "phaser";

export default class ShadowEnemy extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, "shadow");

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.speed = 40;
        this.setDepth(6);

        this.changeDirTimer = 0;

        this.pickRandomDirection();
    }

    static createAnimation(scene) {
        const anims = scene.anims;

        const makeAnim = (key, start, end) => {
            if (anims.exists(key)) return;
            anims.create({
                key,
                frames: anims.generateFrameNumbers("shadow", { start, end }),
                frameRate: 6,
                repeat: -1
            });
        };

        makeAnim("shadow-down", 0, 2);
        makeAnim("shadow-left", 3, 5);
        makeAnim("shadow-right", 6, 8);
        makeAnim("shadow-up", 9, 11);
    }

    pickRandomDirection() {
        if (!this.body) return;

        const dirs = ["up", "down", "left", "right"];
        const dir = Phaser.Utils.Array.GetRandom(dirs);

        let vx = 0;
        let vy = 0;

        switch (dir) {
            case "left":
                vx = -this.speed;
                this.anims.play("shadow-left", true);
                break;
            case "right":
                vx = this.speed;
                this.anims.play("shadow-right", true);
                break;
            case "up":
                vy = -this.speed;
                this.anims.play("shadow-up", true);
                break;
            case "down":
            default:
                vy = this.speed;
                this.anims.play("shadow-down", true);
                break;
        }

        this.body.setVelocity(vx, vy);

        this.changeDirTimer = 1000 + Phaser.Math.Between(0, 1000);
    }

    update(time, delta) {
        if (!this.body) return;

        this.changeDirTimer -= delta;

        if (this.changeDirTimer <= 0 || (this.body.velocity.x === 0 && this.body.velocity.y === 0)) {
            this.pickRandomDirection();
        }
    }
}
