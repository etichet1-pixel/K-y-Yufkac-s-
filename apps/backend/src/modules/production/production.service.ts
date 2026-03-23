import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductionPlan, ProductionStatus } from './production-plan.entity';
import { ProductionItem } from './production-item.entity';
import { Stock, StockCategory } from './stock.entity';
import { OrdersService } from '../orders/orders.service';
import * as dayjs from 'dayjs';

@Injectable()
export class ProductionService {
  // Flour required per unit (kg)
  private FLOUR_PER_YUFKA = 0.15;

  constructor(
    @InjectRepository(ProductionPlan) private planRepo: Repository<ProductionPlan>,
    @InjectRepository(ProductionItem) private itemRepo: Repository<ProductionItem>,
    @InjectRepository(Stock) private stockRepo: Repository<Stock>,
    private ordersService: OrdersService,
  ) {}

  async findAll(filters?: { date?: string; status?: ProductionStatus }) {
    const query = this.planRepo.createQueryBuilder('plan')
      .leftJoinAndSelect('plan.items', 'items')
      .leftJoinAndSelect('items.product', 'product')
      .orderBy('plan.planDate', 'DESC');

    if (filters?.date) query.andWhere('plan.planDate = :date', { date: filters.date });
    if (filters?.status) query.andWhere('plan.status = :status', { status: filters.status });

    return query.getMany();
  }

  async findById(id: string) {
    const plan = await this.planRepo.findOne({
      where: { id },
      relations: ['items', 'items.product'],
    });
    if (!plan) throw new NotFoundException('Üretim planı bulunamadı');
    return plan;
  }

  async generateDailyPlan(date: string) {
    const orders = await this.ordersService.getDailyOrders(date);

    // Aggregate product quantities from orders
    const productQtys: Record<string, { productId: string; quantity: number }> = {};

    for (const order of orders) {
      for (const item of order.items) {
        const key = item.productId;
        if (!productQtys[key]) {
          productQtys[key] = { productId: item.productId, quantity: 0 };
        }
        productQtys[key].quantity += Number(item.quantity);
      }
    }

    // Add 10% buffer
    const items = Object.values(productQtys).map((pq) =>
      this.itemRepo.create({
        productId: pq.productId,
        plannedQuantity: Math.ceil(pq.quantity * 1.1),
        flourRequired: Math.ceil(pq.quantity * 1.1) * this.FLOUR_PER_YUFKA,
      }),
    );

    const totalFlour = items.reduce((sum, i) => sum + (i.flourRequired || 0), 0);

    const plan = this.planRepo.create({
      planDate: new Date(date),
      items,
      totalFlourUsed: totalFlour,
      notes: `${date} için ${orders.length} sipariş baz alınarak oluşturuldu`,
    });

    return this.planRepo.save(plan);
  }

  async create(data: Partial<ProductionPlan>) {
    const plan = this.planRepo.create(data);
    return this.planRepo.save(plan);
  }

  async updateStatus(id: string, status: ProductionStatus) {
    await this.planRepo.update(id, {
      status,
      ...(status === ProductionStatus.IN_PROGRESS ? { startedAt: new Date() } : {}),
      ...(status === ProductionStatus.COMPLETED ? { completedAt: new Date() } : {}),
    });
    return this.findById(id);
  }

  async updateActualProduction(id: string, itemId: string, actualQuantity: number, wasteQuantity: number) {
    await this.itemRepo.update(itemId, { actualQuantity, wasteQuantity });
    return this.findById(id);
  }

  // Stock management
  async getAllStocks() {
    return this.stockRepo.find({ order: { name: 'ASC' } });
  }

  async getLowStocks() {
    return this.stockRepo
      .createQueryBuilder('s')
      .where('s.quantity <= s.minLevel')
      .getMany();
  }

  async updateStock(id: string, quantity: number) {
    const stock = await this.stockRepo.findOne({ where: { id } });
    if (!stock) throw new NotFoundException('Stok bulunamadı');
    await this.stockRepo.update(id, { quantity: Number(stock.quantity) + quantity });
    return this.stockRepo.findOne({ where: { id } });
  }

  async createStock(data: Partial<Stock>) {
    const stock = this.stockRepo.create(data);
    return this.stockRepo.save(stock);
  }

  async getProductionStats(days = 30) {
    const startDate = dayjs().subtract(days, 'days').toDate();
    const plans = await this.planRepo
      .createQueryBuilder('plan')
      .leftJoinAndSelect('plan.items', 'items')
      .where('plan.planDate >= :start', { start: startDate })
      .getMany();

    const totalProduced = plans.reduce((sum, p) =>
      sum + p.items.reduce((s, i) => s + Number(i.actualQuantity), 0), 0);
    const totalWaste = plans.reduce((sum, p) =>
      sum + p.items.reduce((s, i) => s + Number(i.wasteQuantity), 0), 0);

    return {
      totalPlans: plans.length,
      totalProduced,
      totalWaste,
      wasteRate: totalProduced > 0 ? (totalWaste / totalProduced) * 100 : 0,
    };
  }
}
