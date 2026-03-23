import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, OneToMany,
} from 'typeorm';
import { ProductionItem } from './production-item.entity';

export enum ProductionStatus {
  PLANNED = 'planned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}

@Entity('production_plans')
export class ProductionPlan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'date' })
  planDate: Date;

  @Column({ type: 'enum', enum: ProductionStatus, default: ProductionStatus.PLANNED })
  status: ProductionStatus;

  @OneToMany(() => ProductionItem, (item) => item.plan, { cascade: true, eager: true })
  items: ProductionItem[];

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ nullable: true })
  startedAt: Date;

  @Column({ nullable: true })
  completedAt: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  totalFlourUsed: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
