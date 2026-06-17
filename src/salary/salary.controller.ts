import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SalaryService } from './salary.service';
import { CreateSalaryDto } from './dto/create-salary.dto';
import { UpdateSalaryDto } from './dto/update-salary.dto';
import { QuerySalaryDto } from './dto/query-salary.dto';
import { SalaryDto } from './dto/salary.dto';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Salary')
@Controller({
  path: 'salary',
  version: '1',
})
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class SalaryController {
  constructor(private readonly salaryService: SalaryService) {}

  @Post()
  @ApiOperation({ summary: 'Create salary record' })
  @ApiResponse({
    status: 201,
    description: 'Salary record created successfully',
    type: SalaryDto,
  })
  create(@Body() createSalaryDto: CreateSalaryDto) {
    return this.salaryService.create(createSalaryDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all salary records with pagination and filters',
  })
  @ApiResponse({
    status: 200,
    description: 'Salary records retrieved successfully',
  })
  findAll(@Query() query: QuerySalaryDto) {
    return this.salaryService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get salary record by ID' })
  @ApiResponse({
    status: 200,
    description: 'Salary record retrieved successfully',
    type: SalaryDto,
  })
  @ApiResponse({ status: 404, description: 'Salary record not found' })
  findOne(@Param('id') id: string) {
    return this.salaryService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update salary record' })
  @ApiResponse({
    status: 200,
    description: 'Salary record updated successfully',
    type: SalaryDto,
  })
  @ApiResponse({ status: 404, description: 'Salary record not found' })
  update(@Param('id') id: string, @Body() updateSalaryDto: UpdateSalaryDto) {
    return this.salaryService.update(id, updateSalaryDto);
  }

  @Delete('bulk/year/:year')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete all salary records for a specific year' })
  @ApiResponse({
    status: 200,
    description: 'Salary records deleted successfully',
    schema: {
      type: 'object',
      properties: {
        deletedCount: { type: 'number' },
      },
    },
  })
  removeByYear(@Param('year') year: string) {
    return this.salaryService.removeByYear(Number(year));
  }

  @Delete('bulk/month-year/:month/:year')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Delete all salary records for a specific month and year',
  })
  @ApiResponse({
    status: 200,
    description: 'Salary records deleted successfully',
    schema: {
      type: 'object',
      properties: {
        deletedCount: { type: 'number' },
      },
    },
  })
  removeByMonthAndYear(
    @Param('month') month: string,
    @Param('year') year: string,
  ) {
    return this.salaryService.removeByMonthAndYear(month, Number(year));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete salary record' })
  @ApiResponse({
    status: 204,
    description: 'Salary record deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Salary record not found' })
  remove(@Param('id') id: string) {
    return this.salaryService.remove(id);
  }
}
