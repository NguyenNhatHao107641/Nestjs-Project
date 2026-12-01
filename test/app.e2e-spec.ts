import { Test, TestingModule } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import { mkdirSync, rmSync } from 'node:fs';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { AppModule } from './../src/app.module.js';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter.js';
import { TransformInterceptor } from '../src/common/interceptors/transform.interceptor.js';

describe('AppController (e2e)', () => {
  let app: NestExpressApplication;
  let mongod: MongoMemoryServer;

  beforeAll(async () => {
    // Chạy e2e độc lập: không cần cài MongoDB trên máy.
    process.env.MONGOMS_SYSTEM_BINARY =
      process.env.MONGOMS_SYSTEM_BINARY ||
      join(process.cwd(), 'node_modules', '.cache', 'mongodb-memory-server', 'mongod-x64-win32-8.2.6.exe');
    const dbPath = join(process.cwd(), '.tmp-e2e-mongo');
    mkdirSync(dbPath, { recursive: true });
    mongod = await MongoMemoryServer.create({ instance: { dbPath } });
    process.env.MONGODB_URI = mongod.getUri('homestay_booking_e2e');

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestExpressApplication>();

    // Nhân bản cấu hình bootstrap của main.ts để test đúng hành vi production
    app.useStaticAssets(join(process.cwd(), 'public'), { index: 'index.html' });
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: false }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalInterceptors(new TransformInterceptor());

    await app.init();
  });

  it('/ (GET) - trả về trang chủ Frontend (public/index.html)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect((res) => {
        expect(res.text).toContain('HD Home');
      });
  });

  it('/api (GET) - trả về thông tin hệ thống', () => {
    return request(app.getHttpServer())
      .get('/api')
      .expect(200)
      .expect((res) => {
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('name', 'Homestay & Hotel Booking API');
        expect(res.body.data).toHaveProperty('status', 'online');
      });
  });

  it('/api/health (GET) - báo MongoDB đã kết nối', () => {
    return request(app.getHttpServer())
      .get('/api/health')
      .expect(200)
      .expect((res) => {
        expect(res.body.data.status).toBe('ok');
        expect(res.body.data.mongo).toBe('connected');
      });
  });

  afterAll(async () => {
    await app?.close();
    await mongod?.stop();
    try { rmSync(join(process.cwd(), '.tmp-e2e-mongo'), { recursive: true, force: true }); } catch (_) {}
  });
});
