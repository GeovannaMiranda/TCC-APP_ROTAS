import { Linking } from 'react-native';
import type { GeoPoint, Stop } from '@/types/domain';

export type NavigationApp = 'google' | 'waze';

export class ContactService {
  async call(phone: string): Promise<void> {
    await this.open(`tel:${this.digits(phone)}`, 'Não foi possível abrir o discador.');
  }

  async sendWhatsApp(phone: string, message: string): Promise<void> {
    const url = `https://wa.me/${this.toInternational(phone)}?text=${encodeURIComponent(message)}`;
    await this.open(url, 'Não foi possível abrir o WhatsApp.');
  }

  async openNavigation({ lat, lng }: GeoPoint, app: NavigationApp = 'google'): Promise<void> {
    const url =
      app === 'waze'
        ? `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`
        : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;
    const name = app === 'waze' ? 'o Waze' : 'o Google Maps';
    await this.open(url, `Não foi possível abrir ${name}.`);
  }

  onTheWayMessage(stop: Stop): string {
    const greeting = stop.recipientName ? `Olá, ${stop.recipientName.split(' ')[0]}!` : 'Olá!';
    const packages = stop.orders.length === 1 ? 'sua encomenda' : `suas ${stop.orders.length} encomendas`;
    return [
      `${greeting} Sou o entregador e estou a caminho com ${packages}. Endereço: ${stop.address}.`,
      '',
      'Na próxima mensagem envio o link para você acompanhar minha localização e me avisar se não for estar em casa.',
    ].join('\n');
  }

  private digits(phone: string): string {
    return phone.replace(/\D/g, '');
  }

  private toInternational(phone: string): string {
    const digits = this.digits(phone);
    return digits.length <= 11 ? `55${digits}` : digits;
  }

  private async open(url: string, failureMessage: string): Promise<void> {
    try {
      await Linking.openURL(url);
    } catch {
      throw new Error(failureMessage);
    }
  }
}
