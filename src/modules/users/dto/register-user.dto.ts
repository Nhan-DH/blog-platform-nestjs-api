import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class RegisterUserDataDto {
  @ApiProperty({ example: 'nhan' })
  @IsNotEmpty()
  @IsString()
  username: string;

  @ApiProperty({ example: 'nhan@example.com' })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({ example: '123456' })
  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string;
}

export class RegisterUserDto {
  @ApiProperty({ type: RegisterUserDataDto })
  @ValidateNested()
  @Type(() => RegisterUserDataDto)
  user: RegisterUserDataDto;
}
