import { BoardEntity } from "./board.entity";

export class GameEntity {
    id: string;
    board: BoardEntity;

    constructor(id: string, board: BoardEntity) {
        this.id = id;
        this.board = board;
    }
}