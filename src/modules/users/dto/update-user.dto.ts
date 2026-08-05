import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'nhan' })
  @IsOptional()
  @IsString()
  username?: string;

  @ApiPropertyOptional({ example: 'nhan@example.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 'Backend Developer' })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiPropertyOptional({ example: 'newpassword123' })
  @IsOptional()
  @MinLength(6)
  password?: string;
}
