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
import { BillingService } from './billing.service';
import { BillingDto } from './dto/billing.dto';
import { CreateBillingDto } from './dto/create-billing.dto';
import { QueryBillingDto } from './dto/query-billing.dto';
import { UpdateBillingDto } from './dto/update-billing.dto';

@ApiTags('Billing')
@Controller({
  path: 'billing',
  version: '1',
})
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post()
  @ApiOperation({ summary: 'Create billing record' })
  @ApiResponse({
    status: 201,
    description: 'Billing record created successfully',
    type: BillingDto,
  })
  create(@Body() createDto: CreateBillingDto) {
    return this.billingService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all billing records' })
  @ApiResponse({
    status: 200,
    description: 'Billing records retrieved successfully',
  })
  findAll(@Query() query: QueryBillingDto) {
    return this.billingService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get billing record by ID' })
  @ApiResponse({
    status: 200,
    description: 'Billing record retrieved successfully',
    type: BillingDto,
  })
  findOne(@Param('id') id: string) {
    return this.billingService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update billing record' })
  @ApiResponse({
    status: 200,
    description: 'Billing record updated successfully',
    type: BillingDto,
  })
  update(@Param('id') id: string, @Body() updateDto: UpdateBillingDto) {
    return this.billingService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete billing record' })
  @ApiResponse({
    status: 204,
    description: 'Billing record deleted successfully',
  })
  remove(@Param('id') id: string) {
    return this.billingService.remove(id);
  }
}
