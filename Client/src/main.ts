import Phaser from "phaser";
import Preloader from "./scenes/Preloader";
import MainScene from "./scenes/MainScene";
import UIScene from "./scenes/UIScene";
import RootScene from "./scenes/RootScene";
import ButtonScene from "./scenes/ButtonScene";
import GameOverScene from "./scenes/GameOverScene";
import { size } from "./types/generalType";


 


const config: Phaser.Types.Core.GameConfig = 
{
    type: Phaser.AUTO,
    width: size.w, 
    height: size.h,
    backgroundColor: '#9c8e74',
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

const game = new Phaser.Game(config)









