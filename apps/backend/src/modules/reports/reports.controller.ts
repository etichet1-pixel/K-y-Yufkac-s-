import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @ApiOperation({ summary: 'Dashboard genel bakış' })
  @Get('dashboard')
  getDashboard() { return this.reportsService.getDashboardOverview(); }

  @ApiOperation({ summary: 'Satış raporu' })
  @Get('sales')
  getSales(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate || new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
    const end = endDate || new Date().toISOString();
    return this.reportsService.getSalesReport(start, end);
  }

  @ApiOperation({ summary: 'AI destekli satış tahmini' })
  @Get('ai-forecast')
  getAiForecast() { return this.reportsService.getAiSalesForecast(); }

  @ApiOperation({ summary: 'JSON export' })
  @Get('export')
  export(
    @Query('type') type: 'orders' | 'customers' | 'finance',
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.reportsService.exportToJson(type, { startDate, endDate });
  }
}
