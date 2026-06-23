import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('notification_receipts')
export class NotificationReceipt {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  orderId: string;

  @Column()
  recipientEmail: string;

  @Column()
  sourceMessageId: string;

  @Column()
  correlationId: string;

  @CreateDateColumn()
  createdAt: Date;
}
