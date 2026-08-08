import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
} from 'typeorm';

export class AddAvatarAttachmentToUsers1700000000003 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'users',
      new TableColumn({
        name: 'avatar_attachment_id',
        type: 'uuid',
        isNullable: true,
      }),
    );

    await queryRunner.createForeignKey(
      'users',
      new TableForeignKey({
        name: 'FK_USERS_AVATAR_ATTACHMENT',
        columnNames: ['avatar_attachment_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'attachments',
        onDelete: 'SET NULL',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('users', 'FK_USERS_AVATAR_ATTACHMENT');
    await queryRunner.dropColumn('users', 'avatar_attachment_id');
  }
}
