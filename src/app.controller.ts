import { Controller, Get, Inject } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { getModelToken } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import { Model } from 'mongoose';
import { AppService } from './app.service.js';
import { Room, RoomDocument } from './entities/room.entity.js';

/**
 * Endpoint thông tin hệ thống được chuyển sang "/api"
 * để nhường "/" cho trang chủ Frontend (thư mục public/)
 */
@ApiTags('Root - Hệ thống')
@Controller('api')
export class AppController {
  constructor(
    private readonly appService: AppService,
    @Inject(getModelToken(Room.name))
    private readonly roomModel: Model<RoomDocument>,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Trang chủ API & Thông tin hệ thống' })
  getHello() {
    return this.appService.getHello();
  }

  @Get('public-config')
  @ApiOperation({ summary: 'Cấu hình công khai cho frontend (Google Maps API key)' })
  publicConfig() {
    return { googleMapsApiKey: this.configService.get<string>('googleMapsApiKey') || '' };
  }

  @Get('health')
  @ApiOperation({ summary: 'Kiểm tra sức khỏe: MongoDB và số phòng' })
  async health() {
    try {
      const rooms = await this.roomModel.countDocuments().exec();
      return { status: 'ok', mongo: 'connected', rooms, time: new Date().toISOString() };
    } catch (error) {
      return { status: 'error', mongo: 'disconnected', time: new Date().toISOString() };
    }
  }
}
