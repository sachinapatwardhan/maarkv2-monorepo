import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class RoleInfoDto {
    
    id?: number;

    @IsNotEmpty()
    @IsString()
    RoleName!: string;
    
    @IsOptional()
    @IsString()
    Description?: string;

    @IsOptional()
    @IsString()
    Country?: string;
}

