import { PartialType } from '@nestjs/swagger';
import { CreateGunmanDto } from './create-gunman.dto';

export class UpdateGunmanDto extends PartialType(CreateGunmanDto) {}
