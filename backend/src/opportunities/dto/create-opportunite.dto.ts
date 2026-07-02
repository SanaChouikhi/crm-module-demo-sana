import { PipelineStage } from '@prisma/client';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateOpportuniteDto {
  @IsString()
  @IsNotEmpty()
  titre: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  montant: number;

  @IsDateString()
  dateSignaturePrevue: string;

  @IsOptional()
  @IsEnum(PipelineStage)
  etape?: PipelineStage;

  @IsUUID()
  clientId: string;
}
