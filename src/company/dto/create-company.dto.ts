import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsEmail, IsOptional } from 'class-validator';

export class CreateCompanyDto {
  @ApiProperty({ example: 'M/s- INDUSTRIAL SECURITY BUREAU-1', type: String })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    example:
      '15-17, 2nd Floor, Kunti Shopping Center, Deepa Complex, Adajan Road, SURAT-395009',
    type: String,
  })
  @IsNotEmpty()
  @IsString()
  address: string;

  @ApiProperty({ example: '0261-2784353', type: String })
  @IsNotEmpty()
  @IsString()
  phone1: string;

  @ApiProperty({ example: '2782215', type: String })
  @IsOptional()
  @IsString()
  phone2?: string;

  @ApiProperty({ example: 'www.isbsecurity.com', type: String })
  @IsOptional()
  @IsString()
  website?: string;

  @ApiProperty({ example: 'isbsurat@gmail.com', type: String })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({
    example: '1234567890123456',
    type: String,
    description: 'Company account number',
    required: false,
  })
  @IsOptional()
  @IsString()
  companyAccountNumber?: string;

  @ApiProperty({
    example: 'STATE BANK OF INDIA',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  bankName?: string;

  @ApiProperty({
    example: 'SBIN0001091',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  ifscCode?: string;

  @ApiProperty({
    example: 'KALAWAD ROAD, RAJKOT.',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  bankBranch?: string;

  @ApiProperty({
    example: 'AAIFI03310',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  panNo?: string;

  @ApiProperty({
    example: '24AAACC1234A1Z1',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  gstNo?: string;

  @ApiProperty({
    example: 'INDUSTRIAL SECURITY, FIRE-FIGHTING & VIGILANCE',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  subtitle?: string;

  @ApiProperty({
    example: 'SRSRT1966639000',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  pfCode?: string;

  @ApiProperty({
    example: '390056603000999',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  esicCode?: string;

  @ApiProperty({
    example: 'https://example.com/logo.png',
    type: String,
    description: 'Company logo URL',
    required: false,
  })
  @IsOptional()
  @IsString()
  logo?: string;

  @ApiProperty({
    example: ['Area 1', 'Area 2', 'Area 3'],
    type: [String],
    description: 'List of areas',
    required: false,
  })
  @IsOptional()
  areaList?: string[];
}
