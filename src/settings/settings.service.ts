import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Setting } from './setting.entity';
import { UpdateSettingsDto } from './dto/update-settings.dto';

// Parâmetros e seus valores padrão
export const SETTING_DEFAULTS = {
  // RN0044 - tempo (em segundos) que os itens ficam bloqueados no carrinho após o último item incluído
  cartReservationSeconds: 30 * 60,
  // RN0044 - aviso ao cliente quando faltar este tempo (em segundos) para o bloqueio expirar
  cartExpirationWarningSeconds: 5 * 60,
  // RN0037 - tempo (em segundos) após a finalização para o sistema validar o pagamento
  paymentValidationDelaySeconds: 10,
  // RNF0044 - novas compras + novas avaliações do chatbot que disparam um novo ajuste fino automático
  chatbotRetrainMinNewData: 20,
  // RF0013 - inativação automática: livro sem estoque com vendas (em R$) abaixo deste valor no período abaixo
  bookAutoInactivationMinSalesValue: 100,
  // RF0013 - período (em dias) em que as vendas do livro são somadas
  bookAutoInactivationDays: 90,
};

export type SettingKey = keyof typeof SETTING_DEFAULTS;

@Injectable()
export class SettingsService {

  constructor(
    @InjectRepository(Setting)
    private settingRepository: Repository<Setting>,
  ) {}

  async getNumber(key: SettingKey): Promise<number> {
    const setting = await this.settingRepository.findOne({ where: { key } });
    return setting ? Number(setting.value) : SETTING_DEFAULTS[key];
  }

  async getAll(): Promise<Record<SettingKey, number>> {
    const keys = Object.keys(SETTING_DEFAULTS) as SettingKey[];
    const values = await Promise.all(keys.map(key => this.getNumber(key)));
    return Object.fromEntries(keys.map((key, index) => [key, values[index]])) as Record<SettingKey, number>;
  }

  async update(dto: UpdateSettingsDto): Promise<Record<SettingKey, number>> {
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined) {
        await this.settingRepository.save({ key, value: String(value) });
      }
    }
    return this.getAll();
  }

}
