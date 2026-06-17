import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

export class DesignationDetailDto {
  @ApiProperty({ example: 'Security Guard', type: String })
  @IsNotEmpty()
  @IsString()
  designation: string;

  @ApiProperty({ example: 650, type: Number })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  ratePerHead: number;
}

export class CreateGstBillingClientCompanyDto {
  @ApiProperty({ example: 'ABC Pvt Ltd', type: String })
  @IsNotEmpty()
  @IsString()
  companyName: string;

  @ApiProperty({ example: 'ABC April Bill', type: String })
  @IsNotEmpty()
  @IsString()
  billName: string;

  @ApiPropertyOptional({ example: '24ABCDE1234F1Z5', type: String })
  @IsOptional()
  @IsString()
  gstNo?: string;

  @ApiPropertyOptional({ example: 'Ravi Patel', type: String })
  @IsOptional()
  @IsString()
  contactPerson?: string;

  @ApiPropertyOptional({ example: '9876543210', type: String })
  @IsOptional()
  @IsString()
  mobileNo?: string;

  @ApiPropertyOptional({ example: '0261-1234567', type: String })
  @IsOptional()
  @IsString()
  phoneNo?: string;

  @ApiPropertyOptional({ example: 'accounts@abc.com', type: String })
  @IsOptional()
  @ValidateIf((o) => o.email !== '')
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: true, type: Boolean, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: false, type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  isServiceCharge?: boolean;

  @ApiPropertyOptional({ example: 0, type: Number, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  serviceCharges?: number;

  @ApiPropertyOptional({ example: false, type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  isPf?: boolean;

  @ApiPropertyOptional({ example: 12, type: Number, default: 12 })
  @ValidateIf((obj: CreateGstBillingClientCompanyDto) => obj.isPf === true)
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  pfCharges?: number;

  @ApiPropertyOptional({ example: false, type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  isEsic?: boolean;

  @ApiPropertyOptional({ example: 3.25, type: Number, default: 3.25 })
  @ValidateIf((obj: CreateGstBillingClientCompanyDto) => obj.isEsic === true)
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  esicCharges?: number;

  @ApiPropertyOptional({
    type: [DesignationDetailDto],
    example: [{ designation: 'Security Guard', ratePerHead: 650 }],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DesignationDetailDto)
  designationDetails?: DesignationDetailDto[];

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ example: 'Surat', type: String })
  @IsNotEmpty()
  @IsString()
  city: string;

  @ApiProperty({ example: 'Adajan', type: String })
  @IsNotEmpty()
  @IsString()
  area: string;
}
