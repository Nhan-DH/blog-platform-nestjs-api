export class UserDataResponse {
  email: string;
  token: string;
  username: string;
  bio: string | null;
  image: string | null;
}

export class UserResponseDto {
  user: UserDataResponse;
}
