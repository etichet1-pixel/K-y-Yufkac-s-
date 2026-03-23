import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { FinanceService } from './finance.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TransactionType, TransactionCategory } from './transaction.entity';

@ApiTags('Finance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('finance')
export class FinanceController {
  constructor(private financeService: FinanceService) {}

  @ApiOperation({ summary: 'İşlemleri listele' })
  @Get('transactions')
  findAll(
    @Query('type') type?: TransactionType,
    @Query('category') category?: TransactionCategory,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.financeService.findAll({ type, category, startDate, endDate, page, limit });
  }

  @ApiOperation({ summary: 'Dashboard istatistikleri' })
  @Get('dashboard')
  getDashboard(@Query('period') period?: 'day' | 'week' | 'month') {
    return this.financeService.getDashboardStats(period);
  }

  @ApiOperation({ summary: 'Aylık trend (son N ay)' })
  @Get('monthly-trend')
  getMonthlyTrend(@Query('months') months?: number) {
    return this.financeService.getMonthlyTrend(months);
  }

  @ApiOperation({ summary: 'Günlük ciro (son N gün)' })
  @Get('daily-revenue')
  getDailyRevenue(@Query('days') days?: number) {
    return this.financeService.getDailyRevenue(days);
  }

  @ApiOperation({ summary: 'Kategori bazlı dağılım' })
  @Get('category-breakdown')
  getCategoryBreakdown(@Query('startDate') startDate?: string, @Query('endDate') endDate?: string) {
    return this.financeService.getCategoryBreakdown(startDate, endDate);
  }

  @ApiOperation({ summary: 'Yeni işlem ekle' })
  @Post('transactions')
  create(@Body() body: any) { return this.financeService.create(body); }
}
