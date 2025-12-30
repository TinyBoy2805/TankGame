import type Agent from "../Agent";
import type Player from "../Player"
import  type { IPlayer, IPosition } from "../types/generalType"
import {Direction} from '../types/generalType'
import MainScene from "./MainScene"
import delay from "delay";
import { AudioManager } from "../managers/AudioManager";

const DIR: Record<string, { x: number; y: number }> = {
    "MOVE_UP":    { x: 0, y: -1 },
    "MOVE_DOWN":  { x: 0, y: 1 },
    "MOVE_LEFT":  { x: -1, y: 0 },
    "MOVE_RIGHT": { x: 1, y: 0 },
};

export default class AnimationManager 
{
    private scene: MainScene
    private audioManager: AudioManager
    
    constructor(scene: MainScene) 
    {
        this.scene = scene
        this.audioManager = AudioManager.getInstance()
    }


    async playerMove(pos: IPosition)
    {
        const player: Player = this.scene.getRealPlayer()
        const playerData: IPlayer | null = await this.scene.getPlayer()
        const forth = playerData?.forth.toLowerCase() as Direction
        const nextX = pos.x * this.scene.TILE_SIZE + this.scene.TILE_SIZE/2;
        const nextY = pos.y * this.scene.TILE_SIZE + this.scene.TILE_SIZE/2;

        const startX = player.x;
        const startY = player.y;

        // Rotate to face direction
        player.handleRotationByDirection(forth)

        // Create afterimage trail effect (Flash/Sonic style)
        this.createAfterimageTrail(player.getSprite(), startX, startY, nextX, nextY, 0x00caff);

        // Fast movement with Back.easeOut for snappy feel
        await new Promise<void>(resolve => {
            this.scene.tweens.add({
                targets: player,
                x: nextX,
                y: nextY,
                duration: 250, // Faster for flashy effect
                ease: 'Back.easeOut', // Slight overshoot for dynamic feel
                onComplete: () => resolve()
            });
        });

        // Play movement sound
        this.audioManager.playMove();
    }

    async playerFire(): Promise<void>
    {
        // Play player shoot sound
        this.audioManager.playPlayerShoot();

        const playerData: IPlayer | null = await this.scene.getPlayer()
        const agentData: IPlayer | null= await this.scene.getAgent()

        if(!playerData) return;
        if(!agentData) return;

        const fromX = playerData.pos.x
        const fromY = playerData.pos.y

        const agentX = agentData.pos.x
        const agentY = agentData.pos.y

        let toX = fromX
        let toY = fromY

        // Normalize direction to lowercase for comparison
        const direction = (typeof playerData.forth === 'string' ? playerData.forth.toLowerCase() : playerData.forth) as Direction;

        // Create muzzle flash at player position
        this.scene.createMuzzleFlash(
            fromX * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2,
            fromY * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2,
            direction,
            0x00caff // Cyan color for player
        );

        // IMPORTANT: Check in this order:
        // 1. Is agent in fire range? (target check)
        // 2. Is there an obstacle between shooter and agent? (obstacle check)
        // This ensures we handle the closest hit first
        
        const isAgentHit = await this.isTargetInFireRangeFromPosition(
            fromX,
            fromY,
            direction,
            playerData.fireRange,
            agentData.pos
        );
        
        // Check for obstacles in the line of fire
        // If agent is hit, only check obstacles UP TO agent position
        // Otherwise, check full fire range
        const checkRange = isAgentHit ? this.getDistanceInDirection(fromX, fromY, agentData.pos.x, agentData.pos.y, direction) : playerData.fireRange;
        const obstacleHit = this.checkObstacleInPath(fromX, fromY, direction, checkRange);
        
        if (obstacleHit)
        {
            // Bullet hits obstacle before reaching target
            toX = obstacleHit.x;
            toY = obstacleHit.y;
            console.log("Player bullet -> Obstacle at grid:", toX, toY);
        }
        else if (isAgentHit)
        {
            // Bullet flies directly to agent
            toX = agentX;
            toY = agentY;
            console.log("Player bullet -> Agent at grid:", toX, toY);
        }
        else
        {
            console.log("Player forth direction normalized:", direction);
            
            // Bullet flies to fireRange limit in the direction player is facing
            switch(direction)
            {
                case Direction.NORTH:
                    toY -= playerData.fireRange;
                    break;
                case Direction.SOUTH:
                    toY += playerData.fireRange;
                    break;
                case Direction.EAST:
                    toX += playerData.fireRange;
                    break;
                case Direction.WEST:
                    toX -= playerData.fireRange;
                    break;
                default:
                    console.warn("Unknown player direction:", playerData.forth, "normalized:", direction);
                    break;
            }
            
            // Clamp to map bounds (0-19 for 20x20 map)
            toX = Math.max(0, Math.min(19, toX));
            toY = Math.max(0, Math.min(19, toY));
            console.log("Player bullet -> fireRange at grid:", toX, toY);
        }
        
        console.log({ fromX, fromY, toX, toY, isAgentHit, obstacleHit });
        
        // Check AFTER updating toX/toY
        if (fromX === toX && fromY === toY)
        {
            console.warn("Bullet: No movement, skipping animation.");
            return;
        }

        // Create neon bullet with glow effect
        const bulletContainer = this.scene.add.container(
            fromX*this.scene.TILE_SIZE + this.scene.TILE_SIZE/2,
            fromY*this.scene.TILE_SIZE + this.scene.TILE_SIZE/2
        );

        // Outer glow (#00caff color)
        const glow = this.scene.add.graphics();
        glow.fillStyle(0x00caff, 0.3);
        glow.fillCircle(0, 0, 8);
        bulletContainer.add(glow);

        // Main bullet core
        const bullet = this.scene.add.graphics();
        bullet.fillStyle(0x00caff, 1);
        bullet.fillCircle(0, 0, 4);
        bullet.lineStyle(1, 0xffffff, 1);
        bullet.strokeCircle(0, 0, 4);
        bulletContainer.add(bullet);

        // Create trail effect using particles
        let trailEmitter: Phaser.GameObjects.Particles.ParticleEmitter | null = null;
        if (this.scene.textures.exists('particle')) {
            const trail = this.scene.add.particles(0, 0, 'particle', {
                follow: bulletContainer,
                speed: 0,
                scale: { start: 0.6, end: 0 },
                alpha: { start: 0.8, end: 0 },
                lifespan: 300,
                blendMode: 'ADD',
                frequency: 20,
                tint: 0x00caff
            });
            trailEmitter = trail;
        }

        // Add rotation animation for visual effect
        this.scene.tweens.add({
            targets: bulletContainer,
            rotation: Math.PI * 2,
            duration: 500,
            ease: "Linear"
        });

        await new Promise<void>(resolve => {
            this.scene.tweens.add({
                targets: bulletContainer,
                x: toX*this.scene.TILE_SIZE + this.scene.TILE_SIZE/2,
                y: toY*this.scene.TILE_SIZE + this.scene.TILE_SIZE/2,
                duration: 500,
                ease: "Linear",
                onComplete: () => {
                    // Stop trail
                    if (trailEmitter) {
                        trailEmitter.stop();
                        this.scene.time.delayedCall(300, () => {
                            trailEmitter?.destroy();
                        });
                    }

                    // Play impact sound
                    this.audioManager.playImpact();
                    
                    // Create impact effect at bullet destination
                    this.scene.createBulletImpact(
                        toX*this.scene.TILE_SIZE + this.scene.TILE_SIZE/2,
                        toY*this.scene.TILE_SIZE + this.scene.TILE_SIZE/2,
                        0x00ffde // Particle color for player
                    );

                    // Show damage number if agent was hit
                    if (isAgentHit) {
                        this.scene.createDamageNumber(
                            toX*this.scene.TILE_SIZE + this.scene.TILE_SIZE/2,
                            toY*this.scene.TILE_SIZE + this.scene.TILE_SIZE/2 - 20,
                            10, // Damage amount (you can get from server)
                            false // isPlayer = false (agent got hit)
                        );

                        // Flash agent sprite
                        const agent = this.scene.getRealAgent();
                        agent.flashDamage();
                    }

                    bulletContainer.destroy();
                    resolve();
                }
            });
        });

        // No return needed
    }


    async playAgentMoves(moves: string[], startingAP: number = 5)
    {
        const agentData: IPlayer | null = await this.scene.getAgent()
        const playerData: IPlayer | null = await this.scene.getPlayer()

        const agent: Agent = this.scene.getRealAgent()

        let beforeX: number = agentData?.pos.x ?? 0
        let beforeY: number = agentData?.pos.y ?? 0

        // Use the starting AP passed from MainScene (before moves executed on server)
        let currentAP: number = startingAP

        // Normalize direction to lowercase immediately for consistency
        let forth: Direction | undefined = agentData?.forth ? 
            (typeof agentData.forth === 'string' ? agentData.forth.toLowerCase() : agentData.forth) as Direction : 
            undefined;


        // Calculate starting position by reversing moves
        // DON'T calculate AP here - we already have it from parameter
        for(const move of moves)
        {
            switch(move)
            {
                case "MOVE_UP":
                    beforeY++; // Agent moved UP (Y decreased), so old position had higher Y
                    break;
                case "MOVE_DOWN":
                    beforeY--; // Agent moved DOWN (Y increased), so old position had lower Y
                    break;
                case "MOVE_LEFT":
                    beforeX++; // Agent moved LEFT (X decreased), so old position had higher X
                    break;
                case "MOVE_RIGHT":
                    beforeX--; // Agent moved RIGHT (X increased), so old position had lower X
                    break;
                default: break;
            }
        }

        // Removed initial delay - now handled in MainScene.resolveTurn()
        // This allows AP to display first before animation starts


        // Play animations for each move - ONE AT A TIME with AP updates
        for(const move of moves)
        {
            let isMovement = false;

            switch(move)
            {
                case "MOVE_UP":
                    beforeY--;
                    forth = Direction.NORTH
                    currentAP--;
                    isMovement = true;
                    break;
                case "MOVE_DOWN":
                    beforeY++;
                    forth = Direction.SOUTH
                    currentAP--;
                    isMovement = true;
                    break;
                case "MOVE_LEFT":
                    beforeX--;
                    forth = Direction.WEST
                    currentAP--;
                    isMovement = true;
                    break;
                case "MOVE_RIGHT":
                    beforeX++;
                    forth = Direction.EAST
                    currentAP--;
                    isMovement = true;
                    break;
                case "FIRE":
                    {
                        // Rotate agent sprite to face firing direction before shooting
                        if (forth) {
                            agent.handleRotationByDirection(forth);
                        }
                        await this.playAgentFire(beforeX, beforeY, forth, playerData);
                        currentAP -= 2;
                        break;
                    }
                default: break;
            }

            // Only move agent sprite if it's a movement action, not FIRE
            if (isMovement) {
                // Play movement sound for agent
                this.audioManager.playMove();
                
                // Rotate agent sprite to face movement direction
                if (forth) {
                    agent.handleRotationByDirection(forth);
                }
                
                await this.moveAgentTo(
                    beforeX * this.scene.TILE_SIZE + this.scene.TILE_SIZE/2,
                    beforeY * this.scene.TILE_SIZE + this.scene.TILE_SIZE/2,
                    agent,
                    forth
                )
            }

            // Update AP display after EACH action
            this.scene.events.emit("agentMoved", {
                hp: agentData?.hp ?? 0,
                actionPoints: currentAP,
                pos: { x: beforeX, y: beforeY },
                forth: forth
            });

            // Delay between actions for clearer step-by-step
            await delay(250);
        }
        
        // Emit final stats update after all agent moves complete
        this.scene.events.emit("agentMoved", await this.scene.getAgent());
    }

    moveAgentTo(x: number, y: number, agent: Agent, forth: Direction | undefined): Promise<void>
    {
        return new Promise(resolve => 
        {
            const startX = agent.x;
            const startY = agent.y;

            // Create afterimage trail effect (Flash/Sonic style)
            this.createAfterimageTrail(agent.getSprite(), startX, startY, x, y, 0xff0066);

            // Fast movement with Back.easeOut for snappy feel
            this.scene.tweens.add({
                targets: agent,
                x: x,
                y: y,
                duration: 250, // Faster for flashy effect
                ease: 'Back.easeOut', // Slight overshoot for dynamic feel
                onComplete: () => resolve()
            });
        });
    }

    async playAgentFire(fromX: number, fromY: number, forth: Direction | undefined, playerData: IPlayer | null): Promise<void> 
    {
        console.log("=== playAgentFire called ===");
        console.log("fromX:", fromX, "fromY:", fromY, "forth:", forth);
        
        // Play agent shoot sound
        this.audioManager.playAgentShoot();
        
        if (!playerData || !forth) {
            console.warn("playAgentFire: Missing playerData or forth");
            return;
        }

        let toX = fromX;
        let toY = fromY;
        const fireRange = 3; // Agent fire range

        // Normalize direction to lowercase for comparison
        const direction = (typeof forth === 'string' ? forth.toLowerCase() : forth) as Direction;

        // Create muzzle flash at agent position
        this.scene.createMuzzleFlash(
            fromX * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2,
            fromY * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2,
            direction,
            0xff00ff // Magenta color for agent
        );
        
        // IMPORTANT: Check in this order:
        // 1. Is player in fire range? (target check)
        // 2. Is there an obstacle between shooter and player? (obstacle check)
        // This ensures we handle the closest hit first
        
        const isPlayerHit = await this.isTargetInFireRangeFromPosition(
            fromX, 
            fromY, 
            direction, 
            fireRange, 
            playerData.pos
        );
        
        // Check for obstacles in the line of fire
        // If player is hit, only check obstacles UP TO player position
        // Otherwise, check full fire range
        const checkRange = isPlayerHit ? this.getDistanceInDirection(fromX, fromY, playerData.pos.x, playerData.pos.y, direction) : fireRange;
        const obstacleHit = this.checkObstacleInPath(fromX, fromY, direction, checkRange);
        
        console.log("isPlayerHit:", isPlayerHit);
        console.log("playerData.pos:", playerData.pos);
        console.log("obstacleHit:", obstacleHit);
        
        if (obstacleHit)
        {
            // Bullet hits obstacle before reaching target
            toX = obstacleHit.x;
            toY = obstacleHit.y;
            console.log("Agent bullet -> Obstacle at grid:", toX, toY);
        }
        else if (isPlayerHit)
        {
            // Bullet flies directly to player
            toX = playerData.pos.x;
            toY = playerData.pos.y;
            console.log("Target HIT - Bullet flies to player:", toX, toY);
        }
        else
        {
            console.log("Normalized forth direction:", direction);
            
            // Bullet flies to fireRange limit in the direction agent is facing
            switch(direction)
            {
                case Direction.NORTH:
                    toY -= fireRange;
                    break;
                case Direction.SOUTH:
                    toY += fireRange;
                    break;
                case Direction.EAST:
                    toX += fireRange;
                    break;
                case Direction.WEST:
                    toX -= fireRange;
                    break;
                default:
                    console.warn("Unknown direction in playAgentFire:", forth, "normalized:", direction);
                    break;
            }
            
            // Clamp to map bounds (0-19 for 20x20 map)
            toX = Math.max(0, Math.min(19, toX));
            toY = Math.max(0, Math.min(19, toY));
            console.log("Target MISS - Bullet flies to fireRange:", toX, toY);
        }

        console.log("Final bullet destination:", { fromX, fromY, toX, toY });

        // Check AFTER updating toX/toY
        if (fromX === toX && fromY === toY)
        {
            console.warn("Agent Bullet: No movement, skipping animation. fromX=toX=", fromX, "fromY=toY=", fromY);
            return;
        }

        console.log("Creating bullet container at pixel position:", 
            fromX * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2,
            fromY * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2
        );

        // Create neon bullet with glow effect (magenta for agent)
        const bulletContainer = this.scene.add.container(
            fromX * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2,
            fromY * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2
        );

        // Outer glow (magenta)
        const glow = this.scene.add.graphics();
        glow.fillStyle(0xff00ff, 0.3);
        glow.fillCircle(0, 0, 8);
        bulletContainer.add(glow);

        // Main bullet core
        const bullet = this.scene.add.graphics();
        bullet.fillStyle(0xff0066, 1);
        bullet.fillCircle(0, 0, 4);
        bullet.lineStyle(1, 0xffffff, 1);
        bullet.strokeCircle(0, 0, 4);
        bulletContainer.add(bullet);

        // Create trail effect using particles
        let trailEmitter: Phaser.GameObjects.Particles.ParticleEmitter | null = null;
        if (this.scene.textures.exists('particle')) {
            const trail = this.scene.add.particles(0, 0, 'particle', {
                follow: bulletContainer,
                speed: 0,
                scale: { start: 0.6, end: 0 },
                alpha: { start: 0.8, end: 0 },
                lifespan: 300,
                blendMode: 'ADD',
                frequency: 20,
                tint: 0xff0066
            });
            trailEmitter = trail;
        }

        console.log("Bullet container created, starting animations...");

        // Add rotation animation for visual effect
        this.scene.tweens.add({
            targets: bulletContainer,
            rotation: Math.PI * 2,
            duration: 500,
            ease: "Linear"
        });

        // Animate bullet
        return new Promise(resolve => 
        {
            const destX = toX * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2;
            const destY = toY * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2;
            
            console.log("Bullet flying to pixel position:", destX, destY);
            
            this.scene.tweens.add({
                targets: bulletContainer,
                x: destX,
                y: destY,
                duration: 500,
                ease: "Linear",
                onComplete: async () => {
                    console.log("Bullet reached destination, creating impact");

                    // Stop trail
                    if (trailEmitter) {
                        trailEmitter.stop();
                        this.scene.time.delayedCall(300, () => {
                            trailEmitter?.destroy();
                        });
                    }
                    
                    // Play impact sound
                    this.audioManager.playImpact();
                    
                    // Create impact effect at bullet destination
                    this.scene.createBulletImpact(destX, destY, 0xff0066);

                    // Show damage number if player was hit
                    if (isPlayerHit) {
                        this.scene.createDamageNumber(
                            destX,
                            destY - 20,
                            10, // Damage amount
                            true // isPlayer = true (player got hit)
                        );

                        // Flash player sprite and screen
                        const player = this.scene.getRealPlayer();
                        player.flashDamage();
                        
                        // Intense red screen flash for player hit
                        const screenFlash = this.scene.add.graphics();
                        screenFlash.fillStyle(0xff0000, 0.3);
                        screenFlash.fillRect(0, 0, this.scene.cameras.main.width, this.scene.cameras.main.height);
                        screenFlash.setDepth(1000);
                        
                        this.scene.tweens.add({
                            targets: screenFlash,
                            alpha: 0,
                            duration: 300,
                            ease: 'Cubic.easeOut',
                            onComplete: () => screenFlash.destroy()
                        });
                        
                        // Stronger camera shake
                        this.scene.cameras.main.shake(200, 0.005);
                    }
                    
                    bulletContainer.destroy();
                    
                    // Update player HP immediately if hit
                    if (isPlayerHit) {
                        const updatedPlayer = await this.scene.getPlayer();
                        this.scene.events.emit("updatePlayerStats", updatedPlayer);
                        console.log("Player HP updated after agent fire:", updatedPlayer?.hp);
                    }
                    
                    console.log("=== playAgentFire completed ===");
                    resolve();
                }
            });
        });
    }




    async playerEnd()
    {

    }


    
    async isTargetInFireRange(object: IPlayer | null, target: IPosition): Promise<boolean>
    {
        const playerData: IPlayer | null = object
        if(!playerData) {
            console.log("isTargetInFireRange: No playerData");
            return false;
        }

        const playerX = playerData.pos.x;
        const playerY = playerData.pos.y;

        const targetX = target.x;
        const targetY = target.y;

        console.log("=== isTargetInFireRange ===");
        console.log("Shooter pos:", playerX, playerY, "facing:", playerData.forth);
        console.log("Target pos:", targetX, targetY);
        console.log("Fire range:", playerData.fireRange);

        // Must be in same row OR same column
        if(playerX != targetX && playerY != targetY) {
            console.log("NOT in same row/column -> MISS");
            return false;
        }

        let result = false;

        // Normalize direction to lowercase for comparison
        const direction = (typeof playerData.forth === 'string' ? playerData.forth.toLowerCase() : playerData.forth) as Direction;
        console.log("Normalized direction:", direction);

        switch (direction)
        {
            case Direction.NORTH:
                result = targetX == playerX &&
                    targetY < playerY &&
                    playerY - targetY <= playerData.fireRange;
                console.log("NORTH check:", { sameCol: targetX == playerX, targetAhead: targetY < playerY, inRange: playerY - targetY <= playerData.fireRange, result });
                break;

            case Direction.SOUTH:
                result = targetX == playerX &&
                    targetY > playerY &&
                    targetY - playerY <= playerData.fireRange;
                console.log("SOUTH check:", { sameCol: targetX == playerX, targetAhead: targetY > playerY, inRange: targetY - playerY <= playerData.fireRange, result });
                break;

            case Direction.WEST:
                result = targetY == playerY &&
                    targetX < playerX &&
                    playerX - targetX <= playerData.fireRange;
                console.log("WEST check:", { sameRow: targetY == playerY, targetAhead: targetX < playerX, inRange: playerX - targetX <= playerData.fireRange, result });
                break;

            case Direction.EAST:
                result = targetY == playerY &&
                    targetX > playerX &&
                    targetX - playerX <= playerData.fireRange;
                console.log("EAST check:", { sameRow: targetY == playerY, targetAhead: targetX > playerX, inRange: targetX - playerX <= playerData.fireRange, result });
                break;
                
            default:
                console.log("Unknown direction:", playerData.forth, "normalized:", direction);
                return false;
        }

        console.log("Final result:", result ? "HIT" : "MISS");
        return result;
    }

    /**
     * Check if target is in fire range from a specific position and direction
     * This is used for animation where shooter position might differ from current game state
     */
    async isTargetInFireRangeFromPosition(
        shooterX: number,
        shooterY: number,
        direction: Direction,
        fireRange: number,
        target: IPosition
    ): Promise<boolean>
    {
        const targetX = target.x;
        const targetY = target.y;

        console.log("=== isTargetInFireRangeFromPosition ===");
        console.log("Shooter pos:", shooterX, shooterY, "facing:", direction);
        console.log("Target pos:", targetX, targetY);
        console.log("Fire range:", fireRange);

        // Must be in same row OR same column
        if(shooterX != targetX && shooterY != targetY) {
            console.log("NOT in same row/column -> MISS");
            return false;
        }

        let result = false;

        switch (direction)
        {
            case Direction.NORTH:
                result = targetX == shooterX &&
                    targetY < shooterY &&
                    shooterY - targetY <= fireRange;
                console.log("NORTH check:", { sameCol: targetX == shooterX, targetAhead: targetY < shooterY, inRange: shooterY - targetY <= fireRange, result });
                break;

            case Direction.SOUTH:
                result = targetX == shooterX &&
                    targetY > shooterY &&
                    targetY - shooterY <= fireRange;
                console.log("SOUTH check:", { sameCol: targetX == shooterX, targetAhead: targetY > shooterY, inRange: targetY - shooterY <= fireRange, result });
                break;

            case Direction.WEST:
                result = targetY == shooterY &&
                    targetX < shooterX &&
                    shooterX - targetX <= fireRange;
                console.log("WEST check:", { sameRow: targetY == shooterY, targetAhead: targetX < shooterX, inRange: shooterX - targetX <= fireRange, result });
                break;

            case Direction.EAST:
                result = targetY == shooterY &&
                    targetX > shooterX &&
                    targetX - shooterX <= fireRange;
                console.log("EAST check:", { sameRow: targetY == shooterY, targetAhead: targetX > shooterX, inRange: targetX - shooterX <= fireRange, result });
                break;
                
            default:
                console.log("Unknown direction:", direction);
                return false;
        }

        console.log("Final result:", result ? "HIT" : "MISS");
        return result;
    }

    /**
     * Check if there's an obstacle in the path from shooter position
     * Returns the position of first obstacle hit, or null if no obstacle
     */
    private checkObstacleInPath(
        fromX: number,
        fromY: number,
        direction: Direction,
        fireRange: number
    ): IPosition | null
    {
        for (let i = 1; i <= fireRange; i++)
        {
            let checkX = fromX;
            let checkY = fromY;
            
            switch (direction)
            {
                case Direction.NORTH:
                    checkY = fromY - i;
                    break;
                case Direction.SOUTH:
                    checkY = fromY + i;
                    break;
                case Direction.EAST:
                    checkX = fromX + i;
                    break;
                case Direction.WEST:
                    checkX = fromX - i;
                    break;
            }
            
            // Check bounds
            if (checkX < 0 || checkX >= 20 || checkY < 0 || checkY >= 20) {
                break; // Out of bounds
            }
            
            // Check if this tile is an obstacle
            if (this.scene.isObstacle(checkX, checkY)) {
                console.log("Obstacle found at:", checkX, checkY);
                return { x: checkX, y: checkY };
            }
        }
        
        return null; // No obstacle in path
    }

    /**
     * Get distance between two points in a specific direction
     * Returns the number of tiles between shooter and target
     */
    private getDistanceInDirection(
        fromX: number,
        fromY: number,
        toX: number,
        toY: number,
        direction: Direction
    ): number
    {
        switch (direction)
        {
            case Direction.NORTH:
                return fromY - toY;
            case Direction.SOUTH:
                return toY - fromY;
            case Direction.EAST:
                return toX - fromX;
            case Direction.WEST:
                return fromX - toX;
            default:
                return 0;
        }
    }

    /**
     * Create afterimage trail effect (Flash/Sonic style)
     * Clones the sprite multiple times along the path and fades them out
     */
    private createAfterimageTrail(
        sprite: Phaser.GameObjects.Sprite, 
        fromX: number, 
        fromY: number, 
        toX: number, 
        toY: number, 
        tintColor: number
    ): void
    {
        const afterimageCount = 5; // Number of afterimages
        const delayBetween = 30; // ms between each afterimage spawn

        for (let i = 0; i < afterimageCount; i++) {
            this.scene.time.delayedCall(i * delayBetween, () => {
                // Calculate position along the path
                const t = i / (afterimageCount - 1);
                const imgX = fromX + (toX - fromX) * t;
                const imgY = fromY + (toY - fromY) * t;

                // Create a clone of the sprite
                const afterimage = this.scene.add.sprite(imgX, imgY, sprite.texture.key);
                afterimage.setFrame(sprite.frame.name);
                afterimage.setScale(sprite.scaleX, sprite.scaleY);
                afterimage.setRotation(sprite.rotation);
                afterimage.setAlpha(0.85); // Stronger visibility for trail
                afterimage.setTint(tintColor); // Colored tint for flashy effect
                afterimage.setBlendMode(Phaser.BlendModes.ADD); // Additive blending for glow

                // Fade out the afterimage
                this.scene.tweens.add({
                    targets: afterimage,
                    alpha: 0,
                    scale: sprite.scaleX * 0.8, // Shrink slightly
                    duration: 300,
                    ease: 'Cubic.easeOut',
                    onComplete: () => afterimage.destroy()
                });
            });
        }
    }



}
