import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
  Res,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CompanyService } from './company.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { AreasResponseDto } from './dto/areas-response.dto';
import { CompanyDto } from './dto/company.dto';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../roles/roles.decorator';
import { RoleEnum } from '../roles/roles.enum';
import { RolesGuard } from '../roles/roles.guard';
import { Response } from 'express';

@ApiTags('Company')
@Controller({
  path: 'company',
  version: '1',
})
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  @Post()
  @ApiOperation({ summary: 'Create company information' })
  @ApiResponse({
    status: 201,
    description: 'Company information created successfully',
    type: CompanyDto,
  })
  create(@Body() createCompanyDto: CreateCompanyDto) {
    return this.companyService.create(createCompanyDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get company information' })
  @ApiResponse({
    status: 200,
    description: 'Company information retrieved successfully',
    type: CompanyDto,
  })
  findOne() {
    return this.companyService.findOne();
  }

  @Patch()
  @ApiOperation({ summary: 'Update company information' })
  @ApiResponse({
    status: 200,
    description: 'Company information updated successfully',
    type: CompanyDto,
  })
  update(@Body() updateCompanyDto: UpdateCompanyDto) {
    return this.companyService.update(updateCompanyDto);
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete company information' })
  @ApiResponse({
    status: 204,
    description: 'Company information deleted successfully',
  })
  remove() {
    return this.companyService.remove();
  }

  @Get('areas')
  @ApiOperation({ summary: 'Get company areas list' })
  @ApiResponse({
    status: 200,
    description: 'Company areas list retrieved successfully',
    type: AreasResponseDto,
  })
  getAreas() {
    return this.companyService.getAreas();
  }

  @Get('backup/full-database')
  @Roles(RoleEnum.admin)
  @UseGuards(RolesGuard)
  @ApiOperation({
    summary: 'Download full database backup in MongoDB Extended JSON format',
  })
  @ApiResponse({
    status: 200,
    description: 'Full database backup generated successfully',
  })
  async downloadFullDatabaseBackup(@Res({ passthrough: true }) res: Response) {
    const backup = await this.companyService.exportFullDatabaseBackup();
    const fileName = `employee-system-backup-${new Date()
      .toISOString()
      .replace(/[:.]/g, '-')}.json`;

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

    return backup;
  }
}
