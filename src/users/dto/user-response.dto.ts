import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDataDto {
  @ApiProperty({ example: 'nhan@example.com' })
  email: string;

  @ApiProperty({ example: 'jwt_token' })
  token: string;

  @ApiProperty({ example: 'nhan' })
  username: string;

  @ApiProperty({ example: null, nullable: true })
  bio: string | null;

  @ApiProperty({ example: null, nullable: true })
  image: string | null;
}

export class UserResponseDto {
  @ApiProperty({ type: UserResponseDataDto })
  user: UserResponseDataDto;
}
