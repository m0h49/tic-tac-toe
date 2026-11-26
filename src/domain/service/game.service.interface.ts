import { Game } from '../model/game.model';

export const GAME_SERVICE = 'GAME_SERVICE';

export interface GameService {
    getNextMove(game: Game): Game;
    validateBoard(saveGame: Game | null, currentGame: Game): void;
    isGameOver(game: Game): boolean;
}