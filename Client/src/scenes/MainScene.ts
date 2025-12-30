import Player from "../Player";
import Agent from "../Agent";
import { api } from "../BaseURL";
import { Action, Direction, Direction2, type IPlayer, type IPosition } from "../types/generalType";
import delay from "delay";
import ServerHandler from "./ServerHandler";
import AnimationManager from "./AnimationManager";
import { AudioManager } from "../managers/AudioManager";
import HighlightManager from "../managers/HighlightManager";

export default class MainScene extends Phaser.Scene
{
    
    public TILE_SIZE = 32;
    private player!: Player
    private agent!: Agent
    private layer!: Phaser.Tilemaps.TilemapLayer | null
    private isResolving = false;
    private audioManager!: AudioManager;
    private mapData: number[][] | null = null; // Store map data for obstacle checking

    
    serverHandle!: ServerHandler
    animationManager!: AnimationManager
    highlightManager!: HighlightManager


    constructor()
    {
        super("MainScene")
    }

    async create()
    {

        // Initialize audio manager and resume audio context (required for browsers)
        this.audioManager = AudioManager.getInstance();
        await this.audioManager.resume();
        
        // ------------------- PURE BLACK NEON GRID BACKGROUND -------------------
        const MAP_W = 20;
        const MAP_H = 20;
        
        // Pure black background
        const bgGraphics = this.add.graphics();
        bgGraphics.fillStyle(0x000000, 1); // Pure black
        bgGraphics.fillRect(0, 0, MAP_W * this.TILE_SIZE, MAP_H * this.TILE_SIZE);
        
        // Add tech/circuit board floor pattern
        const techPattern = this.add.graphics();
        
        // Draw subtle circuit board patterns on each tile
        for (let row = 0; row < MAP_H; row++) 
        {
            for (let col = 0; col < MAP_W; col++) 
            {
                const tileX = col * this.TILE_SIZE;
                const tileY = row * this.TILE_SIZE;
                const centerX = tileX + this.TILE_SIZE / 2;
                const centerY = tileY + this.TILE_SIZE / 2;
                
                // Randomized tech pattern for variety (seeded by position)
                const seed = (row * MAP_W + col) % 4;
                
                techPattern.lineStyle(0.5, 0x00ffff, 0.1);
                
                if (seed === 0) 
                {
                    // Small corner circuits
                    techPattern.lineBetween(tileX + 2, tileY + 2, tileX + 6, tileY + 2);
                    techPattern.lineBetween(tileX + 2, tileY + 2, tileX + 2, tileY + 6);
                    techPattern.fillStyle(0x00ffff, 0.15);
                    techPattern.fillCircle(tileX + 2, tileY + 2, 0.8);
                } else if (seed === 1) 
                {
                    // Center dot with traces
                    techPattern.fillStyle(0x00ffff, 0.12);
                    techPattern.fillCircle(centerX, centerY, 1);
                    techPattern.lineStyle(0.5, 0x00ffff, 0.08);
                    techPattern.lineBetween(centerX, centerY, centerX + 4, centerY);
                    techPattern.lineBetween(centerX, centerY, centerX, centerY + 4);
                } else if (seed === 2) 
                {
                    // Diagonal trace
                    techPattern.lineStyle(0.5, 0x6b4fff, 0.1);
                    techPattern.lineBetween(tileX + 3, tileY + 3, tileX + this.TILE_SIZE - 3, tileY + this.TILE_SIZE - 3);
                    techPattern.fillStyle(0x6b4fff, 0.15);
                    techPattern.fillCircle(tileX + this.TILE_SIZE - 3, tileY + this.TILE_SIZE - 3, 0.8);
                } else 
                {
                    // Small tech detail at bottom right
                    techPattern.lineStyle(0.5, 0xff00ff, 0.08);
                    techPattern.lineBetween(tileX + this.TILE_SIZE - 6, tileY + this.TILE_SIZE - 2, tileX + this.TILE_SIZE - 2, tileY + this.TILE_SIZE - 2);
                    techPattern.lineBetween(tileX + this.TILE_SIZE - 2, tileY + this.TILE_SIZE - 6, tileX + this.TILE_SIZE - 2, tileY + this.TILE_SIZE - 2);
                }
            }
        }
        
        // Subtle neon grid lines
        const gridGraphics = this.add.graphics();
        gridGraphics.lineStyle(1, 0x00ffff, 0.08); // Very subtle cyan grid
        
        // Vertical lines
        for (let x = 0; x <= MAP_W; x++) 
        {
            gridGraphics.lineBetween(
                x * this.TILE_SIZE, 0,
                x * this.TILE_SIZE, MAP_H * this.TILE_SIZE
            );
        }
        
        // Horizontal lines
        for (let y = 0; y <= MAP_H; y++) 
        {
            gridGraphics.lineBetween(
                0, y * this.TILE_SIZE,
                MAP_W * this.TILE_SIZE, y * this.TILE_SIZE
            );
        }
        
        // Highlight grid lines (every 5 tiles) - brighter neon
        gridGraphics.lineStyle(1.5, 0x00ffff, 0.25); // Brighter cyan
        for (let x = 0; x <= MAP_W; x += 5) 
        {
            gridGraphics.lineBetween(
                x * this.TILE_SIZE, 0,
                x * this.TILE_SIZE, MAP_H * this.TILE_SIZE
            );
        }
        for (let y = 0; y <= MAP_H; y += 5) 
        {
            gridGraphics.lineBetween(
                0, y * this.TILE_SIZE,
                MAP_W * this.TILE_SIZE, y * this.TILE_SIZE
            );
        }
        
        // Outer neon border with glow
        const border = this.add.graphics();
        
        // Outer glow
        border.lineStyle(8, 0x00ffff, 0.15);
        border.strokeRect(-2, -2, MAP_W * this.TILE_SIZE + 4, MAP_H * this.TILE_SIZE + 4);
        
        // Main cyan border
        border.lineStyle(3, 0x00ffff, 0.9);
        border.strokeRect(0, 0, MAP_W * this.TILE_SIZE, MAP_H * this.TILE_SIZE);
        
        // Inner magenta accent
        border.lineStyle(1.5, 0xff00ff, 0.5);
        border.strokeRect(2, 2, MAP_W * this.TILE_SIZE - 4, MAP_H * this.TILE_SIZE - 4);
        
        // Corner accents
        const cornerSize = 16;
        border.lineStyle(2, 0xffff00, 0.8); // Yellow corners
        // Top-left
        border.lineBetween(0, 0, cornerSize, 0);
        border.lineBetween(0, 0, 0, cornerSize);
        // Top-right
        border.lineBetween(MAP_W * this.TILE_SIZE, 0, MAP_W * this.TILE_SIZE - cornerSize, 0);
        border.lineBetween(MAP_W * this.TILE_SIZE, 0, MAP_W * this.TILE_SIZE, cornerSize);
        // Bottom-left
        border.lineBetween(0, MAP_H * this.TILE_SIZE, cornerSize, MAP_H * this.TILE_SIZE);
        border.lineBetween(0, MAP_H * this.TILE_SIZE, 0, MAP_H * this.TILE_SIZE - cornerSize);
        // Bottom-right
        border.lineBetween(MAP_W * this.TILE_SIZE, MAP_H * this.TILE_SIZE, MAP_W * this.TILE_SIZE - cornerSize, MAP_H * this.TILE_SIZE);
        border.lineBetween(MAP_W * this.TILE_SIZE, MAP_H * this.TILE_SIZE, MAP_W * this.TILE_SIZE, MAP_H * this.TILE_SIZE - cornerSize);
        
        // ------------------- SIDE EFFECT -------------------
        this.serverHandle = new ServerHandler(this)
        this.animationManager = new AnimationManager(this)
        this.highlightManager = new HighlightManager(this)


        // ------------------- MAP -------------------


        const data: number[][] | null = await this.getMapData()
        this.mapData = data; // Store for obstacle checking
        const terrain: {x: number, y: number}[] = []

        if(data != null) 
        {
            
            for(let i=0; i<data?.length; i++)
            {
                for(let j=0; j<data[0].length; j++)
                {
                    if(data[i][j] == 1)
                    {
                        terrain.push({x: j, y: i})
                    }
                }
            }


            // Draw ground tiles with random mix of tile1 and tile2
            for(let i = 0; i < data.length; i++) {
                for(let j = 0; j < data[0].length; j++) {
                    const tileX = j * this.TILE_SIZE;
                    const tileY = i * this.TILE_SIZE;
                    
                    // Random pick between tile1 and tile2 for ground
                    const tileKey = Phaser.Math.RND.pick(['tile1', 'tile2', 'tile3']);
                    const groundTile = this.add.sprite(tileX, tileY, tileKey, 0);
                    groundTile.setOrigin(0, 0);
                    groundTile.setDisplaySize(this.TILE_SIZE, this.TILE_SIZE);
                }
            }

            // Draw rock sprite for obstacles
            for(const pos of terrain) 
            {
                const rockX = pos.x * this.TILE_SIZE;
                const rockY = pos.y * this.TILE_SIZE;
                
                // Create rock sprite
                const rockTile = Phaser.Math.RND.pick(['rock', 'rock2', 'cactus'])
                const rock = this.add.sprite(rockX, rockY, rockTile, 0);
                rock.setOrigin(0, 0);
                rock.setDisplaySize(this.TILE_SIZE, this.TILE_SIZE);
            }
        }

        
        this.cameras.main.setBounds(0, 0, MAP_W * this.TILE_SIZE, MAP_H * this.TILE_SIZE);
        this.cameras.main.centerOn(MAP_W * this.TILE_SIZE / 2, MAP_H * this.TILE_SIZE / 2);

        // Add sandstorm weather effect for desert atmosphere
        this.createSandstormEffect(MAP_W * this.TILE_SIZE, MAP_H * this.TILE_SIZE);
        
        // Add tumbleweed rolling effect
        this.createTumbleweedEffect(MAP_W * this.TILE_SIZE, MAP_H * this.TILE_SIZE);

        // ------------------- Init Player -------------------
        const playerData: IPlayer | null = await this.getPlayer()
        const playerPos = playerData?.pos
        const playerX = (playerPos?.x ?? 0) * this.TILE_SIZE + this.TILE_SIZE/2;
        const playerY = (playerPos?.y ?? 0) * this.TILE_SIZE + this.TILE_SIZE/2;
        this.player = new Player(this, playerX, playerY);
        const playerForth = playerData?.forth?.toLowerCase() as Direction;
        if (playerForth) 
        {
            this.player.handleRotationByDirection(playerForth);
        }
        this.player.scale = 1.5

        // ------------------- Init Agent -------------------
        const agentData: IPlayer | null = await this.getAgent()
        const agentPos = agentData?.pos
        const agentX = (agentPos?.x ?? 0) * this.TILE_SIZE + this.TILE_SIZE/2;
        const agentY = (agentPos?.y ?? 0) * this.TILE_SIZE + this.TILE_SIZE/2;
        this.agent = new Agent(this, agentX, agentY);
        const agentForth = agentData?.forth?.toLowerCase() as Direction;
        if(agentForth)
        {
            this.agent.handleRotationByDirection(agentForth)
        }
        this.agent.scale = 1.5


        // ------------------- Emit Events -------------------
        this.events.emit("init", {
            player: playerData,
            agent: agentData
        })

        // Check and highlight attack ranges after initialization
        await this.highlightManager.highlightAttackRanges();

        // Listen for fire range preview events from ButtonScene
        this.events.on("showFireRangePreview", (show: boolean) => {
            if (show) {
                this.highlightManager.showFireRangePreview();
            } else {
                this.highlightManager.hideFireRangePreview();
            }
        });

        // Listen for move preview events from ButtonScene
        // this.createGlowAroundPlayer(this.layer, {x: playerPos?.x, y: playerPos?.y}, 5, 5)



    }



    async handleMovement(direction: string)
    {
        // Handle END TURN separately
        if (direction === "END") {
            // Play END TURN effect
            await this.playEndTurnEffect();
            
            await this.serverHandle.endTurn();
            
            // Update player stats before switching turns
            const playerData = await this.getPlayer();
            this.events.emit("playerMoved", playerData);
            
            // Switch to agent turn
            this.events.emit("agentTurn");
            await this.resolveTurn();
            return;
        }

        const data: IPosition | undefined = await this.serverHandle.sendMovement(direction) 
        let newPos;

        if(data)
        {
            newPos = data
        }else newPos = {x: 0, y: 0}

        await this.animationManager.playerMove(newPos)
        
        // Update player stats immediately after action
        const playerData = await this.getPlayer();
        this.events.emit("playerMoved", playerData);

        // Update highlights after player movement
        await this.highlightManager.highlightAttackRanges();

        if(await this.serverHandle.isPlayerOutOfAP())
        {
            // Player out of AP, switch to agent turn
            this.events.emit("agentTurn");
            await this.resolveTurn();
        }

    }

    async handleFire()
    {
        await this.serverHandle.fire();
        await this.animationManager.playerFire();
        
        // Update BOTH player and agent stats immediately after firing
        const playerData = await this.getPlayer();
        const agentData = await this.getAgent();
        
        this.events.emit("playerMoved", playerData);
        this.events.emit("updateAgentStats", agentData); // Update agent HP immediately
        
        // Update highlights after firing
        await this.highlightManager.highlightAttackRanges();
        
        // Check game status after firing
        await this.checkGameStatus();
        
        if(await this.serverHandle.isPlayerOutOfAP())
        {
            // Player out of AP, switch to agent turn
            this.events.emit("agentTurn");
            await this.resolveTurn();
        }
    }





    async resolveTurn() 
    {
        if (this.isResolving) return;
        this.isResolving = true;

        console.log("=== AGENT TURN START ===");

        // Play AGENT TURN effect
        await this.playAgentTurnEffect();

        // Step 1: Get agent data BEFORE server executes (agent should have full AP from enterGame)
        const agentBefore = await this.getAgent();
        const startingAP = agentBefore?.actionPoints ?? 5;
        console.log("Agent AP before executing moves:", startingAP);

        // Step 2: Show agent stats on UI FIRST
        this.events.emit("updateAgentStats", agentBefore);
        
        // Step 3: Wait 500ms to let player see the full AP bar clearly
        console.log("Waiting 500ms for AP display...");
        await new Promise(resolve => setTimeout(resolve, 500));
        console.log("Starting AI calculation and movement...");

        // Step 4: Get agent movements (this executes AI and moves on server)
        const actions: string[] = await this.serverHandle.getAgentMovements()
        console.log("Agent actions:", actions);

        // Step 5: Play movement animations
        if (actions?.length)
        {
            await this.animationManager.playAgentMoves(actions, startingAP);
        }

        // Update final agent stats after all moves
        const agentAfter = await this.getAgent();
        console.log("Agent AP after all moves:", agentAfter?.actionPoints);
        this.events.emit("updateAgentStats", agentAfter);

        // Update highlights after agent turn
        await this.highlightManager.highlightAttackRanges();

        // Check game status after agent turn
        await this.checkGameStatus();

        this.events.emit("playerTurn"); 
        
        // Update player stats at start of turn (AP should be reset to 5)
        this.events.emit("updatePlayerStats", await this.getPlayer());

        this.isResolving = false;
        console.log("=== AGENT TURN END ===");
    }






    async update()
    {

    }





    getRealPlayer(): Player
    {
        return this.player
    }

    getRealAgent(): Agent
    {
        return this.agent
    }


    async getPlayerTurn()
    {
        const res = await api.get("/turn")
        console.log(res.data)
        return res.data
    }



    async getMapData(): Promise<number[][] | null>
    {
        try 
        {
            const res = await api.get("/map")
            return res.data.mapGrid
        }catch(e)
        {
            console.log("Map error: ", e)
            return null
        }
    }

    async getPlayer(): Promise<IPlayer | null>
    {
        try 
        {
            const res = await api.get("/player")
            console.log(res.data)
            return res.data
        }catch(e)
        {
            console.log("Player error: ", e)
            return null
        }
    }

    async getAgent(): Promise<IPlayer | null>
    {
        try 
        {
            const res = await api.get("/agent")
            return res.data
        }catch(e)
        {
            console.log("Player error: ", e)
            return null
        }
    }

    async getGameStatus(): Promise<string | null>
    {
        try 
        {
            const res = await api.get("/game-status")
            return res.data
        }catch(e)
        {
            console.log("Game status error: ", e)
            return null
        }
    }

    /**
     * Check if a position has an obstacle (tile value = 1)
     */
    public isObstacle(x: number, y: number): boolean
    {
        if (!this.mapData) return false;
        if (y < 0 || y >= this.mapData.length) return false;
        if (x < 0 || x >= this.mapData[0].length) return false;
        return this.mapData[y][x] === 1;
    }

    /**
     * Get map data for obstacle checking
     */
    public getMapGrid(): number[][] | null
    {
        return this.mapData;
    }

    async checkGameStatus()
    {
        const status = await this.getGameStatus();
        
        if (status && status !== "ONGOING") {
            console.log("Game Over! Status:", status);
            
            // Get RootScene and show game over
            const rootScene = this.scene.get("RootScene") as any;
            if (rootScene && rootScene.showGameOver) {
                rootScene.showGameOver(status);
            }
        }
    }

    /**
     * Play END TURN visual effect
     */
    async playEndTurnEffect()
    {
        const centerX = this.cameras.main.width / 2;
        const centerY = this.cameras.main.height / 2;

        // 1. Screen flash effect
        const flash = this.add.graphics();
        flash.fillStyle(0xE8D4A0, 0.3); // Papyrus color flash
        flash.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);
        flash.setScrollFactor(0);
        flash.setDepth(1000);

        this.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 400,
            ease: 'Cubic.easeOut',
            onComplete: () => flash.destroy()
        });

        // 2. "END TURN" text sweeping across screen
        const endTurnText = this.add.text(centerX, centerY, 'END TURN', {
            fontFamily: 'Pixelzone, Arial, sans-serif',
            fontSize: '72px',
            color: '#D4A574',
            stroke: '#4A3A28',
            strokeThickness: 8,
            fontStyle: 'bold'
        });
        endTurnText.setOrigin(0.5);
        endTurnText.setScrollFactor(0);
        endTurnText.setDepth(1001);
        endTurnText.setAlpha(0);
        endTurnText.setScale(0.5);

        // Sweep in from left with rotation
        this.tweens.add({
            targets: endTurnText,
            x: centerX,
            alpha: 1,
            scale: 1,
            duration: 300,
            ease: 'Back.easeOut'
        });

        // Hold for a moment
        await new Promise(resolve => setTimeout(resolve, 400));

        // Sweep out to right with fade
        this.tweens.add({
            targets: endTurnText,
            x: centerX + 200,
            alpha: 0,
            scale: 1.2,
            duration: 300,
            ease: 'Cubic.easeIn',
            onComplete: () => endTurnText.destroy()
        });

        // 3. Particle burst effect
        const particles = this.add.graphics();
        particles.setScrollFactor(0);
        particles.setDepth(1002);

        for (let i = 0; i < 20; i++) {
            const angle = (Math.PI * 2 * i) / 20;
            const distance = 50;
            const endDistance = 150;
            
            const startX = centerX + Math.cos(angle) * distance;
            const startY = centerY + Math.sin(angle) * distance;
            const endX = centerX + Math.cos(angle) * endDistance;
            const endY = centerY + Math.sin(angle) * endDistance;

            const particle = this.add.graphics();
            particle.fillStyle(0xD4A574, 1);
            particle.fillCircle(0, 0, 4);
            particle.setPosition(startX, startY);
            particle.setScrollFactor(0);
            particle.setDepth(1002);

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

        // Wait for animations to complete
        await new Promise(resolve => setTimeout(resolve, 300));
    }

    /**
     * Play AGENT TURN visual effect
     */
    async playAgentTurnEffect()
    {
        const centerX = this.cameras.main.width / 2;
        const centerY = this.cameras.main.height / 2;

        // 1. Screen flash effect with red tint for danger
        const flash = this.add.graphics();
        flash.fillStyle(0xB7410E, 0.35); // Terracotta/red flash for agent
        flash.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);
        flash.setScrollFactor(0);
        flash.setDepth(1000);

        this.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 400,
            ease: 'Cubic.easeOut',
            onComplete: () => flash.destroy()
        });

        // 2. "AGENT TURN" text sweeping across screen
        const agentTurnText = this.add.text(centerX, centerY, 'AGENT TURN', {
            fontFamily: 'Pixelzone, Arial, sans-serif',
            fontSize: '68px',
            color: '#B7410E', // Terracotta red for agent
            stroke: '#2d1810',
            strokeThickness: 8,
            fontStyle: 'bold'
        });
        agentTurnText.setOrigin(0.5);
        agentTurnText.setScrollFactor(0);
        agentTurnText.setDepth(1001);
        agentTurnText.setAlpha(0);
        agentTurnText.setScale(0.5);

        // Sweep in from right with rotation (opposite of player)
        this.tweens.add({
            targets: agentTurnText,
            x: centerX,
            alpha: 1,
            scale: 1,
            duration: 300,
            ease: 'Back.easeOut'
        });

        // Hold for a moment
        await new Promise(resolve => setTimeout(resolve, 400));

        // Sweep out to left with fade (opposite of player)
        this.tweens.add({
            targets: agentTurnText,
            x: centerX - 200,
            alpha: 0,
            scale: 1.2,
            duration: 300,
            ease: 'Cubic.easeIn',
            onComplete: () => agentTurnText.destroy()
        });

        // 3. Particle burst effect with red/orange particles
        const particles = this.add.graphics();
        particles.setScrollFactor(0);
        particles.setDepth(1002);

        for (let i = 0; i < 24; i++) {
            const angle = (Math.PI * 2 * i) / 24;
            const distance = 50;
            const endDistance = 160;
            
            const startX = centerX + Math.cos(angle) * distance;
            const startY = centerY + Math.sin(angle) * distance;
            const endX = centerX + Math.cos(angle) * endDistance;
            const endY = centerY + Math.sin(angle) * endDistance;

            const particle = this.add.graphics();
            // Alternate between red and orange for variety
            const particleColor = i % 2 === 0 ? 0xB7410E : 0xD4704E;
            particle.fillStyle(particleColor, 1);
            particle.fillCircle(0, 0, 4);
            particle.setPosition(startX, startY);
            particle.setScrollFactor(0);
            particle.setDepth(1002);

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

        // 4. Add warning triangles rotating around
        for (let i = 0; i < 4; i++) {
            const angle = (Math.PI * 2 * i) / 4;
            const radius = 100;
            const x = centerX + Math.cos(angle) * radius;
            const y = centerY + Math.sin(angle) * radius;

            const triangle = this.add.graphics();
            triangle.lineStyle(3, 0xB7410E, 1);
            triangle.strokeTriangle(-6, 6, 6, 6, 0, -8);
            triangle.setPosition(x, y);
            triangle.setScrollFactor(0);
            triangle.setDepth(1001);
            triangle.setAlpha(0);

            this.tweens.add({
                targets: triangle,
                alpha: 1,
                rotation: Math.PI * 2,
                duration: 400,
                ease: 'Back.easeOut'
            });

            this.tweens.add({
                targets: triangle,
                alpha: 0,
                delay: 400,
                duration: 300,
                ease: 'Cubic.easeIn',
                onComplete: () => triangle.destroy()
            });
        }

        // Wait for animations to complete
        await new Promise(resolve => setTimeout(resolve, 300));
    }


    createGlowAroundPlayer(
        layer: Phaser.Tilemaps.TilemapLayer | null,
        playerPos: IPosition,
        width: number = 3,
        height: number = 3,
        color: number = 0xf000ff
    ) 
    {
        if (!layer) return;
        if (playerPos.x === undefined || playerPos.y === undefined) return;

        const startX = Math.max(0, playerPos.x - Math.floor(width / 2));
        const startY = Math.max(0, playerPos.y - Math.floor(height / 2));
        const endX = Math.min(layer.tilemap.width - 1, playerPos.x + Math.floor(width / 2));
        const endY = Math.min(layer.tilemap.height - 1, playerPos.y + Math.floor(height / 2));

        for (let y = startY; y <= endY; y++) 
        {
            for (let x = startX; x <= endX; x++) 
            {
                const tile = layer.getTileAt(x, y);
                if (tile) 
                {
                    tile.tint = color;
                }
            }
        }
    }

    // Add retro CRT scanline effect
    // Add desert sandstorm particle effect for atmosphere
    private createSandstormEffect(width: number, height: number)
    {
        if (!this.textures.exists('particle')) {
            console.warn('Sandstorm: particle texture not found');
            return;
        }
        
        // Create particle emitter for continuous sandstorm
        const sandstormEmitter = this.add.particles(-20, 0, 'particle', {
            x: { min: -20, max: 0 },
            y: { min: 0, max: height },
            speedX: { min: 30, max: 60 },  // Faster drift left to right
            speedY: { min: -10, max: 10 },  // More vertical wobble
            scale: { min: 0.5, max: 1.2 },  // Bigger particles
            alpha: { min: 0.4, max: 0.7 },  // More visible
            lifespan: 10000, // 10 seconds to cross screen
            frequency: 150,  // Spawn more frequently (every 150ms)
            tint: 0xC9A872,  // Desert sand color
            blendMode: 'NORMAL'
        });
        
        sandstormEmitter.setDepth(5); // Above scanlines, behind player/agent
    }

    // Create tumbleweed rolling effect for desert atmosphere
    private createTumbleweedEffect(width: number, height: number)
    {
        if (!this.textures.exists('tumbleweed')) {
            console.warn('Tumbleweed: texture not found');
            return;
        }

        // Spawn tumbleweed occasionally (not too dense)
        this.time.addEvent({
            delay: Phaser.Math.Between(8000, 15000), // Random spawn every 8-15 seconds
            callback: () => {
                // Random Y position
                const startY = Phaser.Math.Between(this.TILE_SIZE, height - this.TILE_SIZE);
                
                // Create tumbleweed sprite
                const tumbleweed = this.add.sprite(-40, startY, 'tumbleweed', 0);
                tumbleweed.setScale(Phaser.Math.FloatBetween(0.8, 1.2)); // Random size
                tumbleweed.setAlpha(0.7);
                tumbleweed.setDepth(4); // Behind particles, above ground
                
                // Roll across the screen
                const rollSpeed = Phaser.Math.Between(3000, 5000); // 3-5 seconds to cross
                
                this.tweens.add({
                    targets: tumbleweed,
                    x: width + 40,
                    duration: rollSpeed,
                    ease: 'Linear',
                    onComplete: () => tumbleweed.destroy()
                });
                
                // Rotate while rolling
                this.tweens.add({
                    targets: tumbleweed,
                    angle: 360,
                    duration: 1500,
                    repeat: -1,
                    ease: 'Linear'
                });
                
                // Realistic bounce effect - like real tumbleweed bouncing on ground
                const bounceHeight = Phaser.Math.Between(20, 40); // Higher bounce
                const bounceSpeed = Phaser.Math.Between(600, 900); // Faster bounce
                
                this.tweens.add({
                    targets: tumbleweed,
                    y: startY - bounceHeight, // Bounce up
                    duration: bounceSpeed,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Quad.easeOut' // More realistic bounce physics
                });
            },
            loop: true
        });
    }

    // Create impact particle effect when bullet hits
    public createBulletImpact(x: number, y: number, color: number)
    {
        // Create particle effect only if texture exists
        if (this.textures.exists('particle')) {
            const particles = this.add.particles(x, y, 'particle', {
                speed: { min: 50, max: 150 },
                scale: { start: 1, end: 0 },
                alpha: { start: 1, end: 0 },
                lifespan: 300,
                blendMode: 'ADD',
                frequency: -1,
                quantity: 12,
                tint: color
            });
            
            particles.explode();
            
            // Clean up particles after they're done
            this.time.delayedCall(500, () => {
                particles.destroy();
            });
        }
        
        // Flash effect
        const flash = this.add.graphics();
        flash.fillStyle(color, 0.6);
        flash.fillCircle(x, y, 16);
        
        this.tweens.add({
            targets: flash,
            alpha: 0,
            scale: 2,
            duration: 200,
            ease: 'Cubic.easeOut',
            onComplete: () => flash.destroy()
        });
        
        // Screen shake on impact
        this.cameras.main.shake(100, 0.002);
    }

    // Create muzzle flash effect when shooting
    public createMuzzleFlash(x: number, y: number, direction: Direction, color: number)
    {
        // Main flash burst
        const flash = this.add.graphics();
        flash.setPosition(x, y);
        
        // Bright core
        flash.fillStyle(0xffffff, 0.9);
        flash.fillCircle(0, 0, 8);
        
        // Colored outer glow
        flash.fillStyle(color, 0.6);
        flash.fillCircle(0, 0, 12);
        
        // Directional burst shapes based on facing direction
        flash.fillStyle(color, 0.4);
        
        switch(direction) {
            case Direction.NORTH:
                flash.fillTriangle(-8, 0, 8, 0, 0, -20);
                break;
            case Direction.SOUTH:
                flash.fillTriangle(-8, 0, 8, 0, 0, 20);
                break;
            case Direction.EAST:
                flash.fillTriangle(0, -8, 0, 8, 20, 0);
                break;
            case Direction.WEST:
                flash.fillTriangle(0, -8, 0, 8, -20, 0);
                break;
        }
        
        // Animate flash
        this.tweens.add({
            targets: flash,
            alpha: 0,
            scale: 1.5,
            duration: 150,
            ease: 'Cubic.easeOut',
            onComplete: () => flash.destroy()
        });
        
        // Create particle burst
        if (this.textures.exists('particle')) {
            const particles = this.add.particles(x, y, 'particle', {
                speed: { min: 80, max: 150 },
                scale: { start: 0.8, end: 0 },
                alpha: { start: 1, end: 0 },
                lifespan: 200,
                blendMode: 'ADD',
                frequency: -1,
                quantity: 8,
                tint: color,
                angle: this.getParticleAngle(direction)
            });
            
            particles.explode();
            
            this.time.delayedCall(300, () => {
                particles.destroy();
            });
        }
        
        // Small screen shake
        this.cameras.main.shake(80, 0.003);
    }

    // Helper to get particle emission angle based on direction
    private getParticleAngle(direction: Direction): { min: number, max: number } {
        switch(direction) {
            case Direction.NORTH:
                return { min: 240, max: 300 }; // Upward
            case Direction.SOUTH:
                return { min: 60, max: 120 }; // Downward
            case Direction.EAST:
                return { min: 330, max: 30 }; // Right
            case Direction.WEST:
                return { min: 150, max: 210 }; // Left
            default:
                return { min: 0, max: 360 };
        }
    }

    // Create floating damage number
    public createDamageNumber(x: number, y: number, damage: number, isPlayer: boolean)
    {
        const color = isPlayer ? '#ff4444' : '#44ff44'; // Red for player hit, green for agent hit
        
        const damageText = this.add.text(x, y, `-${damage}`, {
            fontSize: '24px',
            fontFamily: 'Pixelzone',
            color: color,
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);
        
        // Float up and fade out
        this.tweens.add({
            targets: damageText,
            y: y - 50,
            alpha: 0,
            duration: 1000,
            ease: 'Cubic.easeOut',
            onComplete: () => damageText.destroy()
        });
        
        // Slight scale bounce
        this.tweens.add({
            targets: damageText,
            scale: 1.3,
            duration: 100,
            yoyo: true,
            ease: 'Back.easeOut'
        });
    }



    



}
