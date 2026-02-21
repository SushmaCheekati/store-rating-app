import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Query,
    UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { CreateStoreDto, CreateUserDto, FilterUsersDto } from './admin.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('admin')
export class AdminController {
    constructor(private adminService: AdminService) { }

    @Get('stats')
    getStats() {
        return this.adminService.getDashboardStats();
    }

    @Get('users')
    getUsers(@Query() filter: FilterUsersDto) {
        return this.adminService.getUsers(filter);
    }

    @Post('users')
    createUser(@Body() dto: CreateUserDto) {
        return this.adminService.createUser(dto);
    }

    @Get('users/:id')
    getUserDetail(@Param('id', ParseIntPipe) id: number) {
        return this.adminService.getUserDetail(id);
    }

    @Delete('users/:id')
    deleteUser(@Param('id', ParseIntPipe) id: number) {
        return this.adminService.deleteUser(id);
    }

    @Get('stores')
    getStores(@Query() filter: FilterUsersDto) {
        return this.adminService.getStores(filter);
    }

    @Post('stores')
    createStore(@Body() dto: CreateStoreDto) {
        return this.adminService.createStore(dto);
    }

    @Delete('stores/:id')
    deleteStore(@Param('id', ParseIntPipe) id: number) {
        return this.adminService.deleteStore(id);
    }
}
