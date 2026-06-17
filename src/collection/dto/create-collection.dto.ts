import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class CollectionItemDto {
  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  billingId: string;

  @ApiPropertyOptional({ example: 50000, type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  receivedPayment?: number;

  @ApiPropertyOptional({ example: '2026-04-20', type: String })
  @IsOptional()
  @IsDateString()
  paymentDate?: string;

  @ApiPropertyOptional({ example: 'NEFT', type: String })
  @IsOptional()
  @IsString()
  paymentMode?: string;

  @ApiPropertyOptional({ example: 1000, type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  tdsAmt?: number;

  @ApiPropertyOptional({ example: 500, type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  othersDed?: number;

  @ApiPropertyOptional({ example: 'HDFC Bank', type: String })
  @IsOptional()
  @IsString()
  bankName?: string;

  @ApiPropertyOptional({ example: true, type: Boolean })
  @IsOptional()
  @IsBoolean()
  isPaid?: boolean;
}

export class CreateCollectionDto {
  @ApiProperty({ example: 'April', type: String })
  @IsNotEmpty()
  @IsString()
  month: string;

  @ApiProperty({ example: '2026', type: String })
  @IsNotEmpty()
  @IsString()
  year: string;

  @ApiProperty({ type: [CollectionItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CollectionItemDto)
  items: CollectionItemDto[];
}
