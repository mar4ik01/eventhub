import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';

export class RegisterDto {
  @IsEmail({}, { message: 'Enter a valid email' })
  email: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(72, { message: 'Password is too long' }) // bcrypt limit
  password: string;

  @IsString()
  @MinLength(2, { message: 'Name is too short' })
  @MaxLength(60)
  name: string;
}
