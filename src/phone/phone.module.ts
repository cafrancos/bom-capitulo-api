import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PhoneController } from './phone.controller';
import { PhoneService } from './phone.service';
import { Phone } from './phone.entity';
import { CustomerModule } from '../customer/customer.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Phone]),
    CustomerModule,
  ],
  controllers: [PhoneController],
  providers: [PhoneService],
})
export class PhoneModule {}
