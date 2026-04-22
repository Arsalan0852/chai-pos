import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import type {
  MenuItem, CartItem, Order, Expense, Customer,
  CreditTransaction, InventoryItem, PaymentType
} from '../types';

interface AppState {
  // Menu
  menuItems: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (id: string, item: Partial<MenuItem>) => void;
  deleteMenuItem: (id: string) => void;

  // Cart
  cart: CartItem[];
  addToCart: (item: MenuItem) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  cartDiscount: number;
  setCartDiscount: (d: number) => void;

  // Orders
  orders: Order[];
  placeOrder: (paymentType: PaymentType, customerName?: string, customerId?: string) => Order;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  deleteOrder: (id: string) => void;
  addPastOrder: (order: Omit<Order, 'id' | 'timestamp'>) => void;

  // Expenses
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id' | 'timestamp'>) => void;
  deleteExpense: (id: string) => void;

  // Customers (Udhaar)
  customers: Customer[];
  addCustomer: (name: string, phone: string) => Customer;
  addCreditTransaction: (customerId: string, tx: Omit<CreditTransaction, 'id' | 'timestamp'>) => void;
  deleteCustomer: (id: string) => void;

  // Inventory
  inventory: InventoryItem[];
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  updateInventoryItem: (id: string, item: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;
  updateStock: (id: string, delta: number) => void;

  // Active Tab
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

// Sample menu data
const sampleMenu: MenuItem[] = [
  { id: uuidv4(), name: 'Masala Chai', category: 'Tea', costPrice: 5, sellingPrice: 15, stock: 100, lowStockAlert: 20, emoji: '🍵' },
  { id: uuidv4(), name: 'Adrak Chai', category: 'Tea', costPrice: 6, sellingPrice: 18, stock: 100, lowStockAlert: 20, emoji: '🫚' },
  { id: uuidv4(), name: 'Elaichi Chai', category: 'Tea', costPrice: 6, sellingPrice: 18, stock: 80, lowStockAlert: 20, emoji: '🌿' },
  { id: uuidv4(), name: 'Cutting Chai', category: 'Tea', costPrice: 4, sellingPrice: 10, stock: 120, lowStockAlert: 30, emoji: '☕' },
  { id: uuidv4(), name: 'Special DOS-TEA', category: 'Tea', costPrice: 10, sellingPrice: 30, stock: 60, lowStockAlert: 15, emoji: '⭐' },
  { id: uuidv4(), name: 'Black Coffee', category: 'Coffee', costPrice: 8, sellingPrice: 25, stock: 50, lowStockAlert: 10, emoji: '☕' },
  { id: uuidv4(), name: 'Cappuccino', category: 'Coffee', costPrice: 15, sellingPrice: 45, stock: 40, lowStockAlert: 10, emoji: '🫗' },
  { id: uuidv4(), name: 'Cold Coffee', category: 'Coffee', costPrice: 20, sellingPrice: 60, stock: 30, lowStockAlert: 8, emoji: '🥤' },
  { id: uuidv4(), name: 'Nimbu Pani', category: 'Cold Drinks', costPrice: 5, sellingPrice: 20, stock: 50, lowStockAlert: 10, emoji: '🍋' },
  { id: uuidv4(), name: 'Lassi', category: 'Cold Drinks', costPrice: 15, sellingPrice: 40, stock: 30, lowStockAlert: 8, emoji: '🥛' },
  { id: uuidv4(), name: 'Cold Drink', category: 'Cold Drinks', costPrice: 20, sellingPrice: 30, stock: 24, lowStockAlert: 5, emoji: '🥤' },
  { id: uuidv4(), name: 'Vada Pav', category: 'Snacks', costPrice: 8, sellingPrice: 20, stock: 40, lowStockAlert: 10, emoji: '🫓' },
  { id: uuidv4(), name: 'Samosa', category: 'Snacks', costPrice: 6, sellingPrice: 15, stock: 50, lowStockAlert: 10, emoji: '🥟' },
  { id: uuidv4(), name: 'Biscuit', category: 'Snacks', costPrice: 5, sellingPrice: 10, stock: 60, lowStockAlert: 15, emoji: '🍪' },
  { id: uuidv4(), name: 'Bread Butter', category: 'Snacks', costPrice: 8, sellingPrice: 20, stock: 30, lowStockAlert: 8, emoji: '🍞' },
  { id: uuidv4(), name: 'Chai + Vada Pav', category: 'Combo', costPrice: 13, sellingPrice: 30, stock: 40, lowStockAlert: 10, emoji: '🎁', isCombo: true },
  { id: uuidv4(), name: 'Chai + Samosa', category: 'Combo', costPrice: 11, sellingPrice: 28, stock: 50, lowStockAlert: 10, emoji: '🎁', isCombo: true },
  { id: uuidv4(), name: 'Coffee + Biscuit', category: 'Combo', costPrice: 13, sellingPrice: 32, stock: 30, lowStockAlert: 8, emoji: '🎁', isCombo: true },
];

const sampleInventory: InventoryItem[] = [
  { id: uuidv4(), name: 'Milk', unit: 'Litre', currentStock: 20, lowStockAlert: 5, costPerUnit: 55 },
  { id: uuidv4(), name: 'Tea Powder', unit: 'Kg', currentStock: 5, lowStockAlert: 1, costPerUnit: 200 },
  { id: uuidv4(), name: 'Sugar', unit: 'Kg', currentStock: 10, lowStockAlert: 2, costPerUnit: 45 },
  { id: uuidv4(), name: 'Gas Cylinder', unit: 'Unit', currentStock: 2, lowStockAlert: 1, costPerUnit: 900 },
  { id: uuidv4(), name: 'Coffee Powder', unit: 'Kg', currentStock: 3, lowStockAlert: 0.5, costPerUnit: 350 },
  { id: uuidv4(), name: 'Elaichi', unit: 'Kg', currentStock: 0.5, lowStockAlert: 0.1, costPerUnit: 1500 },
  { id: uuidv4(), name: 'Ginger (Adrak)', unit: 'Kg', currentStock: 2, lowStockAlert: 0.5, costPerUnit: 60 },
  { id: uuidv4(), name: 'Cups (Paper)', unit: 'Pack (100)', currentStock: 5, lowStockAlert: 2, costPerUnit: 80 },
];

// Generate some sample orders for demo
function generateSampleOrders(menu: MenuItem[]): Order[] {
  const today = format(new Date(), 'yyyy-MM-dd');
  const yesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd');
  const twoDaysAgo = format(new Date(Date.now() - 2 * 86400000), 'yyyy-MM-dd');

  const makeOrder = (date: string, items: { item: MenuItem; qty: number }[], payType: PaymentType): Order => {
    const cartItems: CartItem[] = items.map(({ item, qty }) => ({
      menuItem: item,
      quantity: qty,
      discount: 0,
    }));
    const subtotal = cartItems.reduce((s, ci) => s + ci.menuItem.sellingPrice * ci.quantity, 0);
    return {
      id: uuidv4(),
      items: cartItems,
      subtotal,
      discount: 0,
      total: subtotal,
      paymentType: payType,
      timestamp: new Date(date).toISOString(),
      date,
    };
  };

  const chai = menu.find(m => m.name === 'Masala Chai')!;
  const vadaPav = menu.find(m => m.name === 'Vada Pav')!;
  const coffee = menu.find(m => m.name === 'Black Coffee')!;
  const samosa = menu.find(m => m.name === 'Samosa')!;
  const combo = menu.find(m => m.name === 'Chai + Vada Pav')!;
  const cutting = menu.find(m => m.name === 'Cutting Chai')!;

  return [
    makeOrder(today, [{ item: chai, qty: 3 }, { item: vadaPav, qty: 2 }], 'Cash'),
    makeOrder(today, [{ item: coffee, qty: 2 }, { item: samosa, qty: 2 }], 'UPI'),
    makeOrder(today, [{ item: combo, qty: 4 }], 'Cash'),
    makeOrder(today, [{ item: cutting, qty: 5 }], 'UPI'),
    makeOrder(today, [{ item: chai, qty: 2 }, { item: samosa, qty: 1 }], 'Cash'),
    makeOrder(yesterday, [{ item: chai, qty: 6 }, { item: vadaPav, qty: 3 }], 'Cash'),
    makeOrder(yesterday, [{ item: coffee, qty: 3 }, { item: combo, qty: 2 }], 'UPI'),
    makeOrder(yesterday, [{ item: cutting, qty: 8 }], 'Cash'),
    makeOrder(twoDaysAgo, [{ item: chai, qty: 4 }, { item: samosa, qty: 4 }], 'Cash'),
    makeOrder(twoDaysAgo, [{ item: combo, qty: 3 }, { item: coffee, qty: 2 }], 'UPI'),
  ];
}

function generateSampleExpenses(): Expense[] {
  const today = format(new Date(), 'yyyy-MM-dd');
  const yesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd');
  const twoDaysAgo = format(new Date(Date.now() - 2 * 86400000), 'yyyy-MM-dd');

  return [
    { id: uuidv4(), description: 'Milk purchase', category: 'Milk', amount: 550, date: today, timestamp: new Date().toISOString() },
    { id: uuidv4(), description: 'Staff salary advance', category: 'Staff', amount: 200, date: today, timestamp: new Date().toISOString() },
    { id: uuidv4(), description: 'Tea powder', category: 'Raw Material', amount: 200, date: yesterday, timestamp: new Date().toISOString() },
    { id: uuidv4(), description: 'Milk purchase', category: 'Milk', amount: 550, date: yesterday, timestamp: new Date().toISOString() },
    { id: uuidv4(), description: 'Gas refill', category: 'Gas', amount: 900, date: twoDaysAgo, timestamp: new Date().toISOString() },
    { id: uuidv4(), description: 'Milk purchase', category: 'Milk', amount: 550, date: twoDaysAgo, timestamp: new Date().toISOString() },
  ];
}

function generateSampleCustomers(): Customer[] {
  return [
    {
      id: uuidv4(),
      name: 'Ramesh Sharma',
      phone: '9876543210',
      totalCredit: 150,
      totalPaid: 50,
      transactions: [
        { id: uuidv4(), type: 'credit', amount: 150, description: 'Chai + Snacks', date: format(new Date(), 'yyyy-MM-dd'), timestamp: new Date().toISOString() },
        { id: uuidv4(), type: 'payment', amount: 50, description: 'Partial payment', date: format(new Date(), 'yyyy-MM-dd'), timestamp: new Date().toISOString() },
      ],
    },
    {
      id: uuidv4(),
      name: 'Suresh Kumar',
      phone: '9123456789',
      totalCredit: 200,
      totalPaid: 200,
      transactions: [
        { id: uuidv4(), type: 'credit', amount: 200, description: 'Regular order', date: format(new Date(Date.now() - 86400000), 'yyyy-MM-dd'), timestamp: new Date().toISOString() },
        { id: uuidv4(), type: 'payment', amount: 200, description: 'Full payment', date: format(new Date(), 'yyyy-MM-dd'), timestamp: new Date().toISOString() },
      ],
    },
  ];
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      menuItems: sampleMenu,
      cart: [],
      cartDiscount: 0,
      orders: generateSampleOrders(sampleMenu),
      expenses: generateSampleExpenses(),
      customers: generateSampleCustomers(),
      inventory: sampleInventory,
      activeTab: 'dashboard',

      // Menu
      addMenuItem: (item) => set(s => ({ menuItems: [...s.menuItems, { ...item, id: uuidv4() }] })),
      updateMenuItem: (id, item) => set(s => ({
        menuItems: s.menuItems.map(m => m.id === id ? { ...m, ...item } : m)
      })),
      deleteMenuItem: (id) => set(s => ({ menuItems: s.menuItems.filter(m => m.id !== id) })),

      // Cart
      addToCart: (item) => set(s => {
        const existing = s.cart.find(c => c.menuItem.id === item.id);
        if (existing) {
          return {
            cart: s.cart.map(c => c.menuItem.id === item.id
              ? { ...c, quantity: c.quantity + 1 }
              : c
            )
          };
        }
        return { cart: [...s.cart, { menuItem: item, quantity: 1, discount: 0 }] };
      }),
      removeFromCart: (itemId) => set(s => ({ cart: s.cart.filter(c => c.menuItem.id !== itemId) })),
      updateCartQuantity: (itemId, quantity) => set(s => {
        if (quantity <= 0) return { cart: s.cart.filter(c => c.menuItem.id !== itemId) };
        return { cart: s.cart.map(c => c.menuItem.id === itemId ? { ...c, quantity } : c) };
      }),
      clearCart: () => set({ cart: [], cartDiscount: 0 }),
      setCartDiscount: (d) => set({ cartDiscount: d }),

      // Orders
      placeOrder: (paymentType, customerName, customerId) => {
        const { cart, cartDiscount } = get();
        const subtotal = cart.reduce((s, c) => s + c.menuItem.sellingPrice * c.quantity, 0);
        const total = Math.max(0, subtotal - cartDiscount);
        const today = format(new Date(), 'yyyy-MM-dd');
        const order: Order = {
          id: uuidv4(),
          items: [...cart],
          subtotal,
          discount: cartDiscount,
          total,
          paymentType,
          customerName,
          customerId,
          timestamp: new Date().toISOString(),
          date: today,
        };
        // Reduce stock for each item
        set(s => ({
          orders: [...s.orders, order],
          menuItems: s.menuItems.map(m => {
            const cartItem = cart.find(c => c.menuItem.id === m.id);
            if (cartItem) return { ...m, stock: Math.max(0, m.stock - cartItem.quantity) };
            return m;
          }),
        }));
        // If credit, add to customer
        if (paymentType === 'Credit' && customerId) {
          const tx: Omit<CreditTransaction, 'id' | 'timestamp'> = {
            type: 'credit',
            amount: total,
            description: `Order #${order.id.slice(0, 6)}`,
            date: today,
            orderId: order.id,
          };
          get().addCreditTransaction(customerId, tx);
        }
        set({ cart: [], cartDiscount: 0 });
        return order;
      },
      updateOrder: (id, updates) => set(s => ({
        orders: s.orders.map(o => o.id === id ? { ...o, ...updates } : o)
      })),
      deleteOrder: (id) => set(s => ({ orders: s.orders.filter(o => o.id !== id) })),
      addPastOrder: (orderData) => {
        const subtotal = orderData.items.reduce((s, ci) => s + ci.menuItem.sellingPrice * ci.quantity, 0);
        const total = Math.max(0, subtotal - (orderData.discount || 0));
        const order: Order = {
          ...orderData,
          id: uuidv4(),
          subtotal,
          total,
          timestamp: new Date(`${orderData.date}T12:00:00`).toISOString(),
        };
        set(s => ({ orders: [...s.orders, order] }));
      },

      // Expenses
      addExpense: (expense) => set(s => ({
        expenses: [...s.expenses, { ...expense, id: uuidv4(), timestamp: new Date().toISOString() }]
      })),
      deleteExpense: (id) => set(s => ({ expenses: s.expenses.filter(e => e.id !== id) })),

      // Customers
      addCustomer: (name, phone) => {
        const customer: Customer = {
          id: uuidv4(), name, phone,
          totalCredit: 0, totalPaid: 0, transactions: []
        };
        set(s => ({ customers: [...s.customers, customer] }));
        return customer;
      },
      addCreditTransaction: (customerId, tx) => set(s => ({
        customers: s.customers.map(c => {
          if (c.id !== customerId) return c;
          const newTx: CreditTransaction = { ...tx, id: uuidv4(), timestamp: new Date().toISOString() };
          return {
            ...c,
            totalCredit: tx.type === 'credit' ? c.totalCredit + tx.amount : c.totalCredit,
            totalPaid: tx.type === 'payment' ? c.totalPaid + tx.amount : c.totalPaid,
            transactions: [...c.transactions, newTx],
          };
        })
      })),
      deleteCustomer: (id) => set(s => ({ customers: s.customers.filter(c => c.id !== id) })),

      // Inventory
      addInventoryItem: (item) => set(s => ({ inventory: [...s.inventory, { ...item, id: uuidv4() }] })),
      updateInventoryItem: (id, item) => set(s => ({
        inventory: s.inventory.map(i => i.id === id ? { ...i, ...item } : i)
      })),
      deleteInventoryItem: (id) => set(s => ({ inventory: s.inventory.filter(i => i.id !== id) })),
      updateStock: (id, delta) => set(s => ({
        inventory: s.inventory.map(i => i.id === id ? { ...i, currentStock: Math.max(0, i.currentStock + delta) } : i)
      })),

      setActiveTab: (tab) => set({ activeTab: tab }),
    }),
    {
      name: 'dostea-pos-storage',
    }
  )
);
