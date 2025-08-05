import {
  users,
  adminUsers,
  categories,
  products,
  orders,
  orderItems,
  itemSubmissions,
  cartItems,
  type User,
  type UpsertUser,
  type AdminUser,
  type InsertAdminUser,
  type Category,
  type InsertCategory,
  type Product,
  type InsertProduct,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type ItemSubmission,
  type InsertItemSubmission,
  type CartItem,
  type InsertCartItem,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, ilike, inArray } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Admin operations
  getAdminByEmail(email: string): Promise<AdminUser | undefined>;
  verifyAdminPassword(email: string, password: string): Promise<AdminUser | undefined>;
  
  // Category operations
  getAllCategories(): Promise<Category[]>;
  getCategoryById(id: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined>;
  
  // Product operations
  getAllProducts(filters?: { categoryId?: string; search?: string; featured?: boolean }): Promise<Product[]>;
  getProductById(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  incrementProductViews(id: string): Promise<void>;
  getProductsByIds(ids: string[]): Promise<Product[]>;
  
  // Order operations
  createOrder(order: InsertOrder): Promise<Order>;
  createOrderItems(items: InsertOrderItem[]): Promise<OrderItem[]>;
  getOrderById(id: string): Promise<Order | undefined>;
  getOrdersByUserId(userId: string): Promise<Order[]>;
  getAllOrders(): Promise<Order[]>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
  getOrderItems(orderId: string): Promise<OrderItem[]>;
  
  // Item submission operations
  createItemSubmission(submission: InsertItemSubmission): Promise<ItemSubmission>;
  getAllItemSubmissions(): Promise<ItemSubmission[]>;
  getItemSubmissionById(id: string): Promise<ItemSubmission | undefined>;
  updateItemSubmissionStatus(id: string, status: string, adminNotes?: string): Promise<ItemSubmission | undefined>;
  
  // Cart operations
  getCartItems(userId: string): Promise<CartItem[]>;
  addToCart(item: InsertCartItem): Promise<CartItem>;
  updateCartItemQuantity(userId: string, productId: string, quantity: number): Promise<CartItem | undefined>;
  removeFromCart(userId: string, productId: string): Promise<boolean>;
  clearCart(userId: string): Promise<void>;
  
  // Analytics
  getProductStats(): Promise<{ totalProducts: number; activeProducts: number; lowStockProducts: number }>;
  getOrderStats(): Promise<{ totalOrders: number; pendingOrders: number; revenue: number }>;
  getSubmissionStats(): Promise<{ totalSubmissions: number; pendingSubmissions: number }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Admin operations
  async getAdminByEmail(email: string): Promise<AdminUser | undefined> {
    const [admin] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
    return admin;
  }

  async createAdmin(adminData: InsertAdminUser): Promise<AdminUser> {
    const hashedPassword = await bcrypt.hash(adminData.password, 10);
    const [admin] = await db
      .insert(adminUsers)
      .values({ ...adminData, password: hashedPassword })
      .returning();
    return admin;
  }

  async verifyAdminPassword(email: string, password: string): Promise<AdminUser | null> {
    const admin = await this.getAdminByEmail(email);
    if (!admin) return null;
    
    const isValid = await bcrypt.compare(password, admin.password);
    return isValid ? admin : null;
  }

  // Category operations
  async getAllCategories(): Promise<Category[]> {
    return await db.select().from(categories).where(eq(categories.isActive, true));
  }

  async getCategoryById(id: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category;
  }

  async createCategory(categoryData: InsertCategory): Promise<Category> {
    const [category] = await db.insert(categories).values(categoryData).returning();
    return category;
  }

  async updateCategory(id: string, categoryData: Partial<InsertCategory>): Promise<Category | undefined> {
    const [category] = await db
      .update(categories)
      .set(categoryData)
      .where(eq(categories.id, id))
      .returning();
    return category;
  }

  // Product operations
  async getAllProducts(filters?: { categoryId?: string; search?: string; featured?: boolean }): Promise<Product[]> {
    const conditions = [eq(products.isActive, true)];
    
    if (filters?.categoryId) {
      conditions.push(eq(products.categoryId, filters.categoryId));
    }
    
    if (filters?.search) {
      conditions.push(ilike(products.title, `%${filters.search}%`));
    }
    
    if (filters?.featured) {
      conditions.push(eq(products.isFeatured, true));
    }
    
    return await db
      .select()
      .from(products)
      .where(and(...conditions))
      .orderBy(desc(products.createdAt));
  }

  async getProductById(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(productData: InsertProduct): Promise<Product> {
    const [product] = await db.insert(products).values(productData).returning();
    return product;
  }

  async updateProduct(id: string, productData: Partial<InsertProduct>): Promise<Product | undefined> {
    const [product] = await db
      .update(products)
      .set({ ...productData, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return product;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const result = await db.update(products).set({ isActive: false }).where(eq(products.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  async incrementProductViews(id: string): Promise<void> {
    await db
      .update(products)
      .set({ viewCount: sql`${products.viewCount} + 1` })
      .where(eq(products.id, id));
  }

  async getProductsByIds(ids: string[]): Promise<Product[]> {
    if (ids.length === 0) return [];
    return await db.select().from(products).where(inArray(products.id, ids));
  }

  // Order operations
  async createOrder(orderData: InsertOrder): Promise<Order> {
    const orderNumber = `KN${Date.now()}`;
    const [order] = await db
      .insert(orders)
      .values({ ...orderData, orderNumber })
      .returning();
    return order;
  }

  async createOrderItems(items: InsertOrderItem[]): Promise<OrderItem[]> {
    return await db.insert(orderItems).values(items).returning();
  }

  async getOrderById(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getOrdersByUserId(userId: string): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.userId, userId));
  }

  async getAllOrders(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const [order] = await db
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return order;
  }

  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  }

  // Item submission operations
  async createItemSubmission(submissionData: InsertItemSubmission): Promise<ItemSubmission> {
    const [submission] = await db.insert(itemSubmissions).values(submissionData).returning();
    return submission;
  }

  async getAllItemSubmissions(): Promise<ItemSubmission[]> {
    return await db.select().from(itemSubmissions).orderBy(desc(itemSubmissions.createdAt));
  }

  async getItemSubmissionById(id: string): Promise<ItemSubmission | undefined> {
    const [submission] = await db.select().from(itemSubmissions).where(eq(itemSubmissions.id, id));
    return submission;
  }

  async updateItemSubmissionStatus(id: string, status: string, adminNotes?: string): Promise<ItemSubmission | undefined> {
    const [submission] = await db
      .update(itemSubmissions)
      .set({ status, adminNotes, updatedAt: new Date() })
      .where(eq(itemSubmissions.id, id))
      .returning();
    return submission;
  }

  // Cart operations
  async getCartItems(userId: string): Promise<CartItem[]> {
    return await db.select().from(cartItems).where(eq(cartItems.userId, userId));
  }

  async addToCart(itemData: InsertCartItem): Promise<CartItem> {
    // Check if item already exists in cart
    const [existingItem] = await db
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.userId, itemData.userId), eq(cartItems.productId, itemData.productId)));

    if (existingItem) {
      // Update quantity
      const [updatedItem] = await db
        .update(cartItems)
        .set({ quantity: existingItem.quantity + (itemData.quantity || 1) })
        .where(eq(cartItems.id, existingItem.id))
        .returning();
      return updatedItem;
    } else {
      // Create new cart item
      const [newItem] = await db.insert(cartItems).values(itemData).returning();
      return newItem;
    }
  }

  async updateCartItemQuantity(userId: string, productId: string, quantity: number): Promise<CartItem | undefined> {
    const [item] = await db
      .update(cartItems)
      .set({ quantity })
      .where(and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)))
      .returning();
    return item;
  }

  async removeFromCart(userId: string, productId: string): Promise<boolean> {
    const result = await db
      .delete(cartItems)
      .where(and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  async clearCart(userId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
  }

  // Analytics
  async getProductStats(): Promise<{ totalProducts: number; activeProducts: number; lowStockProducts: number }> {
    const totalProducts = await db.$count(products);
    const activeProducts = await db.$count(products, eq(products.isActive, true));
    const lowStockProducts = await db.$count(products, and(eq(products.isActive, true), sql`${products.stock} <= 5`));
    
    return { totalProducts, activeProducts, lowStockProducts };
  }

  async getOrderStats(): Promise<{ totalOrders: number; pendingOrders: number; revenue: number }> {
    const totalOrders = await db.$count(orders);
    const pendingOrders = await db.$count(orders, eq(orders.status, "pending"));
    
    const revenueResult = await db
      .select({ total: sql<number>`SUM(${orders.total})::numeric` })
      .from(orders)
      .where(eq(orders.paymentStatus, "paid"));
    
    const revenue = revenueResult[0]?.total || 0;
    
    return { totalOrders, pendingOrders, revenue };
  }

  async getSubmissionStats(): Promise<{ totalSubmissions: number; pendingSubmissions: number }> {
    const totalSubmissions = await db.$count(itemSubmissions);
    const pendingSubmissions = await db.$count(itemSubmissions, eq(itemSubmissions.status, "pending"));
    
    return { totalSubmissions, pendingSubmissions };
  }

  // Admin operations
  async getAdminByEmail(email: string): Promise<AdminUser | undefined> {
    const [admin] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
    return admin;
  }

  async verifyAdminPassword(email: string, password: string): Promise<AdminUser | undefined> {
    const admin = await this.getAdminByEmail(email);
    if (!admin) return undefined;
    
    const isValid = await bcrypt.compare(password, admin.password);
    return isValid ? admin : undefined;
  }
}

export const storage = new DatabaseStorage();
