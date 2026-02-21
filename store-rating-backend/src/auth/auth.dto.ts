import {
    IsEmail,
    IsString,
    MinLength,
    MaxLength,
    Matches,
} from 'class-validator';

export class RegisterDto {
    @IsString()
    @MinLength(20, { message: 'Name must be at least 20 characters' })
    @MaxLength(60, { message: 'Name must be at most 60 characters' })
    name: string;

    @IsEmail({}, { message: 'Invalid email format' })
    email: string;

    @IsString()
    @MaxLength(400, { message: 'Address must be at most 400 characters' })
    address: string;

    @IsString()
    @Matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/, {
        message:
            'Password must be 8-16 characters, contain at least one uppercase letter and one special character',
    })
    password: string;
}

export class LoginDto {
    @IsEmail()
    email: string;

    @IsString()
    password: string;
}

export class UpdatePasswordDto {
    @IsString()
    oldPassword: string;

    @IsString()
    @Matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>\/?]).{8,16}$/, {
        message:
            'Password must be 8-16 characters, contain at least one uppercase letter and one special character',
    })
    newPassword: string;
}
