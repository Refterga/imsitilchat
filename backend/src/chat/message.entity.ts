import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../users/user.entity';

@Entity()
export class Message {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  content: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'senderId' })
  sender: User;

  @Column()
  senderId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'receiverId' })
  receiver: User;

  @Column()
  receiverId: number;

  @Column({ default: false })
  isEdited: boolean;

  @Column({ nullable: true, type: 'datetime' })
  deletedAt: Date | null;

  @Column({ default: 'text' })
  type: string; // 'text', 'voice'

  @Column({ nullable: true, type: 'text' })
  mediaUrl: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
