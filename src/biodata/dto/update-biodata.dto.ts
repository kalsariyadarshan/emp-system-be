import { PartialType } from '@nestjs/swagger';
import { CreateBiodataDto } from './create-biodata.dto';

export class UpdateBiodataDto extends PartialType(CreateBiodataDto) {}
