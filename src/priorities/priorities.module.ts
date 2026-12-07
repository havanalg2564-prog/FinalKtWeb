import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Priority } from './priority.entity';
import { PrioritiesService } from './priorities.service';

@Module({
  imports: [TypeOrmModule.forFeature([Priority])],
  providers: [PrioritiesService],
  exports: [PrioritiesService],
})
export class PrioritiesModule {}