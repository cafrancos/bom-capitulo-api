import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { BookService } from './book.service';
import { FindBooksQueryDto } from './dto/find-books-query.dto';
import { AdminBooksQueryDto, BookStatusDto, CreateBookDto, UpdateBookDto } from './dto/book.dto';
import { AdminGuard } from '../auth/admin.guard';

// Catálogo do site: somente livros ativos com valor de venda
@Controller('books')
export class BookController {
  constructor(private readonly bookService: BookService) {}

  // Catálogo, com filtro opcional por categoria e busca por título/autor
  @Get()
  findAll(@Query() query: FindBooksQueryDto) {
    return this.bookService.findAll(query);
  }

  @Get('categories')
  categories() {
    return this.bookService.categories();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookService.findOne(id);
  }

}

// Cadastro de livros (RF0011 a RF0016): somente o administrador
@Controller('admin/books')
@UseGuards(AdminGuard)
export class AdminBookController {
  constructor(private readonly bookService: BookService) {}

  // RF0015 - consulta com filtros combinados
  @Get()
  search(@Query() query: AdminBooksQueryDto) {
    return this.bookService.search(query);
  }

  // Registros de domínio para os formulários (categorias, grupos, fornecedores, motivos...)
  @Get('domains')
  domains() {
    return this.bookService.domains();
  }

  // RF0013 - executa agora a inativação automática
  @Post('auto-inactivation')
  autoInactivation() {
    return this.bookService.runAutoInactivation();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookService.findForAdmin(id);
  }

  @Get(':id/history')
  history(@Param('id', ParseIntPipe) id: number) {
    return this.bookService.history(id);
  }

  // RF0011
  @Post()
  create(@Body() dto: CreateBookDto) {
    return this.bookService.create(dto);
  }

  // RF0014
  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBookDto) {
    return this.bookService.update(id, dto);
  }

  // RF0012
  @Patch(':id/inactivate')
  inactivate(@Param('id', ParseIntPipe) id: number, @Body() dto: BookStatusDto) {
    return this.bookService.inactivate(id, dto);
  }

  // RF0016
  @Patch(':id/activate')
  activate(@Param('id', ParseIntPipe) id: number, @Body() dto: BookStatusDto) {
    return this.bookService.activate(id, dto);
  }

}
