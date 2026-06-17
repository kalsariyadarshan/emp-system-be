import { ApiProperty } from '@nestjs/swagger';

const idType = String;

export class Company {
  @ApiProperty({
    type: idType,
  })
  id: number | string;

  @ApiProperty({
    type: String,
    example: 'M/s- INDUSTRIAL SECURITY BUREAU-1',
  })
  name: string;

  @ApiProperty({
    type: String,
    example:
      '15-17, 2nd Floor, Kunti Shopping Center, Deepa Complex, Adajan Road, SURAT-395009',
  })
  address: string;

  @ApiProperty({
    type: String,
    example: '0261-2784353',
  })
  phone1: string;

  @ApiProperty({
    type: String,
    example: '2782215',
  })
  phone2: string;

  @ApiProperty({
    type: String,
    example: 'www.isbsecurity.com',
  })
  website: string;

  @ApiProperty({
    type: String,
    example: 'isbsurat@gmail.com',
  })
  email: string;

  @ApiProperty({
    type: String,
    example: '1234567890123456',
    description: 'Company account number',
  })
  companyAccountNumber: string;

  @ApiProperty({
    type: String,
    example: 'STATE BANK OF INDIA',
  })
  bankName: string;

  @ApiProperty({
    type: String,
    example: 'SBIN0001091',
  })
  ifscCode: string;

  @ApiProperty({
    type: String,
    example: 'KALAWAD ROAD, RAJKOT.',
  })
  bankBranch: string;

  @ApiProperty({
    type: String,
    example: 'AAIFI03310',
  })
  panNo: string;

  @ApiProperty({
    type: String,
    example: '24AAACC1234A1Z1',
  })
  gstNo: string;

  @ApiProperty({
    type: String,
    example: 'INDUSTRIAL SECURITY, FIRE-FIGHTING & VIGILANCE',
  })
  subtitle: string;

  @ApiProperty({
    type: String,
    example: 'SRSRT1966639000',
  })
  pfCode: string;

  @ApiProperty({
    type: String,
    example: '390056603000999',
  })
  esicCode: string;

  @ApiProperty({
    type: String,
    example: 'https://example.com/logo.png',
    description: 'Company logo URL',
  })
  logo?: string;

  @ApiProperty({
    type: [String],
    example: ['Area 1', 'Area 2', 'Area 3'],
    description: 'List of areas',
  })
  areaList: string[];

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  deletedAt?: Date;
}
