import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, now } from 'mongoose';
import { EntityDocumentHelper } from '../../../../../utils/document-entity-helper';

export type BillingSchemaDocument = HydratedDocument<BillingSchemaClass>;

class BillingItemSchema {
  @Prop({ type: String, required: true })
  designation: string;

  @Prop({ type: Number, required: true, min: 0 })
  ratePerHead: number;

  @Prop({ type: Number, required: true, min: 0 })
  noOfPersonnel: number;

  @Prop({ type: Number, required: true, min: 0 })
  days: number;

  @Prop({ type: Number, required: true, min: 0 })
  amount: number;
}

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    getters: true,
  },
})
export class BillingSchemaClass extends EntityDocumentHelper {
  @Prop({ type: String, required: true })
  companyName: string;

  @Prop({ type: String, enum: ['gst', 'without_gst'], default: 'gst' })
  billingType?: 'gst' | 'without_gst';

  @Prop({ type: String, required: true })
  month: string;

  @Prop({ type: Number, required: true, min: 1 })
  monthDays: number;

  @Prop({ type: [BillingItemSchema], default: [] })
  items: BillingItemSchema[];

  @Prop({ type: String, required: true })
  billDate: string;

  @Prop({ type: String, default: '' })
  billNo?: string;

  @Prop({ type: Number, default: 0, min: 0 })
  subTotal: number;

  @Prop({ type: Number, default: 0, min: 0 })
  servicePenalty: number;

  @Prop({ type: Number, default: 0, min: 0 })
  shortDutiesAmount: number;

  @Prop({ type: Number, default: 0, min: 0 })
  extraDutiesAmount: number;

  @Prop({ type: Number, default: 0, min: 0 })
  transportCharges: number;

  @Prop({ type: Number, default: 0, min: 0 })
  roomRent: number;

  @Prop({ type: Boolean, default: false })
  isPf?: boolean;

  @Prop({ type: Number, default: 12, min: 0 })
  pfPercent?: number;

  @Prop({ type: Number, default: 0, min: 0 })
  pfAmount: number;

  @Prop({ type: Boolean, default: false })
  isEsic?: boolean;

  @Prop({ type: Number, default: 3.25, min: 0 })
  esicPercent?: number;

  @Prop({ type: Number, default: 0, min: 0 })
  esicAmount: number;

  @Prop({ type: Boolean, default: false })
  isServiceCharge?: boolean;

  @Prop({ type: Number, default: 0, min: 0 })
  serviceChargePercent?: number;

  @Prop({ type: Number, default: 0, min: 0 })
  serviceChargeAmount: number;

  @Prop({ type: Boolean, default: false })
  isSgst?: boolean;

  @Prop({ type: Number, default: 9, min: 0 })
  sgstPercent?: number;

  @Prop({ type: Number, default: 0, min: 0 })
  sgstAmount: number;

  @Prop({ type: Boolean, default: false })
  isCgst?: boolean;

  @Prop({ type: Number, default: 9, min: 0 })
  cgstPercent?: number;

  @Prop({ type: Number, default: 0, min: 0 })
  cgstAmount: number;

  @Prop({ type: Boolean, default: false })
  isIgst?: boolean;

  @Prop({ type: Number, default: 18, min: 0 })
  igstPercent?: number;

  @Prop({ type: Number, default: 0, min: 0 })
  igstAmount: number;

  @Prop({ type: Number, default: 0, min: 0 })
  totalAmount: number;

  @Prop({ type: String, default: '' })
  remark?: string;

  @Prop({ default: now })
  createdAt: Date;

  @Prop({ default: now })
  updatedAt: Date;

  @Prop()
  deletedAt?: Date;
}

export const BillingSchema = SchemaFactory.createForClass(BillingSchemaClass);

BillingSchema.index({ companyName: 1 });
BillingSchema.index({ billNo: 1 });
BillingSchema.index({ month: 1 });
