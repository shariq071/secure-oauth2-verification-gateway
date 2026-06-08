import { CustomError } from './custom-error';

export class UnauthorizedError extends CustomError {
  readonly statusCode = 401;

  constructor(public message: string = 'Unauthorized') {
    super(message);
    Object.setPrototypeOf(this, UnauthorizedError.prototype);
  }

  serializeErrors(): { message: string; field?: string }[] {
    return [{ message: this.message }];
  }
}
