import { PartialType } from '@nestjs/mapped-types';
import { IsOptional, IsString, IsInt, IsDate } from 'class-validator';

export class UpdateSimDetailDto {
  @IsOptional()
  @IsString()
  serialNum?: string;

  @IsOptional()
  @IsString()
  phoneNum?: string;

  @IsOptional()
  @IsDate()
  createdDate?: Date;

  @IsOptional()
  @IsInt()
  idTelCo?: number;

  @IsOptional()
  @IsDate()
  spoilDate?: Date;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsDate()
  startDate?: Date;

  @IsOptional()
  @IsString()
  simAccount?: string;
}