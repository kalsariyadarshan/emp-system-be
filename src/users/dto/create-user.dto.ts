import {
  // decorators here
  Transform,
  Type,
} from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  // decorators here
  IsDefined,
  IsEmail,
  IsNotEmpty,
  IsNotEmptyObject,
  IsOptional,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { FileDto } from '../../files/dto/file.dto';
import { RoleDto } from '../../roles/dto/role.dto';
import { StatusDto } from '../../statuses/dto/status.dto';
import { lowerCaseTransformer } from '../../utils/transformers/lower-case.transformer';
class ClientCompanyReferenceDto {
  @ApiProperty({ type: String, example: 'clientCompanyId' })
  @IsDefined()
  @IsNotEmpty()
  id: string | number;
}

export class UserClientCompanySelectionDto {
  @ApiProperty({ type: () => ClientCompanyReferenceDto })
  @IsNotEmpty()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => ClientCompanyReferenceDto)
  clientCompany: ClientCompanyReferenceDto;
}

export class CreateUserDto {
  @ApiPropertyOptional({ example: 'test1@example.com', type: String })
  @Transform(lowerCaseTransformer)
  @IsOptional()
  @IsEmail()
  email?: string | null;

  @ApiPropertyOptional({ example: '+1234567890', type: String })
  @IsOptional()
  phone?: string | null;

  @ApiProperty()
  @MinLength(6)
  password?: string;

  provider?: string;

  socialId?: string | null;

  @ApiProperty({ example: 'John', type: String })
  @IsNotEmpty()
  firstName: string | null;

  @ApiProperty({ example: 'Doe', type: String })
  @IsNotEmpty()
  lastName: string | null;

  @ApiPropertyOptional({ type: () => FileDto })
  @IsOptional()
  photo?: FileDto | null;

  @ApiPropertyOptional({ type: RoleDto })
  @IsOptional()
  @Type(() => RoleDto)
  role?: RoleDto | null;

  @ApiPropertyOptional({ type: StatusDto })
  @IsOptional()
  @Type(() => StatusDto)
  status?: StatusDto;

  @ApiPropertyOptional({ type: Boolean, example: false })
  @IsOptional()
  approve?: boolean;

  @ApiPropertyOptional({ type: String, example: 'Area Name' })
  @IsOptional()
  area?: string | null;

  @ApiPropertyOptional({ type: String, example: 'user', default: 'user' })
  @IsOptional()
  companyRole?: string;

  @ApiPropertyOptional({ type: [UserClientCompanySelectionDto] })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => UserClientCompanySelectionDto)
  clientCompanies?: UserClientCompanySelectionDto[];
}
