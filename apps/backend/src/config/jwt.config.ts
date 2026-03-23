import { registerAs } from '@nestjs/config';

export default registerAs('jwt', () => ({
  secret: process.env.JWT_SECRET || 'koy-yufkacisi-super-secret-key-2024',
  expiresIn: process.env.JWT_EXPIRES_IN || '7d',
}));
