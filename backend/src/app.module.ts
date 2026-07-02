import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { OpportunitesModule } from './opportunities/opportunites.module';
import { ClientsModule } from './clients/clients.module';

@Module({
  imports: [PrismaModule, OpportunitesModule, ClientsModule],
})
export class AppModule {}
