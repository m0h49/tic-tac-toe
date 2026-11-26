import { Module } from '@nestjs/common';
import { DatasourceModule } from '../datasource/datasource.module';
import { DomainModule } from '../domain/domain.module';
import { GameController } from './controller/game.controller';

@Module({
    imports: [DomainModule, DatasourceModule],
    controllers: [GameController],
})
export class WebModule {}