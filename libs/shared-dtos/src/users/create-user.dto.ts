import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class CreateUserDto {
  // @ApiProperty({ description: 'The name of the User', example: 'Jhon Doe', })
  // @IsNotEmpty()
  username!: string;

  // @ApiProperty({ description: 'The email address of the User', example: 'jhon.doe@gmail.com', })
  // @IsNotEmpty()
  // @IsEmail()
  email!: string;

  // @ApiProperty({ description: 'The profile Name of the User', example: 'AnyNameYouLike', })
  // @IsNotEmpty()
  profileName!: string;

  // @ApiProperty({ description: 'The password of the User', example: 'Password@123', })
  // @IsNotEmpty()
  password!: string;

  // @ApiProperty({ description: 'The gender of the User', example: 'M/F', })
  // @IsNotEmpty()
  gender!: string;

  // @ApiProperty({ description: 'The country of the User', example: 'India,China,Malaysia', })
  // @IsNotEmpty()
  country!: string;
}
