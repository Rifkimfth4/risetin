import { Module, forwardRef } from '@nestjs/common';
import { ProjectController } from '../../presentation/controllers/project.controller';
import { CreateProjectUseCase } from '../../application/use-cases/create-project.use-case';
import { GetProjectsUseCase } from '../../application/use-cases/get-projects.use-case';
import { DeleteProjectUseCase } from '../../application/use-cases/delete-project.use-case';
import { UpdateProjectUseCase } from '../../application/use-cases/update-project.use-case';
import { AnalyzeWritingUseCase } from '../../application/use-cases/analyze-writing.use-case';
import { PrismaProjectRepository } from '../../infrastructure/repositories/prisma-project.repository';
import { PrismaModule } from '../../infrastructure/database/prisma.module';
import { AiAnalyzerService } from '../../infrastructure/services/ai-analyzer.service';
import { ExportService } from '../../infrastructure/services/export.service';
import { ChapterModule } from '../chapter/chapter.module'; 

@Module({
  imports: [
    PrismaModule,
    forwardRef(() => ChapterModule), 
  ],
  controllers: [ProjectController],
  providers: [
    CreateProjectUseCase,
    GetProjectsUseCase,
    DeleteProjectUseCase,
    UpdateProjectUseCase,
    AnalyzeWritingUseCase,
    ExportService, 
    PrismaProjectRepository,
    AiAnalyzerService,
    { provide: 'IProjectRepository', useExisting: PrismaProjectRepository },
  ],
  exports: [
    CreateProjectUseCase,
    GetProjectsUseCase,
    DeleteProjectUseCase,
    UpdateProjectUseCase,
    AnalyzeWritingUseCase,
    { provide: 'IProjectRepository', useExisting: PrismaProjectRepository },
  ],
})
export class ProjectModule {}