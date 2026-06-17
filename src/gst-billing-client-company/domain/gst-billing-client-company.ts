import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const idType = String;

export class GstBillingDesignationDetail {
  @ApiProperty({ type: String, example: 'Security Guard' })
  designation: string;

  @ApiProperty({ type: Number, example: 650 })
  ratePerHead: number;
}

export class GstBillingClientCompany {
  @ApiProperty({ type: idType })
  id: number | string;

  @ApiProperty({ type: String, example: 'ABC Pvt Ltd' })
  companyName: string;

  @ApiProperty({ type: String, example: 'ABC April Bill' })
  billName: string;

  @ApiPropertyOptional({ type: String, example: '24ABCDE1234F1Z5' })
  gstNo?: string;

  @ApiPropertyOptional({ type: String, example: 'Ravi Patel' })
  contactPerson?: string;

  @ApiPropertyOptional({ type: String, example: '9876543210' })
  mobileNo?: string;

  @ApiPropertyOptional({ type: String, example: '0261-1234567' })
  phoneNo?: string;

  @ApiPropertyOptional({ type: String, example: 'accounts@abc.com' })
  email?: string;

  @ApiProperty({ type: Boolean, default: true, example: true })
  isActive: boolean;

  @ApiProperty({ type: Boolean, default: false, example: false })
  isServiceCharge: boolean;

  @ApiProperty({ type: Number, default: 0, example: 0 })
  serviceCharges: number;

  @ApiProperty({ type: Boolean, default: false, example: false })
  isPf: boolean;

  @ApiPropertyOptional({ type: Number, default: 12, example: 12 })
  pfCharges?: number;

  @ApiProperty({ type: Boolean, default: false, example: false })
  isEsic: boolean;

  @ApiPropertyOptional({ type: Number, default: 3.25, example: 3.25 })
  esicCharges?: number;

  @ApiProperty({ type: [GstBillingDesignationDetail], default: [] })
  designationDetails: GstBillingDesignationDetail[];

  @ApiPropertyOptional({ type: String })
  remark?: string;

  @ApiPropertyOptional({ type: String })
  address?: string;

  @ApiProperty({ type: String, example: 'Surat' })
  city: string;

  @ApiProperty({ type: String, example: 'Adajan' })
  area: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiPropertyOptional()
  deletedAt?: Date;
}
