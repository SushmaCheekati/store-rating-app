import { Body, Controller, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('USER')
@Controller('ratings')
export class RatingsController {
    constructor(private ratingsService: RatingsService) { }

    @Post()
    submit(@CurrentUser() user: any, @Body() dto: { storeId: number; value: number }) {
        return this.ratingsService.submitRating(user.id, dto);
    }

    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @CurrentUser() user: any,
        @Body() dto: { value: number },
    ) {
        return this.ratingsService.updateRating(id, user.id, dto.value);
    }
}
