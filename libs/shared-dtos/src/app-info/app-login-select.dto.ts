import { Expose } from 'class-transformer';

export class AppLoginSelectDto {
  id?: number;
  appName?: string;
  WebAppLoginLogo?: string;
  url?: string;
  admin?: number;
  backColor?:string;
  foreColor?:string;
}
