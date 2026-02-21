import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeedService } from './seed.service';
import { Role } from '../roles/role.entity';
import { User } from '../users/user.entity';
import { Store } from '../stores/store.entity';
import { Rating } from '../ratings/rating.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Role, User, Store, Rating])],
    providers: [SeedService],
})
export class SeedModule { }
