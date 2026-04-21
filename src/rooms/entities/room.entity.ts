import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Booking } from '../../bookings/entities/booking.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum RoomCategory {
  STANDARD = 'standard',
  DELUXE = 'deluxe',
  SUITE = 'suite',
  PENTHOUSE = 'penthouse',
}

@Entity('rooms')
export class Room {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: '101' })
  @Column({ unique: true })
  roomNumber: string;

  @ApiProperty({ example: 'Ocean View Deluxe Room' })
  @Column()
  name: string;

  @ApiPropertyOptional()
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ enum: RoomCategory })
  @Column({ type: 'enum', enum: RoomCategory, default: RoomCategory.STANDARD })
  category: RoomCategory;

  @ApiProperty({ example: 150.05 })
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  pricePerNight: number;

  @ApiProperty({ example: 2 })
  @Column({ default: 2 })
  capacity: number;

  @ApiProperty({ example: true })
  @Column({ default: true })
  isAvailable: boolean;

  @ApiPropertyOptional({ example: ['WiFi', 'AC', 'TV'] })
  @Column({ type: 'simple-array', nullable: true })
  amenities: string[];

  @OneToMany(() => Booking, (booking) => booking.room)
  bookings: Booking[];

  @ApiProperty()
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn()
  updatedAt: Date;
}
