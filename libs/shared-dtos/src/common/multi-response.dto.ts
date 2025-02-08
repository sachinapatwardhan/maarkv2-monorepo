export class MultiResponseDto<T> {
    success!: boolean;
    message!: string;
    result?:any;
    data?:{
        result?: T[];
        resultCount?: number;
    }
  }