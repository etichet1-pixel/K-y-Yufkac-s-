import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductionPlan } from './production-plan.entity';
import { ProductionItem } from './production-item.entity';
import { Stock } from './stock.entity';
import { ProductionService } from './production.service';
import { ProductionController } from './production.controller';
import { OrdersModule } from '../orders/orders.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProductionPlan, ProductionItem, Stock]),
    OrdersModule,
  ],
  providers: [ProductionService],
  controllers: [ProductionController],
  exports: [ProductionService],
})
export class ProductionModule {}
