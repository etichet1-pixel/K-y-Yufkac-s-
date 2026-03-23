import {
  Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OrderStatus, OrderSource } from './order.entity';

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @ApiOperation({ summary: 'Siparişleri listele' })
  @Get()
  findAll(
    @Query('status') status?: OrderStatus,
    @Query('source') source?: OrderSource,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('search') search?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.ordersService.findAll({ status, source, startDate, endDate, search, page, limit });
  }

  @ApiOperation({ summary: 'Günlük istatistikler' })
  @Get('stats/today')
  getTodayStats() { return this.ordersService.getTodayStats(); }

  @ApiOperation({ summary: 'Günlük siparişler' })
  @Get('daily/:date')
  getDailyOrders(@Param('date') date: string) { return this.ordersService.getDailyOrders(date); }

  @ApiOperation({ summary: 'Sipariş detayı' })
  @Get(':id')
  findOne(@Param('id') id: string) { return this.ordersService.findById(id); }

  @ApiOperation({ summary: 'Yeni sipariş oluştur' })
  @Post()
  create(@Body() body: any) { return this.ordersService.create(body); }

  @ApiOperation({ summary: 'Sipariş güncelle' })
  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) { return this.ordersService.update(id, body); }

  @ApiOperation({ summary: 'Sipariş durumu güncelle' })
  @Put(':id/status')
  updateStatus(@Param('id') id: string, @Body() body: { status: OrderStatus }) {
    return this.ordersService.updateStatus(id, body.status);
  }

  @ApiOperation({ summary: 'Siparişi iptal et' })
  @Delete(':id')
  cancel(@Param('id') id: string, @Body() body?: { reason?: string }) {
    return this.ordersService.cancel(id, body?.reason);
  }
}
