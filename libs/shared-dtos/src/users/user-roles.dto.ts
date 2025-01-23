import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty,  } from 'class-validator';
import { SelectItemDto } from '../common';


export class UserRolesDto {
userId?: number;
roles?: SelectItemDto[];

}
