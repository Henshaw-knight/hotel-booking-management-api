import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Booking, BookingStatus } from './entities/booking.entity';
import { Repository } from 'typeorm';
import { RoomsService } from 'src/rooms/rooms.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { User, UserRole } from 'src/users/entities/user.entity';
import { FilterBookingDto } from './dto/filter-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking) private bookingRepository: Repository<Booking>,
    private roomsService: RoomsService,
  ) {}

  async create(
    createBookingDto: CreateBookingDto,
    user: User,
  ): Promise<Booking> {
    const {
      roomId,
      checkInDate,
      checkOutDate,
      guestCount = 1,
      specialRequests,
    } = createBookingDto;

    const room = await this.roomsService.findOne(roomId);

    if (!room.isAvailable)
      throw new BadRequestException('Room is not available for booking');

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    if (checkIn >= checkOut)
      throw new BadRequestException(
        'Check-out date must be after check-in date',
      );

    if (checkIn < new Date())
      throw new BadRequestException('Check-in date cannot be in the past');

    if (guestCount > room.capacity)
      throw new BadRequestException(
        `Room capacity is ${room.capacity}. Cannot accommodate ${guestCount} guests.`,
      );

    const conflicting = await this.bookingRepository
      .createQueryBuilder('booking')
      .where('booking.roomId = :roomId', { roomId })
      .andWhere('booking.status IN (:...statuses', {
        statuses: [BookingStatus.PENDING, BookingStatus.CONFIRMED],
      })
      .andWhere('booking.checkInDate < :checkOut', { checkOut: checkOutDate })
      .andWhere('booking.checkOutDate > :checkIn', { checkIn: checkInDate })
      .getOne();

    if (conflicting)
      throw new BadRequestException(
        'Room is already booked for the selected dates',
      );
    const nights = Math.ceil(
      (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24),
    );
    const totalPrice = nights * Number(room.pricePerNight);

    const booking = this.bookingRepository.create({
      userId: user.id,
      roomId,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      guestCount,
      specialRequests,
      totalPrice,
      status: BookingStatus.PENDING,
    });

    return this.bookingRepository.save(booking);
  }

  async findAll(filterDto: FilterBookingDto, user: User) {
    const {
      page = 1,
      limit = 10,
      status,
      fromDate,
      toDate,
      userId,
    } = filterDto;
    const skip = (page - 1) * limit;

    const qb = this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.user', 'user')
      .leftJoinAndSelect('booking.room', 'room')
      .select([
        'booking',
        'user.id',
        'user.name',
        'user.email',
        'room.id',
        'room.roomNumber',
        'room.name',
        'room.category',
      ]);

    if (user.role !== UserRole.ADMIN) {
      qb.andWhere('booking.userId = :userId', { userId: user.id });
    } else if (userId) {
      qb.andWhere('booking.userId = :userId', { userId });
    }

    if (status) qb.andWhere('booking.status = :status', { status });
    if (fromDate) qb.andWhere('booking.checkInDate >= :fromDate', { fromDate });
    if (toDate) qb.andWhere('booking.checkInDate <= :toDate', { toDate });

    qb.skip(skip).take(limit).orderBy('booking.createdAt', 'DESC');
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  async findOne(id: string, user: User): Promise<Booking> {
    const booking = await this.bookingRepository.findOne({
      where: { id },
      relations: ['user', 'room'],
    });
    if (!booking) throw new NotFoundException(`Booking #${id} not found`);
    if (user.role !== UserRole.ADMIN && booking.userId !== user.id)
      throw new ForbiddenException('You can only view your own bookings');
    return booking;
  }

  async update(
    id: string,
    UpdateBookingDto: UpdateBookingDto,
    user: User,
  ): Promise<Booking> {
    const booking = await this.findOne(id, user);
    if (
      booking.status === BookingStatus.CANCELLED ||
      booking.status === BookingStatus.COMPLETED
    )
      throw new BadRequestException(
        `Cannot update a booking with status: ${booking.status}`,
      );
    await this.bookingRepository.update(id, UpdateBookingDto);
    return this.findOne(id, user);
  }

  async remove(id: string, user: User): Promise<void> {
    const booking = await this.findOne(id, user);
    if (booking.status === BookingStatus.COMPLETED)
      throw new BadRequestException('Cannot cancel a completed booking');
    if (user.role !== UserRole.ADMIN && booking.userId !== user.id)
      throw new ForbiddenException('You can only cancel your own bookings');
    await this.bookingRepository.update(id, {
      status: BookingStatus.CANCELLED,
    });
  }
}
