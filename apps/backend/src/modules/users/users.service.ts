import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from './user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  async findAll() {
    return this.repo.find({ select: ['id', 'email', 'fullName', 'phone', 'role', 'isActive', 'createdAt'] });
  }

  async findById(id: string) {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');
    return user;
  }

  async findByEmail(email: string) {
    return this.repo.findOne({ where: { email } });
  }

  async create(data: Partial<User>) {
    const existing = await this.findByEmail(data.email);
    if (existing) throw new ConflictException('Bu e-posta zaten kayıtlı');
    const hashed = await bcrypt.hash(data.password, 10);
    const user = this.repo.create({ ...data, password: hashed });
    return this.repo.save(user);
  }

  async update(id: string, data: Partial<User>) {
    await this.findById(id);
    await this.repo.update(id, data);
    return this.findById(id);
  }

  async updatePassword(id: string, hashedPassword: string) {
    return this.repo.update(id, { password: hashedPassword });
  }

  async remove(id: string) {
    await this.findById(id);
    await this.repo.update(id, { isActive: false });
    return { message: 'Kullanıcı devre dışı bırakıldı' };
  }

  async getCouriers() {
    return this.repo.find({ where: { role: UserRole.COURIER, isActive: true } });
  }
}
