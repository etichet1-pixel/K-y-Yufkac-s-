import { Module } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { OrdersModule } from '../orders/orders.module';
import { FinanceModule } from '../finance/finance.module';
import { CustomersModule } from '../customers/customers.module';
import { ProductionModule } from '../production/production.module';

@Module({
  imports: [OrdersModule, FinanceModule, CustomersModule, ProductionModule],
  providers: [ReportsService],
  controllers: [ReportsController],
})
export class ReportsModule {}
