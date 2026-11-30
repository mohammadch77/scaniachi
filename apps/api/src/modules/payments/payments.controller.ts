import { Body, Controller, Post } from '@nestjs/common';
import { IsOptional, IsString } from 'class-validator';
import { PaymentsService } from './payments.service';

class VerifyPaymentDto {
  @IsString()
  authority: string;

  @IsOptional()
  @IsString()
  status?: string;
}

@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('verify')
  verify(@Body() dto: VerifyPaymentDto) {
    return this.payments.verifyOrderPayment(dto.authority, dto.status);
  }
}
