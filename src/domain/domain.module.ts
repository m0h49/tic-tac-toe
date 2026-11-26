import { Module } from "@nestjs/common";
import { GAME_SERVICE } from "./service/game.service.interface";
import { GameServiceImpl } from "./service/game.service";

@Module({
    providers: [
        {
            provide: GAME_SERVICE,
            useClass: GameServiceImpl,
        },
    ],
    exports: [GAME_SERVICE],
})
export class DomainModule {}