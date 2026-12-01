import { Injectable, Logger, OnApplicationBootstrap, OnApplicationShutdown } from '@nestjs/common';
import { BookService } from './book.service';

// Intervalo entre as verificações da inativação automática
const CHECK_INTERVAL_MS = 60 * 60 * 1000;

// RF0013 - verifica de hora em hora os livros sem estoque com vendas abaixo do parâmetro do sistema
@Injectable()
export class BookAutoInactivationJob implements OnApplicationBootstrap, OnApplicationShutdown {

  private readonly logger = new Logger(BookAutoInactivationJob.name);
  private timer: NodeJS.Timeout | null = null;

  constructor(private readonly bookService: BookService) {}

  onApplicationBootstrap() {
    if (process.env.BOOK_AUTO_INACTIVATION === 'false') return;
    this.timer = setInterval(() => void this.run(), CHECK_INTERVAL_MS);
  }

  onApplicationShutdown() {
    if (this.timer) clearInterval(this.timer);
  }

  async run(): Promise<void> {
    try {
      const { inactivated } = await this.bookService.runAutoInactivation();
      if (inactivated.length > 0) {
        this.logger.log(`Livros inativados automaticamente: ${inactivated.map(book => `#${book.id}`).join(', ')}`);
      }
    } catch (error) {
      this.logger.warn(`Inativação automática falhou: ${(error as Error).message}`);
    }
  }

}
