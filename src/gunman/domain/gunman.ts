import { ApiProperty } from '@nestjs/swagger';

const idType = String;

export class Gunman {
  @ApiProperty({
    type: idType,
  })
  id: number | string;

  @ApiProperty({
    type: String,
    example: 'Mr. Vinod Singh',
  })
  name: string;

  @ApiProperty({
    type: String,
    example: 'Shri Chhavinath Singh',
  })
  fathersName: string;

  @ApiProperty({
    type: String,
    example: 'Smt. Anita Devi',
  })
  mothersName: string;

  @ApiProperty({
    type: String,
    example: 'Children',
  })
  nomineeRelation?: string;

  @ApiProperty({
    type: Date,
    example: '1975-01-01',
  })
  dateOfBirth: Date;

  @ApiProperty({
    type: String,
    example:
      'Vill. - Udharnapur Leelapur, Ps. - Amratpur, Dist. - Farrukhabad (U.P.)',
  })
  permanentAddress: string;

  @ApiProperty({
    type: String,
    example: 'GL123456789',
  })
  gunLicenseNo?: string;

  @ApiProperty({
    type: Date,
    example: '2020-01-15',
  })
  dateOfIssue?: Date;

  @ApiProperty({
    type: String,
    example: '9mm Pistol, 12 Bore Shotgun',
  })
  armDescriptions?: string;

  @ApiProperty({
    type: String,
    example: 'Gujarat State',
  })
  areaOfValidityOfLicense?: string;

  @ApiProperty({
    type: String,
    example: 'District Magistrate, Surat',
  })
  licenseIssuingAuthority?: string;

  @ApiProperty({
    type: Date,
    example: '2025-01-15',
  })
  licenseValidUpto?: Date;

  @ApiProperty({
    type: String,
    example: 'ISB Room, Panas Gam, Surat.',
  })
  localAddress: string;

  @ApiProperty({
    type: String,
    example: 'Panas Gam',
  })
  area: string;

  @ApiProperty({
    type: String,
    example: '5,8',
  })
  height: string;

  @ApiProperty({
    type: String,
    example: '49Kg.',
  })
  weight: string;

  @ApiProperty({
    type: String,
    example: '10thPassed',
  })
  education: string;

  @ApiProperty({
    type: String,
    example: 'M/s. Kalamandir Jewellers Ltd, Ghod Dod Road, Surat',
  })
  unitDeployedAt: string;

  @ApiProperty({
    type: Date,
    example: '2021-09-01',
  })
  deployedDate: Date;

  @ApiProperty({
    type: String,
    example: 'Security Guard',
  })
  post: string;

  @ApiProperty({
    type: String,
    example: '9336-3733-0259',
  })
  aadharNumber: string;

  @ApiProperty({
    type: String,
    example: '7897828451',
  })
  mobileNumber: string;

  @ApiProperty({
    type: String,
    example: 'Rajesh',
  })
  referencePersonName: string;

  @ApiProperty({
    type: String,
    example: 'R1422',
  })
  employeeId?: string;

  @ApiProperty({
    type: String,
    example: 'path/to/photo.jpg',
  })
  photo?: string;

  @ApiProperty({
    type: String,
    example: 'https://cloudinary.com/image/aadhar-front.jpg',
  })
  aadharCardFront?: string;

  @ApiProperty({
    type: String,
    example: 'https://cloudinary.com/image/aadhar-back.jpg',
  })
  aadharCardBack?: string;

  @ApiProperty({
    type: String,
    example: 'Shri Ram Kumar Singh',
  })
  gramSarpanchName?: string;

  @ApiProperty({
    type: String,
    example: '9876543210',
  })
  gramSarpanchPhone?: string;

  @ApiProperty({
    type: String,
    example: 'https://cloudinary.com/image/banking-details.jpg',
  })
  bankingDetails?: string;

  @ApiProperty({
    type: String,
    example: 'State Bank of India',
  })
  bankName?: string;

  @ApiProperty({
    type: String,
    example: '123456789012',
  })
  accountNo?: string;

  @ApiProperty({
    type: String,
    example: 'Vinod Singh',
  })
  accountHolderName?: string;

  @ApiProperty({
    type: String,
    example: 'NEFT',
    enum: ['DCR', 'NEFT'],
  })
  method?: 'DCR' | 'NEFT';

  @ApiProperty({
    type: String,
    example: 'SBIN0001234',
  })
  ifscCode?: string;

  @ApiProperty({
    type: String,
    example: 'Main Branch, Surat, Gujarat - 395001',
  })
  bankAddress?: string;

  @ApiProperty({
    type: String,
    example: 'https://cloudinary.com/image/gunman-license.jpg',
  })
  gunmanLicense?: string;

  @ApiProperty({
    type: String,
    example: 'https://cloudinary.com/image/renewal-date.jpg',
  })
  renewalDate?: string;

  @ApiProperty({
    type: Date,
    example: '2021-09-01',
  })
  dateFromWhichDeployed?: Date;

  @ApiProperty({
    type: String,
    example: '123456789012',
    description: 'Universal Account Number',
  })
  uan?: string;

  @ApiProperty({
    type: String,
    example: 'PF123456789',
    description: 'Provident Fund Number',
  })
  pf?: string;

  @ApiProperty({
    type: String,
    example: 'ESIC123456789',
    description: 'Employee State Insurance Corporation Number',
  })
  esic?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  deletedAt?: Date;
}
