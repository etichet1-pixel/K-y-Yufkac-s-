import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

export enum StockCategory {
  FLOUR = 'flour',
  OIL = 'oil',
  SALT = 'salt',
  PACKAGING = 'packaging',
  OTHER = 'other',
}

@Entity('stocks')
export class Stock {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'enum', enum: StockCategory, default: StockCategory.OTHER })
  category: StockCategory;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  quantity: number;

  @Column({ default: 'kg' })
  unit: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  minLevel: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  unitCost: number;

  @Column({ nullable: true })
  supplier: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
