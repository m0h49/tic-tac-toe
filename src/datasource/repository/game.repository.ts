import { Injectable } from '@nestjs/common';
import { Game } from '../../domain/model/game.model';
import { GameDatasourceMapper } from '../mapper/game.datasource.mapper';
import { GameStorage } from '../storage/game.storage';
import { GameRepository } from './game.repository.interface';

@Injectable()
export class GameRepositoryImpl implements GameRepository {
    constructor(private readonly storage: GameStorage) {}

    save(game: Game): void {
        const entity = GameDatasourceMapper.toEntity(game);
        this.storage.set(entity.id, entity);
    }

    findById(id: string): Game | null {
        const entity = this.storage.get(id);
        if (!entity) {
            return null;
        }
        return GameDatasourceMapper.toDomain(entity);
    }
}