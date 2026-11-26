import { Board } from '../../domain/model/board.model';
import { Game } from '../../domain/model/game.model';
import { BoardEntity } from '../model/board.entity';
import { GameEntity } from '../model/game.entity';

export class GameDatasourceMapper {
    static toEntity(domainGame: Game): GameEntity {
        const gridCopy = GameDatasourceMapper.copyGrid(domainGame.board.grid);
        const boardEntity = new BoardEntity(gridCopy);
        return new GameEntity(domainGame.id, boardEntity);
    }

    static toDomain(entity: GameEntity): Game {
        const gridCopy = GameDatasourceMapper.copyGrid(entity.board.grid);
        const board = new Board(gridCopy);
        return new Game(entity.id, board);
    }

    private static copyGrid(grid: number[][]): number[][] {
        const copy: number[][] = [];
        for (let i = 0; i < 3; i++) {
            copy.push([grid[i][0], grid[i][1], grid[i][2]]);
        }
        return copy;
    }
}