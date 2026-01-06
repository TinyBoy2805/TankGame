import { Direction } from "./types/generalType";
import type IHandleGameObject from "./types/generalType";


    // ============================================
    // === ---------------PLAYER--------------- ===
    // ============================================

export default class Player extends Phaser.GameObjects.Container implements IHandleGameObject
{ 
    private sprite: Phaser.GameObjects.Sprite; //NOTE: player sprite
    private shadow: Phaser.GameObjects.Graphics; //NOTE: shadow under player sprite
    
    constructor(scene: Phaser.Scene, x: number = 0, y: number = 0) 
    {
        super(scene, x, y);
        
        // INFO: Create shadow (ellipse under the player)
        this.shadow = scene.add.graphics();
        this.shadow.fillStyle(0x000000, 0.4);
        this.shadow.fillEllipse(0, 6, 20, 8); //NOTE: Offset down by 6px
        this.add(this.shadow);
        
        // INFO: Create player sprite
        this.sprite = scene.add.sprite(0, 0, 'player'); //NOTE: Key get from Preloader.ts
        this.add(this.sprite);
        
        scene.add.existing(this); //NOTE: add to scene
    }
    
    public getSprite(): Phaser.GameObjects.Sprite 
    {
        return this.sprite; //NOTE: player sprite
    }

    
    //INFO: Change direction (N-E-W-S)

    handleRotationByDirection(direction: Direction): void 
    {
        switch(direction)
        {
            case Direction.NORTH:
                this.sprite.setRotation(0);
                break;

            case Direction.SOUTH:
                this.sprite.setRotation(Math.PI);
                break;

            case Direction.EAST:
                this.sprite.setRotation(Math.PI/2);
                break;

            case Direction.WEST:
                this.sprite.setRotation(-Math.PI/2);
                break;
        }
    }



    //INFO: Flash effect when taking damage

    flashDamage(): void 
    {
        //INFO: color effect
        this.sprite.setTint(0xff4444);
        
        this.scene.tweens.add({
            targets: this.sprite,
            alpha: 0.3,
            duration: 100,
            yoyo: true,
            repeat: 2,
            onComplete: () => 
            {
                this.sprite.clearTint();
                this.sprite.setAlpha(1);
            }
        });

        const originalX = this.x;
        const originalY = this.y;
        
        this.scene.tweens.add({
            targets: this,
            x: originalX + Phaser.Math.Between(-3, 3),
            y: originalY + Phaser.Math.Between(-3, 3),
            duration: 50,
            yoyo: true,
            repeat: 2,
            onComplete: () => 
            {
                this.setPosition(originalX, originalY);
            }
        });
    }

}


