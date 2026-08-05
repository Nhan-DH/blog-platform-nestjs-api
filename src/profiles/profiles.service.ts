import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FollowEntity } from '../follows/entities/follow.entity';
import { UserEntity } from '../users/entities/user.entity';
import { ProfileDataDto } from './dto/profile-response.dto';

@Injectable()
export class ProfilesService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(FollowEntity)
    private readonly followRepository: Repository<FollowEntity>,
  ) {}

  async getProfile(
    username: string,
    currentUserId?: string,
  ): Promise<ProfileDataDto> {
    const user = await this.userRepository.findOne({
      where: { username },
      relations: { avatar: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    let following = false;
    if (currentUserId) {
      const followRecord = await this.followRepository.findOne({
        where: { follower_id: currentUserId, following_id: user.id },
      });
      following = !!followRecord;
    }

    return {
      username: user.username,
      bio: user.bio,
      image: user.avatar?.url ?? null,
      following,
    };
  }

  async follow(currentUserId: string, username: string): Promise<ProfileDataDto> {
    const target = await this.userRepository.findOne({ where: { username } });
    if (!target) {
      throw new NotFoundException('User not found');
    }

    const exists = await this.followRepository.findOne({
      where: { follower_id: currentUserId, following_id: target.id },
    });

    if (!exists) {
      const follow = this.followRepository.create({
        follower_id: currentUserId,
        following_id: target.id,
      });
      await this.followRepository.save(follow);
    }

    return this.getProfile(username, currentUserId);
  }

  async unfollow(currentUserId: string, username: string): Promise<ProfileDataDto> {
    const target = await this.userRepository.findOne({ where: { username } });
    if (!target) {
      throw new NotFoundException('User not found');
    }

    await this.followRepository.delete({
      follower_id: currentUserId,
      following_id: target.id,
    });

    return this.getProfile(username, currentUserId);
  }
}
