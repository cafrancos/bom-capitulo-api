import { Controller, Get, Post, Patch, Body, Param, Query, ParseIntPipe, UseGuards } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { StockService } from './stock.service';
import { StockAdjustmentDto, StockEntryDto } from './dto/stock-quantity.dto';
import { AdminGuard } from '../auth/admin.guard';

// Disponibilidade dos livros para o catálogo (com customerId, as reservas do próprio cliente não contam)
@Controller('stock')
export class StockController {
  constructor(private readonly stockService: StockService, private readonly dataSource: DataSource) {}

  @Get()
  list(@Query('customerId', new ParseIntPipe({ optional: true })) customerId?: number) {
    return this.stockService.list(this.dataSource.manager, customerId);
  }

}

// Estoque visto e movimentado pelo administrador: acesso somente do perfil administrador
@Controller('admin/stock')
@UseGuards(AdminGuard)
export class AdminStockController {
  constructor(private readonly stockService: StockService, private readonly dataSource: DataSource) {}

  @Get()
  list() {
    return this.stockService.list(this.dataSource.manager);
  }

  // RF0051 - entrada de itens no estoque (quantidade, custo, fornecedor e data - RN0050)
  @Post(':bookId/entries')
  addEntry(@Param('bookId', ParseIntPipe) bookId: number, @Body() dto: StockEntryDto) {
    return this.dataSource.transaction(manager => this.stockService.addEntry(manager, bookId, dto));
  }

  // Histórico de entradas do livro (custos, fornecedores e datas)
  @Get(':bookId/entries')
  entries(@Param('bookId', ParseIntPipe) bookId: number) {
    return this.stockService.entries(this.dataSource.manager, bookId);
  }

  // Ajuste de inventário (ex.: perda ou avaria)
  @Patch(':bookId')
  adjust(@Param('bookId', ParseIntPipe) bookId: number, @Body() dto: StockAdjustmentDto) {
    return this.dataSource.transaction(manager => this.stockService.adjust(manager, bookId, dto.quantity));
  }

}
