import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store } from '../stores/store.entity';
import { Rating } from '../ratings/rating.entity';
import { User } from '../users/user.entity';

@Injectable()
export class StoresService {
    constructor(
        @InjectRepository(Store) private storeRepo: Repository<Store>,
        @InjectRepository(Rating) private ratingRepo: Repository<Rating>,
        @InjectRepository(User) private userRepo: Repository<User>,
    ) { }

    async getAllStores(search?: string, userId?: number) {
        const qb = this.storeRepo
            .createQueryBuilder('store')
            .leftJoinAndSelect('store.ratings', 'rating')
            .leftJoinAndSelect('store.owner', 'owner');

        if (search) {
            qb.andWhere(
                '(store.name ILIKE :s OR store.address ILIKE :s)',
                { s: `%${search}%` },
            );
        }

        const stores = await qb.getMany();

        return Promise.all(
            stores.map(async (s) => {
                const overallRating =
                    s.ratings?.length > 0
                        ? Math.round(
                            (s.ratings.reduce((acc, r) => acc + r.value, 0) / s.ratings.length) * 10,
                        ) / 10
                        : 0;

                let myRating: number | null = null;
                let myRatingId: number | null = null;
                if (userId) {
                    const myRatingObj = await this.ratingRepo.findOne({
                        where: { user: { id: userId }, store: { id: s.id } },
                    });
                    if (myRatingObj) {
                        myRating = myRatingObj.value;
                        myRatingId = myRatingObj.id;
                    }
                }

                return {
                    id: s.id,
                    name: s.name,
                    address: s.address,
                    email: s.email,
                    overallRating,
                    ratingCount: s.ratings?.length || 0,
                    myRating,
                    myRatingId,
                };
            }),
        );
    }
}
