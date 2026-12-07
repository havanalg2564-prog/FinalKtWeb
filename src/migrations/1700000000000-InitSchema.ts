import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitSchema1700000000000 implements MigrationInterface {
  name = 'InitSchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "users_role_enum" AS ENUM ('client', 'agent', 'admin')`,
    );
    await queryRunner.query(
      `CREATE TYPE "tickets_status_enum" AS ENUM ('open', 'in_progress', 'resolved', 'closed')`,
    );

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" SERIAL PRIMARY KEY,
        "email" character varying NOT NULL UNIQUE,
        "password" character varying NOT NULL,
        "name" character varying NOT NULL,
        "role" "users_role_enum" NOT NULL DEFAULT 'client',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "categories" (
        "id" SERIAL PRIMARY KEY,
        "name" character varying NOT NULL UNIQUE,
        "description" character varying
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "priorities" (
        "id" SERIAL PRIMARY KEY,
        "name" character varying NOT NULL UNIQUE,
        "level" integer NOT NULL DEFAULT 1
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "tickets" (
        "id" SERIAL PRIMARY KEY,
        "title" character varying NOT NULL,
        "description" text NOT NULL,
        "status" "tickets_status_enum" NOT NULL DEFAULT 'open',
        "clientId" integer NOT NULL,
        "agentId" integer,
        "categoryId" integer NOT NULL,
        "priorityId" integer NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "FK_tickets_client" FOREIGN KEY ("clientId") REFERENCES "users"("id"),
        CONSTRAINT "FK_tickets_agent" FOREIGN KEY ("agentId") REFERENCES "users"("id"),
        CONSTRAINT "FK_tickets_category" FOREIGN KEY ("categoryId") REFERENCES "categories"("id"),
        CONSTRAINT "FK_tickets_priority" FOREIGN KEY ("priorityId") REFERENCES "priorities"("id")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "tickets"`);
    await queryRunner.query(`DROP TABLE "priorities"`);
    await queryRunner.query(`DROP TABLE "categories"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "tickets_status_enum"`);
    await queryRunner.query(`DROP TYPE "users_role_enum"`);
  }
}