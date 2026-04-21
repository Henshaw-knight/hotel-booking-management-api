import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateBookingDto {
  @ApiProperty({ example: 'uuid-of-the-room' })
  @IsUUID()
  @IsNotEmpty()
  roomId: string;

  @ApiProperty({ example: '2026-06-15' })
  @IsDateString()
  @IsNotEmpty()
  checkInDate: string;

  @ApiProperty({ example: '2026-06-17' })
  @IsDateString()
  @IsNotEmpty()
  checkOutDate: string;

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @IsInt()
  @Min(1)
  guestCount?: number;

  @ApiPropertyOptional({ example: 'Early check-in if possible' })
  @IsOptional()
  @IsString()
  specialRequests?: string;
}
