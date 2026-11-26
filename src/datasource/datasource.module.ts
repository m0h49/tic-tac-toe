import { Module } from '@nestjs/common';
import { GAME_REPOSITORY } from './repository/game.repository.interface';
import { GameRepositoryImpl } from './repository/game.repository';
import { GameStorage } from './storage/game.storage';

@Module({
    providers: [
        GameStorage,
        {
            provide: GAME_REPOSITORY,
            useClass: GameRepositoryImpl,
        },
    ],
    exports: [GAME_REPOSITORY],
})
export class DatasourceModule {}