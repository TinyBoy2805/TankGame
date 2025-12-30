import { size } from "../main";

export default class RootScene extends Phaser.Scene
{
    constructor()
    {
        super("RootScene")
    }

    create()
    {
        // Layout configuration
        const mapSize = 640;
        const uiWidth = 520;  // Updated for new UI size (500 + padding)
        const uiHeight = 240; // Updated for new UI size (220 + padding)
        const btnWidth = 520; // Updated for new button panel (500 + padding) - same as UI
        const btnHeight = 320; // Updated for new button panel (300 + padding)
        
        const gap = 20; // Gap between panels
        
        // Calculate total width and center everything
        const totalWidth = mapSize + gap + Math.max(uiWidth, btnWidth);
        const totalHeight = Math.max(mapSize, uiHeight + gap + btnHeight);
        
        const startX = (size.w - totalWidth) / 2;
        const startY = (size.h - totalHeight) / 2;

        this.scene.launch('MainScene')
        this.scene.launch('UIScene')
        this.scene.launch('ButtonScene')

        const game = this.scene.get("MainScene");
        const ui = this.scene.get("UIScene");
        const buttons = this.scene.get("ButtonScene")


        // Main game scene (centered left)
        game.cameras.main.setViewport(startX, startY, mapSize, mapSize);

        // UI scene (stats) - top right
        ui.cameras.main.setViewport(
            startX + mapSize + gap, 
            startY, 
            uiWidth, 
            uiHeight
        );

        // Buttons scene - below UI on right
        buttons.cameras.main.setViewport(
            startX + mapSize + gap, 
            startY + uiHeight + gap, 
            btnWidth, 
            btnHeight
        );

        // Optional: Add background
        const bg = this.add.graphics();
        bg.fillStyle(0x9c8e74, 1); // Light gray background
        bg.fillRect(0, 0, size.w, size.h);
        bg.setDepth(-100);

    }

    // Method to show game over overlay (called from MainScene)
    public showGameOver(status: string) {
        // Hide UI and Button scenes
        const uiScene = this.scene.get("UIScene");
        const buttonScene = this.scene.get("ButtonScene");
        
        if (uiScene) {
            uiScene.cameras.main.setVisible(false);
        }
        
        if (buttonScene) {
            buttonScene.cameras.main.setVisible(false);
        }
        
        // Launch GameOverScene FULL SCREEN
        this.scene.launch('GameOverScene', { status });
        
        const gameOver = this.scene.get("GameOverScene");
        
        // Position GameOverScene to cover entire screen
        gameOver.cameras.main.setViewport(0, 0, size.w, size.h);
    }

}