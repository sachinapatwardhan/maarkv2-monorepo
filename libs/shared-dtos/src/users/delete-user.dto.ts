import { IsInt, IsNotEmpty, IsNumber, IsPositive } from 'class-validator';

export class DeleteUserDto {
  // @IsNotEmpty()
  // @IsNumber()
  // @IsInt()
  // @IsPositive()
  id!: number;
}
