import {
  Controller, Get, Post, Put, Delete,
  Body, UseGuards, Request, Param,
  HttpStatus, HttpCode,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CreateChapterUseCase } from '../../application/use-cases/create-chapter.use-case';
import { GetChaptersUseCase } from '../../application/use-cases/get-chapters.use-case';
import { UpdateChapterUseCase } from '../../application/use-cases/update-chapter.use-case';
import { DeleteChapterUseCase } from '../../application/use-cases/delete-chapter.use-case';
import { CreateChapterDto, UpdateChapterDto } from '../../application/dto/chapter.dto';
import { GetChapterRevisionsUseCase } from '../../application/use-cases/get-chapter-revisions.use-case';

@ApiTags('Chapters')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('projects/:projectId/chapters')
export class ChapterController {
  constructor(
    private createChapterUseCase: CreateChapterUseCase,
    private getChaptersUseCase: GetChaptersUseCase,
    private updateChapterUseCase: UpdateChapterUseCase,
    private deleteChapterUseCase: DeleteChapterUseCase,
    private getChapterRevisionsUseCase: GetChapterRevisionsUseCase,
  ) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create new chapter' })
  async create(
    @Param('projectId') projectId: string,
    @Request() req: any,
    @Body() dto: CreateChapterDto,
  ) {
    const result = await this.createChapterUseCase.execute(projectId, req.user.id, dto);
    return { success: true, data: result };
  }

  @Get()
  @ApiOperation({ summary: 'Get all chapters' })
  async findAll(@Param('projectId') projectId: string) {
    const result = await this.getChaptersUseCase.execute(projectId);
    return { success: true, data: result };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update chapter' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateChapterDto & { note?: string },
  ) {
    const { note, ...updateData } = dto;
    const result = await this.updateChapterUseCase.execute(id, updateData, note);
    return { success: true, data: result };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete chapter' })
  async delete(@Param('id') id: string) {
    await this.deleteChapterUseCase.execute(id);
    return { success: true, message: 'Bab berhasil dihapus' };
  }
  @Get(':id/revisions')
  @ApiOperation({ summary: 'Get chapter revision history' })
  async getRevisions(@Param('id') id: string) {
    const result = await this.getChapterRevisionsUseCase.execute(id);
    return { success: true, data: result };
  }

}
