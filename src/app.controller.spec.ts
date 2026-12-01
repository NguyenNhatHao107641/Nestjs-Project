import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { getModelToken } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import { Room } from './entities/room.entity.js';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        {
          provide: getModelToken(Room.name),
          useValue: { countDocuments: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(0) }) },
        },
        { provide: ConfigService, useValue: { get: vi.fn().mockReturnValue('') } },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return app info object', () => {
      const result = appController.getHello();
      expect(result).toHaveProperty('name', 'Homestay & Hotel Booking API');
      expect(result).toHaveProperty('status', 'online');
    });
  });
});
