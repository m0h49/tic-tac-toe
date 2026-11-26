import { EmptyError } from "rxjs";

export const EMPTY_CELL = 0;
export const PLAYER_CELL = 1;
export const COMPUTER_CELL = 2;

export class Board {
    grid: number[][];
    constructor(grid?: number[][]) {
        if (grid) {
            this.grid = grid;
        } else {
            this.grid = [
                [EMPTY_CELL, EMPTY_CELL, EMPTY_CELL],
                [EMPTY_CELL, EMPTY_CELL, EMPTY_CELL],
                [EMPTY_CELL, EMPTY_CELL, EMPTY_CELL],
            ];
        }
    }
}
