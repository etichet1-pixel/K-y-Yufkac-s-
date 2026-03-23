import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Like } from 'typeorm';
import { Order, OrderStatus, OrderSource } from './order.entity';
import { OrderItem } from './order-item.entity';
import { CustomersService } from '../customers/customers.service';
import { NotificationsService } from '../notifications/notifications.service';
import * as dayjs from 'dayjs';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    @InjectRepository(OrderItem) private itemRepo: Repository<OrderItem>,
    private customersService: CustomersService,
    private notificationsService: NotificationsService,
  ) {}

  private generateOrderNumber(): string {
    const date = dayjs().format('YYYYMMDD');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `KY-${date}-${random}`;
  }

  async findAll(filters?: {
    status?: OrderStatus;
    source?: OrderSource;
    startDate?: string;
    endDate?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const query = this.orderRepo.createQueryBuilder('order')
      .leftJoinAndSelect('order.customer', 'customer')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('items.product', 'product')
      .orderBy('order.createdAt', 'DESC');

    if (filters?.status) query.andWhere('order.status = :status', { status: filters.status });
    if (filters?.source) query.andWhere('order.source = :source', { source: filters.source });
    if (filters?.startDate) query.andWhere('order.createdAt >= :start', { start: filters.startDate });
    if (filters?.endDate) query.andWhere('order.createdAt <= :end', { end: filters.endDate });
    if (filters?.search) {
      query.andWhere('(order.orderNumber LIKE :search OR customer.fullName LIKE :search OR customer.phone LIKE :search)', {
        search: `%${filters.search}%`,
      });
    }

    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    query.skip((page - 1) * limit).take(limit);

    const [items, total] = await query.getManyAndCount();
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findById(id: string) {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: ['customer', 'items', 'items.product', 'assignedUser'],
    });
    if (!order) throw new NotFoundException('Sipariş bulunamadı');
    return order;
  }

  async findByOrderNumber(orderNumber: string) {
    const order = await this.orderRepo.findOne({ where: { orderNumber } });
    if (!order) throw new NotFoundException('Sipariş bulunamadı');
    return order;
  }

  async create(data: {
    customerId: string;
    items: { productId: string; quantity: number; unitPrice: number; notes?: string }[];
    source?: OrderSource;
    deliveryType?: any;
    deliveryAddress?: string;
    deliveryLatitude?: number;
    deliveryLongitude?: number;
    scheduledDeliveryAt?: Date;
    notes?: string;
    deliveryFee?: number;
  }) {
    const orderNumber = this.generateOrderNumber();

    const items = data.items.map((item) =>
      this.itemRepo.create({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.quantity * item.unitPrice,
        notes: item.notes,
      }),
    );

    const subtotal = items.reduce((sum, item) => sum + Number(item.totalPrice), 0);
    const deliveryFee = data.deliveryFee || 0;
    const total = subtotal + deliveryFee;

    const order = this.orderRepo.create({
      orderNumber,
      customerId: data.customerId,
      items,
      source: data.source || OrderSource.MANUAL,
      deliveryType: data.deliveryType,
      deliveryAddress: data.deliveryAddress,
      deliveryLatitude: data.deliveryLatitude,
      deliveryLongitude: data.deliveryLongitude,
      scheduledDeliveryAt: data.scheduledDeliveryAt,
      notes: data.notes,
      subtotal,
      deliveryFee,
      total,
    });

    const saved = await this.orderRepo.save(order);

    // Update customer stats
    await this.customersService.updateStats(data.customerId, total);

    // Send WhatsApp notification
    const customer = await this.customersService.findById(data.customerId);
    if (customer.isWhatsappSubscribed) {
      await this.notificationsService.sendOrderConfirmation(customer.phone, orderNumber, total);
    }

    return this.findById(saved.id);
  }

  async updateStatus(id: string, status: OrderStatus) {
    const order = await this.findById(id);
    order.status = status;
    if (status === OrderStatus.DELIVERED) {
      order.deliveredAt = new Date();
      // Send delivery notification
      if (order.customer?.isWhatsappSubscribed) {
        await this.notificationsService.sendDeliveryConfirmation(order.customer.phone, order.orderNumber);
      }
    }
    if (status === OrderStatus.OUT_FOR_DELIVERY) {
      if (order.customer?.isWhatsappSubscribed) {
        await this.notificationsService.sendOutForDelivery(order.customer.phone, order.orderNumber);
      }
    }
    return this.orderRepo.save(order);
  }

  async update(id: string, data: Partial<Order>) {
    await this.findById(id);
    await this.orderRepo.update(id, data);
    return this.findById(id);
  }

  async cancel(id: string, reason?: string) {
    return this.updateStatus(id, OrderStatus.CANCELLED);
  }

  async getTodayStats() {
    const today = dayjs().format('YYYY-MM-DD');
    const tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD');

    const orders = await this.orderRepo.find({
      where: { createdAt: Between(new Date(today), new Date(tomorrow)) },
    });

    const totalRevenue = orders
      .filter((o) => o.status !== OrderStatus.CANCELLED)
      .reduce((sum, o) => sum + Number(o.total), 0);

    const byStatus = orders.reduce((acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalOrders: orders.length,
      totalRevenue,
      byStatus,
      pendingCount: byStatus[OrderStatus.PENDING] || 0,
      deliveringCount: byStatus[OrderStatus.OUT_FOR_DELIVERY] || 0,
    };
  }

  async getDailyOrders(date: string) {
    const start = new Date(date);
    const end = new Date(date);
    end.setDate(end.getDate() + 1);
    return this.orderRepo.find({
      where: { createdAt: Between(start, end) },
      relations: ['customer', 'items', 'items.product'],
      order: { createdAt: 'ASC' },
    });
  }
}
