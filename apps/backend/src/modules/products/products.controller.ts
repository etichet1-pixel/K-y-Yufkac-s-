import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Products')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('products')
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @ApiOperation({ summary: 'Ürünleri listele' })
  @Get()
  findAll(@Query('activeOnly') activeOnly?: boolean) {
    return this.productsService.findAll(activeOnly);
  }

  @ApiOperation({ summary: 'Düşük stoklu ürünler' })
  @Get('low-stock')
  getLowStock() { return this.productsService.getLowStockProducts(); }

  @ApiOperation({ summary: 'Ürün detayı' })
  @Get(':id')
  findOne(@Param('id') id: string) { return this.productsService.findById(id); }

  @ApiOperation({ summary: 'Yeni ürün ekle' })
  @Post()
  create(@Body() body: any) { return this.productsService.create(body); }

  @ApiOperation({ summary: 'Ürün güncelle' })
  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) { return this.productsService.update(id, body); }

  @ApiOperation({ summary: 'Stok güncelle' })
  @Put(':id/stock')
  updateStock(@Param('id') id: string, @Body() body: { quantity: number }) {
    return this.productsService.updateStock(id, body.quantity);
  }

  @ApiOperation({ summary: 'Ürün sil' })
  @Delete(':id')
  remove(@Param('id') id: string) { return this.productsService.remove(id); }
}
