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
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ClientCompanyService } from './client-company.service';
import { CreateClientCompanyDto } from './dto/create-client-company.dto';
import { UpdateClientCompanyDto } from './dto/update-client-company.dto';
import { QueryClientCompanyDto } from './dto/query-client-company.dto';
import { ClientCompanyDto } from './dto/client-company.dto';
import { AuthGuard } from '@nestjs/passport';
import { AddClientCompanyEmployeeDto } from './dto/add-client-company-employee.dto';
import { AddClientCompanyEmployeesBulkDto } from './dto/add-client-company-employees-bulk.dto';

@ApiTags('Client Company')
@Controller({
  path: 'client-company',
  version: '1',
})
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class ClientCompanyController {
  constructor(private readonly clientCompanyService: ClientCompanyService) {}

  @Post()
  @ApiOperation({ summary: 'Create client company' })
  @ApiResponse({
    status: 201,
    description: 'Client company created successfully',
    type: ClientCompanyDto,
  })
  create(@Body() createClientCompanyDto: CreateClientCompanyDto) {
    return this.clientCompanyService.create(createClientCompanyDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all client companies with search and pagination',
  })
  @ApiResponse({
    status: 200,
    description: 'Client companies retrieved successfully',
  })
  findAll(@Query() query: QueryClientCompanyDto) {
    return this.clientCompanyService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get client company by ID' })
  @ApiResponse({
    status: 200,
    description: 'Client company retrieved successfully',
    type: ClientCompanyDto,
  })
  @ApiResponse({ status: 404, description: 'Client company not found' })
  findOne(@Param('id') id: string) {
    return this.clientCompanyService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update client company' })
  @ApiResponse({
    status: 200,
    description: 'Client company updated successfully',
    type: ClientCompanyDto,
  })
  @ApiResponse({ status: 404, description: 'Client company not found' })
  update(
    @Param('id') id: string,
    @Body() updateClientCompanyDto: UpdateClientCompanyDto,
  ) {
    return this.clientCompanyService.update(id, updateClientCompanyDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete client company' })
  @ApiResponse({
    status: 204,
    description: 'Client company deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Client company not found' })
  remove(@Param('id') id: string) {
    return this.clientCompanyService.remove(id);
  }

  @Get(':id/employees')
  @ApiOperation({ summary: 'Get employees for a client company' })
  @ApiResponse({
    status: 200,
    description: 'Client company employees retrieved successfully',
  })
  getEmployees(@Param('id') id: string) {
    return this.clientCompanyService.getEmployees(id);
  }

  @Get('employees/search')
  @ApiOperation({ summary: 'Search employees from biodata and gunman' })
  @ApiResponse({
    status: 200,
    description: 'Employee search results retrieved successfully',
  })
  searchEmployees(
    @Query('search') search?: string,
    @Query('limit') limit?: string,
  ) {
    const numericLimit = limit ? Number(limit) : undefined;
    return this.clientCompanyService.searchEmployees(search, numericLimit);
  }

  @Post(':id/employees')
  @ApiOperation({ summary: 'Add employee to a client company' })
  @ApiResponse({
    status: 200,
    description: 'Employee added to client company successfully',
  })
  addEmployee(
    @Param('id') id: string,
    @Body() body: AddClientCompanyEmployeeDto,
    @Request() req: any,
  ) {
    return this.clientCompanyService.addEmployee(
      id,
      body.employeeId,
      body.employeeType,
      body.post,
      req.user,
    );
  }

  @Post(':id/employees/bulk')
  @ApiOperation({ summary: 'Add multiple employees to a client company' })
  @ApiResponse({
    status: 200,
    description: 'Employees added to client company successfully',
  })
  addEmployeesBulk(
    @Param('id') id: string,
    @Body() body: AddClientCompanyEmployeesBulkDto,
    @Request() req: any,
  ) {
    return this.clientCompanyService.addEmployeesBulk(
      id,
      body.employees || [],
      req.user,
    );
  }

  @Delete(':id/employees')
  @ApiOperation({ summary: 'Remove employee from a client company' })
  @ApiResponse({
    status: 200,
    description: 'Employee removed from client company successfully',
  })
  removeEmployee(
    @Param('id') id: string,
    @Body() body: AddClientCompanyEmployeeDto,
    @Request() req: any,
  ) {
    return this.clientCompanyService.removeEmployee(
      id,
      body.employeeId,
      body.employeeType,
      req.user,
    );
  }
}
