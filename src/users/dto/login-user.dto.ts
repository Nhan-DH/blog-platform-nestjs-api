import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, ValidateNested } from 'class-validator';

export class LoginUserDataDto {
  @ApiProperty({ example: 'nhan@example.com' })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({ example: '123456' })
  @IsNotEmpty()
  @IsString()
  password: string;
}

export class LoginUserDto {
  @ApiProperty({ type: LoginUserDataDto })
  @ValidateNested()
  @Type(() => LoginUserDataDto)
  user: LoginUserDataDto;
}
