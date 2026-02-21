import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store } from '../stores/store.entity';
import { Rating } from '../ratings/rating.entity';
import { User } from '../users/user.entity';

@Injectable()
export class OwnerService {
    constructor(
        @InjectRepository(Store) private storeRepo: Repository<Store>,
        @InjectRepository(Rating) private ratingRepo: Repository<Rating>,
        @InjectRepository(User) private userRepo: Repository<User>,
    ) { }

    async getDashboard(ownerId: number) {
        const store = await this.storeRepo.findOne({
            where: { owner: { id: ownerId } },
            relations: ['ratings', 'ratings.user'],
        });

        if (!store) throw new NotFoundException('No store found for this owner');

        const ratings = store.ratings || [];
        const avgRating =
            ratings.length > 0
                ? Math.round((ratings.reduce((s, r) => s + r.value, 0) / ratings.length) * 10) / 10
                : 0;

        const raters = ratings.map((r) => ({
            ratingId: r.id,
            userId: r.user?.id,
            userName: r.user?.name,
            userEmail: r.user?.email,
            value: r.value,
            ratedAt: r.updatedAt,
        }));

        return {
            storeId: store.id,
            storeName: store.name,
            avgRating,
            totalRatings: ratings.length,
            raters,
        };
    }
}
