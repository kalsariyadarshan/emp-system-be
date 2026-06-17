import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { ClientCompanyAttendanceService } from './client-company-attendance.service';
import { ClientCompanyAttendanceDto } from './dto/client-company-attendance.dto';
import { CreateClientCompanyAttendanceDto } from './dto/create-client-company-attendance.dto';
import { QueryClientCompanyAttendanceDto } from './dto/query-client-company-attendance.dto';
import { UpdateClientCompanyAttendanceDto } from './dto/update-client-company-attendance.dto';
import { BulkDailyAttendanceDto } from './dto/bulk-daily-attendance.dto';
import { BulkMonthlyAttendanceDto } from './dto/bulk-monthly-attendance.dto';
import { QueryBulkDailyAttendanceDto } from './dto/query-bulk-daily-attendance.dto';
import { QueryBulkMonthlyAttendanceDto } from './dto/query-bulk-monthly-attendance.dto';

@ApiTags('Client Company Attendance')
@Controller({
  path: 'client-company-attendance',
  version: '1',
})
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class ClientCompanyAttendanceController {
  constructor(
    private readonly clientCompanyAttendanceService: ClientCompanyAttendanceService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create client company attendance record' })
  @ApiResponse({ status: 201, type: ClientCompanyAttendanceDto })
  create(@Request() req, @Body() createDto: CreateClientCompanyAttendanceDto) {
    return this.clientCompanyAttendanceService.create(createDto, req.user);
  }

  @Post('bulk-daily')
  @ApiOperation({ summary: 'Create/update daily attendance in bulk by date' })
  saveBulkDaily(@Request() req, @Body() payload: BulkDailyAttendanceDto) {
    return this.clientCompanyAttendanceService.saveBulkDaily(payload, req.user);
  }

  @Post('bulk-monthly')
  @ApiOperation({ summary: 'Create/update monthly attendance in bulk' })
  saveBulkMonthly(@Request() req, @Body() payload: BulkMonthlyAttendanceDto) {
    return this.clientCompanyAttendanceService.saveBulkMonthly(
      payload,
      req.user,
    );
  }

  @Get()
  @ApiOperation({
    summary: 'Get all client company attendance records with filters',
  })
  findAll(@Query() query: QueryClientCompanyAttendanceDto) {
    return this.clientCompanyAttendanceService.findAll(query);
  }

  @Get('bulk-daily')
  @ApiOperation({
    summary:
      'Get selected attendance/extra duty employees for a company and date',
  })
  getBulkDaily(@Query() query: QueryBulkDailyAttendanceDto) {
    return this.clientCompanyAttendanceService.getBulkDaily(query);
  }

  @Get('bulk-monthly')
  @ApiOperation({
    summary: 'Get monthly attendance values for a company, month and year',
  })
  getBulkMonthly(@Query() query: QueryBulkMonthlyAttendanceDto) {
    return this.clientCompanyAttendanceService.getBulkMonthly(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get client company attendance record by ID' })
  @ApiResponse({ status: 200, type: ClientCompanyAttendanceDto })
  findOne(@Param('id') id: string) {
    return this.clientCompanyAttendanceService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update client company attendance record' })
  @ApiResponse({ status: 200, type: ClientCompanyAttendanceDto })
  update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateDto: UpdateClientCompanyAttendanceDto,
  ) {
    return this.clientCompanyAttendanceService.update(id, updateDto, req.user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete client company attendance record' })
  remove(@Request() req, @Param('id') id: string) {
    return this.clientCompanyAttendanceService.remove(id, req.user);
  }
}
