export class SingleResponseDto<T> {
    success!: boolean;
    message!: string;
    data?:{
        result?: T;
    };
    error?:any;
  }