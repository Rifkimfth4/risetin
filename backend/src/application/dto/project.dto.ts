import { IsString, IsOptional, IsInt, Min, Max, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProjectDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  title: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ enum: ['SKRIPSI', 'TESIS', 'DISERTASI', 'JURNAL', 'MAKALAH', 'ARTIKEL', 'LAPORAN', 'PROPOSAL'] })
  @IsString()
  @IsOptional()
  researchType?: string;

  @ApiPropertyOptional({ default: 5 })
  @IsInt()
  @Min(3)
  @Max(7)
  @IsOptional()
  preferredChapters?: number;
}