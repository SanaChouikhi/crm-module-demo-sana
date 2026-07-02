import { ClientType } from '@prisma/client';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';

export class CreateClientDto {
  @IsEnum(ClientType)
  type: ClientType;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  telephone?: string;

  @IsOptional()
  @IsString()
  adresse?: string;

  // Requis si type === ENTREPRISE
  @ValidateIf((o) => o.type === 'ENTREPRISE')
  @IsString()
  raisonSociale?: string;

  @IsOptional()
  @IsString()
  siret?: string;

  @IsOptional()
  @IsString()
  secteur?: string;

  // Requis si type === PARTICULIER
  @ValidateIf((o) => o.type === 'PARTICULIER')
  @IsString()
  prenom?: string;

  @ValidateIf((o) => o.type === 'PARTICULIER')
  @IsString()
  nom?: string;
}
