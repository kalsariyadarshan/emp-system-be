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
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { GstBillingClientCompanyService } from './gst-billing-client-company.service';
import { CreateGstBillingClientCompanyDto } from './dto/create-gst-billing-client-company.dto';
import { UpdateGstBillingClientCompanyDto } from './dto/update-gst-billing-client-company.dto';
import { QueryGstBillingClientCompanyDto } from './dto/query-gst-billing-client-company.dto';
import { GstBillingClientCompanyDto } from './dto/gst-billing-client-company.dto';

@ApiTags('GST Billing Client Company')
@Controller({
  path: 'gst-billing-client-company',
  version: '1',
})
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class GstBillingClientCompanyController {
  constructor(
    private readonly gstBillingClientCompanyService: GstBillingClientCompanyService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create GST billing client company' })
  @ApiResponse({
    status: 201,
    description: 'GST billing client company created successfully',
    type: GstBillingClientCompanyDto,
  })
  create(@Body() createDto: CreateGstBillingClientCompanyDto) {
    return this.gstBillingClientCompanyService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all GST billing client companies' })
  @ApiResponse({
    status: 200,
    description: 'GST billing client companies retrieved successfully',
  })
  findAll(@Query() query: QueryGstBillingClientCompanyDto) {
    return this.gstBillingClientCompanyService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get GST billing client company by ID' })
  @ApiResponse({
    status: 200,
    description: 'GST billing client company retrieved successfully',
    type: GstBillingClientCompanyDto,
  })
  @ApiResponse({
    status: 404,
    description: 'GST billing client company not found',
  })
  findOne(@Param('id') id: string) {
    return this.gstBillingClientCompanyService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update GST billing client company' })
  @ApiResponse({
    status: 200,
    description: 'GST billing client company updated successfully',
    type: GstBillingClientCompanyDto,
  })
  @ApiResponse({
    status: 404,
    description: 'GST billing client company not found',
  })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateGstBillingClientCompanyDto,
  ) {
    return this.gstBillingClientCompanyService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete GST billing client company' })
  @ApiResponse({
    status: 204,
    description: 'GST billing client company deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'GST billing client company not found',
  })
  remove(@Param('id') id: string) {
    return this.gstBillingClientCompanyService.remove(id);
  }
}
