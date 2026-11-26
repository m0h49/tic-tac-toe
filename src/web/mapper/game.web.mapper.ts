import { Board } from "../../domain/model/board.model";
import { Game } from "../../domain/model/game.model";
import { BoardDto } from "../model/board.dto";
import { GameDto } from "../model/game.dto";

export class GameWebMapper {
    static toDomain(uuid: string, dto: GameDto): Game {
        const grid = dto && dto.board ? dto.board.grid : undefined;
        const board = new Board(grid);
        return new Game(uuid, board);
    }

    static toDto(domainGame: Game): GameDto {
        const boardDto = new BoardDto();
        boardDto.grid = domainGame.board.grid;

        const gameDto = new GameDto();
        gameDto.id = domainGame.id;
        gameDto.board = boardDto;

        return gameDto;
    }
}