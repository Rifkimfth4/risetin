import { Module, forwardRef } from '@nestjs/common';
import { ChapterController } from '../../presentation/controllers/chapter.controller';
import { CreateChapterUseCase } from '../../application/use-cases/create-chapter.use-case';
import { GetChaptersUseCase } from '../../application/use-cases/get-chapters.use-case';
import { UpdateChapterUseCase } from '../../application/use-cases/update-chapter.use-case';
import { DeleteChapterUseCase } from '../../application/use-cases/delete-chapter.use-case';
import { GetChapterRevisionsUseCase } from '../../application/use-cases/get-chapter-revisions.use-case';
import { PrismaChapterRepository } from '../../infrastructure/repositories/prisma-chapter.repository';
import { PrismaChapterRevisionRepository } from '../../infrastructure/repositories/prisma-chapter-revision.repository';
import { PrismaModule } from '../../infrastructure/database/prisma.module';
import { ProjectModule } from '../project/project.module'; 
@Module({
  imports: [
    PrismaModule,
    forwardRef(() => ProjectModule), 
  ],
  controllers: [ChapterController],
  providers: [
    CreateChapterUseCase,
    GetChaptersUseCase,
    UpdateChapterUseCase,
    DeleteChapterUseCase,
    GetChapterRevisionsUseCase,
    PrismaChapterRepository,
    PrismaChapterRevisionRepository,
    { provide: 'IChapterRepository', useExisting: PrismaChapterRepository },
    { provide: 'IChapterRevisionRepository', useExisting: PrismaChapterRevisionRepository },
  ],
  exports: [
    CreateChapterUseCase,
    GetChaptersUseCase, 
    UpdateChapterUseCase,
    DeleteChapterUseCase,
    GetChapterRevisionsUseCase,
  ],
})
export class ChapterModule {}