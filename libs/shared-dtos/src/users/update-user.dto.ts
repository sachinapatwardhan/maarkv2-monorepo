import { Type } from 'class-transformer';
import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class UpdateUserDto {
  // @Type(() => Number)
  // @IsNotEmpty()
  // @IsNumber()
  // @IsInt()
  id!: number;

  // @IsOptional()
  // @IsNotEmpty()
  // @IsString()
  username!: string;

  // @IsOptional()
  // @IsNotEmpty()
  // @IsString()
  password!: string;

  // @IsOptional()
  // @IsNotEmpty()
  // @IsEmail()
  email!: string;

  // @IsOptional()
  // @IsNotEmpty()
  phone!: string;

  // @IsOptional()
  // @IsString()
  country!: string;

  // @IsOptional()
  // @IsString()
  gender!: string;

  // @IsOptional()
  // @IsString()
  image!: string;
}
