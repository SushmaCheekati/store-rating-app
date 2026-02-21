import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Role, RoleName } from '../roles/role.entity';
import { User } from '../users/user.entity';
import { Store } from '../stores/store.entity';
import { Rating } from '../ratings/rating.entity';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
    constructor(
        @InjectRepository(Role) private roleRepo: Repository<Role>,
        @InjectRepository(User) private userRepo: Repository<User>,
        @InjectRepository(Store) private storeRepo: Repository<Store>,
        @InjectRepository(Rating) private ratingRepo: Repository<Rating>,
    ) { }

    async onApplicationBootstrap() {
        await this.seedRoles();
        await this.seedAdmin();
        await this.seedSampleData();
    }

    private async seedRoles() {
        for (const name of Object.values(RoleName)) {
            const exists = await this.roleRepo.findOne({ where: { name } });
            if (!exists) {
                await this.roleRepo.save(this.roleRepo.create({ name }));
            }
        }
    }

    private async seedAdmin() {
        const adminRole = await this.roleRepo.findOne({ where: { name: RoleName.ADMIN } });
        const exists = await this.userRepo.findOne({ where: { email: 'admin@example.com' } });
        if (!exists && adminRole) {
            await this.userRepo.save(
                this.userRepo.create({
                    name: 'System Administrator Account',
                    email: 'admin@example.com',
                    address: 'Admin Office, 123 Main Street, City, Country',
                    password: await bcrypt.hash('Admin@1234', 10),
                    role: adminRole,
                }),
            );
            console.log('✅ Default admin seeded: admin@example.com / Admin@1234');
        }
    }

    private async seedSampleData() {
        const userRole = await this.roleRepo.findOne({ where: { name: RoleName.USER } });
        const ownerRole = await this.roleRepo.findOne({ where: { name: RoleName.STORE_OWNER } });

        // Sample store owner
        let owner = await this.userRepo.findOne({ where: { email: 'owner1@example.com' } });
        if (!owner && ownerRole) {
            owner = await this.userRepo.save(
                this.userRepo.create({
                    name: 'Sample Store Owner Account',
                    email: 'owner1@example.com',
                    address: '456 Owner Street, Business District, City',
                    password: await bcrypt.hash('Owner@1234', 10),
                    role: ownerRole,
                }),
            );
        }

        // Sample stores
        let store1 = await this.storeRepo.findOne({ where: { email: 'coffeehouse@example.com' } });
        if (!store1) {
            store1 = await this.storeRepo.save(
                this.storeRepo.create({
                    name: 'The Premium Coffee House Store',
                    email: 'coffeehouse@example.com',
                    address: '789 Brew Avenue, Coffee District, City',
                    owner: owner || undefined,
                }),
            );
        }

        let store2 = await this.storeRepo.findOne({ where: { email: 'bookshop@example.com' } });
        if (!store2) {
            store2 = await this.storeRepo.save(
                this.storeRepo.create({
                    name: 'Classic Literature Bookshop Store',
                    email: 'bookshop@example.com',
                    address: '321 Reading Lane, Literary Quarter, City',
                }),
            );
        }

        // Sample normal users
        let user1 = await this.userRepo.findOne({ where: { email: 'user1@example.com' } });
        if (!user1 && userRole) {
            user1 = await this.userRepo.save(
                this.userRepo.create({
                    name: 'John Doe Regular User Account',
                    email: 'user1@example.com',
                    address: '11 User Street, Residential Area, City',
                    password: await bcrypt.hash('User@1234', 10),
                    role: userRole,
                }),
            );
        }

        let user2 = await this.userRepo.findOne({ where: { email: 'user2@example.com' } });
        if (!user2 && userRole) {
            user2 = await this.userRepo.save(
                this.userRepo.create({
                    name: 'Jane Smith Regular User Account',
                    email: 'user2@example.com',
                    address: '22 User Avenue, Residential Block, City',
                    password: await bcrypt.hash('User@1234', 10),
                    role: userRole,
                }),
            );
        }

        // Sample ratings
        if (user1 && store1) {
            const exists = await this.ratingRepo.findOne({
                where: { user: { id: user1.id }, store: { id: store1.id } },
            });
            if (!exists) {
                await this.ratingRepo.save(
                    this.ratingRepo.create({ value: 4, user: user1, store: store1 }),
                );
            }
        }

        if (user2 && store1) {
            const exists = await this.ratingRepo.findOne({
                where: { user: { id: user2.id }, store: { id: store1.id } },
            });
            if (!exists) {
                await this.ratingRepo.save(
                    this.ratingRepo.create({ value: 5, user: user2, store: store1 }),
                );
            }
        }

        if (user1 && store2) {
            const exists = await this.ratingRepo.findOne({
                where: { user: { id: user1.id }, store: { id: store2.id } },
            });
            if (!exists) {
                await this.ratingRepo.save(
                    this.ratingRepo.create({ value: 3, user: user1, store: store2 }),
                );
            }
        }

        console.log('✅ Sample data seeded');
    }
}
