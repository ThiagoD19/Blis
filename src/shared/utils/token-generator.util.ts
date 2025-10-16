import * as jwt from 'jsonwebtoken';

export class TokenGenerator {
  static generate(payload: any, secret: string, expiresIn: string | number = '1d'): string {
    return jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions);
  }
}
