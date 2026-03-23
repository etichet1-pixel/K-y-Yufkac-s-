import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn,
} from 'typeorm';
import { ProductionPlan } from './production-plan.entity';
import { Product } from '../products/product.entity';

@Entity('production_items')
export class ProductionItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ProductionPlan, (plan) => plan.items)
  @JoinColumn()
  plan: ProductionPlan;

  @Column()
  planId: string;

  @ManyToOne(() => Product, { eager: true })
  @JoinColumn()
  product: Product;

  @Column()
  productId: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  plannedQuantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  actualQuantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  wasteQuantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  flourRequired: number;
}
