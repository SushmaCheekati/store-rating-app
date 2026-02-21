import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from './rating.entity';
import { Store } from '../stores/store.entity';
import { User } from '../users/user.entity';

export class SubmitRatingDto {
    storeId: number;
    value: number; // 1–5
}

@Injectable()
export class RatingsService {
    constructor(
        @InjectRepository(Rating) private ratingRepo: Repository<Rating>,
        @InjectRepository(Store) private storeRepo: Repository<Store>,
        @InjectRepository(User) private userRepo: Repository<User>,
    ) { }

    async submitRating(userId: number, dto: SubmitRatingDto) {
        if (dto.value < 1 || dto.value > 5) {
            throw new BadRequestException('Rating value must be between 1 and 5');
        }

        const store = await this.storeRepo.findOne({ where: { id: dto.storeId } });
        if (!store) throw new NotFoundException('Store not found');

        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user) throw new NotFoundException('User not found');

        const existing = await this.ratingRepo.findOne({
            where: { user: { id: userId }, store: { id: dto.storeId } },
        });

        if (existing) {
            existing.value = dto.value;
            await this.ratingRepo.save(existing);
            return { message: 'Rating updated', rating: existing };
        }

        const rating = this.ratingRepo.create({ value: dto.value, user, store });
        await this.ratingRepo.save(rating);
        return { message: 'Rating submitted', rating };
    }

    async updateRating(ratingId: number, userId: number, value: number) {
        if (value < 1 || value > 5) {
            throw new BadRequestException('Rating value must be between 1 and 5');
        }

        const rating = await this.ratingRepo.findOne({
            where: { id: ratingId },
            relations: ['user'],
        });
        if (!rating) throw new NotFoundException('Rating not found');
        if (rating.user.id !== userId) {
            throw new BadRequestException('You can only update your own ratings');
        }

        rating.value = value;
        await this.ratingRepo.save(rating);
        return { message: 'Rating updated', rating };
    }
}
