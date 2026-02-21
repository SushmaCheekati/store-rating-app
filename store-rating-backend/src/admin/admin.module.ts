import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { User } from '../users/user.entity';
import { Store } from '../stores/store.entity';
import { Role } from '../roles/role.entity';
import { Rating } from '../ratings/rating.entity';

@Module({
    imports: [TypeOrmModule.forFeature([User, Store, Role, Rating])],
    providers: [AdminService],
    controllers: [AdminController],
})
export class AdminModule { }
