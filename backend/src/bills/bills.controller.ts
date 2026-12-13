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
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminOnlyGuard } from '../auth/roles.guard';
import { BillsService } from './bills.service';
import { BillQueryDto } from './dto/bill-query.dto';
import {
  BillListResponseDto,
  BillPrefillDto,
  BillResponseDto,
} from './dto/bill-response.dto';
import { CreateBillDto } from './dto/create-bill.dto';
import { UpdateBillDto } from './dto/update-bill.dto';

@UseGuards(JwtAuthGuard, AdminOnlyGuard)
@Controller('bills')
export class BillsController {
  constructor(private readonly billsService: BillsService) {}

  @Get()
  findAll(@Query() query: BillQueryDto): Promise<BillListResponseDto> {
    return this.billsService.findAll(query);
  }

  @Get('prefill/:tenantId')
  getPrefill(@Param('tenantId') tenantId: string): Promise<BillPrefillDto> {
    return this.billsService.getPrefillForTenant(tenantId);
  }

  @Get(':id')
  findById(@Param('id') id: string): Promise<BillResponseDto> {
    return this.billsService.findById(id);
  }

  @Post()
  create(@Body() dto: CreateBillDto): Promise<BillResponseDto> {
    return this.billsService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateBillDto,
  ): Promise<BillResponseDto> {
    return this.billsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string): Promise<void> {
    return this.billsService.remove(id);
  }
}
