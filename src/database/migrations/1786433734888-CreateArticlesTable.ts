import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateArticlesTable1786433734888 implements MigrationInterface {
    name = 'CreateArticlesTable1786433734888'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_USERS_AVATAR_ATTACHMENT"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_FOLLOWS_UNIQUE"`);
        await queryRunner.query(`CREATE TABLE "articles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "slug" character varying NOT NULL, "title" character varying NOT NULL, "description" character varying NOT NULL, "body" text NOT NULL, "tagList" text array NOT NULL DEFAULT '{}', "author_id" uuid NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_1123ff6815c5b8fec0ba9fec370" UNIQUE ("slug"), CONSTRAINT "PK_0a6e2c450d83e0b6052c2793334" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "article_favorites" ("article_id" uuid NOT NULL, "user_id" uuid NOT NULL, CONSTRAINT "PK_31af347dc5116ca4092699a9c83" PRIMARY KEY ("article_id", "user_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_19fa0bc90b91678cc4d30e3737" ON "article_favorites"  ("article_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_8d1bc602f86930d0b609972221" ON "article_favorites"  ("user_id") `);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "image"`);
        await queryRunner.query(`ALTER TABLE "attachments" ALTER COLUMN "created_at" SET DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "attachments" ALTER COLUMN "updated_at" SET DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "UQ_08b384c604eac56fc473b535dfe" UNIQUE ("avatar_attachment_id")`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "created_at" SET DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "updated_at" SET DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "follows" ALTER COLUMN "created_at" SET DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_08b384c604eac56fc473b535dfe" FOREIGN KEY ("avatar_attachment_id") REFERENCES "attachments"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "articles" ADD CONSTRAINT "FK_6515da4dff8db423ce4eb841490" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "article_favorites" ADD CONSTRAINT "FK_19fa0bc90b91678cc4d30e37375" FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "article_favorites" ADD CONSTRAINT "FK_8d1bc602f86930d0b609972221a" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "article_favorites" DROP CONSTRAINT "FK_8d1bc602f86930d0b609972221a"`);
        await queryRunner.query(`ALTER TABLE "article_favorites" DROP CONSTRAINT "FK_19fa0bc90b91678cc4d30e37375"`);
        await queryRunner.query(`ALTER TABLE "articles" DROP CONSTRAINT "FK_6515da4dff8db423ce4eb841490"`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_08b384c604eac56fc473b535dfe"`);
        await queryRunner.query(`ALTER TABLE "follows" ALTER COLUMN "created_at" SET DEFAULT CURRENT_TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "updated_at" SET DEFAULT CURRENT_TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "created_at" SET DEFAULT CURRENT_TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "UQ_08b384c604eac56fc473b535dfe"`);
        await queryRunner.query(`ALTER TABLE "attachments" ALTER COLUMN "updated_at" SET DEFAULT CURRENT_TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "attachments" ALTER COLUMN "created_at" SET DEFAULT CURRENT_TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "users" ADD "image" character varying`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8d1bc602f86930d0b609972221"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_19fa0bc90b91678cc4d30e3737"`);
        await queryRunner.query(`DROP TABLE "article_favorites"`);
        await queryRunner.query(`DROP TABLE "articles"`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_FOLLOWS_UNIQUE" ON "follows" USING btree ("follower_id", "following_id") `);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_USERS_AVATAR_ATTACHMENT" FOREIGN KEY ("avatar_attachment_id") REFERENCES "attachments"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

}
