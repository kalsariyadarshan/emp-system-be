import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const idType = String;

export class BillingItem {
  @ApiProperty({ type: String, example: 'Security Guard' })
  designation: string;

  @ApiProperty({ type: Number, example: 650 })
  ratePerHead: number;

  @ApiProperty({ type: Number, example: 5 })
  noOfPersonnel: number;

  @ApiProperty({ type: Number, example: 26 })
  days: number;

  @ApiProperty({ type: Number, example: 84500 })
  amount: number;
}

export class Billing {
  @ApiProperty({ type: idType })
  id: number | string;

  @ApiProperty({ type: String, example: 'ABC Pvt Ltd' })
  companyName: string;

  @ApiPropertyOptional({ type: String, example: 'gst' })
  billingType?: 'gst' | 'without_gst';

  @ApiProperty({ type: String, example: 'April' })
  month: string;

  @ApiProperty({ type: Number, example: 30 })
  monthDays: number;

  @ApiProperty({ type: [BillingItem] })
  items: BillingItem[];

  @ApiProperty({ type: String, example: '2026-04-18' })
  billDate: string;

  @ApiPropertyOptional({ type: String, example: 'BILL-001' })
  billNo?: string;

  @ApiProperty({ type: Number, example: 84500 })
  subTotal: number;

  @ApiProperty({ type: Number, example: 0 })
  servicePenalty: number;

  @ApiProperty({ type: Number, example: 0 })
  shortDutiesAmount: number;

  @ApiProperty({ type: Number, example: 0 })
  extraDutiesAmount: number;

  @ApiProperty({ type: Number, example: 0 })
  transportCharges: number;

  @ApiProperty({ type: Number, example: 0 })
  roomRent: number;

  @ApiPropertyOptional({ type: Boolean, example: false })
  isPf?: boolean;

  @ApiPropertyOptional({ type: Number, example: 12 })
  pfPercent?: number;

  @ApiProperty({ type: Number, example: 10140 })
  pfAmount: number;

  @ApiPropertyOptional({ type: Boolean, example: false })
  isEsic?: boolean;

  @ApiPropertyOptional({ type: Number, example: 3.25 })
  esicPercent?: number;

  @ApiProperty({ type: Number, example: 2746.25 })
  esicAmount: number;

  @ApiPropertyOptional({ type: Boolean, example: false })
  isServiceCharge?: boolean;

  @ApiPropertyOptional({ type: Number, example: 10 })
  serviceChargePercent?: number;

  @ApiProperty({ type: Number, example: 0 })
  serviceChargeAmount: number;

  @ApiPropertyOptional({ type: Boolean, example: false })
  isSgst?: boolean;

  @ApiPropertyOptional({ type: Number, example: 9 })
  sgstPercent?: number;

  @ApiProperty({ type: Number, example: 7605 })
  sgstAmount: number;

  @ApiPropertyOptional({ type: Boolean, example: false })
  isCgst?: boolean;

  @ApiPropertyOptional({ type: Number, example: 9 })
  cgstPercent?: number;

  @ApiProperty({ type: Number, example: 7605 })
  cgstAmount: number;

  @ApiPropertyOptional({ type: Boolean, example: false })
  isIgst?: boolean;

  @ApiPropertyOptional({ type: Number, example: 18 })
  igstPercent?: number;

  @ApiProperty({ type: Number, example: 0 })
  igstAmount: number;

  @ApiProperty({ type: Number, example: 112596.25 })
  totalAmount: number;

  @ApiPropertyOptional({ type: String, example: 'Some remark' })
  remark?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiPropertyOptional()
  deletedAt?: Date;
}
