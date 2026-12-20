import Player from "../Player";
import Agent from "../Agent";
import { api } from "../BaseURL";
import { Action, Direction, Direction2, type IPlayer, type IPosition } from "../types/generalType";
import delay from "delay";
import ServerHandler from "./ServerHandler";
import AnimationManager from "./AnimationManager";
import { AudioManager } from "../managers/AudioManager";
import HighlightManager from "../managers/HighlightManager";

    // ============================================
    // ===             MAINSCENE                ===
    // ============================================

export default class MainScene extends Phaser.Scene
{
    public TILE_SIZE = 32;
    private player!: Player
    private agent!: Agent
    private layer!: Phaser.Tilemaps.TilemapLayer | null
    private isResolving = false;
    private audioManager!: AudioManager;
    private mapData: number[][] | null = null;

    serverHandle!: ServerHandler
    animationManager!: AnimationManager
    highlightManager!: HighlightManager

    constructor()
    {
        super("MainScene")
    }

    async create()
    {
        this.audioManager = AudioManager.getInstance();
        await this.audioManager.resume();

        const MAP_W = 20;
        const MAP_H = 20;


        this.serverHandle = new ServerHandler(this)
        this.animationManager = new AnimationManager(this)
        this.highlightManager = new HighlightManager(this)

        await this.initializeMap(MAP_W, MAP_H);
        await this.initializeEntities();

        this.setupEventListeners();

        await this.highlightManager.highlightAttackRanges();

        // Environmental effects
        const screenWidth = this.cameras.main.width;
        const screenHeight = this.cameras.main.height;
        this.createSnowfallEffect(screenWidth, screenHeight);
        this.createTumbleweedEffect(screenWidth, screenHeight);
    }



    //INFO: Initialize map tiles and obstacles

    private async initializeMap(mapW: number, mapH: number)
    {
        const data = await this.getMapData();
        this.mapData = data;

        if (!data) return;

        const terrain: {x: number, y: number}[] = [];

        for (let i = 0; i < data.length; i++)
        {
            for (let j = 0; j < data[0].length; j++)
            {
                const tileX = j * this.TILE_SIZE;
                const tileY = i * this.TILE_SIZE;

                //INFO: Draw ground
                const tileKey = Phaser.Math.RND.pick(['tile1', 'tile2', 'tile3']);
                const ground = this.add.sprite(tileX, tileY, tileKey, 0);
                ground.setOrigin(0, 0);
                ground.setDisplaySize(this.TILE_SIZE, this.TILE_SIZE);

                //INFO: Collect obstacles
                if (data[i][j] === 1) terrain.push({x: j, y: i});
            }
        }

        //INFO: Draw obstacles
        terrain.forEach(pos =>
        {
            const rock = this.add.sprite(
                pos.x * this.TILE_SIZE,
                pos.y * this.TILE_SIZE,
                Phaser.Math.RND.pick(['rock', 'rock2', 'cactus']),
                0
            );
            rock.setOrigin(0, 0);
            rock.setDisplaySize(this.TILE_SIZE, this.TILE_SIZE);
        });
    }

    //INFO: Initialize player and agent

    private async initializeEntities()
    {
        const [playerData, agentData] = await Promise.all([this.getPlayer(), this.getAgent()]);

        //INFO: Player
        if (playerData)
        {
            const px = (playerData.pos.x ?? 0) * this.TILE_SIZE + this.TILE_SIZE/2;
            const py = (playerData.pos.y ?? 0) * this.TILE_SIZE + this.TILE_SIZE/2;
            this.player = new Player(this, px, py);
            this.player.scale = 1.5;
            if (playerData.forth)
            {
                this.player.handleRotationByDirection(playerData.forth.toLowerCase() as Direction);
            }
        }

        //INFO: Agent
        if (agentData)
        {
            const ax = (agentData.pos.x ?? 0) * this.TILE_SIZE + this.TILE_SIZE/2;
            const ay = (agentData.pos.y ?? 0) * this.TILE_SIZE + this.TILE_SIZE/2;
            this.agent = new Agent(this, ax, ay);
            this.agent.scale = 1.5;
            if (agentData.forth)
            {
                this.agent.handleRotationByDirection(agentData.forth.toLowerCase() as Direction);
            }
        }

        this.events.emit("init", { player: playerData, agent: agentData });
    }

    //INFO: Setup event listeners

    private setupEventListeners()
    {
        this.events.on("showFireRangePreview", (show: boolean) =>
        {
            show ? this.highlightManager.showFireRangePreview() : this.highlightManager.hideFireRangePreview();
        });
    }

    async handleMovement(direction: string)
    {
        if (direction === "END")
        {
            await this.playTurnEffect('END TURN', 0xE8D4A0, '#D4A574', '#4A3A28', 200);
            await this.serverHandle.endTurn();
            this.events.emit("playerMoved", await this.getPlayer());
            this.events.emit("agentTurn");
            await this.resolveTurn();
            return;
        }

        const data = await this.serverHandle.sendMovement(direction);
        const newPos = data || {x: 0, y: 0};

        await this.animationManager.playerMove(newPos);
        this.events.emit("playerMoved", await this.getPlayer());
        await this.highlightManager.highlightAttackRanges();

        if (await this.serverHandle.isPlayerOutOfAP())
        {
            this.events.emit("agentTurn");
            await this.resolveTurn();
        }
    }

    async handleFire()
    {
        await this.serverHandle.fire();
        await this.animationManager.playerFire();

        const [playerData, agentData] = await Promise.all([this.getPlayer(), this.getAgent()]);
        this.events.emit("playerMoved", playerData);
        this.events.emit("updateAgentStats", agentData);

        await this.highlightManager.highlightAttackRanges();
        await this.checkGameStatus();

        if (await this.serverHandle.isPlayerOutOfAP())
        {
            this.events.emit("agentTurn");
            await this.resolveTurn();
        }
    }

    async resolveTurn()
    {
        if (this.isResolving) return;
        this.isResolving = true;

        console.log("=== AGENT TURN START ===");

        await this.playTurnEffect('AGENT TURN', 0xB7410E, '#B7410E', '#2d1810', -200, true);

        const agentBefore = await this.getAgent();
        const startingAP = agentBefore?.actionPoints ?? 5;

        this.events.emit("updateAgentStats", agentBefore);
        await new Promise(resolve => setTimeout(resolve, 500));

        const actions = await this.serverHandle.getAgentMovements();
        if (actions?.length)
        {
            await this.animationManager.playAgentMoves(actions, startingAP);
        }

        const agentAfter = await this.getAgent();
        this.events.emit("updateAgentStats", agentAfter);
        await this.highlightManager.highlightAttackRanges();
        await this.checkGameStatus();

        this.events.emit("playerTurn");
        this.events.emit("updatePlayerStats", await this.getPlayer());

        this.isResolving = false;
        console.log("=== AGENT TURN END ===");
    }



    getRealPlayer(): Player { return this.player; }
    getRealAgent(): Agent { return this.agent; }

    //INFO: API calls
    async getPlayerTurn()
    {
        return (await api.get("/turn")).data;
    }

    async getMapData(): Promise<number[][] | null>
    {
        try
        {
            return (await api.get("/map")).data.mapGrid;
        }catch(e)
        {
            console.log("Map error:", e); return null;
        }
    }

    async getPlayer(): Promise<IPlayer | null>
    {
        try
        {
            return (await api.get("/player")).data;
        }catch(e)
        {
            console.log("Player error:", e); return null;
        }
    }

    async getAgent(): Promise<IPlayer | null>
    {
        try
        {
            return (await api.get("/agent")).data;
        }catch(e)
        {
            console.log("Agent error:", e); return null;
        }
    }

    async getGameStatus(): Promise<string | null>
    {
        try
        {
            return (await api.get("/game-status")).data;
        }catch(e)
        {
            console.log("Game status error:", e); return null;
        }
    }

    public isObstacle(x: number, y: number): boolean
    {
        if (!this.mapData || y < 0 || y >= this.mapData.length) return false;
        if (x < 0 || x >= this.mapData[0].length) return false;
        return this.mapData[y][x] === 1;
    }

    public getMapGrid(): number[][] | null
    {
        return this.mapData;
    }

    async checkGameStatus()
    {
        const status = await this.getGameStatus();
        if (status && status !== "ONGOING")
        {
            console.log("Game Over! Status:", status);
            const rootScene = this.scene.get("RootScene") as any;
            if (rootScene && rootScene.showGameOver)
            {
                rootScene.showGameOver(status);
            }
        }
    }

    //INFO: Unified turn effect (replaces playEndTurnEffect and playAgentTurnEffect)

    private async playTurnEffect(
        text: string,
        flashColor: number,
        textColor: string,
        strokeColor: string,
        sweepDirection: number,
        isAgent: boolean = false
    )
    {
        const centerX = this.cameras.main.width / 2;
        const centerY = this.cameras.main.height / 2;

        //INFO: Screen flash
        const flash = this.add.graphics();
        flash.fillStyle(flashColor, isAgent ? 0.35 : 0.3);
        flash.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);
        flash.setScrollFactor(0).setDepth(1000);

        this.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 400,
            ease: 'Cubic.easeOut',
            onComplete: () => flash.destroy()
        });

        //INFO: Turn text
        const turnText = this.add.text(centerX, centerY, text, {
            fontFamily: 'Pixelzone, Arial, sans-serif',
            fontSize: isAgent ? '68px' : '72px',
            color: textColor,
            stroke: strokeColor,
            strokeThickness: 8,
            fontStyle: 'bold'
        });
        turnText.setOrigin(0.5).setScrollFactor(0).setDepth(1001).setAlpha(0).setScale(1.5);

        this.tweens.add({
            targets: turnText,
            x: centerX,
            alpha: 1,
            scale: 1,
            duration: 300,
            ease: 'Back.easeOut'
        });

        await new Promise(resolve => setTimeout(resolve, 400));

        this.tweens.add({
            targets: turnText,
            x: centerX + sweepDirection,
            alpha: 0,
            scale: 1.2,
            duration: 300,
            ease: 'Cubic.easeIn',
            onComplete: () => turnText.destroy()
        });

        //INFO: Particle burst
        this.createParticleBurst(centerX, centerY, isAgent ? 24 : 20, isAgent ? 160 : 150, isAgent);

        //INFO: Agent warning triangles
        if (isAgent)
        {
            for (let i = 0; i < 4; i++)
            {
                const angle = (Math.PI * 2 * i) / 4;
                const x = centerX + Math.cos(angle) * 100;
                const y = centerY + Math.sin(angle) * 100;

                const triangle = this.add.graphics();
                triangle.lineStyle(3, 0xB7410E, 1);
                triangle.strokeTriangle(-6, 6, 6, 6, 0, -8);
                triangle.setPosition(x, y).setScrollFactor(0).setDepth(1001).setAlpha(0);

                this.tweens.add({ targets: triangle, alpha: 1, rotation: Math.PI * 2, duration: 400, ease: 'Back.easeOut' });
                this.tweens.add({ targets: triangle, alpha: 0, delay: 400, duration: 300, ease: 'Cubic.easeIn', onComplete: () => triangle.destroy() });
            }
        }

        await new Promise(resolve => setTimeout(resolve, 300));
    }

    //INFO: Create particle burst effect

    private createParticleBurst(cx: number, cy: number, count: number, endDist: number, isAgent: boolean)
    {
        for (let i = 0; i < count; i++)
        {
            const angle = (Math.PI * 2 * i) / count;
            const startX = cx + Math.cos(angle) * 50;
            const startY = cy + Math.sin(angle) * 50;
            const endX = cx + Math.cos(angle) * endDist;
            const endY = cy + Math.sin(angle) * endDist;

            const particle = this.add.graphics();
            const color = isAgent ? (i % 2 === 0 ? 0xB7410E : 0xD4704E) : 0xD4A574;
            particle.fillStyle(color, 1);
            particle.fillCircle(0, 0, 4);
            particle.setPosition(startX, startY).setScrollFactor(0).setDepth(1002);

            this.tweens.add({
                targets: particle,
                x: endX,
                y: endY,
                alpha: 0,
                duration: 500,
                ease: 'Cubic.easeOut',
                onComplete: () => particle.destroy()
            });
        }
    }


    private createSnowfallEffect(width: number, height: number)
    {
        if (!this.textures.exists('particle')) return;

        const snowEmitter = this.add.particles(0, -20, 'particle',
        {
            x: { min: -20, max: width + 20 },
            y: { min: -20, max: 0 },
            speedX: { min: -15, max: 15 },
            speedY: { min: 50, max: 100 },
            accelerationX: { min: -8, max: 8 },
            scale: { min: 0.25, max: 0.9 },
            alpha: { min: 0.5, max: 0.9 },
            lifespan: 15000,
            frequency: 100,
            rotate: { min: 0, max: 360 },
            tint: 0xEAF4FF,
            blendMode: 'NORMAL'
        });

        snowEmitter.setDepth(5);
    }

    private createTumbleweedEffect(width: number, height: number)
    {
        if (!this.textures.exists('tumbleweed')) return;

        this.time.addEvent({
            delay: Phaser.Math.Between(8000, 15000),
            callback: () =>
            {
                const startY = Phaser.Math.Between(this.TILE_SIZE, height - this.TILE_SIZE);
                const tumbleweed = this.add.sprite(-40, startY, 'tumbleweed', 0);
                tumbleweed.setScale(Phaser.Math.FloatBetween(0.8, 1.2)).setAlpha(0.7).setDepth(4);

                const rollSpeed = Phaser.Math.Between(3000, 5000);
                this.tweens.add({ targets: tumbleweed, x: width + 40, duration: rollSpeed, ease: 'Linear', onComplete: () => tumbleweed.destroy() });
                this.tweens.add({ targets: tumbleweed, angle: 360, duration: 1500, repeat: -1, ease: 'Linear' });

                const bounceHeight = Phaser.Math.Between(20, 40);
                const bounceSpeed = Phaser.Math.Between(600, 900);
                this.tweens.add({ targets: tumbleweed, y: startY - bounceHeight, duration: bounceSpeed, yoyo: true, repeat: -1, ease: 'Quad.easeOut' });
            },
            loop: true
        });
    }

    public createBulletImpact(x: number, y: number, color: number)
    {
        if (this.textures.exists('particle'))
        {
            const particles = this.add.particles(x, y, 'particle',
            {
                speed: { min: 50, max: 150 },
                scale: { start: 1.2, end: 0 },
                alpha: { start: 1, end: 0 },
                lifespan: 300,
                blendMode: 'ADD',
                frequency: -1,
                quantity: 12,
                tint: color
            });

            particles.explode();
            this.time.delayedCall(500, () => particles.destroy());
        }

        this.cameras.main.shake(100, 0.002);
    }

    public createMuzzleFlash(x: number, y: number, direction: Direction, color: number)
    {
        const flash = this.add.graphics();
        flash.setPosition(x, y);

        flash.fillStyle(0xffffff, 0.9);
        flash.fillCircle(0, 0, 8);
        flash.fillStyle(color, 0.6);
        flash.fillCircle(0, 0, 12);
        flash.fillStyle(color, 0.4);

        const dirShapes: Record<Direction, () => void> = {
            [Direction.NORTH]: () => flash.fillTriangle(-8, 0, 8, 0, 0, -20),
            [Direction.SOUTH]: () => flash.fillTriangle(-8, 0, 8, 0, 0, 20),
            [Direction.EAST]: () => flash.fillTriangle(0, -8, 0, 8, 20, 0),
            [Direction.WEST]: () => flash.fillTriangle(0, -8, 0, 8, -20, 0)
        };
        dirShapes[direction]?.();

        this.tweens.add({
            targets: flash,
            alpha: 0,
            scale: 2.5,
            duration: 150,
            ease: 'Cubic.easeOut',
            onComplete: () => flash.destroy()
        });

        if (this.textures.exists('particle'))
        {
            const particles = this.add.particles(x, y, 'particle',
            {
                speed: { min: 80, max: 150 },
                scale: { start: 0.8, end: 0 },
                alpha: { start: 1, end: 0 },
                lifespan: 200,
                blendMode: 'ADD',
                frequency: -1,
                quantity: 10,
                tint: color,
                angle: this.getParticleAngle(direction)
            });

            particles.explode();
            this.time.delayedCall(300, () => particles.destroy());
        }

        this.cameras.main.shake(80, 0.003);
    }

    private getParticleAngle(direction: Direction): { min: number, max: number }
    {
        const angles: Record<Direction, { min: number, max: number }> = {
            [Direction.NORTH]: { min: 240, max: 300 },
            [Direction.SOUTH]: { min: 60, max: 120 },
            [Direction.EAST]: { min: 330, max: 30 },
            [Direction.WEST]: { min: 150, max: 210 }
        };
        return angles[direction] || { min: 0, max: 360 };
    }

    public createDamageNumber(x: number, y: number, damage: number, isPlayer: boolean)
    {
        const color = isPlayer ? '#ff4444' : '#44ff44';

        const damageText = this.add.text(x, y, `-${damage}`, {
            fontSize: '25px',
            fontFamily: 'Pixelzone',
            color: color,
            fontStyle: 'bold',
            stroke: '#1c1c1c',
            strokeThickness: 4,
        }).setOrigin(0.5);

        this.tweens.add({ targets: damageText, y: y - 50, alpha: 0, duration: 1000, ease: 'Cubic.easeOut', onComplete: () => damageText.destroy() });
        this.tweens.add({ targets: damageText, scale: 1.3, duration: 100, yoyo: true, ease: 'Back.easeOut' });
    }


}
