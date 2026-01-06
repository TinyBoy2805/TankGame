
import { AudioManager } from "../managers/AudioManager";

    // =====================
    // === CUSTOM BUTTON ===
    // =====================

export default class CustomButton extends Phaser.GameObjects.Container
{
    private bg: Phaser.GameObjects.Graphics;
    private label!: Phaser.GameObjects.Text;
    private icon?: Phaser.GameObjects.Image;
    private buttonWidth: number;
    private buttonHeight: number;
    private baseColor: number;
    private hoverColor: number;
    private audioManager: AudioManager;
    
    constructor(
        scene: Phaser.Scene,
        x: number,
        y: number,
        width: number,
        height: number,
        text: string,
        options: {
            bgColor?: number,
            textColor?: string,
            fontSize?: string,
            iconKey?: string,     
            iconSize?: number,   
            iconRotation?: number,  
            onClick?: () => void,
            onPointerOver?: () => void,
            onPointerOut?: () => void
        } = {}
    ) 
    {
        super(scene, x, y);

        this.audioManager = AudioManager.getInstance();
        this.buttonWidth = width;
        this.buttonHeight = height;
        
        //INFO: Desert ancient colors - sandy, dusty tones
        this.baseColor = options.bgColor ?? 0xC19A6B; //NOTE: Desert sand
        this.hoverColor = 0xD4A574; //NOTE: Lighter sand on hover
        
        const textColor = options.textColor ?? "#4A3A28"; //NOTE: Dark desert brown
        const fontSize = options.fontSize ?? "18px";
        const onClick = options.onClick ?? (() => {});
        const onPointerOver = options.onPointerOver ?? (() => {});
        const onPointerOut = options.onPointerOut ?? (() => {});

        //INFO: Background with desert ancient style
        this.bg = scene.add.graphics();
        this.drawButton(this.baseColor, false);
        this.add(this.bg);

        //INFO: Text label with desert style
        if (text) 
        {
            this.label = scene.add.text(0, 0, text, 
            {
                fontSize: fontSize,
                color: textColor,
                fontFamily: 'Arial',
                fontStyle: 'bold',
                stroke: '#E8D4A0',  //NOTE: Papyrus outline
                strokeThickness: 3
            });
            this.label.setOrigin(0.5);
            this.add(this.label);
        }

        //INFO: Icon
        if (options.iconKey) 
        {
            this.icon = scene.add.image(0, 0, options.iconKey);
            const size = options.iconSize ?? 24;
            this.icon.setDisplaySize(size, size);
            if (options.iconRotation) 
            {
                this.icon.setRotation(options.iconRotation);
            }
            this.add(this.icon);
        }


        this.setSize(width, height);
        this.setInteractive({ useHandCursor: true })
            .on("pointerdown", () => 
            {
                //INFO: Play click sound
                this.audioManager.playButtonClick();
                
                //INFO: Press down effect
                this.setScale(0.95);
                this.y += 2;  //NOTE: Move down slightly
                scene.tweens.add({
                    targets: this,
                    scale: 1,
                    y: y,
                    duration: 100,
                    ease: 'Power2'
                });
                onClick();
            })
            .on("pointerover", () => 
            {
                //INFO: Hover effect - subtle lift
                this.drawButton(this.hoverColor, true);
                scene.tweens.add({
                    targets: this,
                    scale: 1.05,
                    y: y - 2,
                    duration: 150,
                    ease: 'Power2'
                });
                //INFO: Call custom hover callback
                onPointerOver();
            })
            .on("pointerout", () => 
            {
                //INFO: Reset effect
                this.drawButton(this.baseColor, false);
                scene.tweens.add({
                    targets: this,
                    scale: 1,
                    y: y,
                    duration: 150,
                    ease: 'Power2'
                });
                //INFO: Call custom out callback
                onPointerOut();
            });
            
        scene.add.existing(this);
    }

    private drawButton(color: number, isHover: boolean) 
    {
        this.bg.clear();
        
        //INFO: Desert ancient style - weathered, dusty look
        //INFO: Main background - sandy/clay color
        this.bg.fillStyle(color, 1);
        this.bg.fillRect(
            -this.buttonWidth/2, 
            -this.buttonHeight/2, 
            this.buttonWidth, 
            this.buttonHeight
        );
        
        //INFO: Dusty texture - light spots
        for (let i = 0; i < 5; i++) 
        {
            const dx = -this.buttonWidth/2 + Math.random() * this.buttonWidth;
            const dy = -this.buttonHeight/2 + Math.random() * this.buttonHeight;

            this.bg.fillStyle(0xFFFFFF, 0.15);
            this.bg.fillCircle(dx, dy, 2);
        }
        
        //INFO: Aged highlight on top
        this.bg.fillStyle(0xFFFFFF, 0.2);
        this.bg.fillRect(
            -this.buttonWidth/2 + 3, 
            -this.buttonHeight/2 + 3, 
            this.buttonWidth - 6, 
            2
        );
        
        //INFO: Darker weathered bottom
        this.bg.fillStyle(0x000000, 0.15);
        this.bg.fillRect(
            -this.buttonWidth/2 + 3, 
            this.buttonHeight/2 - 5, 
            this.buttonWidth - 6, 
            2
        );
        
        //INFO: Worn border
        //NOTE: faded brown
        const borderColor = isHover ? 0xD4AF37 : 0x8B6F47;  //NOTE: Gold when hover, brown default
        this.bg.lineStyle(3, borderColor, 0.8);
        this.bg.strokeRect(
            -this.buttonWidth/2, 
            -this.buttonHeight/2, 
            this.buttonWidth, 
            this.buttonHeight
        );
        
        //INFO: Inner faded border for depth
        if (isHover) 
        {
            this.bg.lineStyle(2, 0xE8D4A0, 0.6);
            this.bg.strokeRect(
                -this.buttonWidth/2 + 2, 
                -this.buttonHeight/2 + 2, 
                this.buttonWidth - 4, 
                this.buttonHeight - 4
            );
        }
    }

    //INFO: Hide/unhide button

    public setVisibleState(isVisible: boolean)
    {
        super.setVisible(isVisible);
        this.list.forEach(child =>
        { 
            if ("setVisible" in child) 
            {
                (child as any).setVisible(isVisible);
            }
        });

        if (isVisible) this.setInteractive({ useHandCursor: true });
        else  this.disableInteractive();
           
    }



}
