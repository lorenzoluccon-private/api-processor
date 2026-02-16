import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Processor (E2E)', () => {
    let app: INestApplication;

    beforeAll(async () => {
        const moduleFixture: TestingModule =
            await Test.createTestingModule({
                imports: [AppModule],
            }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();
    });

    it('/processor (GET)', async () => {
        const response = await request(app.getHttpServer())
            .get('/processor');

        expect(response.status).toBe(200);
    });

    afterAll(async () => {
        await app.close();
    });
});
