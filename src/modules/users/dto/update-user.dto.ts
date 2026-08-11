import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateUserDto {
  @ApiPropertyOptional({ example: '' })
  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsString()
  username?: string;

  @ApiPropertyOptional({ example: '' })
  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsString()
  bio?: string;

  @ApiPropertyOptional({ example: '' })
  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @MinLength(6)
  password?: string;

  @ApiPropertyOptional({ type: 'string', format: 'binary', description: 'User avatar image' })
  @IsOptional()
  image?: any;
}
