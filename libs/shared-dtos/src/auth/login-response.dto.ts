export class LoginResponseDto {
  id?: number;
  email?: string;
  username?: string;
  phone?: string;
  profileName?: string;
  roleNames?: string[];
  authToken?: string;
  refreshToken?: string;
  idApp?:number;
  appLogo?:string;
  backColor?:string;
  foreColor?:string;
}
