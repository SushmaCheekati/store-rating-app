import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    OneToMany,
    JoinColumn,
    CreateDateColumn,
} from 'typeorm';
import { Role } from '../roles/role.entity';
import { Rating } from '../ratings/rating.entity';
import { Store } from '../stores/store.entity';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 60 })
    name: string;

    @Column({ unique: true, length: 255 })
    email: string;

    @Column({ length: 400 })
    address: string;

    @Column()
    password: string;

    @ManyToOne(() => Role, (role) => role.users, { eager: true })
    @JoinColumn({ name: 'role_id' })
    role: Role;

    @OneToMany(() => Rating, (rating) => rating.user)
    ratings: Rating[];

    @OneToMany(() => Store, (store) => store.owner)
    stores: Store[];

    @CreateDateColumn()
    createdAt: Date;
}
