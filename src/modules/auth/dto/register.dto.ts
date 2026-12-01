import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
/** Chỉ cho phép khách đăng ký tài khoản customer/host — admin do hệ thống tạo. */
export enum RegisterRole {
  CUSTOMER = 'customer',
  HOST = 'host',
}

export class RegisterDto {
  @ApiProperty({ example: 'khachhang@gmail.com', description: 'Email đăng ký' })
  @IsEmail({}, { message: 'Email không hợp lệ' })
  @IsNotEmpty({ message: 'Email không được để trống' })
  email!: string;

  @ApiProperty({ example: '123456', description: 'Mật khẩu tối thiểu 6 ký tự' })
  @IsString()
  @MinLength(6, { message: 'Mật khẩu tối thiểu 6 ký tự' })
  password!: string;

  @ApiProperty({ example: 'Trần Văn Nam', description: 'Họ và tên' })
  @IsString()
  @IsNotEmpty({ message: 'Họ tên không được để trống' })
  fullName!: string;

  @ApiPropertyOptional({ example: '0901234567' })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiPropertyOptional({
    enum: RegisterRole,
    default: RegisterRole.CUSTOMER,
    description: 'Vai trò: customer hoặc host (đăng ký làm chủ homestay)',
  })
  @IsOptional()
  @IsEnum(RegisterRole)
  role?: RegisterRole;
}
