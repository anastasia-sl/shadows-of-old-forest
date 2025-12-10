import Phaser from "phaser";
import Player from "./sprites/Player.js";
import ShadowEnemy from "./sprites/ShadowEnemy.js";
import ShadowSource from "./systems/ShadowSource.js";
import { useGameStore } from "../react-ui/store/gameStore.js";

export default class MainScene extends Phaser.Scene {
    constructor() {
        super("MainScene");

        this.gameEnded = false;
        this.endOverlay = null;
        this.endText = null;
        this.lastSealedSources = 0;
    }

    preload() {
        this.load.tilemapTiledJSON("forestMap", "/assets/tiles/forest_tilemap.tmj");
        this.load.image("forest_tileset", "/assets/tiles/forest_tileset.png");
        this.load.image("Topdown RPG 32x32 - Ruins", "/assets/tiles/House_tileset.PNG");
        this.load.image("Topdown RPG 32x32 - Trees 1.1", "/assets/tiles/topdown_trees.PNG");

        this.load.spritesheet("player", "assets/sprites/Group2.png", {
            frameWidth: 32,
            frameHeight: 32
        });

        this.load.spritesheet("shadow", "assets/sprites/shadow.png", {
            frameWidth: 32,
            frameHeight: 32
        });

        this.load.image("lantern", "assets/sprites/lantern.png");
        this.load.image("mirror", "assets/sprites/mirror.png");
        this.load.image("knottree", "assets/sprites/knottree.png");

        this.load.image("fog_overlay", "assets/fx/fog_overlay.png");

        this.load.audio("forest_ambience", "assets/audio/forest_ambience.mp3");
        this.load.audio("whisper_loop", "assets/audio/whisper_loop.mp3");
        this.load.audio("shadow_hit", "assets/audio/shadow_hit.mp3");
        this.load.audio("seal_source", "assets/audio/seal_source.mp3");
    }

    collectSafeTiles(worldLayer) {
        this.safeTiles = [];

        worldLayer.forEachTile(tile => {
            if (!tile.collides) {
                this.safeTiles.push(tile);
            }
        });

        console.log("SAFE TILES COUNT:", this.safeTiles.length);
    }

    getRandomSafeSpawn() {
        const tile = Phaser.Utils.Array.GetRandom(this.safeTiles);
        return {
            x: tile.getCenterX(),
            y: tile.getCenterY()
        };
    }

    create() {

        const map = this.make.tilemap({ key: "forestMap" });

        console.log("MAP LAYERS:", map.layers.map(l => l.name));
        console.log("MAP TILESETS:", map.tilesets.map(ts => ts.name));

        const forestTileset = map.addTilesetImage("forest_tileset");
        const ruinsTileset  = map.addTilesetImage("Topdown RPG 32x32 - Ruins");
        const treesTileset  = map.addTilesetImage("Topdown RPG 32x32 - Trees 1.1");

        console.log("FOREST TILESET:", forestTileset);
        console.log("RUINS TILESET:", ruinsTileset);
        console.log("TREES TILESET:", treesTileset);

        const tilesets = [forestTileset, ruinsTileset, treesTileset];

        const groundLayer = map.createLayer("ground", tilesets, 0, 0);
        const worldLayer  = map.createLayer("world",  tilesets, 0, 0);

        this.collectSafeTiles(worldLayer);

        console.log("GROUND SAMPLE:", groundLayer.layer.data[1][1].index);
        console.log("WORLD  SAMPLE:", worldLayer.layer.data[1][1].index);

        groundLayer.setVisible(true).setAlpha(1);
        worldLayer.setVisible(true).setAlpha(1);

        worldLayer.setCollisionBetween(1, 1000);

        this.cameras.main.setBackgroundColor(0x000000);
        this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);


        const spawn = this.getRandomSafeSpawn();

        this.player = new Player(this, spawn.x, spawn.y);
        this.player.createAnimations();

        console.log("PLAYER CREATED AT:", this.player.x, this.player.y);
        this.player.setDepth(5);

        this.physics.add.collider(this.player, worldLayer);

        ShadowEnemy.createAnimation(this);
        this.enemies = this.physics.add.group();

        const enemyPositions = [
            { x: 8 * 32 + 16, y: 2 * 32 + 16 },
            { x: 9 * 32 + 16, y: 8 * 32 + 16 },
            { x: 6 * 32 + 16, y: 10 * 32 + 16 }
        ];

        enemyPositions.forEach(pos => {
            const e = new ShadowEnemy(this, pos.x, pos.y);
            e.setDepth(6);
            this.enemies.add(e);
        });

        this.physics.add.collider(this.enemies, worldLayer);

        this.physics.add.overlap(
            this.player,
            this.enemies,
            this.handlePlayerHit,
            null,
            this
        );

        this.sources = [];

        this.sources.push(
            new ShadowSource(this, 9 * 32 + 16, 4 * 32 + 16, "lantern", "source1")
        );

        this.sources.push(
            new ShadowSource(this, 15 * 32 + 16 - 50, 5 * 32 + 16 + 50, "mirror", "source2")
        );

        this.sources.push(
            new ShadowSource(this, 5 * 32 + 16, 10 * 32 + 16, "knottree", "source3")
        );

        const fog = this.add.image(320, 192, "fog_overlay");
        fog.setScrollFactor(0);
        fog.setDepth(10);
        fog.setAlpha(0.5);

        fog.setDisplaySize(this.sys.game.config.width, this.sys.game.config.height);

        this.cameras.main.startFollow(this.player);
        this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);

        this.ambience = this.sound.add("forest_ambience", { loop: true, volume: 0.4 });
        this.whisper = this.sound.add("whisper_loop", { loop: true, volume: 0.2 });
        this.ambience.play();
        this.whisper.play();

        const store = useGameStore.getState();
        store.openDialog("intro.start");

        this.time.delayedCall(6000, () => {
            const s = useGameStore.getState();
            s.openDialog("intro.tutorial");
        });
    }

    handlePlayerHit(player, enemy) {
        this.sound.play("shadow_hit");

        const store = useGameStore.getState();
        store.openDialog("shadow.hit");

        const homeX = 3 * 32 + 16;
        const homeY = 3 * 32 + 16;

        player.setPosition(homeX, homeY);
    }

    removeOneEnemy() {
        if (!this.enemies) return;

        const enemy = this.enemies.getChildren().find(e => e.active);

        if (enemy) {
            enemy.destroy();
        }
    }

    handleGameEnd() {
        this.gameEnded = true;

        if (this.ambience) this.ambience.stop();
        if (this.whisper) this.whisper.stop();

        if (this.enemies) {
            this.enemies.clear(true, true);
        }

        if (this.player && this.player.body) {
            this.player.body.setVelocity(0, 0);
            this.player.body.enable = false;
        }

        const width = this.sys.game.config.width;
        const height = this.sys.game.config.height;

        this.endOverlay = this.add.rectangle(
            width / 2,
            height / 2,
            width,
            height,
            0x000000,
            0.7
        );
        this.endOverlay.setScrollFactor(0);
        this.endOverlay.setDepth(20);

        this.endText = this.add.text(
            width / 2,
            height / 2 - 20,
            "You have sealed all the sources of shadows.",
            {
                fontFamily: "monospace",
                fontSize: "18px",
                color: "#ffffff",
                align: "center",
                wordWrap: { width: width - 60 }
            }
        );
        this.endText.setOrigin(0.5);
        this.endText.setScrollFactor(0);
        this.endText.setDepth(21);
    }

    update(time, delta) {
        if (!this.gameEnded) {
            this.player.update();
        }

        if (this.enemies && !this.gameEnded) {
            this.enemies.children.iterate(enemy => {
                enemy.update(time, delta);
            });
        }

        this.sources.forEach(src => src.update(this.player));

        const store = useGameStore.getState();

        if (store.sealedSources !== this.lastSealedSources) {
            this.lastSealedSources = store.sealedSources;

            if (store.sealedSources === 1) {
                store.openDialog("progress.1of3");
            } else if (store.sealedSources === 2) {
                store.openDialog("progress.2of3");
            } else if (store.sealedSources === 3) {
                store.openDialog("progress.3of3");
            }
        }

        if (store.sealedSources === store.maxSources && !this.gameEnded) {
            this.gameEnded = true;

            store.openDialog("final.returnHome");

            this.time.delayedCall(4000, () => {
                const s1 = useGameStore.getState();
                s1.openDialog("final.reflection");

                this.time.delayedCall(5000, () => {
                    const s2 = useGameStore.getState();
                    s2.openDialog("final.endScreen");

                    this.handleGameEnd();
                });
            });
        }
    }

}
