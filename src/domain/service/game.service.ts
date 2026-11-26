import {
    Board,
    COMPUTER_CELL,
    EMPTY_CELL,
    PLAYER_CELL,
} from '../model/board.model';
import { Game } from '../model/game.model';
import { GameService } from './game.service.interface';

const FIRST = 0;
const SECOND = 1;
const THIRD = 2;

export class GameServiceImpl implements GameService {
    validateBoard(saveGame: Game | null, currentGame: Game): void {
        if (!currentGame || !currentGame.board || !currentGame.board.grid) {
            throw new Error('Game board is missing');
        }

        const currentGrid = currentGame.board.grid;

        if (!Array.isArray(currentGrid) || currentGrid.length !== 3) {
            throw new Error('Game board must contain 3 rows');
        }

        for (let i = 0; i < 3; i++) {
            if (!Array.isArray(currentGrid[i]) || currentGrid[i].length !== 3) {
                throw new Error('Each row must contain 3 cells');
            }
            for (let j = 0; j < 3; j++) {
                const cell = currentGrid[i][j];
                if (
                    cell !== EMPTY_CELL &&
                    cell !== PLAYER_CELL &&
                    cell !== COMPUTER_CELL
                ) {
                    throw new Error('Cell values must be 0, 1, or 2');
                }
            }
        }

        if (saveGame === null) {
            let playerMoves = 0;

            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    if (currentGrid[i][j] === COMPUTER_CELL) {
                        throw new Error('Computer moves are not allowed at the start of the game');
                    }
                    if (currentGrid[i][j] === PLAYER_CELL) {
                        playerMoves++;
                    }
                }
            }

            if (playerMoves !== 1) {
                throw new Error('First move must contain exactly one player mark (1)')
            }
            return;
        }

        if (this.isGameOver(saveGame)) {
            throw new Error('Game is already over, no further moves allowed');
        }

        const saveGrid = saveGame.board.grid;
        let newPlayerMoves = 0;

        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                const oldCell = saveGrid[i][j];
                const newCell = currentGrid[i][j];

                if (oldCell !== EMPTY_CELL && oldCell !== newCell) {
                    throw new Error('Cannot modify already occupied cells');
                }

                if (oldCell === EMPTY_CELL) {
                    if (newCell === COMPUTER_CELL) {
                        throw new Error('Player cannot make a move on behalf of the computer');
                    }
                    if (newCell === PLAYER_CELL) {
                        newPlayerMoves++;
                    }
                }
            }
        }

        if (newPlayerMoves !== 1) {
            throw new Error('Exactly one new player mark (1) must be placed per turn');
        }
    }

    isGameOver(game: Game): boolean {
        const grid = game.board.grid;
        const winner = this.checkWinner(grid);

        if (winner !== EMPTY_CELL) {
            return true;
        }

        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (grid[i][j] === EMPTY_CELL) {
                    return false;
                }
            }
        }

        return true;
    }

    getNextMove(game: Game): Game {
        const boardCopy = this.copyGrid(game.board.grid);

        if (this.isGameOver(game)) {
            return new Game(game.id, new Board(boardCopy));
        }

        let bestScore = -Infinity;
        let bestRow = -1;
        let bestCol = -1;

        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (boardCopy[i][j] === EMPTY_CELL) {
                    boardCopy[i][j] = COMPUTER_CELL;
                    const score = this.minimax(boardCopy, 0, false);
                    boardCopy[i][j] = EMPTY_CELL;

                    if (score > bestScore) {
                        bestScore = score;
                        bestRow = i;
                        bestCol = j;
                    }
                }
            }
        }

        if (bestRow !== -1 && bestCol !== -1) {
            boardCopy[bestRow][bestCol] = COMPUTER_CELL;
        }

        return new Game(game.id, new Board(boardCopy));
    }

    private minimax(
        grid: number[][],
        depth: number,
        isMaximizing: boolean,
    ): number {
        const winner = this.checkWinner(grid);

        if (winner === COMPUTER_CELL) {
            return 10 - depth;
        }
        if (winner === PLAYER_CELL) {
            return depth - 10;
        }
        if (this.isBoardFull(grid)) {
            return 0;
        }

        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    if (grid[i][j] === EMPTY_CELL) {
                        grid[i][j] = COMPUTER_CELL;
                        const score = this.minimax(grid, depth + 1, false);
                        grid[i][j] = EMPTY_CELL;
                        if (score > bestScore) {
                            bestScore = score;
                        }
                    }
                }
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    if (grid[i][j] === EMPTY_CELL) {
                        grid[i][j] = PLAYER_CELL;
                        const score = this.minimax(grid, depth + 1, true);
                        grid[i][j] = EMPTY_CELL;
                        if (score < bestScore) {
                            bestScore = score;
                        }
                    }
                }
            }
            return bestScore;
        }
    }

    private checkWinner(grid: number[][]): number {
        for (let i = 0; i < 3; i++) {
            if (
                grid[i][FIRST] !== EMPTY_CELL &&
                grid[i][FIRST] === grid[i][SECOND] &&
                grid[i][FIRST] === grid[i][THIRD]
            ) {
                return grid[i][FIRST];
            }
            if (
                grid[FIRST][i] !== EMPTY_CELL &&
                grid[FIRST][i] === grid[SECOND][i] &&
                grid[FIRST][i] === grid[THIRD][i]
            ) {
                return grid[FIRST][i];
            }
        }

        if (
            grid[FIRST][FIRST] !== EMPTY_CELL &&
            grid[FIRST][FIRST] === grid[SECOND][SECOND] &&
            grid[FIRST][FIRST] === grid[THIRD][THIRD]
        ) {
            return grid[FIRST][FIRST];
        }

        if (
            grid[FIRST][THIRD] !== EMPTY_CELL &&
            grid[FIRST][THIRD] === grid[SECOND][SECOND] &&
            grid[FIRST][THIRD] === grid[THIRD][FIRST]
        ) {
            return grid[FIRST][THIRD];
        }

        return EMPTY_CELL;
    }

    private isBoardFull(grid: number[][]): boolean {
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (grid[i][j] === EMPTY_CELL) {
                    return false;
                }
            }
        }
        return true;
    }

    private copyGrid(grid: number[][]): number[][] {
        const copy: number[][] = [];
        for (let i = 0; i < 3; i++) {
            copy.push([grid[i][0], grid[i][1], grid[i][2]]);
        }
        return copy;
    }
}