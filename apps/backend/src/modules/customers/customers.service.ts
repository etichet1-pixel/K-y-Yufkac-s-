import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, ILike } from 'typeorm';
import { Customer, CustomerType } from './customer.entity';

@Injectable()
export class CustomersService {
  constructor(@InjectRepository(Customer) private repo: Repository<Customer>) {}

  async findAll(filters?: { search?: string; customerType?: CustomerType; page?: number; limit?: number }) {
    const query = this.repo.createQueryBuilder('customer')
      .orderBy('customer.fullName', 'ASC');

    if (filters?.search) {
      query.where('(customer.fullName ILIKE :search OR customer.phone ILIKE :search OR customer.email ILIKE :search)', {
        search: `%${filters.search}%`,
      });
    }
    if (filters?.customerType) {
      query.andWhere('customer.customerType = :type', { type: filters.customerType });
    }

    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    query.skip((page - 1) * limit).take(limit);

    const [items, total] = await query.getManyAndCount();
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findById(id: string) {
    const customer = await this.repo.findOne({ where: { id } });
    if (!customer) throw new NotFoundException('Müşteri bulunamadı');
    return customer;
  }

  async findByPhone(phone: string) {
    return this.repo.findOne({ where: { phone } });
  }

  async create(data: Partial<Customer>) {
    const customer = this.repo.create(data);
    return this.repo.save(customer);
  }

  async update(id: string, data: Partial<Customer>) {
    await this.findById(id);
    await this.repo.update(id, data);
    return this.findById(id);
  }

  async remove(id: string) {
    await this.findById(id);
    await this.repo.update(id, { isActive: false });
    return { message: 'Müşteri devre dışı bırakıldı' };
  }

  async updateStats(customerId: string, orderAmount: number) {
    const customer = await this.findById(customerId);
    await this.repo.update(customerId, {
      totalSpent: Number(customer.totalSpent) + orderAmount,
      totalOrders: customer.totalOrders + 1,
      lastOrderDate: new Date(),
    });
  }

  async getTopCustomers(limit = 10) {
    return this.repo.find({
      where: { isActive: true },
      order: { totalSpent: 'DESC' },
      take: limit,
    });
  }

  async getCustomersWithCoordinates() {
    return this.repo
      .createQueryBuilder('customer')
      .where('customer.latitude IS NOT NULL')
      .andWhere('customer.longitude IS NOT NULL')
      .andWhere('customer.isActive = true')
      .getMany();
  }

  async getStats() {
    const total = await this.repo.count();
    const active = await this.repo.count({ where: { isActive: true } });
    const byType = await this.repo
      .createQueryBuilder('c')
      .select('c.customerType', 'type')
      .addSelect('COUNT(*)', 'count')
      .groupBy('c.customerType')
      .getRawMany();

    return { total, active, byType };
  }
}
