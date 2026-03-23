import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from '../../modules/users/user.entity';
import { Product, ProductCategory } from '../../modules/products/product.entity';
import { Customer, CustomerType } from '../../modules/customers/customer.entity';
import { Stock, StockCategory } from '../../modules/production/stock.entity';

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'koy_yufkacisi',
    entities: [__dirname + '/../../**/*.entity{.ts,.js}'],
    synchronize: true,
  });

  await dataSource.initialize();
  console.log('📦 Seeding database...');

  // Users
  const userRepo = dataSource.getRepository(User);
  const hashedPassword = await bcrypt.hash('admin123', 10);

  const users = await userRepo.save([
    { email: 'admin@koyyufkacisi.com', password: hashedPassword, fullName: 'Admin Kullanıcı', phone: '05551234567', role: UserRole.ADMIN },
    { email: 'kurye1@koyyufkacisi.com', password: hashedPassword, fullName: 'Mehmet Yılmaz', phone: '05559876543', role: UserRole.COURIER },
    { email: 'uretim@koyyufkacisi.com', password: hashedPassword, fullName: 'Ayşe Demir', phone: '05554567890', role: UserRole.PRODUCTION },
  ]);
  console.log(`✅ ${users.length} kullanıcı oluşturuldu`);

  // Products
  const productRepo = dataSource.getRepository(Product);
  const products = await productRepo.save([
    { name: 'İnce Yufka (10lu)', category: ProductCategory.YUFKA, price: 45.00, costPrice: 18.00, unit: 'paket', stockQuantity: 50, minStockLevel: 20 },
    { name: 'Kalın Yufka (5li)', category: ProductCategory.YUFKA, price: 35.00, costPrice: 14.00, unit: 'paket', stockQuantity: 30, minStockLevel: 15 },
    { name: 'Bazlama (6lı)', category: ProductCategory.EKMEK, price: 30.00, costPrice: 12.00, unit: 'paket', stockQuantity: 20, minStockLevel: 10 },
    { name: 'Börek Yufkası (5li)', category: ProductCategory.BOREK, price: 40.00, costPrice: 16.00, unit: 'paket', stockQuantity: 25, minStockLevel: 10 },
    { name: 'Gözleme Yufkası (10lu)', category: ProductCategory.YUFKA, price: 50.00, costPrice: 20.00, unit: 'paket', stockQuantity: 15, minStockLevel: 10 },
    { name: 'Özel Sipariş Yufkası', category: ProductCategory.YUFKA, price: 8.00, costPrice: 3.00, unit: 'adet', stockQuantity: 100, minStockLevel: 30 },
  ]);
  console.log(`✅ ${products.length} ürün oluşturuldu`);

  // Customers
  const customerRepo = dataSource.getRepository(Customer);
  const customers = await customerRepo.save([
    { fullName: 'Fatma Hanım', phone: '05321234567', address: 'Kırıkkale Merkez', city: 'Kırıkkale', district: 'Merkez', latitude: 39.8468, longitude: 33.5153, customerType: CustomerType.REGULAR, isWhatsappSubscribed: true },
    { fullName: 'Büyük Market A.Ş.', phone: '05329876543', address: 'Ankara Yolu No:45', city: 'Kırıkkale', district: 'Merkez', latitude: 39.8520, longitude: 33.5200, customerType: CustomerType.WHOLESALE, totalOrders: 45, totalSpent: 9800 },
    { fullName: 'Ahmet Bey Restoran', phone: '05324567890', address: 'Cumhuriyet Cad. No:12', city: 'Kırıkkale', district: 'Merkez', latitude: 39.8450, longitude: 33.5100, customerType: CustomerType.REGULAR, totalOrders: 12, totalSpent: 1440 },
    { fullName: 'Elif Hanım', phone: '05327891234', address: 'Ankara Bahçelievler', city: 'Ankara', district: 'Bahçelievler', customerType: CustomerType.ONE_TIME, notes: 'Kargo ile gönder' },
    { fullName: 'Lokanta Kırıkkale', phone: '05325678901', address: 'İstasyon Cad. No:8', city: 'Kırıkkale', district: 'Merkez', latitude: 39.8490, longitude: 33.5180, customerType: CustomerType.WHOLESALE, totalOrders: 28, totalSpent: 5600 },
  ]);
  console.log(`✅ ${customers.length} müşteri oluşturuldu`);

  // Stocks
  const stockRepo = dataSource.getRepository(Stock);
  await stockRepo.save([
    { name: 'Buğday Unu', category: StockCategory.FLOUR, quantity: 250, unit: 'kg', minLevel: 50, unitCost: 8.50, supplier: 'Unlu Gıda A.Ş.' },
    { name: 'Ayçiçek Yağı', category: StockCategory.OIL, quantity: 20, unit: 'litre', minLevel: 5, unitCost: 45.00 },
    { name: 'Tuz', category: StockCategory.SALT, quantity: 15, unit: 'kg', minLevel: 3, unitCost: 5.00 },
    { name: 'Ambalaj Poşeti', category: StockCategory.PACKAGING, quantity: 500, unit: 'adet', minLevel: 100, unitCost: 0.50 },
  ]);
  console.log(`✅ Stoklar oluşturuldu`);

  await dataSource.destroy();
  console.log('🎉 Seed tamamlandı!');
}

seed().catch((err) => {
  console.error('Seed hatası:', err);
  process.exit(1);
});
