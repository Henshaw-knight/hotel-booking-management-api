import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { BookingsModule } from './bookings/bookings.module';
import { RoomsModule } from './rooms/rooms.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [UsersModule, BookingsModule, RoomsModule, AuthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
