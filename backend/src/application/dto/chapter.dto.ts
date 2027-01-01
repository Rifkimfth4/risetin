import { IsString, IsInt, Min, Max, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateChapterDto {
  @ApiProperty({ example: 1, description: 'Nomor bab' })
  @IsInt()
  @Min(1)
  number: number;

  @ApiProperty({ example: 'Pendahuluan' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: 'Latar belakang masalah...' })
  @IsString()
  @IsOptional()
  content?: string;
}

export class UpdateChapterDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  content?: string;

  @ApiPropertyOptional({ enum: ['DRAFT', 'REVIEW', 'FINAL'] })
  @IsEnum(['DRAFT', 'REVIEW', 'FINAL'])
  @IsOptional()
  status?: 'DRAFT' | 'REVIEW' | 'FINAL';
}