import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CollectionItem {
  @ApiProperty({ type: String })
  billingId: string;

  @ApiPropertyOptional({ type: Number, example: 50000 })
  receivedPayment?: number;

  @ApiPropertyOptional({ type: String, example: '2026-04-20' })
  paymentDate?: string;

  @ApiPropertyOptional({ type: String, example: 'NEFT' })
  paymentMode?: string;

  @ApiPropertyOptional({ type: Number, example: 1000 })
  tdsAmt?: number;

  @ApiPropertyOptional({ type: Number, example: 500 })
  othersDed?: number;

  @ApiPropertyOptional({ type: String, example: 'HDFC Bank' })
  bankName?: string;

  @ApiPropertyOptional({ type: Boolean, example: true })
  isPaid?: boolean;
}

export class Collection {
  @ApiProperty({ type: String })
  id: string | number;

  @ApiProperty({ type: String, example: 'April' })
  month: string;

  @ApiProperty({ type: String, example: '2026' })
  year: string;

  @ApiProperty({ type: [CollectionItem] })
  items: CollectionItem[];

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiPropertyOptional()
  deletedAt?: Date;
}
