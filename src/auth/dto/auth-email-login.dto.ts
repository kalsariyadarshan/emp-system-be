import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, ValidateIf } from 'class-validator';
import { Transform } from 'class-transformer';
import { lowerCaseTransformer } from '../../utils/transformers/lower-case.transformer';

export class AuthEmailLoginDto {
  @ApiProperty({ example: 'test1@example.com', type: String, required: false })
  @Transform(lowerCaseTransformer)
  @ValidateIf((o) => o.email && o.email.trim() !== '')
  @IsEmail()
  @IsNotEmpty()
  email?: string;

  @ApiProperty({ example: '+1234567890', type: String, required: false })
  @ValidateIf((o) => o.phone && o.phone.trim() !== '')
  @IsNotEmpty()
  phone?: string;

  @ApiProperty()
  @IsNotEmpty()
  password: string;
}
