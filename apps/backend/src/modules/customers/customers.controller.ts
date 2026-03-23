import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CustomersService } from './customers.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CustomerType } from './customer.entity';

@ApiTags('Customers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('customers')
export class CustomersController {
  constructor(private customersService: CustomersService) {}

  @ApiOperation({ summary: 'Müşterileri listele' })
  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('customerType') customerType?: CustomerType,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.customersService.findAll({ search, customerType, page, limit });
  }

  @ApiOperation({ summary: 'Müşteri istatistikleri' })
  @Get('stats')
  getStats() { return this.customersService.getStats(); }

  @ApiOperation({ summary: 'En iyi müşteriler' })
  @Get('top')
  getTopCustomers(@Query('limit') limit?: number) {
    return this.customersService.getTopCustomers(limit);
  }

  @ApiOperation({ summary: 'Koordinatlı müşteriler (harita için)' })
  @Get('with-coordinates')
  getWithCoordinates() { return this.customersService.getCustomersWithCoordinates(); }

  @ApiOperation({ summary: 'Müşteri detayı' })
  @Get(':id')
  findOne(@Param('id') id: string) { return this.customersService.findById(id); }

  @ApiOperation({ summary: 'Yeni müşteri ekle' })
  @Post()
  create(@Body() body: any) { return this.customersService.create(body); }

  @ApiOperation({ summary: 'Müşteri güncelle' })
  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) { return this.customersService.update(id, body); }

  @ApiOperation({ summary: 'Müşteri sil' })
  @Delete(':id')
  remove(@Param('id') id: string) { return this.customersService.remove(id); }
}
