import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type VoucherDocument = HydratedDocument<Voucher>;

@Schema({ timestamps: true, collection: 'vouchers' })
export class Voucher {
  _id!: Types.ObjectId;

  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  code!: string;

  @Prop({ required: true, min: 1, max: 100 })
  discountPercent!: number;

  @Prop({ default: 0, min: 0 })
  maxDiscount!: number;

  @Prop({ default: true })
  active!: boolean;

  @Prop()
  expiresAt?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

export const VoucherSchema = SchemaFactory.createForClass(Voucher);
