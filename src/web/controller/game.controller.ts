import {
    BadRequestException,
    Body,
    Controller,
    Inject,
    Param,
    Post,
} from '@nestjs/common';
import {
    GAME_REPOSITORY,
    type GameRepository,
} from '../../datasource/repository/game.repository.interface';
import {
    GAME_SERVICE,
    type GameService,
} from '../../domain/service/game.service.interface';
import { GameWebMapper } from '../mapper/game.web.mapper';
import { GameDto } from '../model/game.dto';

@Controller('game')
export class GameController {
    constructor(
        @Inject(GAME_SERVICE)
        private readonly gameService: GameService,
        @Inject(GAME_REPOSITORY)
        private readonly gameRepository: GameRepository,
    ) { }

    @Post(':uuid')
    makeMove(
        @Param('uuid') uuid: string,
        @Body() gameDto: GameDto,
    ): GameDto {
        const currentGame = GameWebMapper.toDomain(uuid, gameDto);
        const savedGame = this.gameRepository.findById(uuid);

        try {
            this.gameService.validateBoard(savedGame, currentGame);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Invalid board data';
            throw new BadRequestException(message);
        }

        if (this.gameService.isGameOver(currentGame)) {
            this.gameRepository.save(currentGame);
            return GameWebMapper.toDto(currentGame);
        }

        const updatedGame = this.gameService.getNextMove(currentGame);

        this.gameRepository.save(updatedGame);
        return GameWebMapper.toDto(updatedGame);
    }
}