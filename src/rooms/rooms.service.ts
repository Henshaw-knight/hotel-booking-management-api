import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Room } from './entities/room.entity';
import {
  Between,
  FindManyOptions,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { FilterRoomsDto } from './dto/filter-rooms.dto';

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room) private roomRepository: Repository<Room>,
  ) {}

  async create(createRoomDto: CreateRoomDto): Promise<Room> {
    const existing = await this.roomRepository.findOne({
      where: { roomNumber: createRoomDto.roomNumber },
    });

    if (existing)
      throw new ConflictException(
        `Room #${createRoomDto.roomNumber} already exists`,
      );

    const room = this.roomRepository.create(createRoomDto);
    return this.roomRepository.save(room);
  }

  async findAll(filterDto: FilterRoomsDto) {
    const {
      page = 1,
      limit = 10,
      category,
      isAvailable,
      minPrice,
      maxPrice,
    } = filterDto;

    const skip = (page - 1) * limit;

    const where: any = {};
    if (category) where.category = category;
    if (isAvailable !== undefined) where.isAvailable = isAvailable;

    if (minPrice !== undefined && maxPrice !== undefined) {
      where.pricePerNight = Between(minPrice, maxPrice);
    } else if (minPrice !== undefined) {
      where.pricePerNight = MoreThanOrEqual(minPrice);
    } else if (maxPrice !== undefined) {
      where.pricePerNight = LessThanOrEqual(maxPrice);
    }

    const options: FindManyOptions<Room> = {
      where,
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    };
    const [data, total] = await this.roomRepository.findAndCount(options);
    return { data, total, page, limit };
  }

  async findOne(id: string): Promise<Room> {
    const room = await this.roomRepository.findOne({ where: { id } });
    if (!room) throw new NotFoundException(`Room #${id} not found`);
    return room;
  }

  async update(id: string, updateRoomDto: UpdateRoomDto) {
    await this.findOne(id);
    if (updateRoomDto.roomNumber) {
      const existing = await this.roomRepository.findOne({
        where: { roomNumber: updateRoomDto.roomNumber },
      });

      if (existing && existing.id !== id)
        throw new ConflictException(`
      Room number ${updateRoomDto.roomNumber} already in use`);
    }
    await this.roomRepository.update(id, updateRoomDto);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.roomRepository.delete(id);
  }
}
