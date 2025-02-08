import { Expose } from 'class-transformer';

export class AppLoginSelectDto {
  id?: number;
  appName?: string;
  imagelogo?: string;
  url?: string;
  admin?: number;
  backColor?:string;
  foreColor?:string;
}
