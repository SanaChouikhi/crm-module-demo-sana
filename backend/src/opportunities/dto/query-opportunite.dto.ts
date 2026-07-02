import { ClientType, PipelineStage } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';

export class QueryOpportuniteDto {
  @IsOptional()
  @IsEnum(PipelineStage)
  etape?: PipelineStage;

  @IsOptional()
  @IsEnum(ClientType)
  typeClient?: ClientType;

  // true = ne retourner que les opportunités "à problème" (stagnantes ou en retard)
  @IsOptional()
  @Type(() => Boolean)
  aProbleme?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number = 20;
}
