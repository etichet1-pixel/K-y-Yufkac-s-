import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';

@Injectable()
export class ProductsService {
  constructor(@InjectRepository(Product) private repo: Repository<Product>) {}

  async findAll(activeOnly = false) {
    const where = activeOnly ? { isActive: true } : {};
    return this.repo.find({ where, order: { name: 'ASC' } });
  }

  async findById(id: string) {
    const product = await this.repo.findOne({ where: { id } });
    if (!product) throw new NotFoundException('Ürün bulunamadı');
    return product;
  }

  async create(data: Partial<Product>) {
    const product = this.repo.create(data);
    return this.repo.save(product);
  }

  async update(id: string, data: Partial<Product>) {
    await this.findById(id);
    await this.repo.update(id, data);
    return this.findById(id);
  }

  async updateStock(id: string, quantity: number) {
    const product = await this.findById(id);
    await this.repo.update(id, { stockQuantity: Number(product.stockQuantity) + quantity });
    return this.findById(id);
  }

  async getLowStockProducts() {
    return this.repo
      .createQueryBuilder('p')
      .where('p.stockQuantity <= p.minStockLevel')
      .andWhere('p.isActive = true')
      .getMany();
  }

  async remove(id: string) {
    await this.findById(id);
    await this.repo.update(id, { isActive: false });
    return { message: 'Ürün devre dışı bırakıldı' };
  }
}
