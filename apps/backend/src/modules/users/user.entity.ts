import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, OneToMany,
} from 'typeorm';
import { Order } from '../orders/order.entity';
import { DeliveryRoute } from '../routes/delivery-route.entity';

export enum UserRole {
  ADMIN = 'admin',
  COURIER = 'courier',
  PRODUCTION = 'production',
  SALES = 'sales',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  fullName: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.SALES })
  role: UserRole;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  avatarUrl: string;

  @OneToMany(() => Order, (order) => order.assignedUser)
  orders: Order[];

  @OneToMany(() => DeliveryRoute, (route) => route.courier)
  routes: DeliveryRoute[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
