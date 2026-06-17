import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class QuerySalaryDto {
  @ApiPropertyOptional({ example: 1, type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 10, type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 10;

  @ApiPropertyOptional({ example: '507f1f77bcf86cd799439011', type: String })
  @IsOptional()
  @IsString()
  biodataId?: string;

  @ApiPropertyOptional({ example: 'January', type: String })
  @IsOptional()
  @IsString()
  month?: string;

  @ApiPropertyOptional({ example: 2024, type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  year?: number;

  @ApiPropertyOptional({ example: 'Panas Gam', type: String })
  @IsOptional()
  @IsString()
  area?: string;

  @ApiPropertyOptional({
    example: '507f1f77bcf86cd799439011',
    type: String,
    description:
      'Filter salaries by client company ID (matches any group with this client company)',
  })
  @IsOptional()
  @IsString()
  clientCompanyId?: string;

  @ApiPropertyOptional({ example: 'createdAt', type: String })
  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({ example: 'desc', enum: ['asc', 'desc'] })
  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc' = 'desc';
}
