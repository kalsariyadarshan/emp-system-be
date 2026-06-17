import { Exclude, Expose } from 'class-transformer';
import { FileType } from '../../files/domain/file';
import { Role } from '../../roles/domain/role';
import { Status } from '../../statuses/domain/status';
import { ApiProperty } from '@nestjs/swagger';
import { ClientCompany } from '../../client-company/domain/client-company';

const idType = String;

export class UserClientCompanySelection {
  @ApiProperty({
    type: () => ClientCompany,
  })
  clientCompany: {
    id: ClientCompany['id'];
    clientCompanyName?: ClientCompany['clientCompanyName'];
    enableCustomDateRange?: ClientCompany['enableCustomDateRange'];
    previousMonthDay?: ClientCompany['previousMonthDay'];
    currentMonthDay?: ClientCompany['currentMonthDay'];
    attendanceSelectionType?: ClientCompany['attendanceSelectionType'];
  };
}

export class User {
  @ApiProperty({
    type: idType,
  })
  id: number | string;

  @ApiProperty({
    type: String,
    example: 'john.doe@example.com',
  })
  @Expose({ groups: ['me', 'admin'] })
  email: string | null;

  @ApiProperty({
    type: String,
    example: '+1234567890',
  })
  @Expose({ groups: ['me', 'admin'] })
  phone?: string | null;

  @Exclude({ toPlainOnly: true })
  password?: string;

  @ApiProperty({
    type: String,
    example: 'email',
  })
  @Expose({ groups: ['me', 'admin'] })
  provider: string;

  @ApiProperty({
    type: String,
    example: '1234567890',
  })
  @Expose({ groups: ['me', 'admin'] })
  socialId?: string | null;

  @ApiProperty({
    type: String,
    example: 'John',
  })
  firstName: string | null;

  @ApiProperty({
    type: String,
    example: 'Doe',
  })
  lastName: string | null;

  @ApiProperty({
    type: () => FileType,
  })
  photo?: FileType | null;

  @ApiProperty({
    type: () => Role,
  })
  role?: Role | null;

  @ApiProperty({
    type: () => Status,
  })
  status?: Status;

  @ApiProperty({
    type: Boolean,
    example: false,
  })
  approve?: boolean;

  @ApiProperty({
    type: String,
    example: 'Area Name',
  })
  area?: string | null;

  @ApiProperty({
    type: String,
    example: 'user',
  })
  companyRole?: string;

  @ApiProperty({
    type: [UserClientCompanySelection],
    required: false,
  })
  clientCompanies?: UserClientCompanySelection[];

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  deletedAt: Date;
}
