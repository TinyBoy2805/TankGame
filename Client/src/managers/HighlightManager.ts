import type { IPosition } from "../types/generalType";
import { Direction } from "../types/generalType";
import type MainScene from "../scenes/MainScene";
import { AudioManager } from "./AudioManager";

    // ============================================
    // ===          HIGHLIGHT MANAGER           ===
    // ============================================


//INFO: Direction deltas for cleaner direction handling

const DIR_DELTA: Record<Direction, { dx: number; dy: number; rotation: number }> =
{
    [Direction.NORTH]: { dx: 0, dy: -1, rotation: -Math.PI / 2 },
    [Direction.SOUTH]: { dx: 0, dy: 1, rotation: Math.PI / 2 },
    [Direction.WEST]: { dx: -1, dy: 0, rotation: Math.PI },
    [Direction.EAST]: { dx: 1, dy: 0, rotation: 0 }
};

interface HighlightRings
{
    outer: Phaser.GameObjects.Graphics | null;
    inner: Phaser.GameObjects.Graphics | null;
    floatingIcon?: Phaser.GameObjects.Text | null;
}

export default class HighlightManager
{
    private scene: MainScene;
    private attackRangeGraphics: Phaser.GameObjects.Graphics | null = null;
    private targetHighlight: Phaser.GameObjects.Graphics | null = null;
    private directionArrows: Phaser.GameObjects.Graphics[] = [];
    private warningIndicator: Phaser.GameObjects.Container | null = null;
    private audioManager: AudioManager;

    //INFO: Fire Range Preview
    private fireRangePreviewGraphics: Phaser.GameObjects.Graphics | null = null;
    private fireRangePreviewArrows: Phaser.GameObjects.Graphics[] = [];

    //INFO: Track previous state
    private previousPlayerInRange: boolean = false;
    private previousAgentInRange: boolean = false;
    private previousPlayerPos: IPosition | null = null;
    private previousAgentPos: IPosition | null = null;

    //INFO: Store rings - unified structure
    private playerRings: HighlightRings = { outer: null, inner: null, floatingIcon: null };
    private agentRings: HighlightRings = { outer: null, inner: null };

    constructor(scene: MainScene)
    {
        this.scene = scene;
        this.audioManager = AudioManager.getInstance();
    }

    //INFO: Destroy graphics object and nullify reference

    private destroyGraphics(graphics: Phaser.GameObjects.Graphics | Phaser.GameObjects.Text | null): null
    {
        if (graphics)
        {
            graphics.destroy();
        }
        return null;
    }

    //INFO: Clear all highlights

    public clearHighlights()
    {
        this.attackRangeGraphics = this.destroyGraphics(this.attackRangeGraphics);
        this.targetHighlight = this.destroyGraphics(this.targetHighlight);

        if (this.warningIndicator)
        {
            this.warningIndicator.destroy();
            this.warningIndicator = null;
        }

        //INFO: Clean up rings
        this.playerRings.outer = this.destroyGraphics(this.playerRings.outer);
        this.playerRings.inner = this.destroyGraphics(this.playerRings.inner);
        this.playerRings.floatingIcon = this.destroyGraphics(this.playerRings.floatingIcon ?? null);
        this.agentRings.outer = this.destroyGraphics(this.agentRings.outer);
        this.agentRings.inner = this.destroyGraphics(this.agentRings.inner);

        this.directionArrows.forEach(arrow => arrow.destroy());
        this.directionArrows = [];
    }

    //INFO: Normalize direction to Direction enum

    private normalizeDirection(direction: Direction | string): Direction
    {
        return (typeof direction === 'string' ? direction.toLowerCase() : direction) as Direction;
    }

    //INFO: Check if target is in fire range based on direction

    private isTargetInRange(
        shooterPos: IPosition,
        shooterDirection: Direction | string,
        targetPos: IPosition,
        fireRange: number
    ): boolean
    {
        const direction = this.normalizeDirection(shooterDirection);
        const dx = targetPos.x - shooterPos.x;
        const dy = targetPos.y - shooterPos.y;
        const delta = DIR_DELTA[direction];

        //INFO: Check if target is in line with direction
        const inLine = delta.dx !== 0
            ? (dy === 0 && dx * delta.dx > 0 && Math.abs(dx) <= fireRange)
            : (dx === 0 && dy * delta.dy > 0 && Math.abs(dy) <= fireRange);

        if (!inLine) return false;

        //INFO: // Check if there's an obstacle blocking the path
        return !this.hasObstacleInPath(shooterPos, direction, targetPos);
    }

    //INFO: Check if there's an obstacle between shooter and target

    private hasObstacleInPath(fromPos: IPosition, direction: Direction | string, targetPos: IPosition): boolean
    {
        const dir = this.normalizeDirection(direction);
        const delta = DIR_DELTA[dir];
        const distance = Math.max(Math.abs(targetPos.x - fromPos.x), Math.abs(targetPos.y - fromPos.y));

        //INFO: Check each tile along the path
        for (let i = 1; i <= distance; i++)
        {
            const checkX = fromPos.x + delta.dx * i;
            const checkY = fromPos.y + delta.dy * i;

            //NOTE: If we reached the target, we're done
            if (checkX === targetPos.x && checkY === targetPos.y) break;

            //INFO: Check if this tile is an obstacle
            if (this.scene.isObstacle(checkX, checkY))
            {
                return true;
            }
        }

        return false;
    }

    //INFO: Get all tiles in fire range based on direction

    private getAttackRangeTiles(pos: IPosition, direction: Direction | string, fireRange: number): IPosition[]
    {
        const tiles: IPosition[] = [];
        const dir = this.normalizeDirection(direction);
        const delta = DIR_DELTA[dir];

        for (let i = 1; i <= fireRange; i++)
        {
            const tilePos = {
                x: pos.x + delta.dx * i,
                y: pos.y + delta.dy * i
            };

            // INFO: Check bounds (20x20 map)
            if (tilePos.x >= 0 && tilePos.x < 20 && tilePos.y >= 0 && tilePos.y < 20)
            {
                tiles.push(tilePos);

                //INFO: Stop if we hit an obstacle
                if (this.scene.isObstacle(tilePos.x, tilePos.y)) break;
            }
        }

        return tiles;
    }

    //INFO: Highlight attack range and target for both player and agent

    public async highlightAttackRanges()
    {
        try
        {
            const playerData = await this.scene.getPlayer();
            const agentData = await this.scene.getAgent();
            if (!playerData || !agentData) return;

            //INFO: Check ranges
            const playerInAgentRange = this.isTargetInRange(agentData.pos, agentData.forth, playerData.pos, agentData.fireRange);
            const agentInPlayerRange = this.isTargetInRange(playerData.pos, playerData.forth, agentData.pos, playerData.fireRange);

            //INFO: Check if positions changed
            const playerPosChanged = !this.previousPlayerPos ||
                this.previousPlayerPos.x !== playerData.pos.x ||
                this.previousPlayerPos.y !== playerData.pos.y;

            const agentPosChanged = !this.previousAgentPos ||
                this.previousAgentPos.x !== agentData.pos.x ||
                this.previousAgentPos.y !== agentData.pos.y;

            //INFO: Handle range state changes
            this.handleRangeTransition(playerInAgentRange, this.previousPlayerInRange, 'player');
            this.handleRangeTransition(agentInPlayerRange, this.previousAgentInRange, 'agent');

            //INFO: Clear graphics for redraw
            this.attackRangeGraphics = this.destroyGraphics(this.attackRangeGraphics);
            this.directionArrows.forEach(arrow => arrow.destroy());
            this.directionArrows = [];
            if (this.targetHighlight) this.targetHighlight.clear();

            //INFO: Recreate graphics
            this.attackRangeGraphics = this.scene.add.graphics();
            if (!this.targetHighlight) this.targetHighlight = this.scene.add.graphics();

            //INFO: Handle player in danger
            if (playerInAgentRange)
            {
                if (playerPosChanged && this.previousPlayerInRange)
                {
                    this.moveHighlightToPosition(playerData.pos, 0xff6666, this.playerRings);
                } else if (!this.previousPlayerInRange)
                {
                    this.highlightTarget(playerData.pos, 0xff6666, this.playerRings, true);
                }

                this.highlightRangeTiles(agentData.pos, agentData.forth, agentData.fireRange, 0xff6666);
                this.drawDirectionArrows(agentData.pos, agentData.forth, agentData.fireRange, 0xff6666, this.directionArrows);

                if (!this.warningIndicator) this.createWarningIndicator();
            } else if (!playerInAgentRange && this.previousPlayerInRange)
            {
                this.fadeOutHighlights(this.playerRings, true);
            }

            //INFO: Handle agent being targeted
            if (agentInPlayerRange)
            {
                if (agentPosChanged && this.previousAgentInRange)
                {
                    this.moveHighlightToPosition(agentData.pos, 0x66ff66, this.agentRings);
                } else if (!this.previousAgentInRange)
                {
                    this.highlightTarget(agentData.pos, 0x66ff66, this.agentRings, false);
                }

                this.highlightRangeTiles(playerData.pos, playerData.forth, playerData.fireRange, 0x66ff66);
                this.drawDirectionArrows(playerData.pos, playerData.forth, playerData.fireRange, 0x66ff66, this.directionArrows);
            } else if (!agentInPlayerRange && this.previousAgentInRange)
            {
                this.fadeOutHighlights(this.agentRings, false);
            }

            //INFO: Update state
            this.previousPlayerInRange = playerInAgentRange;
            this.previousAgentInRange = agentInPlayerRange;
            this.previousPlayerPos = { ...playerData.pos };
            this.previousAgentPos = { ...agentData.pos };

        } catch (error)
        {
            console.error("Error highlighting attack ranges:", error);
        }
    }

    //INFO: Handle range state transitions (entering/leaving)

    private handleRangeTransition(inRange: boolean, wasInRange: boolean, type: 'player' | 'agent')
    {
        if (inRange && !wasInRange)
        {
            if (type === 'player')
            {
                this.createScreenFlash(0xff6666);
            }
        }
    }

    //INFO: Create segmented ring with brackets

    private createSegmentedRing(pixelX: number, pixelY: number, color: number, duration: number): Phaser.GameObjects.Graphics
    {
        const ring = this.scene.add.graphics();
        ring.setPosition(pixelX, pixelY);

        //INFO: Segmented outer ring (8 segments)
        const outerRadius = this.scene.TILE_SIZE * 0.95;
        const segments = 8;
        const segmentAngle = (Math.PI * 2) / segments;
        const gapAngle = segmentAngle * 0.2;

        ring.lineStyle(3, color, 0.7);
        for (let i = 0; i < segments; i++)
        {
            const startAngle = i * segmentAngle + gapAngle / 2;
            const endAngle = startAngle + segmentAngle - gapAngle;
            ring.beginPath();
            ring.arc(0, 0, outerRadius, startAngle, endAngle);
            ring.strokePath();
        }

        //INFO: Corner brackets
        const bracketSize = 8;
        ring.lineStyle(3, color, 0.8);
        const positions = [
            [-outerRadius - 5, -outerRadius - 5],
            [outerRadius + 5, -outerRadius - 5],
            [-outerRadius - 5, outerRadius + 5],
            [outerRadius + 5, outerRadius + 5]
        ];

        positions.forEach(([x, y]) =>
        {
            const xDir = x > 0 ? -1 : 1;
            const yDir = y > 0 ? -1 : 1;
            ring.lineBetween(x, y, x + xDir * bracketSize, y);
            ring.lineBetween(x, y, x, y + yDir * bracketSize);
        });

        //INFO: Rotate
        this.scene.tweens.add({
            targets: ring,
            rotation: Math.PI * 2,
            duration,
            repeat: -1,
            ease: 'Linear'
        });

        return ring;
    }

    //INFO: Create inner ring with cardinal dots

    private createInnerRing(pixelX: number, pixelY: number, color: number): Phaser.GameObjects.Graphics
    {
        const ring = this.scene.add.graphics();
        ring.setPosition(pixelX, pixelY);

        const innerRadius = this.scene.TILE_SIZE * 0.6;
        ring.lineStyle(2, color, 0.6);
        ring.strokeCircle(0, 0, innerRadius);

        //INFO: Add 4 dots at cardinal points
        const dotRadius = 3;
        ring.fillStyle(color, 0.8);
        ring.fillCircle(0, -innerRadius, dotRadius);
        ring.fillCircle(innerRadius, 0, dotRadius);
        ring.fillCircle(0, innerRadius, dotRadius);
        ring.fillCircle(-innerRadius, 0, dotRadius);

        this.scene.tweens.add({
            targets: ring,
            rotation: -Math.PI * 2,
            duration: 3000,
            repeat: -1,
            ease: 'Linear'
        });

        return ring;
    }

    //INFO: Draw core glow effect

    private drawCoreGlow(pixelX: number, pixelY: number, color: number)
    {
        if (!this.targetHighlight) return;

        this.targetHighlight.clear();

        //INFO: Outer glow
        this.targetHighlight.lineStyle(4, color, 0.3);
        this.targetHighlight.strokeCircle(pixelX, pixelY, this.scene.TILE_SIZE * 0.75);

        //INFO: Main ring
        this.targetHighlight.lineStyle(2, color, 0.7);
        this.targetHighlight.strokeCircle(pixelX, pixelY, this.scene.TILE_SIZE * 0.7);

        //INFO: Inner fill
        this.targetHighlight.fillStyle(color, 0.08);
        this.targetHighlight.fillCircle(pixelX, pixelY, this.scene.TILE_SIZE * 0.65);

        //INFO: Center dot
        this.targetHighlight.fillStyle(color, 0.5);
        this.targetHighlight.fillCircle(pixelX, pixelY, 3);

        //INFO: Pulsing animation
        this.scene.tweens.add({
            targets: this.targetHighlight,
            alpha: 0.8,
            duration: 1200,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    //INFO: Highlight the target character with lock-on effect

    private highlightTarget(targetPos: IPosition, color: number, rings: HighlightRings, showIcon: boolean)
    {
        const pixelX = targetPos.x * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2;
        const pixelY = targetPos.y * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2;

        //INFO: Create rings
        rings.outer = this.createSegmentedRing(pixelX, pixelY, color, 4000);
        rings.inner = this.createInnerRing(pixelX, pixelY, color);

        //INFO: Core glow
        this.drawCoreGlow(pixelX, pixelY, color);

        //INFO: Floating icon for danger only
        if (showIcon)
        {
            this.createFloatingIcon(pixelX, pixelY - this.scene.TILE_SIZE * 1.2, '!', color, rings);
        }
    }

    //INFO: Move highlight to new position smoothly

    private moveHighlightToPosition(targetPos: IPosition, color: number, rings: HighlightRings)
    {
        const pixelX = targetPos.x * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2;
        const pixelY = targetPos.y * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2;

        //INFO: Animate rings
        [rings.outer, rings.inner].forEach(ring =>
        {
            if (ring)
            {
                this.scene.tweens.add({
                    targets: ring,
                    x: pixelX,
                    y: pixelY,
                    duration: 200,
                    ease: 'Cubic.easeOut'
                });
            }
        });

        //INFO: Move floating icon
        if (rings.floatingIcon)
        {
            this.scene.tweens.add({
                targets: rings.floatingIcon,
                x: pixelX,
                y: pixelY - this.scene.TILE_SIZE * 1.2,
                duration: 200,
                ease: 'Cubic.easeOut'
            });
        }

        //INFO: Redraw core glow
        this.drawCoreGlow(pixelX, pixelY, color);
    }

    //INFO: Fade out highlights when leaving range

    private fadeOutHighlights(rings: HighlightRings, includeWarning: boolean)
    {
        const fadeTarget = (target: any, callback?: () => void) =>
        {
            if (!target) return;
            this.scene.tweens.add({
                targets: target,
                alpha: 0,
                duration: 300,
                ease: 'Cubic.easeOut',
                onComplete: () =>
                {
                    target.destroy();
                    if (callback) callback();
                }
            });
        };

        fadeTarget(rings.outer, () => rings.outer = null);
        fadeTarget(rings.inner, () => rings.inner = null);
        fadeTarget(rings.floatingIcon, () => rings.floatingIcon = null);

        if (this.targetHighlight) this.targetHighlight.clear();

        if (includeWarning && this.warningIndicator)
        {
            this.scene.tweens.add({
                targets: this.warningIndicator,
                alpha: 0,
                scale: 0,
                duration: 300,
                ease: 'Back.easeIn',
                onComplete: () =>
                {
                    if (this.warningIndicator)
                    {
                        this.warningIndicator.destroy();
                        this.warningIndicator = null;
                    }
                }
            });
        }
    }

    //INFO: Highlight attack range tiles

    private highlightRangeTiles(pos: IPosition, direction: Direction | string, fireRange: number, color: number)
    {
        const tiles = this.getAttackRangeTiles(pos, direction, fireRange);
        if (!this.attackRangeGraphics) return;

        tiles.forEach((tile, index) =>
        {
            const pixelX = tile.x * this.scene.TILE_SIZE;
            const pixelY = tile.y * this.scene.TILE_SIZE;
            const alpha = 0.12 - (index * 0.02);

            //INFO: Subtle tint
            this.attackRangeGraphics!.fillStyle(color, alpha);
            this.attackRangeGraphics!.fillRect(pixelX + 1, pixelY + 1, this.scene.TILE_SIZE - 2, this.scene.TILE_SIZE - 2);

            //INFO: Thin border
            this.attackRangeGraphics!.lineStyle(1, color, alpha + 0.1);
            this.attackRangeGraphics!.strokeRect(pixelX + 1, pixelY + 1, this.scene.TILE_SIZE - 2, this.scene.TILE_SIZE - 2);
        });

        //INFO: Pulsing animation
        this.scene.tweens.add({
            targets: this.attackRangeGraphics,
            alpha: 0.5,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    //INFO: Draw directional arrows showing attack direction

    private drawDirectionArrows(
        pos: IPosition,
        direction: Direction | string,
        fireRange: number,
        color: number,
        arrowArray: Phaser.GameObjects.Graphics[]
    )
    {
        const dir = this.normalizeDirection(direction);
        const delta = DIR_DELTA[dir];

        for (let i = 1; i <= fireRange; i++)
        {
            const arrow = this.scene.add.graphics();
            const arrowX = (pos.x + delta.dx * i) * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2;
            const arrowY = (pos.y + delta.dy * i) * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2;

            //INFO: Draw arrow
            arrow.lineStyle(2, color, 0.4 - (i * 0.08));
            arrow.beginPath();
            arrow.moveTo(-6, 0);
            arrow.lineTo(0, 0);
            arrow.lineTo(-3, -3);
            arrow.moveTo(0, 0);
            arrow.lineTo(-3, 3);
            arrow.strokePath();

            arrow.setPosition(arrowX, arrowY);
            arrow.setRotation(delta.rotation);

            //INFO: Animate
            this.scene.tweens.add({
                targets: arrow,
                alpha: 0.2,
                duration: 1000 + (i * 200),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: i * 100
            });

            arrowArray.push(arrow);
        }
    }

    //INFO: Create floating icon above target

    private createFloatingIcon(x: number, y: number, icon: string, color: number, rings: HighlightRings)
    {
        if (rings.floatingIcon) rings.floatingIcon.destroy();

        rings.floatingIcon = this.scene.add.text(x, y, icon,
        {
            fontSize: '16px',
            color: '#' + color.toString(16).padStart(6, '0'),
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5);

        //INFO: Float animation
        this.scene.tweens.add({
            targets: rings.floatingIcon,
            y: y - 8,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    //INFO: Create corner warning indicator

    private createWarningIndicator()
    {
        const warningX = this.scene.cameras.main.width - 60;
        const warningY = 60;

        this.warningIndicator = this.scene.add.container(warningX, warningY);

        //INFO: Warning circle
        const circle = this.scene.add.graphics();
        circle.lineStyle(3, 0xff6666, 0.8);
        circle.strokeCircle(0, 0, 20);
        circle.fillStyle(0xff6666, 0.2);
        circle.fillCircle(0, 0, 20);

        //INFO: Exclamation mark
        const exclamation = this.scene.add.text(0, 0, '!',
        {
            fontSize: '24px',
            color: '#ff6666',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.warningIndicator.add([circle, exclamation]);

        //INFO: Pulse animation
        this.scene.tweens.add({
            targets: this.warningIndicator,
            scale: 1.2,
            duration: 600,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    //INFO: Create subtle screen flash effect

    private createScreenFlash(color: number)
    {
        const flash = this.scene.add.graphics();
        flash.fillStyle(color, 0.15);
        flash.fillRect(0, 0, this.scene.cameras.main.width, this.scene.cameras.main.height);
        flash.setDepth(1000);

        this.scene.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 300,
            ease: 'Cubic.easeOut',
            onComplete: () => flash.destroy()
        });

        //INFO: Subtle camera shake
        this.scene.cameras.main.shake(150, 0.002);
    }

    //INFO: Show fire range preview when hovering ATK button

    public async showFireRangePreview()
    {
        try
        {
            const playerData = await this.scene.getPlayer();
            if (!playerData) return;

            this.hideFireRangePreview();

            this.fireRangePreviewGraphics = this.scene.add.graphics();
            const previewColor = 0x7132CA; //NOTE: Purple for player

            const tiles = this.getAttackRangeTiles(playerData.pos, playerData.forth, playerData.fireRange);

            //INFO: Draw tiles
            tiles.forEach((tile, index) =>
            {
                const pixelX = tile.x * this.scene.TILE_SIZE;
                const pixelY = tile.y * this.scene.TILE_SIZE;
                const alpha = 0.5 - (index * 0.05);

                this.fireRangePreviewGraphics!.fillStyle(previewColor, alpha);
                this.fireRangePreviewGraphics!.fillRect(pixelX + 2, pixelY + 2, this.scene.TILE_SIZE - 4, this.scene.TILE_SIZE - 4);

                this.fireRangePreviewGraphics!.lineStyle(3, previewColor, alpha + 0.3);
                this.fireRangePreviewGraphics!.strokeRect(pixelX + 2, pixelY + 2, this.scene.TILE_SIZE - 4, this.scene.TILE_SIZE - 4);
            });

            //INFO: Pulsing animation
            this.scene.tweens.add({
                targets: this.fireRangePreviewGraphics,
                alpha: 0.7,
                duration: 1000,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });

            //INFO: Draw arrows
            this.drawDirectionArrows(playerData.pos, playerData.forth, playerData.fireRange, previewColor, this.fireRangePreviewArrows);

        } catch (error)
        {
            console.error("Error showing fire range preview:", error);
        }
    }

    //INFO: Hide fire range preview

    public hideFireRangePreview()
    {
        this.fireRangePreviewGraphics = this.destroyGraphics(this.fireRangePreviewGraphics);
        this.fireRangePreviewArrows.forEach(arrow => arrow.destroy());
        this.fireRangePreviewArrows = [];
    }


    //INFO: Cleanup method

    public destroy()
    {
        this.playerRings.outer = this.destroyGraphics(this.playerRings.outer);
        this.playerRings.inner = this.destroyGraphics(this.playerRings.inner);
        this.playerRings.floatingIcon = this.destroyGraphics(this.playerRings.floatingIcon ?? null);
        this.agentRings.outer = this.destroyGraphics(this.agentRings.outer);
        this.agentRings.inner = this.destroyGraphics(this.agentRings.inner);
        this.clearHighlights();
    }
}
