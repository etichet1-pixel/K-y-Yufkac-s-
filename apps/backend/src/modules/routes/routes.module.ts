import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeliveryRoute } from './delivery-route.entity';
import { RouteStop } from './route-stop.entity';
import { RoutesService } from './routes.service';
import { RoutesController } from './routes.controller';
import { OrdersModule } from '../orders/orders.module';

@Module({
  imports: [TypeOrmModule.forFeature([DeliveryRoute, RouteStop]), OrdersModule],
  providers: [RoutesService],
  controllers: [RoutesController],
  exports: [RoutesService],
})
export class RoutesModule {}
