import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ProductionService } from './production.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ProductionStatus } from './production-plan.entity';

@ApiTags('Production')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('production')
export class ProductionController {
  constructor(private productionService: ProductionService) {}

  @ApiOperation({ summary: 'Üretim planlarını listele' })
  @Get('plans')
  findAll(@Query('date') date?: string, @Query('status') status?: ProductionStatus) {
    return this.productionService.findAll({ date, status });
  }

  @ApiOperation({ summary: 'Siparişlerden otomatik günlük plan oluştur' })
  @Post('plans/generate/:date')
  generateDailyPlan(@Param('date') date: string) {
    return this.productionService.generateDailyPlan(date);
  }

  @ApiOperation({ summary: 'Üretim planı detayı' })
  @Get('plans/:id')
  findOne(@Param('id') id: string) { return this.productionService.findById(id); }

  @ApiOperation({ summary: 'Üretim planı oluştur' })
  @Post('plans')
  create(@Body() body: any) { return this.productionService.create(body); }

  @ApiOperation({ summary: 'Plan durumunu güncelle' })
  @Put('plans/:id/status')
  updateStatus(@Param('id') id: string, @Body() body: { status: ProductionStatus }) {
    return this.productionService.updateStatus(id, body.status);
  }

  @ApiOperation({ summary: 'Gerçek üretim miktarı güncelle' })
  @Put('plans/:id/items/:itemId')
  updateActual(
    @Param('id') id: string,
    @Param('itemId') itemId: string,
    @Body() body: { actualQuantity: number; wasteQuantity: number },
  ) {
    return this.productionService.updateActualProduction(id, itemId, body.actualQuantity, body.wasteQuantity);
  }

  @ApiOperation({ summary: 'İstatistikler' })
  @Get('stats')
  getStats(@Query('days') days?: number) { return this.productionService.getProductionStats(days); }

  @ApiOperation({ summary: 'Stokları listele' })
  @Get('stocks')
  getAllStocks() { return this.productionService.getAllStocks(); }

  @ApiOperation({ summary: 'Düşük stok uyarısı' })
  @Get('stocks/low')
  getLowStocks() { return this.productionService.getLowStocks(); }

  @ApiOperation({ summary: 'Stok ekle' })
  @Post('stocks')
  createStock(@Body() body: any) { return this.productionService.createStock(body); }

  @ApiOperation({ summary: 'Stok güncelle' })
  @Put('stocks/:id')
  updateStock(@Param('id') id: string, @Body() body: { quantity: number }) {
    return this.productionService.updateStock(id, body.quantity);
  }
}
