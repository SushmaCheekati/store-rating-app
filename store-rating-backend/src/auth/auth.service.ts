import {
    Injectable,
    UnauthorizedException,
    ConflictException,
    BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/user.entity';
import { Role, RoleName } from '../roles/role.entity';
import { LoginDto, RegisterDto, UpdatePasswordDto } from './auth.dto';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User) private userRepo: Repository<User>,
        @InjectRepository(Role) private roleRepo: Repository<Role>,
        private jwtService: JwtService,
    ) { }

    async register(dto: RegisterDto) {
        const existing = await this.userRepo.findOne({ where: { email: dto.email } });
        if (existing) throw new ConflictException('Email already registered');

        const role = await this.roleRepo.findOne({ where: { name: RoleName.USER } });
        if (!role) throw new BadRequestException('Roles not seeded. Run seed first.');

        const hashed = await bcrypt.hash(dto.password, 10);
        const user = this.userRepo.create({
            name: dto.name,
            email: dto.email,
            address: dto.address,
            password: hashed,
            role,
        });
        await this.userRepo.save(user);
        return { message: 'Registration successful' };
    }

    async login(dto: LoginDto) {
        const user = await this.userRepo.findOne({
            where: { email: dto.email },
            relations: ['role'],
        });
        if (!user) throw new UnauthorizedException('Invalid credentials');

        const valid = await bcrypt.compare(dto.password, user.password);
        if (!valid) throw new UnauthorizedException('Invalid credentials');

        const payload = { sub: user.id, email: user.email, role: user.role.name };
        const token = this.jwtService.sign(payload);

        return {
            accessToken: token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role.name,
            },
        };
    }

    async updatePassword(userId: number, dto: UpdatePasswordDto) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user) throw new UnauthorizedException();

        const valid = await bcrypt.compare(dto.oldPassword, user.password);
        if (!valid) throw new BadRequestException('Current password is incorrect');

        const hashed = await bcrypt.hash(dto.newPassword, 10);
        user.password = hashed;
        await this.userRepo.save(user);
        return { message: 'Password updated successfully' };
    }
}
