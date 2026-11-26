import { randomUUID } from "crypto";
import { Board } from "./board.model";

export class Game {
    id: string;
    board: Board;

    constructor(id?: string, board?: Board) {
        if (id) {
            this.id = id;
        } else {
            this.id = randomUUID();
        }

        if (board) {
            this.board = board;
        } else {
            this.board = new Board();
        }
    }
}