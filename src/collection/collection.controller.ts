import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Delete,
  Param,
  UseGuards,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CollectionService } from './collection.service';
import { CreateCollectionDto } from './dto/create-collection.dto';
import { UpdateCollectionDto } from './dto/update-collection.dto';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../roles/roles.guard';

@ApiTags('Collections')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller({
  path: 'collections',
  version: '1',
})
export class CollectionController {
  constructor(private readonly collectionService: CollectionService) {}

  @Get()
  findAll() {
    return this.collectionService.findAll();
  }

  @Post()
  create(@Body() createDto: CreateCollectionDto) {
    return this.collectionService.create(createDto);
  }

  @Get('by-period')
  findByPeriod(@Query('month') month: string, @Query('year') year: string) {
    return this.collectionService.findByPeriod(month, year);
  }

  @Patch('upsert')
  upsert(
    @Query('month') month: string,
    @Query('year') year: string,
    @Body() updateDto: UpdateCollectionDto,
  ) {
    return this.collectionService.upsertByPeriod(month, year, updateDto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDto: UpdateCollectionDto) {
    return this.collectionService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.collectionService.remove(id);
  }
}
