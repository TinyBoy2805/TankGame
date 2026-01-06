import type Agent from "../Agent";
import type Player from "../Player"
import type { IPlayer, IPosition } from "../types/generalType"
import {Direction} from '../types/generalType'
import MainScene from "./MainScene"
import delay from "delay";
import { AudioManager } from "../managers/AudioManager";

    // ============================================
    // ===          ANIMATION MANAGER           ===
    // ============================================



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
        const player = this.scene.getRealPlayer()
        const playerData = await this.scene.getPlayer()
        const forth = playerData?.forth.toLowerCase() as Direction
        const nextX = pos.x * this.scene.TILE_SIZE + this.scene.TILE_SIZE/2;
        const nextY = pos.y * this.scene.TILE_SIZE + this.scene.TILE_SIZE/2;

        player.handleRotationByDirection(forth)
        this.createAfterimageTrail(player.getSprite(), player.x, player.y, nextX, nextY, 0x8CE4FF);

        await new Promise<void>(resolve =>
        {
            this.scene.tweens.add({
                targets: player,
                x: nextX,
                y: nextY,
                duration: 250,
                ease: 'Back.easeOut',
                onComplete: () => resolve()
            });
        });

        this.audioManager.playMove();
    }

    async playerFire(): Promise<void>
    {
        this.audioManager.playPlayerShoot();

        const [playerData, agentData] = await Promise.all([this.scene.getPlayer(), this.scene.getAgent()]);
        if (!playerData || !agentData) return;

        const direction = (typeof playerData.forth === 'string' ? playerData.forth.toLowerCase() : playerData.forth) as Direction;

        await this.fireBullet({
            fromPos: playerData.pos,
            direction,
            fireRange: playerData.fireRange,
            targetPos: agentData.pos,
            bulletColor: 0x9B5DE0,
            muzzleColor: 0x8C00FF,
            impactColor: 0xFF004D,
            isPlayerShooting: true,
            onHit: () =>
            {
                this.scene.getRealAgent().flashDamage();
            }
        });
    }

    async playAgentMoves(moves: string[], startingAP: number = 5)
    {
        const [agentData, playerData] = await Promise.all([this.scene.getAgent(), this.scene.getPlayer()]);
        const agent = this.scene.getRealAgent()

        let beforeX = agentData?.pos.x ?? 0;
        let beforeY = agentData?.pos.y ?? 0;
        let currentAP = startingAP;
        let forth: Direction | undefined = agentData?.forth ?
            (typeof agentData.forth === 'string' ? agentData.forth.toLowerCase() : agentData.forth) as Direction :
            undefined;

        //INFO: Calculate starting position by reversing moves
        moves.forEach(move =>
        {
            const delta = DIR[move];
            if (delta)
            {
                beforeX -= delta.x;
                beforeY -= delta.y;
            }
        });

        //INFO: Execute moves
        for (const move of moves)
        {
            const isMovement = move.startsWith('MOVE_');

            if (isMovement)
            {
                const delta = DIR[move];
                if (delta)
                {
                    beforeX += delta.x;
                    beforeY += delta.y;
                    currentAP--;

                    //INFO: Update direction based on movement
                    const dirMap: Record<string, Direction> =
                    {
                        'MOVE_UP': Direction.NORTH,
                        'MOVE_DOWN': Direction.SOUTH,
                        'MOVE_LEFT': Direction.WEST,
                        'MOVE_RIGHT': Direction.EAST
                    };

                    forth = dirMap[move];

                    this.audioManager.playMove();
                    if (forth) agent.handleRotationByDirection(forth);
                    await this.moveAgentTo(
                        beforeX * this.scene.TILE_SIZE + this.scene.TILE_SIZE/2,
                        beforeY * this.scene.TILE_SIZE + this.scene.TILE_SIZE/2,
                        agent,
                        forth
                    );
                }
            } else if (move === 'FIRE')
            {
                if (forth) agent.handleRotationByDirection(forth);
                await this.playAgentFire(beforeX, beforeY, forth, playerData);
                currentAP -= 2;
            }

            this.scene.events.emit("agentMoved",
            {
                hp: agentData?.hp ?? 0,
                actionPoints: currentAP,
                pos: { x: beforeX, y: beforeY },
                forth: forth
            });

            await delay(250);
        }

        this.scene.events.emit("agentMoved", await this.scene.getAgent());
    }

    moveAgentTo(x: number, y: number, agent: Agent, forth: Direction | undefined): Promise<void>
    {
        return new Promise(resolve =>
        {
            this.createAfterimageTrail(agent.getSprite(), agent.x, agent.y, x, y, 0xFA58B6);
            this.scene.tweens.add({
                targets: agent,
                x, y,
                duration: 250,
                ease: 'Back.easeOut',
                onComplete: () => resolve()
            });
        });
    }

    async playAgentFire(fromX: number, fromY: number, forth: Direction | undefined, playerData: IPlayer | null): Promise<void>
    {
        this.audioManager.playAgentShoot();

        if (!playerData || !forth) return;

        const direction = (typeof forth === 'string' ? forth.toLowerCase() : forth) as Direction;

        await this.fireBullet({
            fromPos: { x: fromX, y: fromY },
            direction,
            fireRange: 3,
            targetPos: playerData.pos,
            bulletColor: 0xE63E6D,
            muzzleColor: 0xFA58B6,
            impactColor: 0xff0066,
            isPlayerShooting: false,
            onHit: async () =>
            {
                const player = this.scene.getRealPlayer();
                player.flashDamage();

                //INFO: Red screen flash
                const flash = this.scene.add.graphics();
                flash.fillStyle(0xff0000, 0.3);
                flash.fillRect(0, 0, this.scene.cameras.main.width, this.scene.cameras.main.height);
                flash.setDepth(1000);

                this.scene.tweens.add({
                    targets: flash,
                    alpha: 0,
                    duration: 300,
                    ease: 'Cubic.easeOut',
                    onComplete: () => flash.destroy()
                });

                this.scene.cameras.main.shake(200, 0.005);

                const updatedPlayer = await this.scene.getPlayer();
                this.scene.events.emit("updatePlayerStats", updatedPlayer);
            }
        });
    }

    //INFO: Unified bullet firing logic

    private async fireBullet(config:
    {
        fromPos: IPosition,
        direction: Direction,
        fireRange: number,
        targetPos: IPosition,
        bulletColor: number,
        muzzleColor: number,
        impactColor: number,
        isPlayerShooting: boolean,
        onHit?: () => void | Promise<void>
    }): Promise<void>
    {
        const { fromPos, direction, fireRange, targetPos, bulletColor, muzzleColor, impactColor, isPlayerShooting, onHit } = config;

        let toX = fromPos.x;
        let toY = fromPos.y;

        //INFO: Muzzle flash
        this.scene.createMuzzleFlash(
            fromPos.x * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2,
            fromPos.y * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2,
            direction,
            muzzleColor
        );

        //INFO: Check target hit
        const isTargetHit = this.isTargetInLine(fromPos.x, fromPos.y, direction, fireRange, targetPos);

        //INFO: Check obstacles
        const checkRange = isTargetHit ? this.getDistanceInDirection(fromPos.x, fromPos.y, targetPos.x, targetPos.y, direction) : fireRange;
        const obstacleHit = this.checkObstacleInPath(fromPos.x, fromPos.y, direction, checkRange);

        if (obstacleHit)
        {
            toX = obstacleHit.x;
            toY = obstacleHit.y;
        } else if (isTargetHit)
        {
            toX = targetPos.x;
            toY = targetPos.y;
        } else
        {
            //INFO: Fly to max range
            const delta = this.getDirectionDelta(direction);
            toX = Math.max(0, Math.min(19, fromPos.x + delta.x * fireRange));
            toY = Math.max(0, Math.min(19, fromPos.y + delta.y * fireRange));
        }

        if (fromPos.x === toX && fromPos.y === toY) return;

        //INFO: Create bullet
        const bulletContainer = this.scene.add.container(
            fromPos.x * this.scene.TILE_SIZE + this.scene.TILE_SIZE/2,
            fromPos.y * this.scene.TILE_SIZE + this.scene.TILE_SIZE/2
        );

        //INFO: Glow
        const glow = this.scene.add.graphics();
        glow.fillStyle(bulletColor, 0.2);
        glow.fillCircle(0, 0, 10);
        bulletContainer.add(glow);

        //INFO: Core
        const bullet = this.scene.add.graphics();
        bullet.fillStyle(bulletColor, 1);
        bullet.fillCircle(0, 0, 5);
        bullet.lineStyle(1, 0xffffff, 1);
        bullet.strokeCircle(0, 0, 5);
        bulletContainer.add(bullet);

        //INFO: Trail
        let trailEmitter: Phaser.GameObjects.Particles.ParticleEmitter | null = null;
        if (this.scene.textures.exists('particle'))
        {
            const trail = this.scene.add.particles(0, 0, 'particle',
            {
                follow: bulletContainer,
                speed: 0,
                scale: { start: 0.65, end: 0 },
                alpha: { start: 0.5, end: 0 },
                lifespan: 350,
                blendMode: 'ADD',
                frequency: 20,
                tint: bulletColor
            });
            trailEmitter = trail;
        }

        //INFO: Rotation
        this.scene.tweens.add({
            targets: bulletContainer,
            rotation: Math.PI * 2,
            duration: 500,
            ease: "Linear"
        });

        //INFO: Animate bullet
        await new Promise<void>(resolve =>
        {
            this.scene.tweens.add({
                targets: bulletContainer,
                x: toX * this.scene.TILE_SIZE + this.scene.TILE_SIZE/2,
                y: toY * this.scene.TILE_SIZE + this.scene.TILE_SIZE/2,
                duration: 500,
                ease: "Linear",
                onComplete: async () =>
                {
                    if (trailEmitter)
                    {
                        trailEmitter.stop();
                        this.scene.time.delayedCall(350, () => trailEmitter?.destroy());
                    }

                    this.audioManager.playImpact();
                    this.scene.createBulletImpact(
                        toX * this.scene.TILE_SIZE + this.scene.TILE_SIZE/2,
                        toY * this.scene.TILE_SIZE + this.scene.TILE_SIZE/2,
                        impactColor
                    );

                    if (isTargetHit && onHit)
                    {
                        this.scene.createDamageNumber(
                            toX * this.scene.TILE_SIZE + this.scene.TILE_SIZE/2,
                            toY * this.scene.TILE_SIZE + this.scene.TILE_SIZE/2 - 20,
                            10,
                            !isPlayerShooting
                        );
                        await onHit();
                    }

                    bulletContainer.destroy();
                    resolve();
                }
            });
        });
    }

    //INFO: Check if target is in line of fire

    private isTargetInLine(fromX: number, fromY: number, direction: Direction, fireRange: number, target: IPosition): boolean
    {
        if (fromX !== target.x && fromY !== target.y) return false;

        const checks: Record<Direction, () => boolean> = {
            [Direction.NORTH]: () => target.x === fromX && target.y < fromY && fromY - target.y <= fireRange,
            [Direction.SOUTH]: () => target.x === fromX && target.y > fromY && target.y - fromY <= fireRange,
            [Direction.WEST]: () => target.y === fromY && target.x < fromX && fromX - target.x <= fireRange,
            [Direction.EAST]: () => target.y === fromY && target.x > fromX && target.x - fromX <= fireRange
        };

        return checks[direction]?.() ?? false;
    }

    //INFO: Get direction delta for movement

    private getDirectionDelta(direction: Direction): { x: number, y: number }
    {
        const deltas: Record<Direction, { x: number, y: number }> = {
            [Direction.NORTH]: { x: 0, y: -1 },
            [Direction.SOUTH]: { x: 0, y: 1 },
            [Direction.EAST]: { x: 1, y: 0 },
            [Direction.WEST]: { x: -1, y: 0 }
        };
        return deltas[direction] || { x: 0, y: 0 };
    }

    private checkObstacleInPath(fromX: number, fromY: number, direction: Direction, fireRange: number): IPosition | null
    {
        const delta = this.getDirectionDelta(direction);

        for (let i = 1; i <= fireRange; i++)
        {
            const checkX = fromX + delta.x * i;
            const checkY = fromY + delta.y * i;

            if (checkX < 0 || checkX >= 20 || checkY < 0 || checkY >= 20) break;
            if (this.scene.isObstacle(checkX, checkY)) return { x: checkX, y: checkY };
        }

        return null;
    }

    private getDistanceInDirection(fromX: number, fromY: number, toX: number, toY: number, direction: Direction): number
    {
        const distances: Record<Direction, number> = {
            [Direction.NORTH]: fromY - toY,
            [Direction.SOUTH]: toY - fromY,
            [Direction.EAST]: toX - fromX,
            [Direction.WEST]: fromX - toX
        };
        return distances[direction] || 0;
    }

    private createAfterimageTrail(sprite: Phaser.GameObjects.Sprite, fromX: number, fromY: number, toX: number, toY: number, tintColor: number): void
    {
        const afterimageCount = 5;
        const delayBetween = 30;

        for (let i = 0; i < afterimageCount; i++)
        {
            this.scene.time.delayedCall(i * delayBetween, () =>
            {
                const t = i / (afterimageCount - 1);
                const imgX = fromX + (toX - fromX) * t;
                const imgY = fromY + (toY - fromY) * t;

                const afterimage = this.scene.add.sprite(imgX, imgY, sprite.texture.key);
                afterimage.setFrame(sprite.frame.name);
                afterimage.setScale(sprite.scaleX, sprite.scaleY);
                afterimage.setRotation(sprite.rotation);
                afterimage.setAlpha(0.85);
                afterimage.setTint(tintColor);
                afterimage.setBlendMode(Phaser.BlendModes.ADD);

                this.scene.tweens.add({
                    targets: afterimage,
                    alpha: 0,
                    scale: sprite.scaleX * 0.8,
                    duration: 300,
                    ease: 'Cubic.easeOut',
                    onComplete: () => afterimage.destroy()
                });
            });
        }
    }

    //INFO: Legacy methods for compatibility

    async isTargetInFireRange(object: IPlayer | null, target: IPosition): Promise<boolean>
    {
        if (!object) return false;
        const direction = (typeof object.forth === 'string' ? object.forth.toLowerCase() : object.forth) as Direction;
        return this.isTargetInLine(object.pos.x, object.pos.y, direction, object.fireRange, target);
    }

    async isTargetInFireRangeFromPosition(shooterX: number, shooterY: number, direction: Direction, fireRange: number, target: IPosition): Promise<boolean>
    {
        return this.isTargetInLine(shooterX, shooterY, direction, fireRange, target);
    }

    async playerEnd() {}
}
