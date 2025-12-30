import Phaser from "phaser";
import Preloader from "./scenes/Preloader";
import MainScene from "./scenes/MainScene";
import UIScene from "./scenes/UIScene";
import RootScene from "./scenes/RootScene";
import ButtonScene from "./scenes/ButtonScene";
import GameOverScene from "./scenes/GameOverScene";

export const size: {w: number, h: number} = {
  w: window.innerWidth,
  h: window.innerHeight
}



const config: Phaser.Types.Core.GameConfig = 
{
    type: Phaser.AUTO,
    width: size.w, 
    height: size.h,
    backgroundColor: '#0a0a0a',
    parent: 'app', 
    scene: [Preloader, RootScene, MainScene, UIScene, ButtonScene, GameOverScene],
    physics: 
    {
      default: 'arcade',
      arcade: 
      {
        debug: false,
        gravity: {x: 0, y: 0 }
      }
    },
    render: {pixelArt: true, antialias: true}
}

new Phaser.Game(config)









