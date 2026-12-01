import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsDateString, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateVoucherDto {
  @ApiProperty({ example: 'GIAM10' })
  @IsString()
  code!: string;

  @ApiProperty({ example: 10, description: 'Phần trăm giảm' })
  @IsInt()
  @Min(1)
  @Max(100)
  discountPercent!: number;

  @ApiPropertyOptional({ example: 300000, description: 'Giảm tối đa (VNĐ), 0 = không giới hạn' })
  @IsOptional()
  @IsInt()
  @Min(0)
  maxDiscount?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @ApiPropertyOptional({ example: '2026-12-31T23:59:59.000Z' })
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}
