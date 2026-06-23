import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { OrderStatus } from './order-status.enum';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  ownerUserId: number;

  @Column()
  ownerEmail: string;

  @Column()
  reference: string;

  @Column()
  amountCents: number;

  @Column({ type: 'text', default: OrderStatus.PAYMENT_PENDING })
  status: OrderStatus;

  @CreateDateColumn()
  createdAt: Date;
}
