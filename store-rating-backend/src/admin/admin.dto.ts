import {
    IsEmail,
    IsString,
    MinLength,
    MaxLength,
    Matches,
    IsEnum,
    IsOptional,
    IsNumber,
} from 'class-validator';
import { RoleName } from '../roles/role.entity';

export class CreateUserDto {
    @IsString()
    @MinLength(20, { message: 'Name must be at least 20 characters' })
    @MaxLength(60, { message: 'Name must be at most 60 characters' })
    name: string;

    @IsEmail({}, { message: 'Invalid email format' })
    email: string;

    @IsString()
    @MaxLength(400)
    address: string;

    @IsString()
    @Matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/, {
        message:
            'Password must be 8-16 characters with at least one uppercase letter and one special character',
    })
    password: string;

    @IsEnum(RoleName)
    role: RoleName;

    @IsOptional()
    @IsNumber()
    storeId?: number;
}

export class CreateStoreDto {
    @IsString()
    @MinLength(20, { message: 'Store name must be at least 20 characters' })
    @MaxLength(60, { message: 'Store name must be at most 60 characters' })
    name: string;

    @IsEmail({}, { message: 'Invalid email format' })
    email: string;

    @IsString()
    @MaxLength(400)
    address: string;

    @IsOptional()
    @IsNumber()
    ownerId?: number;
}

export class FilterUsersDto {
    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsString()
    email?: string;

    @IsOptional()
    @IsString()
    address?: string;

    @IsOptional()
    @IsString()
    role?: string;

    @IsOptional()
    @IsString()
    sortBy?: string;

    @IsOptional()
    @IsString()
    sortDir?: string;

    @IsOptional()
    @IsString()
    sortOrder?: string;
}
