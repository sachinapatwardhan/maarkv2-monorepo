export class MultiResponseDto<T> {
    success!: boolean;
    message!: string;
    data?:{
        result?: T[];
        resultCount?: number;
    }
  }