import type { IPosition } from "../types/generalType";
import { Direction } from "../types/generalType";
import type MainScene from "../scenes/MainScene";
import { AudioManager } from "./AudioManager";

export default class HighlightManager {
    private scene: MainScene;
    private attackRangeGraphics: Phaser.GameObjects.Graphics | null = null;
    private targetHighlight: Phaser.GameObjects.Graphics | null = null;
    private directionArrows: Phaser.GameObjects.Graphics[] = [];
    private warningIndicator: Phaser.GameObjects.Container | null = null;
    private audioManager: AudioManager;
    
    // Fire Range Preview (separate from attack range)
    private fireRangePreviewGraphics: Phaser.GameObjects.Graphics | null = null;
    private fireRangePreviewArrows: Phaser.GameObjects.Graphics[] = [];
    
    // Track previous state for sound effects and smooth transitions
    private previousPlayerInRange: boolean = false;
    private previousAgentInRange: boolean = false;
    private previousPlayerPos: IPosition | null = null;
    private previousAgentPos: IPosition | null = null;
    
    // Store rotating rings and floating icons - SEPARATE for player and agent
    private playerOuterRing: Phaser.GameObjects.Graphics | null = null;
    private playerInnerRing: Phaser.GameObjects.Graphics | null = null;
    private playerFloatingIcon: Phaser.GameObjects.Text | null = null;
    
    private agentOuterRing: Phaser.GameObjects.Graphics | null = null;
    private agentInnerRing: Phaser.GameObjects.Graphics | null = null;

    constructor(scene: MainScene) {
        this.scene = scene;
        this.audioManager = AudioManager.getInstance();
    }

    /**
     * Clear all highlights
     */
    public clearHighlights() {
        if (this.attackRangeGraphics) {
            this.attackRangeGraphics.destroy();
            this.attackRangeGraphics = null;
        }
        if (this.targetHighlight) {
            this.targetHighlight.destroy();
            this.targetHighlight = null;
        }
        if (this.warningIndicator) {
            this.warningIndicator.destroy();
            this.warningIndicator = null;
        }
        // Clean up player highlights
        if (this.playerOuterRing) {
            this.playerOuterRing.destroy();
            this.playerOuterRing = null;
        }
        if (this.playerInnerRing) {
            this.playerInnerRing.destroy();
            this.playerInnerRing = null;
        }
        if (this.playerFloatingIcon) {
            this.playerFloatingIcon.destroy();
            this.playerFloatingIcon = null;
        }
        // Clean up agent highlights
        if (this.agentOuterRing) {
            this.agentOuterRing.destroy();
            this.agentOuterRing = null;
        }
        if (this.agentInnerRing) {
            this.agentInnerRing.destroy();
            this.agentInnerRing = null;
        }
        this.directionArrows.forEach(arrow => arrow.destroy());
        this.directionArrows = [];
    }

    /**
     * Check if target is in fire range based on direction
     * Also checks if there's an obstacle blocking the line of sight
     */
    private isTargetInRange(
        shooterPos: IPosition,
        shooterDirection: Direction | string,
        targetPos: IPosition,
        fireRange: number
    ): boolean {
        const direction = (typeof shooterDirection === 'string' 
            ? shooterDirection.toLowerCase() 
            : shooterDirection) as Direction;

        const dx = targetPos.x - shooterPos.x;
        const dy = targetPos.y - shooterPos.y;

        let inRange = false;

        switch (direction) {
            case Direction.NORTH:
                inRange = dx === 0 && dy < 0 && Math.abs(dy) <= fireRange;
                break;
            case Direction.SOUTH:
                inRange = dx === 0 && dy > 0 && Math.abs(dy) <= fireRange;
                break;
            case Direction.WEST:
                inRange = dy === 0 && dx < 0 && Math.abs(dx) <= fireRange;
                break;
            case Direction.EAST:
                inRange = dy === 0 && dx > 0 && Math.abs(dx) <= fireRange;
                break;
            default:
                return false;
        }

        // If not in range, return false
        if (!inRange) return false;

        // Check if there's an obstacle blocking the path
        return !this.hasObstacleInPath(shooterPos, direction, targetPos);
    }

    /**
     * Check if there's an obstacle between shooter and target
     */
    private hasObstacleInPath(
        fromPos: IPosition,
        direction: Direction | string,
        targetPos: IPosition
    ): boolean {
        const dir = (typeof direction === 'string' ? direction.toLowerCase() : direction) as Direction;
        
        // Calculate distance to target
        const distance = Math.max(Math.abs(targetPos.x - fromPos.x), Math.abs(targetPos.y - fromPos.y));
        
        // Check each tile along the path (not including shooter position, but including target)
        for (let i = 1; i <= distance; i++) {
            let checkX = fromPos.x;
            let checkY = fromPos.y;
            
            switch (dir) {
                case Direction.NORTH:
                    checkY = fromPos.y - i;
                    break;
                case Direction.SOUTH:
                    checkY = fromPos.y + i;
                    break;
                case Direction.EAST:
                    checkX = fromPos.x + i;
                    break;
                case Direction.WEST:
                    checkX = fromPos.x - i;
                    break;
            }
            
            // If we reached the target, we're done checking
            if (checkX === targetPos.x && checkY === targetPos.y) {
                break;
            }
            
            // Check if this tile is an obstacle
            if (this.scene.isObstacle(checkX, checkY)) {
                console.log("Obstacle blocking line of sight at:", checkX, checkY);
                return true; // Obstacle found
            }
        }
        
        return false; // No obstacle in path
    }

    /**
     * Get all tiles in fire range based on direction
     * Stops at obstacles (doesn't show tiles beyond obstacles)
     */
    private getAttackRangeTiles(
        pos: IPosition,
        direction: Direction | string,
        fireRange: number
    ): IPosition[] {
        const tiles: IPosition[] = [];
        const dir = (typeof direction === 'string' 
            ? direction.toLowerCase() 
            : direction) as Direction;

        for (let i = 1; i <= fireRange; i++) {
            let tilePos: IPosition;
            
            switch (dir) {
                case Direction.NORTH:
                    tilePos = { x: pos.x, y: pos.y - i };
                    break;
                case Direction.SOUTH:
                    tilePos = { x: pos.x, y: pos.y + i };
                    break;
                case Direction.WEST:
                    tilePos = { x: pos.x - i, y: pos.y };
                    break;
                case Direction.EAST:
                    tilePos = { x: pos.x + i, y: pos.y };
                    break;
                default:
                    continue;
            }

            // Check bounds (20x20 map)
            if (tilePos.x >= 0 && tilePos.x < 20 && tilePos.y >= 0 && tilePos.y < 20) {
                tiles.push(tilePos);
                
                // Stop if we hit an obstacle - don't show tiles beyond it
                if (this.scene.isObstacle(tilePos.x, tilePos.y)) {
                    break;
                }
            }
        }

        return tiles;
    }

    /**
     * Highlight attack range and target for both player and agent
     */
    public async highlightAttackRanges() {
        try {
            const playerData = await this.scene.getPlayer();
            const agentData = await this.scene.getAgent();

            if (!playerData || !agentData) return;

            // Check if player is in agent's fire range
            const playerInAgentRange = this.isTargetInRange(
                agentData.pos,
                agentData.forth,
                playerData.pos,
                agentData.fireRange
            );

            // Check if agent is in player's fire range
            const agentInPlayerRange = this.isTargetInRange(
                playerData.pos,
                playerData.forth,
                agentData.pos,
                playerData.fireRange
            );

            // Check if positions changed
            const playerPosChanged = !this.previousPlayerPos || 
                this.previousPlayerPos.x !== playerData.pos.x || 
                this.previousPlayerPos.y !== playerData.pos.y;
            
            const agentPosChanged = !this.previousAgentPos || 
                this.previousAgentPos.x !== agentData.pos.x || 
                this.previousAgentPos.y !== agentData.pos.y;

            // Play sound effects when entering/leaving range
            if (playerInAgentRange && !this.previousPlayerInRange) {
                // Player just entered danger zone
                this.playWarningSound();
                this.createScreenFlash(0xff6666);
            } else if (!playerInAgentRange && this.previousPlayerInRange) {
                // Player just left danger zone - fade out effects
                this.fadeOutPlayerHighlights();
            }

            if (agentInPlayerRange && !this.previousAgentInRange) {
                // Agent just entered target lock
                this.playTargetLockSound();
            } else if (!agentInPlayerRange && this.previousAgentInRange) {
                // Agent just left target lock - fade out effects
                this.fadeOutAgentHighlights();
            }

            // Clear only what needs to be redrawn (range tiles and arrows)
            if (this.attackRangeGraphics) {
                this.attackRangeGraphics.destroy();
                this.attackRangeGraphics = null;
            }
            this.directionArrows.forEach(arrow => arrow.destroy());
            this.directionArrows = [];

            // Clear targetHighlight graphics to prevent overlapping
            if (this.targetHighlight) {
                this.targetHighlight.clear();
            }

            // Recreate graphics for range tiles
            this.attackRangeGraphics = this.scene.add.graphics();
            if (!this.targetHighlight) {
                this.targetHighlight = this.scene.add.graphics();
            }

            // Handle player in danger
            if (playerInAgentRange) {
                // If player moved but still in range - animate movement
                if (playerPosChanged && this.previousPlayerInRange) {
                    this.moveHighlightToPosition(playerData.pos, 0xff6666, 'danger');
                } else if (!this.previousPlayerInRange) {
                    // Just entered range - create new highlights
                    this.highlightTarget(playerData.pos, 0xff6666, 'danger');
                }
                
                // Always redraw range tiles and arrows
                this.highlightRangeTiles(agentData.pos, agentData.forth, agentData.fireRange, 0xff6666);
                this.drawDirectionArrows(agentData.pos, agentData.forth, agentData.fireRange, 0xff6666);
                
                if (!this.warningIndicator) {
                    this.createWarningIndicator();
                }
            } else if (!playerInAgentRange && this.previousPlayerInRange) {
                // Player just left range - make sure fadeout was called
                this.fadeOutPlayerHighlights();
            }

            // Handle agent being targeted
            if (agentInPlayerRange) {
                // If agent moved but still in range - animate movement
                if (agentPosChanged && this.previousAgentInRange) {
                    this.moveHighlightToPosition(agentData.pos, 0x66ff66, 'target');
                } else if (!this.previousAgentInRange) {
                    // Just entered range - create new highlights
                    this.highlightTarget(agentData.pos, 0x66ff66, 'target');
                }
                
                // Always redraw range tiles and arrows
                this.highlightRangeTiles(playerData.pos, playerData.forth, playerData.fireRange, 0x66ff66);
                this.drawDirectionArrows(playerData.pos, playerData.forth, playerData.fireRange, 0x66ff66);
            } else if (!agentInPlayerRange && this.previousAgentInRange) {
                // Agent just left range - make sure fadeout was called
                this.fadeOutAgentHighlights();
            }

            // Update previous state
            this.previousPlayerInRange = playerInAgentRange;
            this.previousAgentInRange = agentInPlayerRange;
            this.previousPlayerPos = { ...playerData.pos };
            this.previousAgentPos = { ...agentData.pos };

        } catch (error) {
            console.error("Error highlighting attack ranges:", error);
        }
    }

    /**
     * Highlight the target character with polished lock-on effect
     */
    private highlightTarget(targetPos: IPosition, color: number, type: 'danger' | 'target') {
        const pixelX = targetPos.x * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2;
        const pixelY = targetPos.y * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2;

        if (!this.targetHighlight) return;

        if (type === 'danger') {
            // PLAYER target lock - Outer segmented ring
            this.playerOuterRing = this.scene.add.graphics();
            this.playerOuterRing.setPosition(pixelX, pixelY);
            
            // Draw segmented outer ring (8 segments)
            const outerRadius = this.scene.TILE_SIZE * 0.95;
            const segments = 8;
            const segmentAngle = (Math.PI * 2) / segments;
            const gapAngle = segmentAngle * 0.2;
            
            this.playerOuterRing.lineStyle(3, color, 0.7);
            for (let i = 0; i < segments; i++) {
                const startAngle = i * segmentAngle + gapAngle / 2;
                const endAngle = startAngle + segmentAngle - gapAngle;
                this.playerOuterRing.beginPath();
                this.playerOuterRing.arc(0, 0, outerRadius, startAngle, endAngle);
                this.playerOuterRing.strokePath();
            }
            
            // Add corner brackets
            const bracketSize = 8;
            this.playerOuterRing.lineStyle(3, color, 0.8);
            // Top-left bracket
            this.playerOuterRing.lineBetween(-outerRadius - 5, -outerRadius - 5, -outerRadius - 5 + bracketSize, -outerRadius - 5);
            this.playerOuterRing.lineBetween(-outerRadius - 5, -outerRadius - 5, -outerRadius - 5, -outerRadius - 5 + bracketSize);
            // Top-right bracket
            this.playerOuterRing.lineBetween(outerRadius + 5, -outerRadius - 5, outerRadius + 5 - bracketSize, -outerRadius - 5);
            this.playerOuterRing.lineBetween(outerRadius + 5, -outerRadius - 5, outerRadius + 5, -outerRadius - 5 + bracketSize);
            // Bottom-left bracket
            this.playerOuterRing.lineBetween(-outerRadius - 5, outerRadius + 5, -outerRadius - 5 + bracketSize, outerRadius + 5);
            this.playerOuterRing.lineBetween(-outerRadius - 5, outerRadius + 5, -outerRadius - 5, outerRadius + 5 - bracketSize);
            // Bottom-right bracket
            this.playerOuterRing.lineBetween(outerRadius + 5, outerRadius + 5, outerRadius + 5 - bracketSize, outerRadius + 5);
            this.playerOuterRing.lineBetween(outerRadius + 5, outerRadius + 5, outerRadius + 5, outerRadius + 5 - bracketSize);
            
            // Rotate outer ring
            this.scene.tweens.add({
                targets: this.playerOuterRing,
                rotation: Math.PI * 2,
                duration: 4000,
                repeat: -1,
                ease: 'Linear'
            });

            // PLAYER Inner crosshair ring with dots
            this.playerInnerRing = this.scene.add.graphics();
            this.playerInnerRing.setPosition(pixelX, pixelY);
            
            const innerRadius = this.scene.TILE_SIZE * 0.6;
            this.playerInnerRing.lineStyle(2, color, 0.6);
            this.playerInnerRing.strokeCircle(0, 0, innerRadius);
            
            // Add 4 dots at cardinal points
            const dotRadius = 3;
            this.playerInnerRing.fillStyle(color, 0.8);
            this.playerInnerRing.fillCircle(0, -innerRadius, dotRadius);
            this.playerInnerRing.fillCircle(innerRadius, 0, dotRadius);
            this.playerInnerRing.fillCircle(0, innerRadius, dotRadius);
            this.playerInnerRing.fillCircle(-innerRadius, 0, dotRadius);
            
            this.scene.tweens.add({
                targets: this.playerInnerRing,
                rotation: -Math.PI * 2,
                duration: 3000,
                repeat: -1,
                ease: 'Linear'
            });
        } else {
            // AGENT target lock - Outer segmented ring
            this.agentOuterRing = this.scene.add.graphics();
            this.agentOuterRing.setPosition(pixelX, pixelY);
            
            // Draw segmented outer ring (8 segments)
            const outerRadius = this.scene.TILE_SIZE * 0.95;
            const segments = 8;
            const segmentAngle = (Math.PI * 2) / segments;
            const gapAngle = segmentAngle * 0.2;
            
            this.agentOuterRing.lineStyle(3, color, 0.7);
            for (let i = 0; i < segments; i++) {
                const startAngle = i * segmentAngle + gapAngle / 2;
                const endAngle = startAngle + segmentAngle - gapAngle;
                this.agentOuterRing.beginPath();
                this.agentOuterRing.arc(0, 0, outerRadius, startAngle, endAngle);
                this.agentOuterRing.strokePath();
            }
            
            // Add corner brackets
            const bracketSize = 8;
            this.agentOuterRing.lineStyle(3, color, 0.8);
            // Top-left bracket
            this.agentOuterRing.lineBetween(-outerRadius - 5, -outerRadius - 5, -outerRadius - 5 + bracketSize, -outerRadius - 5);
            this.agentOuterRing.lineBetween(-outerRadius - 5, -outerRadius - 5, -outerRadius - 5, -outerRadius - 5 + bracketSize);
            // Top-right bracket
            this.agentOuterRing.lineBetween(outerRadius + 5, -outerRadius - 5, outerRadius + 5 - bracketSize, -outerRadius - 5);
            this.agentOuterRing.lineBetween(outerRadius + 5, -outerRadius - 5, outerRadius + 5, -outerRadius - 5 + bracketSize);
            // Bottom-left bracket
            this.agentOuterRing.lineBetween(-outerRadius - 5, outerRadius + 5, -outerRadius - 5 + bracketSize, outerRadius + 5);
            this.agentOuterRing.lineBetween(-outerRadius - 5, outerRadius + 5, -outerRadius - 5, outerRadius + 5 - bracketSize);
            // Bottom-right bracket
            this.agentOuterRing.lineBetween(outerRadius + 5, outerRadius + 5, outerRadius + 5 - bracketSize, outerRadius + 5);
            this.agentOuterRing.lineBetween(outerRadius + 5, outerRadius + 5, outerRadius + 5, outerRadius + 5 - bracketSize);
            
            // Rotate outer ring
            this.scene.tweens.add({
                targets: this.agentOuterRing,
                rotation: Math.PI * 2,
                duration: 4000,
                repeat: -1,
                ease: 'Linear'
            });

            // AGENT Inner crosshair ring with dots
            this.agentInnerRing = this.scene.add.graphics();
            this.agentInnerRing.setPosition(pixelX, pixelY);
            
            const innerRadius = this.scene.TILE_SIZE * 0.6;
            this.agentInnerRing.lineStyle(2, color, 0.6);
            this.agentInnerRing.strokeCircle(0, 0, innerRadius);
            
            // Add 4 dots at cardinal points
            const dotRadius = 3;
            this.agentInnerRing.fillStyle(color, 0.8);
            this.agentInnerRing.fillCircle(0, -innerRadius, dotRadius);
            this.agentInnerRing.fillCircle(innerRadius, 0, dotRadius);
            this.agentInnerRing.fillCircle(0, innerRadius, dotRadius);
            this.agentInnerRing.fillCircle(-innerRadius, 0, dotRadius);
            
            this.scene.tweens.add({
                targets: this.agentInnerRing,
                rotation: -Math.PI * 2,
                duration: 3000,
                repeat: -1,
                ease: 'Linear'
            });
        }

        // Core glow with improved styling
        this.targetHighlight.clear();
        
        // Outer glow
        this.targetHighlight.lineStyle(4, color, 0.3);
        this.targetHighlight.strokeCircle(pixelX, pixelY, this.scene.TILE_SIZE * 0.75);
        
        // Main ring
        this.targetHighlight.lineStyle(2, color, 0.7);
        this.targetHighlight.strokeCircle(pixelX, pixelY, this.scene.TILE_SIZE * 0.7);
        
        // Inner subtle fill with gradient effect
        this.targetHighlight.fillStyle(color, 0.08);
        this.targetHighlight.fillCircle(pixelX, pixelY, this.scene.TILE_SIZE * 0.65);
        
        // Center dot
        this.targetHighlight.fillStyle(color, 0.5);
        this.targetHighlight.fillCircle(pixelX, pixelY, 3);

        // Pulsing animation with scale
        this.scene.tweens.add({
            targets: this.targetHighlight,
            alpha: 0.8,
            duration: 1200,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Floating indicator above target (only for player in danger)
        if (type === 'danger') {
            this.createFloatingIcon(pixelX, pixelY - this.scene.TILE_SIZE * 1.2, '!', color);
        }
    }

    /**
     * Move highlight to new position smoothly
     */
    private moveHighlightToPosition(targetPos: IPosition, color: number, type: 'danger' | 'target') {
        const pixelX = targetPos.x * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2;
        const pixelY = targetPos.y * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2;

        if (type === 'danger') {
            // Animate player's outer ring movement
            if (this.playerOuterRing) {
                this.scene.tweens.add({
                    targets: this.playerOuterRing,
                    x: pixelX,
                    y: pixelY,
                    duration: 200,
                    ease: 'Cubic.easeOut'
                });
            }

            // Animate player's inner ring movement
            if (this.playerInnerRing) {
                this.scene.tweens.add({
                    targets: this.playerInnerRing,
                    x: pixelX,
                    y: pixelY,
                    duration: 200,
                    ease: 'Cubic.easeOut'
                });
            }

            // Move player's floating icon
            if (this.playerFloatingIcon) {
                this.scene.tweens.add({
                    targets: this.playerFloatingIcon,
                    x: pixelX,
                    y: pixelY - this.scene.TILE_SIZE * 1.2,
                    duration: 200,
                    ease: 'Cubic.easeOut'
                });
            }
        } else {
            // Animate agent's outer ring movement
            if (this.agentOuterRing) {
                this.scene.tweens.add({
                    targets: this.agentOuterRing,
                    x: pixelX,
                    y: pixelY,
                    duration: 200,
                    ease: 'Cubic.easeOut'
                });
            }

            // Animate agent's inner ring movement
            if (this.agentInnerRing) {
                this.scene.tweens.add({
                    targets: this.agentInnerRing,
                    x: pixelX,
                    y: pixelY,
                    duration: 200,
                    ease: 'Cubic.easeOut'
                });
            }
        }

        // Redraw core glow at new position with improved styling
        if (this.targetHighlight) {
            this.targetHighlight.clear();
            
            // Outer glow
            this.targetHighlight.lineStyle(4, color, 0.3);
            this.targetHighlight.strokeCircle(pixelX, pixelY, this.scene.TILE_SIZE * 0.75);
            
            // Main ring
            this.targetHighlight.lineStyle(2, color, 0.7);
            this.targetHighlight.strokeCircle(pixelX, pixelY, this.scene.TILE_SIZE * 0.7);
            
            // Inner subtle fill
            this.targetHighlight.fillStyle(color, 0.08);
            this.targetHighlight.fillCircle(pixelX, pixelY, this.scene.TILE_SIZE * 0.65);
            
            // Center dot
            this.targetHighlight.fillStyle(color, 0.5);
            this.targetHighlight.fillCircle(pixelX, pixelY, 3);
        }
    }

    /**
     * Fade out player highlights when leaving danger zone
     */
    private fadeOutPlayerHighlights() {
        console.log("Fading out player highlights");
        
        if (this.playerOuterRing) {
            this.scene.tweens.add({
                targets: this.playerOuterRing,
                alpha: 0,
                duration: 300,
                ease: 'Cubic.easeOut',
                onComplete: () => {
                    if (this.playerOuterRing) {
                        this.playerOuterRing.destroy();
                        this.playerOuterRing = null;
                    }
                }
            });
        }

        if (this.playerInnerRing) {
            this.scene.tweens.add({
                targets: this.playerInnerRing,
                alpha: 0,
                duration: 300,
                ease: 'Cubic.easeOut',
                onComplete: () => {
                    if (this.playerInnerRing) {
                        this.playerInnerRing.destroy();
                        this.playerInnerRing = null;
                    }
                }
            });
        }

        if (this.playerFloatingIcon) {
            this.scene.tweens.add({
                targets: this.playerFloatingIcon,
                alpha: 0,
                duration: 300,
                ease: 'Cubic.easeOut',
                onComplete: () => {
                    if (this.playerFloatingIcon) {
                        this.playerFloatingIcon.destroy();
                        this.playerFloatingIcon = null;
                    }
                }
            });
        }

        if (this.targetHighlight) {
            this.targetHighlight.clear();
        }

        if (this.warningIndicator) {
            this.scene.tweens.add({
                targets: this.warningIndicator,
                alpha: 0,
                scale: 0,
                duration: 300,
                ease: 'Back.easeIn',
                onComplete: () => {
                    if (this.warningIndicator) {
                        this.warningIndicator.destroy();
                        this.warningIndicator = null;
                    }
                }
            });
        }
    }

    /**
     * Fade out agent highlights when leaving target lock
     */
    private fadeOutAgentHighlights() {
        console.log("Fading out agent highlights");
        
        if (this.agentOuterRing) {
            this.scene.tweens.add({
                targets: this.agentOuterRing,
                alpha: 0,
                duration: 300,
                ease: 'Cubic.easeOut',
                onComplete: () => {
                    if (this.agentOuterRing) {
                        this.agentOuterRing.destroy();
                        this.agentOuterRing = null;
                    }
                }
            });
        }

        if (this.agentInnerRing) {
            this.scene.tweens.add({
                targets: this.agentInnerRing,
                alpha: 0,
                duration: 300,
                ease: 'Cubic.easeOut',
                onComplete: () => {
                    if (this.agentInnerRing) {
                        this.agentInnerRing.destroy();
                        this.agentInnerRing = null;
                    }
                }
            });
        }

        if (this.targetHighlight) {
            this.targetHighlight.clear();
        }
    }

    /**
     * Highlight attack range tiles - very subtle
     */
    private highlightRangeTiles(
        pos: IPosition,
        direction: Direction | string,
        fireRange: number,
        color: number
    ) {
        const tiles = this.getAttackRangeTiles(pos, direction, fireRange);

        if (!this.attackRangeGraphics) return;

        tiles.forEach((tile, index) => {
            const pixelX = tile.x * this.scene.TILE_SIZE;
            const pixelY = tile.y * this.scene.TILE_SIZE;

            // Very subtle alpha - barely visible
            const alpha = 0.12 - (index * 0.02);

            // Just a subtle tint on the tile
            this.attackRangeGraphics!.fillStyle(color, alpha);
            this.attackRangeGraphics!.fillRect(
                pixelX + 1,
                pixelY + 1,
                this.scene.TILE_SIZE - 2,
                this.scene.TILE_SIZE - 2
            );

            // Very thin border
            this.attackRangeGraphics!.lineStyle(1, color, alpha + 0.1);
            this.attackRangeGraphics!.strokeRect(
                pixelX + 1,
                pixelY + 1,
                this.scene.TILE_SIZE - 2,
                this.scene.TILE_SIZE - 2
            );
        });

        // Very slow, gentle pulsing
        this.scene.tweens.add({
            targets: this.attackRangeGraphics,
            alpha: 0.5,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    /**
     * Cleanup method
     */
    public destroy() {
        // Clean up all player graphics
        if (this.playerOuterRing) {
            this.playerOuterRing.destroy();
            this.playerOuterRing = null;
        }
        if (this.playerInnerRing) {
            this.playerInnerRing.destroy();
            this.playerInnerRing = null;
        }
        if (this.playerFloatingIcon) {
            this.playerFloatingIcon.destroy();
            this.playerFloatingIcon = null;
        }
        // Clean up all agent graphics
        if (this.agentOuterRing) {
            this.agentOuterRing.destroy();
            this.agentOuterRing = null;
        }
        if (this.agentInnerRing) {
            this.agentInnerRing.destroy();
            this.agentInnerRing = null;
        }
        this.clearHighlights();
    }

    /**
     * Draw directional arrows showing attack direction
     */
    private drawDirectionArrows(
        pos: IPosition,
        direction: Direction | string,
        fireRange: number,
        color: number
    ) {
        const dir = (typeof direction === 'string' ? direction.toLowerCase() : direction) as Direction;
        
        for (let i = 1; i <= fireRange; i++) {
            const arrow = this.scene.add.graphics();
            let arrowX = pos.x * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2;
            let arrowY = pos.y * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2;
            let rotation = 0;

            switch (dir) {
                case Direction.NORTH:
                    arrowY -= i * this.scene.TILE_SIZE;
                    rotation = -Math.PI / 2;
                    break;
                case Direction.SOUTH:
                    arrowY += i * this.scene.TILE_SIZE;
                    rotation = Math.PI / 2;
                    break;
                case Direction.WEST:
                    arrowX -= i * this.scene.TILE_SIZE;
                    rotation = Math.PI;
                    break;
                case Direction.EAST:
                    arrowX += i * this.scene.TILE_SIZE;
                    rotation = 0;
                    break;
            }

            // Draw small arrow
            arrow.lineStyle(2, color, 0.4 - (i * 0.08));
            arrow.beginPath();
            arrow.moveTo(-6, 0);
            arrow.lineTo(0, 0);
            arrow.lineTo(-3, -3);
            arrow.moveTo(0, 0);
            arrow.lineTo(-3, 3);
            arrow.strokePath();
            
            arrow.setPosition(arrowX, arrowY);
            arrow.setRotation(rotation);

            // Animate arrow forward
            this.scene.tweens.add({
                targets: arrow,
                alpha: 0.2,
                duration: 1000 + (i * 200),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: i * 100
            });

            this.directionArrows.push(arrow);
        }
    }

    /**
     * Create floating icon above target
     */
    private createFloatingIcon(x: number, y: number, icon: string, color: number) {
        // Destroy old icon if exists
        if (this.playerFloatingIcon) {
            this.playerFloatingIcon.destroy();
        }

        this.playerFloatingIcon = this.scene.add.text(x, y, icon, {
            fontSize: '16px',
            color: '#' + color.toString(16).padStart(6, '0'),
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5);

        // Float up and down
        this.scene.tweens.add({
            targets: this.playerFloatingIcon,
            y: y - 8,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    /**
     * Create corner warning indicator
     */
    private createWarningIndicator() {
        const warningX = this.scene.cameras.main.width - 60;
        const warningY = 60;

        this.warningIndicator = this.scene.add.container(warningX, warningY);

        // Warning circle
        const circle = this.scene.add.graphics();
        circle.lineStyle(3, 0xff6666, 0.8);
        circle.strokeCircle(0, 0, 20);
        circle.fillStyle(0xff6666, 0.2);
        circle.fillCircle(0, 0, 20);

        // Exclamation mark
        const exclamation = this.scene.add.text(0, 0, '!', {
            fontSize: '24px',
            color: '#ff6666',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.warningIndicator.add([circle, exclamation]);

        // Pulse animation
        this.scene.tweens.add({
            targets: this.warningIndicator,
            scale: 1.2,
            duration: 600,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    /**
     * Play warning sound when entering danger zone
     */
    private playWarningSound() {
        // Use existing audio manager to play a subtle beep
        // You can add a custom warning sound if needed
        console.log("Warning: Player in danger!");
    }

    /**
     * Play target lock sound
     */
    private playTargetLockSound() {
        // Use existing audio manager
        console.log("Target locked!");
    }

    /**
     * Create subtle screen flash effect
     */
    private createScreenFlash(color: number) {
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

        // Subtle camera shake
        this.scene.cameras.main.shake(150, 0.002);
    }

    /**
     * Show fire range preview when hovering ATK button
     */
    public async showFireRangePreview() {
        try {
            const playerData = await this.scene.getPlayer();
            if (!playerData) return;

            // Clear any existing preview
            this.hideFireRangePreview();

            // Create graphics for preview
            this.fireRangePreviewGraphics = this.scene.add.graphics();
            
            // Use purple color for player's fire range preview (tech vibe)
            const previewColor = 0x9370db; // Medium purple for player
            
            // Get tiles in fire range
            const tiles = this.getAttackRangeTiles(
                playerData.pos,
                playerData.forth,
                playerData.fireRange
            );

            // Draw preview tiles with stronger visibility
            tiles.forEach((tile, index) => {
                const pixelX = tile.x * this.scene.TILE_SIZE;
                const pixelY = tile.y * this.scene.TILE_SIZE;

                // Much stronger alpha for better visibility
                const alpha = 0.5 - (index * 0.05);

                // Fill with preview color
                this.fireRangePreviewGraphics!.fillStyle(previewColor, alpha);
                this.fireRangePreviewGraphics!.fillRect(
                    pixelX + 2,
                    pixelY + 2,
                    this.scene.TILE_SIZE - 4,
                    this.scene.TILE_SIZE - 4
                );

                // Brighter, thicker border for visibility
                this.fireRangePreviewGraphics!.lineStyle(3, previewColor, alpha + 0.3);
                this.fireRangePreviewGraphics!.strokeRect(
                    pixelX + 2,
                    pixelY + 2,
                    this.scene.TILE_SIZE - 4,
                    this.scene.TILE_SIZE - 4
                );
            });

            // Pulsing animation for preview
            this.scene.tweens.add({
                targets: this.fireRangePreviewGraphics,
                alpha: 0.7,
                duration: 1000,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });

            // Draw preview arrows
            this.drawFireRangePreviewArrows(
                playerData.pos,
                playerData.forth,
                playerData.fireRange,
                previewColor
            );

        } catch (error) {
            console.error("Error showing fire range preview:", error);
        }
    }

    /**
     * Hide fire range preview
     */
    public hideFireRangePreview() {
        if (this.fireRangePreviewGraphics) {
            this.fireRangePreviewGraphics.destroy();
            this.fireRangePreviewGraphics = null;
        }

        this.fireRangePreviewArrows.forEach(arrow => arrow.destroy());
        this.fireRangePreviewArrows = [];
    }

    /**
     * Draw arrows for fire range preview
     */
    private drawFireRangePreviewArrows(
        pos: IPosition,
        direction: Direction | string,
        fireRange: number,
        color: number
    ) {
        const dir = (typeof direction === 'string' ? direction.toLowerCase() : direction) as Direction;
        
        for (let i = 1; i <= fireRange; i++) {
            const arrow = this.scene.add.graphics();
            let arrowX = pos.x * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2;
            let arrowY = pos.y * this.scene.TILE_SIZE + this.scene.TILE_SIZE / 2;
            let rotation = 0;

            switch (dir) {
                case Direction.NORTH:
                    arrowY -= i * this.scene.TILE_SIZE;
                    rotation = -Math.PI / 2;
                    break;
                case Direction.SOUTH:
                    arrowY += i * this.scene.TILE_SIZE;
                    rotation = Math.PI / 2;
                    break;
                case Direction.WEST:
                    arrowX -= i * this.scene.TILE_SIZE;
                    rotation = Math.PI;
                    break;
                case Direction.EAST:
                    arrowX += i * this.scene.TILE_SIZE;
                    rotation = 0;
                    break;
            }

            // Draw arrow with preview color
            arrow.lineStyle(2, color, 0.5);
            arrow.beginPath();
            arrow.moveTo(-8, 0);
            arrow.lineTo(0, 0);
            arrow.lineTo(-4, -4);
            arrow.moveTo(0, 0);
            arrow.lineTo(-4, 4);
            arrow.strokePath();
            
            arrow.setPosition(arrowX, arrowY);
            arrow.setRotation(rotation);

            // Animate arrow
            this.scene.tweens.add({
                targets: arrow,
                alpha: 0.3,
                duration: 800 + (i * 150),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: i * 80
            });

            this.fireRangePreviewArrows.push(arrow);
        }
    }

}
