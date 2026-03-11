import {
    Injectable,
    NotFoundException,
    ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/user.entity';
import { Store } from '../stores/store.entity';
import { Role, RoleName } from '../roles/role.entity';
import { Rating } from '../ratings/rating.entity';
import { CreateUserDto, CreateStoreDto, FilterUsersDto } from './admin.dto';

@Injectable()
export class AdminService {
    constructor(
        @InjectRepository(User) private userRepo: Repository<User>,
        @InjectRepository(Store) private storeRepo: Repository<Store>,
        @InjectRepository(Role) private roleRepo: Repository<Role>,
        @InjectRepository(Rating) private ratingRepo: Repository<Rating>,
    ) { }

    async getDashboardStats() {
        const totalUsers = await this.userRepo.count();
        const totalStores = await this.storeRepo.count();
        const totalRatings = await this.ratingRepo.count();

        // ── Role breakdown ──────────────────────────────────────────────
        const roleCounts: { role_name: string; cnt: string }[] = await this.userRepo
            .createQueryBuilder('user')
            .leftJoin('user.role', 'role')
            .select('role.name', 'role_name')
            .addSelect('COUNT(user.id)', 'cnt')
            .groupBy('role.name')
            .getRawMany();

        const usersByRole: Record<string, number> = {};
        for (const r of roleCounts) {
            usersByRole[r.role_name] = Number(r.cnt);
        }

        // ── Rating distribution (1★–5★) ─────────────────────────────────
        const distRaw: { star: string; cnt: string }[] = await this.ratingRepo
            .createQueryBuilder('rating')
            .select('rating.value', 'star')
            .addSelect('COUNT(rating.id)', 'cnt')
            .groupBy('rating.value')
            .orderBy('rating.value', 'ASC')
            .getRawMany();

        const ratingDistribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        for (const d of distRaw) {
            ratingDistribution[Number(d.star)] = Number(d.cnt);
        }

        // ── Platform average rating ─────────────────────────────────────
        const avgRaw = await this.ratingRepo
            .createQueryBuilder('rating')
            .select('AVG(rating.value)', 'avg')
            .getRawOne();
        const avgPlatformRating = avgRaw?.avg != null
            ? Math.round(Number(avgRaw.avg) * 10) / 10
            : 0;

        // ── Stores with no owner ────────────────────────────────────────
        const storesWithNoOwner = await this.storeRepo
            .createQueryBuilder('store')
            .where('store.ownerId IS NULL')
            .getCount();

        // ── Top 5 stores by average rating ─────────────────────────────
        const allStores = await this.storeRepo
            .createQueryBuilder('store')
            .leftJoinAndSelect('store.ratings', 'ratings')
            .getMany();

        const scoredStores = allStores
            .filter(s => s.ratings && s.ratings.length > 0)
            .map(s => ({
                id: s.id,
                name: s.name,
                ratingCount: s.ratings.length,
                avgRating:
                    Math.round(
                        (s.ratings.reduce((acc, r) => acc + r.value, 0) / s.ratings.length) * 10,
                    ) / 10,
            }))
            .sort((a, b) => b.avgRating - a.avgRating || b.ratingCount - a.ratingCount)
            .slice(0, 5);

        return {
            totalUsers,
            totalStores,
            totalRatings,
            avgPlatformRating,
            storesWithNoOwner,
            usersByRole,
            ratingDistribution,
            topStores: scoredStores,
        };
    }

    async getUsers(filter: FilterUsersDto) {
        const qb = this.userRepo
            .createQueryBuilder('user')
            .leftJoinAndSelect('user.role', 'role');

        if (filter.search) {
            qb.andWhere(
                '(user.name ILIKE :s OR user.email ILIKE :s)',
                { s: `%${filter.search}%` },
            );
        }
        if (filter.name) qb.andWhere('user.name ILIKE :name', { name: `%${filter.name}%` });
        if (filter.email) qb.andWhere('user.email ILIKE :email', { email: `%${filter.email}%` });
        if (filter.address) qb.andWhere('user.address ILIKE :address', { address: `%${filter.address}%` });
        if (filter.role) qb.andWhere('role.name = :role', { role: filter.role });

        const sortDir = filter.sortDir || filter.sortOrder || 'asc';
        const sortOrder = sortDir.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
        qb.orderBy(
            ['name', 'email', 'address'].includes(filter.sortBy || '')
                ? `user.${filter.sortBy}`
                : 'user.createdAt',
            sortOrder,
        );

        const users = await qb.getMany();
        return users.map((u) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            address: u.address,
            role: u.role?.name,
            createdAt: u.createdAt,
        }));
    }

    async getUserDetail(id: number) {
        const user = await this.userRepo.findOne({
            where: { id },
            relations: ['role', 'stores', 'stores.ratings'],
        });
        if (!user) throw new NotFoundException('User not found');

        let storeRating: number | null = null;
        let storeName: string | null = null;

        if (user.role?.name === RoleName.STORE_OWNER && user.stores?.length > 0) {
            const ratings = user.stores[0].ratings || [];
            storeRating =
                ratings.length > 0
                    ? Math.round((ratings.reduce((s, r) => s + r.value, 0) / ratings.length) * 10) / 10
                    : 0;
            storeName = user.stores[0].name;
        }

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            address: user.address,
            role: user.role?.name,
            createdAt: user.createdAt,
            storeRating,
            storeName,
        };
    }

    async deleteUser(id: number) {
        const user = await this.userRepo.findOne({ where: { id } });
        if (!user) throw new NotFoundException('User not found');
        await this.userRepo.remove(user);
        return { message: 'User deleted' };
    }

    async createUser(dto: CreateUserDto) {
        const existing = await this.userRepo.findOne({ where: { email: dto.email } });
        if (existing) throw new ConflictException('Email already exists');

        const role = await this.roleRepo.findOne({ where: { name: dto.role } });
        if (!role) throw new NotFoundException('Role not found');

        const hashed = await bcrypt.hash(dto.password, 10);
        const user = this.userRepo.create({
            name: dto.name,
            email: dto.email,
            address: dto.address,
            password: hashed,
            role,
        });
        const saved = await this.userRepo.save(user);

        // If store owner, link their store
        if (dto.role === RoleName.STORE_OWNER && dto.storeId) {
            const store = await this.storeRepo.findOne({ where: { id: dto.storeId } });
            if (store) {
                store.owner = saved;
                await this.storeRepo.save(store);
            }
        }

        return { id: saved.id, name: saved.name, email: saved.email, role: role.name };
    }

    async getStores(filter: FilterUsersDto) {
        const qb = this.storeRepo
            .createQueryBuilder('store')
            .leftJoinAndSelect('store.owner', 'owner')
            .leftJoinAndSelect('store.ratings', 'ratings');

        if (filter.search) {
            qb.andWhere(
                '(store.name ILIKE :s OR store.address ILIKE :s)',
                { s: `%${filter.search}%` },
            );
        }
        if (filter.name) qb.andWhere('store.name ILIKE :name', { name: `%${filter.name}%` });
        if (filter.email) qb.andWhere('store.email ILIKE :email', { email: `%${filter.email}%` });
        if (filter.address) qb.andWhere('store.address ILIKE :address', { address: `%${filter.address}%` });

        const sortDir = filter.sortDir || filter.sortOrder || 'asc';
        const sortOrder = sortDir.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
        qb.orderBy(
            ['name', 'email', 'address'].includes(filter.sortBy || '')
                ? `store.${filter.sortBy}`
                : 'store.createdAt',
            sortOrder,
        );

        const stores = await qb.getMany();
        return stores.map((s) => ({
            id: s.id,
            name: s.name,
            email: s.email,
            address: s.address,
            overallRating:
                s.ratings?.length > 0
                    ? Math.round((s.ratings.reduce((acc, r) => acc + r.value, 0) / s.ratings.length) * 10) / 10
                    : 0,
            ratingCount: s.ratings?.length || 0,
            owner: s.owner ? { id: s.owner.id, name: s.owner.name } : null,
        }));
    }

    async createStore(dto: CreateStoreDto) {
        const existing = await this.storeRepo.findOne({ where: { email: dto.email } });
        if (existing) throw new ConflictException('Store email already exists');

        const store = this.storeRepo.create({
            name: dto.name,
            email: dto.email,
            address: dto.address,
        });

        if (dto.ownerId) {
            const owner = await this.userRepo.findOne({ where: { id: dto.ownerId } });
            if (owner) store.owner = owner;
        }

        const saved = await this.storeRepo.save(store);
        return { id: saved.id, name: saved.name, email: saved.email };
    }

    async deleteStore(id: number) {
        const store = await this.storeRepo.findOne({ where: { id } });
        if (!store) throw new NotFoundException('Store not found');
        await this.storeRepo.remove(store);
        return { message: 'Store deleted' };
    }
}
