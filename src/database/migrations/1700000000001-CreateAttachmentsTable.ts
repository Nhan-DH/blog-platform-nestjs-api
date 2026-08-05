import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateAttachmentsTable1700000000001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'attachments',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'uuid_generate_v4()',
          },
          {
            name: 'attachable_type',
            type: 'varchar',
            length: '50',
          },
          {
            name: 'attachable_id',
            type: 'uuid',
          },
          {
            name: 'file_name',
            type: 'varchar',
          },
          {
            name: 'file_type',
            type: 'varchar',
          },
          {
            name: 'file_size',
            type: 'int',
          },
          {
            name: 'url',
            type: 'varchar',
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('attachments');
  }
}
