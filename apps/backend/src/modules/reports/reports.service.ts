import { Injectable } from '@nestjs/common';
import { OrdersService } from '../orders/orders.service';
import { FinanceService } from '../finance/finance.service';
import { CustomersService } from '../customers/customers.service';
import { ProductionService } from '../production/production.service';
import * as dayjs from 'dayjs';

@Injectable()
export class ReportsService {
  constructor(
    private ordersService: OrdersService,
    private financeService: FinanceService,
    private customersService: CustomersService,
    private productionService: ProductionService,
  ) {}

  async getDashboardOverview() {
    const [todayStats, monthlyFinance, customerStats, productionStats, dailyRevenue, monthlyTrend] =
      await Promise.all([
        this.ordersService.getTodayStats(),
        this.financeService.getDashboardStats('month'),
        this.customersService.getStats(),
        this.productionService.getProductionStats(30),
        this.financeService.getDailyRevenue(14),
        this.financeService.getMonthlyTrend(6),
      ]);

    return {
      today: todayStats,
      finance: monthlyFinance,
      customers: customerStats,
      production: productionStats,
      dailyRevenue,
      monthlyTrend,
    };
  }

  async getSalesReport(startDate: string, endDate: string) {
    const [orders, revenue, breakdown] = await Promise.all([
      this.ordersService.findAll({ startDate, endDate, limit: 1000 }),
      this.financeService.getDashboardStats('month'),
      this.financeService.getCategoryBreakdown(startDate, endDate),
    ]);

    return {
      period: { startDate, endDate },
      totalOrders: orders.total,
      orders: orders.items,
      revenue,
      breakdown,
    };
  }

  async getAiSalesForecast() {
    // Simple trend-based AI forecast
    const trend = await this.financeService.getMonthlyTrend(3);
    if (trend.length < 2) return { forecast: 0, confidence: 'low', suggestion: 'Yetersiz veri' };

    const avgGrowth = trend.reduce((sum, m, i) => {
      if (i === 0) return sum;
      const prev = trend[i - 1].income;
      return sum + (prev > 0 ? (m.income - prev) / prev : 0);
    }, 0) / (trend.length - 1);

    const lastMonth = trend[trend.length - 1].income;
    const forecastNextMonth = lastMonth * (1 + avgGrowth);
    const todayRevenue = (await this.financeService.getDashboardStats('day')).totalIncome;
    const daysInMonth = dayjs().daysInMonth();
    const dayOfMonth = dayjs().date();
    const projectedMonth = (todayRevenue / dayOfMonth) * daysInMonth;

    const avgDailyProduction = projectedMonth / daysInMonth;
    const suggestedDailyUnits = Math.ceil(avgDailyProduction / 35); // assuming 35 TL avg price

    return {
      forecastNextMonth: Math.round(forecastNextMonth),
      projectedCurrentMonth: Math.round(projectedMonth),
      growthRate: Math.round(avgGrowth * 100 * 100) / 100,
      suggestedDailyProduction: suggestedDailyUnits,
      confidence: trend.length >= 3 ? 'medium' : 'low',
      suggestion: `Yarın için tahmini ${suggestedDailyUnits} adet yufka üretilmesi öneriliyor.`,
      insights: [
        avgGrowth > 0
          ? `Satışlar son ${trend.length} ayda ortalama %${Math.round(avgGrowth * 100)} büyüyor`
          : `Satışlarda düşüş eğilimi var, pazarlama kampanyası önerilir`,
        `Bu ay tahmini ciro: ${Math.round(projectedMonth).toLocaleString('tr-TR')} TL`,
      ],
    };
  }

  async exportToJson(type: 'orders' | 'customers' | 'finance', params?: any) {
    switch (type) {
      case 'orders':
        return this.ordersService.findAll({ ...params, limit: 10000 });
      case 'customers':
        return this.customersService.findAll({ limit: 10000 });
      case 'finance':
        return this.financeService.findAll({ limit: 10000 });
    }
  }
}
