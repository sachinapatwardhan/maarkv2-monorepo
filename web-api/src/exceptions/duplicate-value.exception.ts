import { HttpException, HttpStatus } from '@nestjs/common';

export class DuplicateValueException extends HttpException {
  constructor(message: string) {
    super(message, HttpStatus.CONFLICT);
  }
}

export class NotFoundValueException extends HttpException {
    constructor(message: string) {
      super(message, HttpStatus.FAILED_DEPENDENCY);
    }
  }