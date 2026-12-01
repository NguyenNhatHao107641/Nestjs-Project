import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, UserDocument, UserRole } from '../../entities/user.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

/**
 * Bài 03: Service và Dependency Injection trong NestJS
 */
@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserDocument> {
    const existing = await this.userModel.findOne({
      email: createUserDto.email.toLowerCase(),
    });
    if (existing) {
      throw new ConflictException('Email này đã được sử dụng');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(createUserDto.password, salt);

    const role = createUserDto.role === UserRole.HOST ? UserRole.HOST : UserRole.CUSTOMER;
    const createdUser = new this.userModel({
      ...createUserDto,
      role,
      email: createUserDto.email.toLowerCase(),
      password: hashedPassword,
    });

    return createdUser.save();
  }

  async findAll(): Promise<UserDocument[]> {
    return this.userModel.find().select('-password -refreshToken').exec();
  }

  async findById(id: Types.ObjectId | string): Promise<UserDocument> {
    const user = await this.userModel.findById(id).select('-password -refreshToken').exec();
    if (!user) {
      throw new NotFoundException(`Không tìm thấy người dùng với ID: ${id}`);
    }
    return user;
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase() }).exec();
  }

  async update(
    id: Types.ObjectId | string,
    updateUserDto: UpdateUserDto,
    isAdmin = false,
  ): Promise<UserDocument> {
    const data: Record<string, unknown> = { ...updateUserDto };
    // Chỉ admin được đổi role; khách không tự phong quyền cho mình.
    if (!isAdmin) delete data.role;
    const updated = await this.userModel
      .findByIdAndUpdate(id, data, { new: true })
      .select('-password -refreshToken')
      .exec();
    if (!updated) {
      throw new NotFoundException(`Không tìm thấy người dùng với ID: ${id}`);
    }
    return updated;
  }

  async remove(id: Types.ObjectId | string): Promise<{ message: string }> {
    const deleted = await this.userModel.findByIdAndDelete(id).exec();
    if (!deleted) {
      throw new NotFoundException(`Không tìm thấy người dùng với ID: ${id}`);
    }
    return { message: 'Đã xóa người dùng thành công' };
  }

  async appendChatHistory(
    userId: string,
    userMessage: string,
    assistantMessage: string,
  ): Promise<void> {
    await this.userModel.findByIdAndUpdate(
      userId,
      {
        $push: {
          chatHistory: {
            $each: [
              { role: 'user', content: userMessage.slice(0, 2000), createdAt: new Date() },
              { role: 'assistant', content: assistantMessage.slice(0, 4000), createdAt: new Date() },
            ],
            $slice: -40,
          },
        },
      },
    ).exec();
  }

  async updateRefreshToken(
    userId: Types.ObjectId | string,
    refreshToken: string | null,
  ): Promise<void> {
    const hashedToken = refreshToken ? await bcrypt.hash(refreshToken, 10) : null;
    await this.userModel
      .findByIdAndUpdate(userId, { refreshToken: hashedToken })
      .exec();
  }
}
