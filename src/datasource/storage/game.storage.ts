import { Injectable } from '@nestjs/common';
import { GameEntity } from '../model/game.entity';

@Injectable()
export class GameStorage {
    private readonly storage = new Map<string, GameEntity>();

    set(id: string, game: GameEntity): void {
        this.storage.set(id, game);
    }

    get(id: string): GameEntity | undefined {
        return this.storage.get(id);
    }
}