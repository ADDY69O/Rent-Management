import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminOnlyGuard } from '../auth/roles.guard';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { MoveOutTenantDto } from './dto/move-out-tenant.dto';
import { TenantQueryDto } from './dto/tenant-query.dto';
import {
  TenantListResponseDto,
  TenantResponseDto,
} from './dto/tenant-response.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { TenantsService } from './tenants.service';

@UseGuards(JwtAuthGuard, AdminOnlyGuard)
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Get()
  findAll(@Query() query: TenantQueryDto): Promise<TenantListResponseDto> {
    return this.tenantsService.findAll(query);
  }

  @Get(':id')
  findById(@Param('id') id: string): Promise<TenantResponseDto> {
    return this.tenantsService.findById(id);
  }

  @Post()
  create(@Body() dto: CreateTenantDto): Promise<TenantResponseDto> {
    return this.tenantsService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTenantDto,
  ): Promise<TenantResponseDto> {
    return this.tenantsService.update(id, dto);
  }

  @Post(':id/move-out')
  moveOut(
    @Param('id') id: string,
    @Body() dto: MoveOutTenantDto,
  ): Promise<TenantResponseDto> {
    return this.tenantsService.moveOut(id, dto);
  }
}
