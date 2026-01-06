export const size: {w: number, h: number} = {
    w: window.innerWidth,
    h: window.innerHeight
}

export interface IPlayer 
{
    hp: number,
    actionPoints: number,
    fireRange: number,
    mana: number
    pos: {x: number, y: number}
    shield: number,
    forth: Direction
}

export enum Action 
{
    LEFT = "LEFT",
    RIGHT = "RIGHT",
    UP = "UP",
    DOWN = "DOWN",
    END = "END",
    FIRE = "FIRE"
}

export interface IAgentData 
{
    agent: IPlayer,
    move: Action[]
}

export interface IPosition
{
    x: number,
    y: number
}

export default interface IHandleGameObject
{
    handleRotationByDirection(direction: Direction): void
}


export enum Direction 
{
  NORTH = "north",
  SOUTH = "south",
  EAST = "east",
  WEST = "west"
}

export enum Direction2
{
    MOVE_LEFT, MOVE_RIGHT, MOVE_UP, MOVE_DOWN, FIRE, END
}

export enum ColorTheme
{
    
}