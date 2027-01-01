import { 
  Controller, Get, Post, Put, Delete, Body, UseGuards, Request, Param, HttpStatus, HttpCode, UseInterceptors, NotFoundException, Inject, Res 
} from '@nestjs/common';
import type { Response } from 'express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CreateProjectUseCase } from '../../application/use-cases/create-project.use-case';
import { GetProjectsUseCase } from '../../application/use-cases/get-projects.use-case';
import { DeleteProjectUseCase } from '../../application/use-cases/delete-project.use-case';
import { UpdateProjectUseCase } from '../../application/use-cases/update-project.use-case';
import { AnalyzeWritingUseCase } from '../../application/use-cases/analyze-writing.use-case';
import { GetChaptersUseCase } from '../../application/use-cases/get-chapters.use-case';
import { CreateProjectDto } from '../../application/dto/project.dto';
import { BffInterceptor } from '../../infrastructure/interceptors/bff.interceptor';
import type { IProjectRepository } from '../../domain/repositories/project.repository.interface';
import { ExportService } from '../../infrastructure/services/export.service';

@ApiTags('Projects')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('projects')
export class ProjectController {
  constructor(
    private createProjectUseCase: CreateProjectUseCase,
    private getProjectsUseCase: GetProjectsUseCase,
    private deleteProjectUseCase: DeleteProjectUseCase,
    private updateProjectUseCase: UpdateProjectUseCase,
    private analyzeWritingUseCase: AnalyzeWritingUseCase,
    private getChaptersUseCase: GetChaptersUseCase, // ✅ INJECT
    private exportService: ExportService, // ✅ INJECT
    @Inject('IProjectRepository')
    private projectRepository: IProjectRepository,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create new research project' })
  async create(@Request() req: any, @Body() dto: CreateProjectDto) {
    const result = await this.createProjectUseCase.execute(req.user.id, dto);
    return { success: true, data: result };
  }

  @Get()
  @ApiOperation({ summary: 'Get all projects (BFF Active)' })
  @ApiHeader({ name: 'X-Client-Type', enum: ['web', 'mobile'], required: false })
  @UseInterceptors(BffInterceptor)
  async findAll(@Request() req: any) {
    const result = await this.getProjectsUseCase.execute(req.user.id);
    return { success: true, data: result };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get project detail by ID' })
  async findOne(@Param('id') id: string, @Request() req: any) {
    const project = await this.projectRepository.findById(id);
    
    if (!project || project.userId !== req.user.id) {
      throw new NotFoundException('Project tidak ditemukan atau tidak memiliki akses');
    }
    
    return { success: true, data: project };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update project' })
  async update(@Param('id') id: string, @Request() req: any, @Body() data: any) {
    const result = await this.updateProjectUseCase.execute(id, req.user.id, data);
    return { success: true, data: result };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a project' })
  async delete(@Param('id') id: string, @Request() req: any) {
    await this.deleteProjectUseCase.execute(id, req.user.id);
    return { success: true, message: 'Project berhasil dihapus' };
  }

  @Post(':id/analyze')
  @ApiOperation({ summary: 'Analyze and revise writing with AI Co-Writer' })
  async analyzeWriting(
    @Param('id') id: string, 
    @Request() req: any, 
    @Body() body: { text: string; lecturerFeedback?: string }
  ) {
    const project = await this.projectRepository.findById(id);
    if (!project || project.userId !== req.user.id) {
      throw new NotFoundException('Project tidak ditemukan atau tidak memiliki akses');
    }

    const result = await this.analyzeWritingUseCase.execute(
      body.text, 
      project.researchType || 'SKRIPSI',
      body.lecturerFeedback
    );
    
    return { success: true, data: result };
  }

  // ENDPOINT: EXPORT KE WORD
  @Get(':id/export')
  @ApiOperation({ summary: 'Export project to Word (.docx)' })
  async exportToWord(
    @Param('id') id: string, 
    @Request() req: any,
    @Res() res: Response
  ) {
    const project = await this.projectRepository.findById(id);
    if (!project || project.userId !== req.user.id) {
      return res.status(404).json({ message: 'Project tidak ditemukan atau tidak memiliki akses' });
    }

    const chapters = await this.getChaptersUseCase.execute(id);
    if (chapters.length === 0) {
      return res.status(400).json({ message: 'Belum ada bab untuk diexport' });
    }

    const buffer = await this.exportService.generateSkripsiDocx(project, chapters);

    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="${project.title.replace(/[^a-z0-9]/gi, '_')}.docx"`,
      'Content-Length': buffer.length,
    });

    res.send(buffer);
  }
}