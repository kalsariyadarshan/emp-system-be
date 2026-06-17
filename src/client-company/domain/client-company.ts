import { ApiProperty } from '@nestjs/swagger';

const idType = String;

export class Designation {
  @ApiProperty({
    type: String,
    example: 'Manager',
  })
  designation: string;

  @ApiProperty({
    type: String,
    example: '45000',
  })
  basicPay: string;
}

export class ClientCompany {
  @ApiProperty({
    type: idType,
  })
  id: number | string;

  @ApiProperty({
    type: String,
    example: 'ABC Corporation',
  })
  clientCompanyName: string;

  @ApiProperty({
    type: Boolean,
    example: false,
    default: false,
  })
  pTax: boolean;

  @ApiProperty({
    type: Boolean,
    example: false,
    default: false,
  })
  medical: boolean;

  @ApiProperty({
    type: [Designation],
    example: [
      { designation: 'Manager', basicPay: '45000' },
      { designation: 'Supervisor', basicPay: '30000' },
      { designation: 'Staff', basicPay: '20000' },
    ],
  })
  designations: Designation[];

  @ApiProperty({
    type: Boolean,
    example: false,
    default: false,
    required: false,
  })
  enableCustomDateRange?: boolean;

  @ApiProperty({
    type: Number,
    example: 26,
    required: false,
  })
  previousMonthDay?: number;

  @ApiProperty({
    type: Number,
    example: 25,
    required: false,
  })
  currentMonthDay?: number;

  @ApiProperty({
    type: String,
    enum: ['month', 'days'],
    example: 'month',
    default: 'month',
    required: false,
  })
  attendanceSelectionType?: 'month' | 'days';

  @ApiProperty({
    type: [String],
    required: false,
  })
  employeeBiodataIds?: string[];

  @ApiProperty({
    type: [String],
    required: false,
  })
  employeeGunmanIds?: string[];

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  deletedAt?: Date;
}
