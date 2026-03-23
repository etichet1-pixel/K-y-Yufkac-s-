import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly twilioEnabled: boolean;

  constructor(private configService: ConfigService) {
    this.twilioEnabled = !!(
      configService.get('TWILIO_ACCOUNT_SID') &&
      configService.get('TWILIO_AUTH_TOKEN') &&
      configService.get('TWILIO_WHATSAPP_FROM')
    );
  }

  private formatPhone(phone: string): string {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('90')) return `+${cleaned}`;
    if (cleaned.startsWith('0')) return `+9${cleaned}`;
    return `+90${cleaned}`;
  }

  async sendWhatsApp(to: string, message: string): Promise<boolean> {
    if (!this.twilioEnabled) {
      this.logger.log(`[WhatsApp Mock] To: ${to}\nMessage: ${message}`);
      return true;
    }

    try {
      const twilio = require('twilio');
      const client = twilio(
        this.configService.get('TWILIO_ACCOUNT_SID'),
        this.configService.get('TWILIO_AUTH_TOKEN'),
      );

      await client.messages.create({
        from: `whatsapp:${this.configService.get('TWILIO_WHATSAPP_FROM')}`,
        to: `whatsapp:${this.formatPhone(to)}`,
        body: message,
      });
      return true;
    } catch (error) {
      this.logger.error(`WhatsApp send failed: ${error.message}`);
      return false;
    }
  }

  async sendOrderConfirmation(phone: string, orderNumber: string, total: number) {
    const msg = `🌾 *Köy Yufkacısı*\n\nSiparişiniz alındı! ✅\n\nSipariş No: *${orderNumber}*\nTutar: *${total.toFixed(2)} TL*\n\nSiparişinizi hazırlıyoruz. Kısa sürede bilgilendireceğiz.\n\n_Teşekkür ederiz_ 🙏`;
    return this.sendWhatsApp(phone, msg);
  }

  async sendOutForDelivery(phone: string, orderNumber: string) {
    const msg = `🚚 *Köy Yufkacısı*\n\nSiparişiniz yola çıktı! 🎉\n\nSipariş No: *${orderNumber}*\n\nKısa sürede kapınızda olacak.\n\nİyi günler! 😊`;
    return this.sendWhatsApp(phone, msg);
  }

  async sendDeliveryConfirmation(phone: string, orderNumber: string) {
    const msg = `✅ *Köy Yufkacısı*\n\nSiparişiniz teslim edildi!\n\nSipariş No: *${orderNumber}*\n\nAfiyet olsun! 🌾\n\nBizi tercih ettiğiniz için teşekkürler.`;
    return this.sendWhatsApp(phone, msg);
  }

  async sendLowStockAlert(adminPhone: string, itemName: string, quantity: number, unit: string) {
    const msg = `⚠️ *Stok Uyarısı*\n\n*${itemName}* için stok azaldı!\n\nMevcut miktar: *${quantity} ${unit}*\n\nLütfen sipariş verin.`;
    return this.sendWhatsApp(adminPhone, msg);
  }

  async sendDailyReport(adminPhone: string, report: {
    date: string;
    totalOrders: number;
    totalRevenue: number;
    deliveredOrders: number;
    pendingOrders: number;
  }) {
    const msg = `📊 *Günlük Rapor - ${report.date}*\n\n📦 Toplam Sipariş: *${report.totalOrders}*\n✅ Teslim Edilen: *${report.deliveredOrders}*\n⏳ Bekleyen: *${report.pendingOrders}*\n💰 Günlük Ciro: *${report.totalRevenue.toFixed(2)} TL*\n\n_Köy Yufkacısı ERP_`;
    return this.sendWhatsApp(adminPhone, msg);
  }

  async processWhatsAppWebhook(payload: any) {
    // Handle incoming WhatsApp messages (order parsing)
    this.logger.log('WhatsApp webhook received:', JSON.stringify(payload));

    if (payload?.entry?.[0]?.changes?.[0]?.value?.messages) {
      const message = payload.entry[0].changes[0].value.messages[0];
      return {
        phone: message.from,
        text: message.text?.body || '',
        messageId: message.id,
        timestamp: message.timestamp,
      };
    }
    return null;
  }
}
