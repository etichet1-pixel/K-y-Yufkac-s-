import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @ApiOperation({ summary: 'Tüm kullanıcıları listele' })
  @Get()
  findAll() { return this.usersService.findAll(); }

  @ApiOperation({ summary: 'Kuryeleri listele' })
  @Get('couriers')
  getCouriers() { return this.usersService.getCouriers(); }

  @ApiOperation({ summary: 'Kullanıcı detayı' })
  @Get(':id')
  findOne(@Param('id') id: string) { return this.usersService.findById(id); }

  @ApiOperation({ summary: 'Yeni kullanıcı oluştur' })
  @Post()
  create(@Body() body: any) { return this.usersService.create(body); }

  @ApiOperation({ summary: 'Kullanıcı güncelle' })
  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) { return this.usersService.update(id, body); }

  @ApiOperation({ summary: 'Kullanıcı sil' })
  @Delete(':id')
  remove(@Param('id') id: string) { return this.usersService.remove(id); }
}
