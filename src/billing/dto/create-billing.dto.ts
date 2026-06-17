import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class BillingItemDto {
  @ApiProperty({ example: 'Security Guard', type: String })
  @IsNotEmpty()
  @IsString()
  designation: string;

  @ApiProperty({ example: 650, type: Number })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  ratePerHead: number;

  @ApiProperty({ example: 5, type: Number })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  noOfPersonnel: number;

  @ApiProperty({ example: 26, type: Number })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  days: number;

  @ApiPropertyOptional({ example: 84500, type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  amount?: number;
}

export class CreateBillingDto {
  @ApiProperty({ example: 'ABC Pvt Ltd', type: String })
  @IsNotEmpty()
  @IsString()
  companyName: string;

  @ApiPropertyOptional({ example: 'gst', enum: ['gst', 'without_gst'] })
  @IsOptional()
  @IsIn(['gst', 'without_gst'])
  billingType?: 'gst' | 'without_gst';

  @ApiProperty({ example: 'April', type: String })
  @IsNotEmpty()
  @IsString()
  month: string;

  @ApiProperty({ example: 30, type: Number })
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  monthDays: number;

  @ApiProperty({ type: [BillingItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BillingItemDto)
  items: BillingItemDto[];

  @ApiProperty({ example: '2026-04-18', type: String })
  @IsDateString()
  billDate: string;

  @ApiPropertyOptional({ example: 'BILL-001', type: String })
  @IsOptional()
  @IsString()
  billNo?: string;

  @ApiPropertyOptional({ example: 18, type: Number, default: 18 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  servicePenalty?: number;

  @ApiPropertyOptional({ example: 0, type: Number, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  shortDutiesAmount?: number;

  @ApiPropertyOptional({ example: 0, type: Number, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  extraDutiesAmount?: number;

  @ApiPropertyOptional({ example: 0, type: Number, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  transportCharges?: number;

  @ApiPropertyOptional({ example: 0, type: Number, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  roomRent?: number;

  @ApiPropertyOptional({ example: false, type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  isPf?: boolean;

  @ApiPropertyOptional({ example: 12, type: Number, default: 12 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  pfPercent?: number;

  @ApiPropertyOptional({ example: false, type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  isEsic?: boolean;

  @ApiPropertyOptional({ example: 3.25, type: Number, default: 3.25 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  esicPercent?: number;

  @ApiPropertyOptional({ example: 0, type: Number, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  esicAmount?: number;

  @ApiPropertyOptional({ example: false, type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  isServiceCharge?: boolean;

  @ApiPropertyOptional({ example: 0, type: Number, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  serviceChargePercent?: number;

  @ApiPropertyOptional({ example: false, type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  isSgst?: boolean;

  @ApiPropertyOptional({ example: 9, type: Number, default: 9 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  sgstPercent?: number;

  @ApiPropertyOptional({ example: 0, type: Number, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  sgstAmount?: number;

  @ApiPropertyOptional({ example: false, type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  isCgst?: boolean;

  @ApiPropertyOptional({ example: 9, type: Number, default: 9 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  cgstPercent?: number;

  @ApiPropertyOptional({ example: 0, type: Number, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  cgstAmount?: number;

  @ApiPropertyOptional({ example: false, type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  isIgst?: boolean;

  @ApiPropertyOptional({ example: 0, type: Number, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  igstPercent?: number;

  @ApiPropertyOptional({ example: 'Some remark', type: String })
  @IsOptional()
  @IsString()
  remark?: string;
}
