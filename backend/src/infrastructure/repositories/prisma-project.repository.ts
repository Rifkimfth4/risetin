import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { IProjectRepository } from '../../domain/repositories/project.repository.interface';
import { Project } from '../../domain/entities/project.entity';

@Injectable()
export class PrismaProjectRepository implements IProjectRepository {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, data: any): Promise<Project> {
    return (this.prisma as any).project.create({
      data: { ...data, userId },
    });
  }

  async findByUserId(userId: string): Promise<Project[]> {
    return (this.prisma as any).project.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findById(id: string): Promise<Project | null> {
    return (this.prisma as any).project.findUnique({ where: { id } });
  }

  async update(id: string, data: any): Promise<Project> {
    return this.prisma.project.update({
      where: { id },
      data,
    });
  }


  async delete(id: string, userId: string): Promise<void> {
    await (this.prisma as any).project.deleteMany({
      where: { id, userId },
    });
  }
}