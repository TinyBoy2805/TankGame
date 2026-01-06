import { size } from "../types/generalType";


    // ============================================
    // === ROOTSCENE: Container of child scenes ===
    // ============================================

export default class RootScene extends Phaser.Scene
{
    constructor()
    {
        super("RootScene")
    }

    create()
    {
        //INFO: Layout configuration
        const mapSize = 640; //NOTE: Map size
        const uiWidth = 520;  //NOTE: UI width
        const uiHeight = 240; //NOTE: UI height
        const btnWidth = 520; //NOTE: Button width
        const btnHeight = 320; //NOTE: Button height
        
        const gap = 20; //NOTE: Gap between panels
        
        //INFO: Calculate total width and center everything
        const totalWidth = mapSize + gap + Math.max(uiWidth, btnWidth);
        const totalHeight = Math.max(mapSize, uiHeight + gap + btnHeight);
        
        const startX = (size.w - totalWidth) / 2; //NOTE: top-left (x)
        const startY = (size.h - totalHeight) / 2; //NOTE: top-left (y)

        //INFO: Launch scenes
        this.scene.launch('MainScene')
        this.scene.launch('UIScene')
        this.scene.launch('ButtonScene')

        //INFO: Get scenes
        const game = this.scene.get("MainScene");
        const ui = this.scene.get("UIScene");
        const buttons = this.scene.get("ButtonScene")


        //INFO: Main game scene 
        //NOTE: Centered left
        game.cameras.main.setViewport(startX, startY, mapSize, mapSize); 

        //INFO: UI scene (stats)
        //NOTE: Top right
        ui.cameras.main.setViewport(
            startX + mapSize + gap, 
            startY, 
            uiWidth, 
            uiHeight
        );

        //INFO: Buttons scene
        //NOTE: below UI on right
        buttons.cameras.main.setViewport(
            startX + mapSize + gap, 
            startY + uiHeight + gap, 
            btnWidth, 
            btnHeight
        );
    }

    //INFO: Method to show game over overlay 
    //NOTE: Called from MainScene when player/agent wins/looses
    
    public showGameOver(status: string) 
    {
        //INFO: Hide background scenes temporarily
        //NOTE: Will restore visibility when returning to game
        const uiScene = this.scene.get("UIScene");
        const buttonScene = this.scene.get("ButtonScene");
        
        if (uiScene) uiScene.cameras.main.setVisible(false);
        if (buttonScene) buttonScene.cameras.main.setVisible(false);

        
        //INFO: Launch GameOverScene 
        //NOTE: Full screen
        this.scene.launch('GameOverScene', { status }); 
        const gameOver = this.scene.get("GameOverScene");
        gameOver.cameras.main.setViewport(0, 0, size.w, size.h);
    }

}