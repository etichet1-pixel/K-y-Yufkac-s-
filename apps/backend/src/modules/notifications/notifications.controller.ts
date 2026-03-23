import { Controller, Post, Body, UseGuards, Get } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(private notificationsService: NotificationsService) {}

  @ApiOperation({ summary: 'WhatsApp webhook (Business API)' })
  @Post('whatsapp/webhook')
  whatsappWebhook(@Body() body: any) {
    return this.notificationsService.processWhatsAppWebhook(body);
  }

  @ApiOperation({ summary: 'Manuel WhatsApp mesajı gönder' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('send-whatsapp')
  sendWhatsApp(@Body() body: { phone: string; message: string }) {
    return this.notificationsService.sendWhatsApp(body.phone, body.message);
  }
}
