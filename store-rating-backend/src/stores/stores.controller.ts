import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { StoresService } from './stores.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('stores')
export class StoresController {
    constructor(private storesService: StoresService) { }

    @Get()
    getAll(@Query('search') search: string, @CurrentUser() user: any) {
        return this.storesService.getAllStores(search, user?.id);
    }
}
