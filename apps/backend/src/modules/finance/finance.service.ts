import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Transaction, TransactionType, TransactionCategory } from './transaction.entity';
import * as dayjs from 'dayjs';

@Injectable()
export class FinanceService {
  constructor(@InjectRepository(Transaction) private repo: Repository<Transaction>) {}

  async findAll(filters?: {
    type?: TransactionType;
    category?: TransactionCategory;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }) {
    const query = this.repo.createQueryBuilder('tx')
      .orderBy('tx.transactionDate', 'DESC');

    if (filters?.type) query.andWhere('tx.type = :type', { type: filters.type });
    if (filters?.category) query.andWhere('tx.category = :category', { category: filters.category });
    if (filters?.startDate) query.andWhere('tx.transactionDate >= :start', { start: filters.startDate });
    if (filters?.endDate) query.andWhere('tx.transactionDate <= :end', { end: filters.endDate });

    const page = filters?.page || 1;
    const limit = filters?.limit || 30;
    query.skip((page - 1) * limit).take(limit);

    const [items, total] = await query.getManyAndCount();
    return { items, total, page, limit };
  }

  async create(data: Partial<Transaction>) {
    const tx = this.repo.create(data);
    return this.repo.save(tx);
  }

  async addOrderIncome(orderId: string, amount: number, description: string) {
    return this.create({
      type: TransactionType.INCOME,
      category: TransactionCategory.SALES,
      description,
      amount,
      orderId,
      transactionDate: new Date(),
    });
  }

  async getDashboardStats(period: 'day' | 'week' | 'month' = 'month') {
    let startDate: Date;
    const endDate = new Date();

    if (period === 'day') startDate = dayjs().startOf('day').toDate();
    else if (period === 'week') startDate = dayjs().subtract(7, 'days').toDate();
    else startDate = dayjs().startOf('month').toDate();

    const transactions = await this.repo.find({
      where: { transactionDate: Between(startDate, endDate) },
    });

    const totalIncome = transactions
      .filter((t) => t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpense = transactions
      .filter((t) => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const netProfit = totalIncome - totalExpense;
    const profitMargin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;

    const byCategory = transactions.reduce((acc, t) => {
      const key = `${t.type}_${t.category}`;
      acc[key] = (acc[key] || 0) + Number(t.amount);
      return acc;
    }, {} as Record<string, number>);

    return {
      totalIncome,
      totalExpense,
      netProfit,
      profitMargin: Math.round(profitMargin * 100) / 100,
      byCategory,
      transactionCount: transactions.length,
    };
  }

  async getMonthlyTrend(months = 6) {
    const result = [];
    for (let i = months - 1; i >= 0; i--) {
      const start = dayjs().subtract(i, 'month').startOf('month').toDate();
      const end = dayjs().subtract(i, 'month').endOf('month').toDate();

      const txs = await this.repo.find({ where: { transactionDate: Between(start, end) } });

      const income = txs.filter((t) => t.type === TransactionType.INCOME)
        .reduce((sum, t) => sum + Number(t.amount), 0);
      const expense = txs.filter((t) => t.type === TransactionType.EXPENSE)
        .reduce((sum, t) => sum + Number(t.amount), 0);

      result.push({
        month: dayjs().subtract(i, 'month').format('YYYY-MM'),
        label: dayjs().subtract(i, 'month').format('MMM YYYY'),
        income,
        expense,
        profit: income - expense,
      });
    }
    return result;
  }

  async getDailyRevenue(days = 30) {
    const result = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = dayjs().subtract(i, 'day').format('YYYY-MM-DD');
      const start = dayjs(date).startOf('day').toDate();
      const end = dayjs(date).endOf('day').toDate();

      const income = await this.repo
        .createQueryBuilder('tx')
        .select('COALESCE(SUM(tx.amount), 0)', 'total')
        .where('tx.type = :type', { type: TransactionType.INCOME })
        .andWhere('tx.transactionDate BETWEEN :start AND :end', { start, end })
        .getRawOne();

      result.push({ date, revenue: Number(income.total) });
    }
    return result;
  }

  async getCategoryBreakdown(startDate?: string, endDate?: string) {
    const start = startDate ? new Date(startDate) : dayjs().startOf('month').toDate();
    const end = endDate ? new Date(endDate) : new Date();

    return this.repo
      .createQueryBuilder('tx')
      .select('tx.category', 'category')
      .addSelect('tx.type', 'type')
      .addSelect('SUM(tx.amount)', 'total')
      .addSelect('COUNT(*)', 'count')
      .where('tx.transactionDate BETWEEN :start AND :end', { start, end })
      .groupBy('tx.category')
      .addGroupBy('tx.type')
      .getRawMany();
  }
}
