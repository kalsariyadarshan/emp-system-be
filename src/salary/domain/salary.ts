import { ApiProperty } from '@nestjs/swagger';
import { Biodata } from '../../biodata/domain/biodata';

const idType = String;

export class SalaryGroup {
  @ApiProperty({
    type: idType,
    example: '507f1f77bcf86cd799439011',
  })
  clientCompanyId: string | number;

  @ApiProperty({
    type: String,
    example: 'SO',
  })
  designation: string;

  @ApiProperty({
    type: String,
    example: '17000',
  })
  designationAmount: string;

  @ApiProperty({
    type: Number,
    example: 30,
  })
  days: number;

  @ApiProperty({
    type: Boolean,
    example: true,
  })
  pTax: boolean;

  @ApiProperty({
    type: Boolean,
    example: false,
  })
  medical: boolean;

  @ApiProperty({
    type: Number,
    example: 322.58,
    required: false,
  })
  dailyRate?: number;

  @ApiProperty({
    type: Number,
    example: 3225.8,
    required: false,
  })
  calculatedSalary?: number;

  @ApiProperty({
    type: [Number],
    example: [1, 2, 3, 4, 5, 6],
    required: false,
    description: 'Array of dates present in the month (1-31)',
  })
  daysPresent?: number[];

  @ApiProperty({
    type: Number,
    example: 0,
    required: false,
    description: 'Number of extra duties performed',
  })
  extraDuties?: number;

  @ApiProperty({
    type: [Number],
    example: [1, 2, 3],
    required: false,
    description: 'Array of dates for extra duties (1-31)',
  })
  extraDutiesDays?: number[];
}

export class Salary {
  @ApiProperty({
    type: idType,
  })
  id: number | string;

  @ApiProperty({
    type: idType,
    example: '507f1f77bcf86cd799439011',
  })
  biodataId: string | number;

  @ApiProperty({
    type: String,
    example: 'January',
  })
  month: string;

  @ApiProperty({
    type: Number,
    example: 2024,
    required: false,
  })
  year?: number;

  @ApiProperty({
    type: [SalaryGroup],
  })
  groups: SalaryGroup[];

  @ApiProperty({
    type: Number,
    example: 0,
    required: false,
  })
  mess?: number;

  @ApiProperty({
    type: [Number],
    example: [1000, 500],
    required: false,
  })
  advance?: number[];

  @ApiProperty({
    type: Number,
    example: 0,
    required: false,
  })
  pf?: number;

  @ApiProperty({
    type: Number,
    example: 0,
    required: false,
  })
  esic?: number;

  @ApiProperty({
    type: Number,
    example: 31,
    required: false,
  })
  daysInMonth?: number;

  @ApiProperty({
    type: Number,
    example: 10000,
    required: false,
  })
  totalSalary?: number;

  @ApiProperty({
    type: Number,
    example: 50,
    required: false,
  })
  medicalDeduction?: number;

  @ApiProperty({
    type: Number,
    example: 9950,
    required: false,
  })
  netSalary?: number;

  @ApiProperty({
    type: Number,
    example: 500,
    required: false,
  })
  uniform?: number;

  @ApiProperty({
    type: Number,
    example: 200,
    required: false,
  })
  ptaxTotal?: number;

  @ApiProperty({
    type: String,
    example: 'Panas Gam',
    required: false,
  })
  area?: string;

  @ApiProperty({
    type: Array,
    example: [{ month: 'January', netSalary: 9950 }],
    required: false,
  })
  previousMonths?: Array<{ month: string; netSalary: number }>;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  deletedAt?: Date;

  @ApiProperty({
    type: Biodata,
    required: false,
  })
  biodata?: Biodata;
}
