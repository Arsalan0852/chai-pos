import React, { useState } from 'react';
import { Plus, Edit2, Trash2, X, Check, Search } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../utils/helpers';
import type { MenuItem, Category } from '../types';

const CATEGORIES: Category[] = ['Tea', 'Coffee', 'Cold Drinks', 'Snacks', 'Combo'];
const CATEGORY_EMOJI: Record<Category, string> = {
  Tea: '🍵', Coffee: '☕', 'Cold Drinks': '🧊', Snacks: '🍟', Combo: '🎁'
};
const EMOJIS = ['🍵', '☕', '🫗', '🥤', '🧃', '🍋', '🥛', '🫚', '🌿', '⭐', '🎁', '🍟', '🥟', '🍪', '🍞', '🫓', '🧆', '🍩', '🥐', '🫙'];

const defaultForm: Omit<MenuItem, 'id'> = {
  name: '', category: 'Tea', costPrice: 0, sellingPrice: 0,
  stock: 50, lowStockAlert: 10, emoji: '🍵', isCombo: false
};

export const MenuManagement: React.FC = () => {
  const { menuItems, addMenuItem, updateMenuItem, deleteMenuItem } = useStore();
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<MenuItem, 'id'>>(defaultForm);
  const [search, setSearch] = useState('');
  const [showDelete, setShowDelete] = useState<string | null>(null);

  const filtered = menuItems
    .filter(m => activeCategory === 'All' || m.category === activeCategory)
    .filter(m => m.name.toLowerCase().includes(search.toLowerCase()));

  const startEdit = (item: MenuItem) => {
    setForm({ name: item.name, category: item.category, costPrice: item.costPrice, sellingPrice: item.sellingPrice, stock: item.stock, lowStockAlert: item.lowStockAlert, emoji: item.emoji, isCombo: item.isCombo });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) return;
    if (editingId) {
      updateMenuItem(editingId, form);
    } else {
      addMenuItem(form);
    }
    setShowForm(false);
    setEditingId(null);
    setForm(defaultForm);
  };

  const margin = (item: MenuItem) => {
    if (item.costPrice === 0) return 100;
    return Math.round(((item.sellingPrice - item.costPrice) / item.sellingPrice) * 100);
  };

  return (
    <div className="pb-24 px-3 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-white text-xl font-bold">Menu Management</h2>
          <div className="text-stone-400 text-sm">{menuItems.length} items total</div>
        </div>
        <button
          onClick={() => { setForm(defaultForm); setEditingId(null); setShowForm(true); }}
          className="bg-amber-600 text-white px-4 py-2.5 rounded-xl font-semibold flex items-center gap-2 text-sm"
        >
          <Plus size={16} /> Add Item
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search items..."
          className="w-full bg-stone-800 text-white rounded-xl pl-9 pr-4 py-3 text-sm outline-none placeholder:text-stone-500"
        />
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
        {(['All', ...CATEGORIES] as (Category | 'All')[]).map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`shrink-0 px-3 py-2 rounded-xl text-sm font-semibold transition-all
              ${activeCategory === cat ? 'bg-amber-600 text-white' : 'bg-stone-800 text-stone-300'}`}
          >
            {cat !== 'All' ? CATEGORY_EMOJI[cat] + ' ' : ''}{cat}
          </button>
        ))}
      </div>

      {/* Items List */}
      <div className="space-y-3">
        {filtered.map(item => (
          <div key={item.id} className="bg-stone-800 rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <div className="text-3xl">{item.emoji}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-white font-semibold">{item.name}</span>
                  {item.isCombo && <span className="bg-purple-700 text-purple-200 text-xs px-1.5 py-0.5 rounded-full">Combo</span>}
                  {item.stock <= item.lowStockAlert && item.stock > 0 && (
                    <span className="bg-orange-700 text-orange-200 text-xs px-1.5 py-0.5 rounded-full">Low Stock</span>
                  )}
                  {item.stock === 0 && <span className="bg-red-700 text-red-200 text-xs px-1.5 py-0.5 rounded-full">Out of Stock</span>}
                </div>
                <div className="text-stone-400 text-xs mt-0.5">{item.category} • Stock: {item.stock}</div>
                <div className="flex items-center gap-4 mt-2">
                  <div>
                    <div className="text-stone-500 text-xs">Cost</div>
                    <div className="text-stone-300 font-semibold text-sm">{formatCurrency(item.costPrice)}</div>
                  </div>
                  <div>
                    <div className="text-stone-500 text-xs">Sell</div>
                    <div className="text-amber-400 font-bold text-sm">{formatCurrency(item.sellingPrice)}</div>
                  </div>
                  <div>
                    <div className="text-stone-500 text-xs">Margin</div>
                    <div className={`font-bold text-sm ${margin(item) > 30 ? 'text-green-400' : margin(item) > 15 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {margin(item)}%
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <button onClick={() => startEdit(item)} className="w-8 h-8 bg-blue-700/30 rounded-lg flex items-center justify-center text-blue-400">
                  <Edit2 size={15} />
                </button>
                <button onClick={() => setShowDelete(item.id)} className="w-8 h-8 bg-red-700/30 rounded-lg flex items-center justify-center text-red-400">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-stone-500">
            <div className="text-4xl mb-2">🍵</div>
            <div>Koi item nahi mila</div>
          </div>
        )}
      </div>

      {/* Delete Confirm */}
      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="bg-stone-800 rounded-2xl p-6 w-full max-w-sm">
            <div className="text-white font-bold text-lg mb-2">Delete Item?</div>
            <div className="text-stone-400 text-sm mb-5">Yeh item permanently delete ho jayega.</div>
            <div className="flex gap-3">
              <button onClick={() => setShowDelete(null)} className="flex-1 bg-stone-700 text-white py-3 rounded-xl font-semibold">Cancel</button>
              <button
                onClick={() => { deleteMenuItem(showDelete); setShowDelete(null); }}
                className="flex-1 bg-red-600 text-white py-3 rounded-xl font-semibold"
              >Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex flex-col">
          <div className="flex-1 bg-black/60" onClick={() => setShowForm(false)} />
          <div className="bg-stone-900 rounded-t-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-stone-700 sticky top-0 bg-stone-900">
              <div className="text-white font-bold text-lg">{editingId ? 'Edit Item' : 'Add New Item'}</div>
              <button onClick={() => setShowForm(false)} className="text-stone-400"><X size={22} /></button>
            </div>
            <div className="p-4 space-y-4">
              {/* Emoji Picker */}
              <div>
                <div className="text-stone-300 text-sm font-semibold mb-2">Icon</div>
                <div className="flex flex-wrap gap-2">
                  {EMOJIS.map(e => (
                    <button
                      key={e}
                      onClick={() => setForm(f => ({ ...f, emoji: e }))}
                      className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all
                        ${form.emoji === e ? 'bg-amber-600 scale-110' : 'bg-stone-700 hover:bg-stone-600'}`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-stone-300 text-sm font-semibold">Item ka Naam *</label>
                <input
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Masala Chai"
                  className="mt-1.5 w-full bg-stone-700 text-white rounded-xl px-4 py-3 text-sm outline-none placeholder:text-stone-500"
                />
              </div>

              <div>
                <label className="text-stone-300 text-sm font-semibold">Category</label>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setForm(f => ({ ...f, category: cat, isCombo: cat === 'Combo' }))}
                      className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all
                        ${form.category === cat ? 'bg-amber-600 text-white' : 'bg-stone-700 text-stone-300'}`}
                    >
                      {CATEGORY_EMOJI[cat]} {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-stone-300 text-sm font-semibold">Cost Price (₹)</label>
                  <input
                    type="number"
                    value={form.costPrice || ''}
                    onChange={e => setForm(f => ({ ...f, costPrice: parseFloat(e.target.value) || 0 }))}
                    placeholder="0"
                    className="mt-1.5 w-full bg-stone-700 text-white rounded-xl px-4 py-3 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-stone-300 text-sm font-semibold">Selling Price (₹)</label>
                  <input
                    type="number"
                    value={form.sellingPrice || ''}
                    onChange={e => setForm(f => ({ ...f, sellingPrice: parseFloat(e.target.value) || 0 }))}
                    placeholder="0"
                    className="mt-1.5 w-full bg-stone-700 text-white rounded-xl px-4 py-3 text-sm outline-none"
                  />
                </div>
              </div>

              {form.sellingPrice > 0 && form.costPrice > 0 && (
                <div className={`rounded-xl px-4 py-2 text-sm font-semibold text-center
                  ${form.sellingPrice > form.costPrice ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'}`}>
                  Margin: {form.sellingPrice > 0 ? Math.round(((form.sellingPrice - form.costPrice) / form.sellingPrice) * 100) : 0}%
                  {form.sellingPrice <= form.costPrice && ' ⚠️ Selling price is less than cost!'}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-stone-300 text-sm font-semibold">Stock</label>
                  <input
                    type="number"
                    value={form.stock || ''}
                    onChange={e => setForm(f => ({ ...f, stock: parseInt(e.target.value) || 0 }))}
                    placeholder="50"
                    className="mt-1.5 w-full bg-stone-700 text-white rounded-xl px-4 py-3 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-stone-300 text-sm font-semibold">Low Stock Alert</label>
                  <input
                    type="number"
                    value={form.lowStockAlert || ''}
                    onChange={e => setForm(f => ({ ...f, lowStockAlert: parseInt(e.target.value) || 0 }))}
                    placeholder="10"
                    className="mt-1.5 w-full bg-stone-700 text-white rounded-xl px-4 py-3 text-sm outline-none"
                  />
                </div>
              </div>

              <button
                onClick={handleSave}
                disabled={!form.name.trim() || form.sellingPrice <= 0}
                className="w-full bg-amber-600 text-white py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Check size={20} /> {editingId ? 'Update Item' : 'Add Item'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
