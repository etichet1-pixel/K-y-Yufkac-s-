import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn,
} from 'typeorm';
import { DeliveryRoute } from './delivery-route.entity';
import { Order } from '../orders/order.entity';

export enum StopStatus {
  PENDING = 'pending',
  ARRIVED = 'arrived',
  DELIVERED = 'delivered',
  FAILED = 'failed',
}

@Entity('route_stops')
export class RouteStop {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => DeliveryRoute, (route) => route.stops)
  @JoinColumn()
  route: DeliveryRoute;

  @Column()
  routeId: string;

  @ManyToOne(() => Order, { eager: true })
  @JoinColumn()
  order: Order;

  @Column()
  orderId: string;

  @Column()
  stopOrder: number;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  latitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  longitude: number;

  @Column()
  address: string;

  @Column({ type: 'enum', enum: StopStatus, default: StopStatus.PENDING })
  status: StopStatus;

  @Column({ nullable: true })
  arrivedAt: Date;

  @Column({ nullable: true })
  deliveredAt: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  distanceFromPrevious: number;
}
