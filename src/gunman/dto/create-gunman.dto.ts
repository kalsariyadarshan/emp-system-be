import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsDateString,
  Matches,
} from 'class-validator';

export class CreateGunmanDto {
  @ApiProperty({ example: 'Mr. Vinod Singh', type: String })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: 'Shri Chhavinath Singh', type: String })
  @IsNotEmpty()
  @IsString()
  fathersName: string;

  @ApiProperty({ example: 'Smt. Anita Devi', type: String })
  @IsNotEmpty()
  @IsString()
  mothersName: string;

  @ApiPropertyOptional({ example: 'Children', type: String })
  @IsOptional()
  @IsString()
  nomineeRelation?: string;

  @ApiProperty({ example: '1975-01-01', type: String })
  @IsNotEmpty()
  @IsDateString()
  dateOfBirth: string;

  @ApiProperty({
    example:
      'Vill. - Udharnapur Leelapur, Ps. - Amratpur, Dist. - Farrukhabad (U.P.)',
    type: String,
  })
  @IsNotEmpty()
  @IsString()
  permanentAddress: string;

  @ApiPropertyOptional({ example: 'GL123456789', type: String })
  @IsOptional()
  @IsString()
  gunLicenseNo?: string;

  @ApiPropertyOptional({ example: '2020-01-15', type: String })
  @IsOptional()
  @IsDateString()
  dateOfIssue?: string;

  @ApiPropertyOptional({ example: '9mm Pistol, 12 Bore Shotgun', type: String })
  @IsOptional()
  @IsString()
  armDescriptions?: string;

  @ApiPropertyOptional({ example: 'Gujarat State', type: String })
  @IsOptional()
  @IsString()
  areaOfValidityOfLicense?: string;

  @ApiPropertyOptional({ example: 'District Magistrate, Surat', type: String })
  @IsOptional()
  @IsString()
  licenseIssuingAuthority?: string;

  @ApiPropertyOptional({ example: '2025-01-15', type: String })
  @IsOptional()
  @IsDateString()
  licenseValidUpto?: string;

  @ApiProperty({ example: 'ISB Room, Panas Gam, Surat.', type: String })
  @IsNotEmpty()
  @IsString()
  localAddress: string;

  @ApiProperty({ example: 'Panas Gam', type: String })
  @IsNotEmpty()
  @IsString()
  area: string;

  @ApiProperty({ example: '5,8', type: String })
  @IsNotEmpty()
  @IsString()
  height: string;

  @ApiProperty({ example: '49Kg.', type: String })
  @IsNotEmpty()
  @IsString()
  weight: string;

  @ApiProperty({ example: '10thPassed', type: String })
  @IsNotEmpty()
  @IsString()
  education: string;

  @ApiProperty({
    example: 'M/s. Kalamandir Jewellers Ltd, Ghod Dod Road, Surat',
    type: String,
  })
  @IsNotEmpty()
  @IsString()
  unitDeployedAt: string;

  @ApiProperty({ example: '2021-09-01', type: String })
  @IsNotEmpty()
  @IsDateString()
  deployedDate: string;

  @ApiProperty({ example: 'Security Guard', type: String })
  @IsNotEmpty()
  @IsString()
  post: string;

  @ApiProperty({ example: '9336-3733-0259', type: String })
  @IsNotEmpty()
  @IsString()
  @Matches(/^\d{4}-\d{4}-\d{4}$/, {
    message: 'Aadhar number must be in format XXXX-XXXX-XXXX',
  })
  aadharNumber: string;

  @ApiProperty({ example: '7897828451', type: String })
  @IsNotEmpty()
  @IsString()
  @Matches(/^\d{10}$/, {
    message: 'Mobile number must be 10 digits',
  })
  mobileNumber: string;

  @ApiProperty({ example: 'Rajesh', type: String })
  @IsNotEmpty()
  @IsString()
  referencePersonName: string;

  @ApiPropertyOptional({ example: 'R1422', type: String })
  @IsOptional()
  @IsString()
  employeeId?: string;

  @ApiPropertyOptional({ example: 'path/to/photo.jpg', type: String })
  @IsOptional()
  @IsString()
  photo?: string;

  @ApiPropertyOptional({
    example: 'https://cloudinary.com/image/aadhar-front.jpg',
    type: String,
  })
  @IsOptional()
  @IsString()
  aadharCardFront?: string;

  @ApiPropertyOptional({
    example: 'https://cloudinary.com/image/aadhar-back.jpg',
    type: String,
  })
  @IsOptional()
  @IsString()
  aadharCardBack?: string;

  @ApiPropertyOptional({ example: 'Shri Ram Kumar Singh', type: String })
  @IsOptional()
  @IsString()
  gramSarpanchName?: string;

  @ApiPropertyOptional({ example: '9876543210', type: String })
  @IsOptional()
  @IsString()
  gramSarpanchPhone?: string;

  @ApiPropertyOptional({
    example: 'https://cloudinary.com/image/banking-details.jpg',
    type: String,
  })
  @IsOptional()
  @IsString()
  bankingDetails?: string;

  @ApiPropertyOptional({ example: 'State Bank of India', type: String })
  @IsOptional()
  @IsString()
  bankName?: string;

  @ApiPropertyOptional({ example: '123456789012', type: String })
  @IsOptional()
  @IsString()
  accountNo?: string;

  @ApiPropertyOptional({ example: 'Vinod Singh', type: String })
  @IsOptional()
  @IsString()
  accountHolderName?: string;

  @ApiPropertyOptional({ example: 'NEFT', enum: ['DCR', 'NEFT'] })
  @IsOptional()
  @IsString()
  @Matches(/^(DCR|NEFT)$/, {
    message: 'Method must be either DCR or NEFT',
  })
  method?: 'DCR' | 'NEFT';

  @ApiPropertyOptional({ example: 'SBIN0001234', type: String })
  @IsOptional()
  @IsString()
  ifscCode?: string;

  @ApiPropertyOptional({
    example: 'Main Branch, Surat, Gujarat - 395001',
    type: String,
  })
  @IsOptional()
  @IsString()
  bankAddress?: string;

  @ApiPropertyOptional({
    example: 'https://cloudinary.com/image/gunman-license.jpg',
    type: String,
  })
  @IsOptional()
  @IsString()
  gunmanLicense?: string;

  @ApiPropertyOptional({
    example: 'https://cloudinary.com/image/renewal-date.jpg',
    type: String,
  })
  @IsOptional()
  @IsString()
  renewalDate?: string;

  @ApiPropertyOptional({ example: '2021-09-01', type: String })
  @IsOptional()
  @IsDateString()
  dateFromWhichDeployed?: string;

  @ApiPropertyOptional({
    example: '123456789012',
    type: String,
    description: 'Universal Account Number',
  })
  @IsOptional()
  @IsString()
  uan?: string;

  @ApiPropertyOptional({
    example: 'PF123456789',
    type: String,
    description: 'Provident Fund Number',
  })
  @IsOptional()
  @IsString()
  pf?: string;

  @ApiPropertyOptional({
    example: 'ESIC123456789',
    type: String,
    description: 'Employee State Insurance Corporation Number',
  })
  @IsOptional()
  @IsString()
  esic?: string;
}
