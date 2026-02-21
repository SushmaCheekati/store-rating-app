import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OwnerService } from './owner.service';
import { OwnerController } from './owner.controller';
import { Store } from '../stores/store.entity';
import { Rating } from '../ratings/rating.entity';
import { User } from '../users/user.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Store, Rating, User])],
    providers: [OwnerService],
    controllers: [OwnerController],
})
export class OwnerModule { }
