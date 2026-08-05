import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { AttachmentEntity } from './entities/attachment.entity';

@Injectable()
export class AttachmentsService {
  private readonly uploadRoot = path.join(
    __dirname,
    '..',
    '..',
    'public',
    'uploads',
  );

  constructor(
    @InjectRepository(AttachmentEntity)
    private readonly attachmentRepository: Repository<AttachmentEntity>,
  ) {}

  async saveAvatar(
    file: Express.Multer.File,
    userId: string,
  ): Promise<AttachmentEntity> {
    const ext = path.extname(file.originalname);
    const filename = `${uuidv4()}${ext}`;
    const destDir = path.join(this.uploadRoot, 'avatar');

    fs.mkdirSync(destDir, { recursive: true });

    const destPath = path.join(destDir, filename);
    fs.writeFileSync(destPath, file.buffer);

    const url = `/uploads/avatar/${filename}`;

    const attachment = this.attachmentRepository.create({
      attachable_type: 'user',
      attachable_id: userId,
      file_name: file.originalname,
      file_type: file.mimetype,
      file_size: file.size,
      url,
    });

    return this.attachmentRepository.save(attachment);
  }

  async findById(id: string): Promise<AttachmentEntity> {
    const attachment = await this.attachmentRepository.findOne({
      where: { id },
    });
    if (!attachment) {
      throw new NotFoundException('Attachment not found');
    }
    return attachment;
  }

  async deleteById(id: string): Promise<void> {
    const attachment = await this.findById(id);

    const filePath = path.join(
      this.uploadRoot,
      attachment.url.replace('/uploads/', ''),
    );

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await this.attachmentRepository.remove(attachment);
  }
}
