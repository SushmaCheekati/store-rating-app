import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    OneToMany,
    CreateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity';

export enum RoleName {
    ADMIN = 'ADMIN',
    USER = 'USER',
    STORE_OWNER = 'STORE_OWNER',
}

@Entity('roles')
export class Role {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'enum', enum: RoleName, unique: true })
    name: RoleName;

    @OneToMany(() => User, (user) => user.role)
    users: User[];

    @CreateDateColumn()
    createdAt: Date;
}
