export interface IBugzStandardResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: any[];
  extras?: any;
}
