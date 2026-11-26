import { Game } from '../../domain/model/game.model';

export const GAME_REPOSITORY = 'GAME_REPOSITORY';

export interface GameRepository {
    save(game: Game): void;
    findById(id: string): Game | null;
}