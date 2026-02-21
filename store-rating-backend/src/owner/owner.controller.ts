import { Controller, Get, UseGuards } from '@nestjs/common';
import { OwnerService } from './owner.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('STORE_OWNER')
@Controller('owner')
export class OwnerController {
    constructor(private ownerService: OwnerService) { }

    @Get('dashboard')
    getDashboard(@CurrentUser() user: any) {
        return this.ownerService.getDashboard(user.id);
    }
}
