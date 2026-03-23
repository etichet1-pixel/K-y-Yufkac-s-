import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeliveryRoute, RouteStatus } from './delivery-route.entity';
import { RouteStop, StopStatus } from './route-stop.entity';
import { OrdersService } from '../orders/orders.service';
import { OrderStatus } from '../orders/order.entity';
import axios from 'axios';

@Injectable()
export class RoutesService {
  private readonly googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
  // Köy Yufkacısı depot coordinates (Kırıkkale)
  private readonly DEPOT_LAT = 39.8468;
  private readonly DEPOT_LNG = 33.5153;

  constructor(
    @InjectRepository(DeliveryRoute) private routeRepo: Repository<DeliveryRoute>,
    @InjectRepository(RouteStop) private stopRepo: Repository<RouteStop>,
    private ordersService: OrdersService,
  ) {}

  async findAll(filters?: { courierId?: string; date?: string; status?: RouteStatus }) {
    const query = this.routeRepo.createQueryBuilder('route')
      .leftJoinAndSelect('route.courier', 'courier')
      .leftJoinAndSelect('route.stops', 'stops')
      .orderBy('route.routeDate', 'DESC');

    if (filters?.courierId) query.andWhere('route.courierId = :courierId', { courierId: filters.courierId });
    if (filters?.date) query.andWhere('route.routeDate = :date', { date: filters.date });
    if (filters?.status) query.andWhere('route.status = :status', { status: filters.status });

    return query.getMany();
  }

  async findById(id: string) {
    const route = await this.routeRepo.findOne({
      where: { id },
      relations: ['courier', 'stops', 'stops.order', 'stops.order.customer'],
    });
    if (!route) throw new NotFoundException('Rota bulunamadı');
    return route;
  }

  async createRoute(data: {
    name: string;
    routeDate: Date;
    courierId?: string;
    orderIds: string[];
  }) {
    // Fetch orders with delivery coordinates
    const orders = await Promise.all(
      data.orderIds.map((id) => this.ordersService.findById(id)),
    );

    // Filter orders with coordinates
    const ordersWithCoords = orders.filter(
      (o) => o.deliveryLatitude && o.deliveryLongitude,
    );

    // Optimize route using nearest neighbor algorithm
    const optimizedStops = this.optimizeRoute(ordersWithCoords);

    const stops = optimizedStops.map((order, index) =>
      this.stopRepo.create({
        orderId: order.id,
        stopOrder: index + 1,
        latitude: order.deliveryLatitude,
        longitude: order.deliveryLongitude,
        address: order.deliveryAddress || order.customer?.address || '',
      }),
    );

    const route = this.routeRepo.create({
      name: data.name,
      routeDate: data.routeDate,
      courierId: data.courierId,
      stops,
    });

    const saved = await this.routeRepo.save(route);

    // Calculate distance estimate
    await this.calculateRouteMetrics(saved.id);

    return this.findById(saved.id);
  }

  private optimizeRoute(orders: any[]): any[] {
    if (orders.length <= 1) return orders;

    const remaining = [...orders];
    const optimized = [];
    let currentLat = this.DEPOT_LAT;
    let currentLng = this.DEPOT_LNG;

    while (remaining.length > 0) {
      let closestIdx = 0;
      let minDist = Infinity;

      remaining.forEach((order, idx) => {
        const dist = this.haversineDistance(
          currentLat, currentLng,
          order.deliveryLatitude, order.deliveryLongitude,
        );
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });

      const closest = remaining.splice(closestIdx, 1)[0];
      optimized.push(closest);
      currentLat = closest.deliveryLatitude;
      currentLng = closest.deliveryLongitude;
    }

    return optimized;
  }

  private haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // km
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  async calculateRouteMetrics(routeId: string) {
    const route = await this.findById(routeId);
    let totalDistance = 0;

    let prevLat = this.DEPOT_LAT;
    let prevLng = this.DEPOT_LNG;

    for (const stop of route.stops.sort((a, b) => a.stopOrder - b.stopOrder)) {
      const dist = this.haversineDistance(prevLat, prevLng, stop.latitude, stop.longitude);
      await this.stopRepo.update(stop.id, { distanceFromPrevious: dist });
      totalDistance += dist;
      prevLat = stop.latitude;
      prevLng = stop.longitude;
    }

    // Return trip
    totalDistance += this.haversineDistance(prevLat, prevLng, this.DEPOT_LAT, this.DEPOT_LNG);

    const estimatedDuration = totalDistance / 40 * 60; // 40km/h avg, result in minutes
    const fuelCost = totalDistance * 0.15 * 25; // 15L/100km, 25TL/L

    await this.routeRepo.update(routeId, {
      estimatedDistance: totalDistance,
      estimatedDuration,
      fuelCost,
    });
  }

  async startRoute(id: string) {
    const route = await this.findById(id);
    await this.routeRepo.update(id, { status: RouteStatus.IN_PROGRESS, startedAt: new Date() });
    return this.findById(id);
  }

  async completeStop(routeId: string, stopId: string) {
    await this.stopRepo.update(stopId, {
      status: StopStatus.DELIVERED,
      deliveredAt: new Date(),
    });

    // Update order status
    const stop = await this.stopRepo.findOne({ where: { id: stopId } });
    await this.ordersService.updateStatus(stop.orderId, OrderStatus.DELIVERED);

    return this.findById(routeId);
  }

  async completeRoute(id: string) {
    await this.routeRepo.update(id, { status: RouteStatus.COMPLETED, completedAt: new Date() });
    return this.findById(id);
  }

  async addStop(routeId: string, data: { orderId: string }) {
    const route = await this.findById(routeId);
    const order = await this.ordersService.findById(data.orderId);

    const stopOrder = route.stops.length + 1;
    const stop = this.stopRepo.create({
      routeId,
      orderId: data.orderId,
      stopOrder,
      latitude: order.deliveryLatitude,
      longitude: order.deliveryLongitude,
      address: order.deliveryAddress || order.customer?.address || '',
    });

    await this.stopRepo.save(stop);
    await this.calculateRouteMetrics(routeId);
    return this.findById(routeId);
  }

  async getOptimizedDirectionsUrl(routeId: string): Promise<string> {
    const route = await this.findById(routeId);
    const stops = route.stops.sort((a, b) => a.stopOrder - b.stopOrder);

    if (stops.length === 0) return '';

    const origin = `${this.DEPOT_LAT},${this.DEPOT_LNG}`;
    const destination = `${stops[stops.length - 1].latitude},${stops[stops.length - 1].longitude}`;
    const waypoints = stops
      .slice(0, -1)
      .map((s) => `${s.latitude},${s.longitude}`)
      .join('|');

    return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&waypoints=${waypoints}&travelmode=driving`;
  }
}
