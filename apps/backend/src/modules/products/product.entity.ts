import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, OneToMany,
} from 'typeorm';
import { OrderItem } from '../orders/order-item.entity';

export enum ProductCategory {
  YUFKA = 'yufka',
  EKMEK = 'ekmek',
  BOREK = 'borek',
  OTHER = 'other',
}

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ type: 'enum', enum: ProductCategory, default: ProductCategory.YUFKA })
  category: ProductCategory;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  costPrice: number;

  @Column({ default: 'adet' })
  unit: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  stockQuantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 10 })
  minStockLevel: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  imageUrl: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  vatRate: number;

  @OneToMany(() => OrderItem, (item) => item.product)
  orderItems: OrderItem[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
