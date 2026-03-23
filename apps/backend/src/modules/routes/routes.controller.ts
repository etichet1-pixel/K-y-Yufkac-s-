import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { RoutesService } from './routes.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RouteStatus } from './delivery-route.entity';

@ApiTags('Routes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('routes')
export class RoutesController {
  constructor(private routesService: RoutesService) {}

  @ApiOperation({ summary: 'Rotaları listele' })
  @Get()
  findAll(
    @Query('courierId') courierId?: string,
    @Query('date') date?: string,
    @Query('status') status?: RouteStatus,
  ) {
    return this.routesService.findAll({ courierId, date, status });
  }

  @ApiOperation({ summary: 'Rota detayı' })
  @Get(':id')
  findOne(@Param('id') id: string) { return this.routesService.findById(id); }

  @ApiOperation({ summary: 'Google Maps yönlendirme URL' })
  @Get(':id/directions-url')
  getDirectionsUrl(@Param('id') id: string) {
    return this.routesService.getOptimizedDirectionsUrl(id);
  }

  @ApiOperation({ summary: 'Yeni rota oluştur (otomatik optimizasyon)' })
  @Post()
  create(@Body() body: { name: string; routeDate: Date; courierId?: string; orderIds: string[] }) {
    return this.routesService.createRoute(body);
  }

  @ApiOperation({ summary: 'Rotaya durak ekle' })
  @Post(':id/stops')
  addStop(@Param('id') id: string, @Body() body: { orderId: string }) {
    return this.routesService.addStop(id, body);
  }

  @ApiOperation({ summary: 'Rotayı başlat' })
  @Put(':id/start')
  startRoute(@Param('id') id: string) { return this.routesService.startRoute(id); }

  @ApiOperation({ summary: 'Durağı teslim edildi olarak işaretle' })
  @Put(':id/stops/:stopId/complete')
  completeStop(@Param('id') id: string, @Param('stopId') stopId: string) {
    return this.routesService.completeStop(id, stopId);
  }

  @ApiOperation({ summary: 'Rotayı tamamla' })
  @Put(':id/complete')
  completeRoute(@Param('id') id: string) { return this.routesService.completeRoute(id); }
}
