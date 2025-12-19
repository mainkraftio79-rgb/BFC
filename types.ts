export enum GameState {
  MENU = 'MENU',
  BUILDING = 'BUILDING',
  PLAYING = 'PLAYING',
  WON = 'WON',
  ONLINE_BROWSER = 'ONLINE_BROWSER'
}

export enum ToolType {
  NONE = 'NONE',
  SELECT = 'SELECT',
  BALL = 'BALL',
  BOTTLE = 'BOTTLE',
  LINE = 'LINE',
  SQUARE = 'SQUARE',
  CIRCLE = 'CIRCLE',
  SPEED_UP = 'SPEED_UP',
  ERASER = 'ERASER'
}

export interface SerializedBody {
  type: string; // The label (Ball, Square, etc.)
  x: number;
  y: number;
  angle: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
  restitution: number;
  isStatic: boolean;
  pluginData?: any; // For boosters
}

export interface LevelData {
  id: string;
  name: string;
  author: string;
  date: number;
  objects: SerializedBody[];
}

export interface Vector2 {
  x: number;
  y: number;
}