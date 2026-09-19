import { PartialType } from '@nestjs/mapped-types';
import { CreatePhoneDto } from './create-phone';

export class UpdatePhoneDto extends PartialType(CreatePhoneDto) {}
