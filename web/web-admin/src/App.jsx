import React, { useMemo, useState } from 'react';
import {
  Header,
  Footer,
  Button,
  Input,
  Modal,
  Table,
  formatRupee,
} from '@masonvault/shared-ui';

const INITIAL_PRODUCTS = [
  {
    sku: 'MV-101',
    name: 'Master Mason Ceremonial Apron',
    category: 'Regalia',
    stock: 18,
    price: 11999,
  },
  {
    sku: 'MV-102',
    name: 'Brass Lodge Gavel & Sounding Block',
    category: 'Lodge Supplies',
    stock: 9,
    price: 7499,
  },
  {
    sku: 'MV-103',
    name: 'Archival Minute Ledger',
    category: 'Archives',
    stock: 4,
    price: 5299,
  },
  {
    sku: 'MV-104',
    name: 'Officer Collar Jewel Set',
    category: 'Regalia',
    stock: 12,
    price: 9499,
  },
];

const COLUMNS = [
  {
    key: 'sku',
    header: 'SKU',
    render: (row) => <span className="font-medium text-navy/75">{row.sku}</span>,
  },
  {
    key: 'name',
    header: 'Product',
    render: (row) => <span className="font-medium text-navy">{row.name}</span>,
  },
  { key: 'category', header: 'Category' },
  {
    key: 'stock',
    header: 'Inventory',
    align: 'center',
    render: (row) => (
      <span
        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
          row.stock <= 5
            ? 'bg-gold-100 text-gold-700'
            : 'bg-navy-50 text-navy'
        }`}
      >
        {row.stock} in stock
      </span>
    ),
  },
  {
    key: 'price',
    header: 'Unit Price (₹)',
    align: 'right',
    render: (row) => (
      <span className="font-sans font-semibold tabular-nums text-navy">{formatRupee(row.price)}</span>
    ),
  },
];

export default function App() {
  const [section, setSection] = useState('Inventory');
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Regalia');
  const [newStock, setNewStock] = useState('10');
  const [newPrice, setNewPrice] = useState('');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, search]);

  const metrics = useMemo(() => {
    const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);
    const totalValuation = products.reduce((sum, p) => sum + p.stock * p.price, 0);
    return {
      skus: products.length,
      totalUnits,
      totalValuation,
    };
  }, [products]);

  const navLinks = ['Inventory', 'Orders', 'Lodges'].map((label) => ({
    label,
    href: `#${label.toLowerCase()}`,
    active: section === label,
    onClick: () => setSection(label),
  }));

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const parsedPrice = Number(newPrice);
    const parsedStock = Number(newStock);
    setProducts((prev) => [
      ...prev,
      {
        sku: `MV-${101 + prev.length}`,
        name: newName.trim(),
        category: newCategory.trim() || 'Regalia',
        stock: Number.isFinite(parsedStock) && parsedStock >= 0 ? parsedStock : 10,
        price:
          Number.isFinite(parsedPrice) && parsedPrice >= 0 && newPrice.trim() !== ''
            ? parsedPrice
            : 4999,
      },
    ]);
    setNewName('');
    setNewPrice('');
    setNewStock('10');
    setModalOpen(false);
  };

  return (
    <div id="top" className="flex min-h-screen flex-col bg-cream-50 text-navy">
      <Header
        brandName="MasonVault"
        subtitle="Operations Console"
        navLinks={navLinks}
        actions={
          <Button variant="secondary" size="sm" onClick={() => setModalOpen(true)}>
            + Add Product
          </Button>
        }
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
              Store Operations
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-navy">
              {section} Overview
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-64">
              <Input
                aria-label="Filter catalog"
                placeholder="Search SKU or item..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button variant="primary" onClick={() => setModalOpen(true)}>
              New Item
            </Button>
          </div>
        </div>

        {/* Executive KPI Row */}
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-navy/10 bg-white p-6 shadow-soft">
            <p className="text-xs font-medium uppercase tracking-wider text-navy/55">
              Active Catalog SKUs
            </p>
            <p className="mt-2 font-sans text-2xl font-bold tracking-tight tabular-nums text-navy">
              {metrics.skus}
            </p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-6 shadow-soft">
            <p className="text-xs font-medium uppercase tracking-wider text-navy/55">
              Total Units Available
            </p>
            <p className="mt-2 font-sans text-2xl font-bold tracking-tight tabular-nums text-navy">
              {metrics.totalUnits}
            </p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-6 shadow-soft">
            <p className="text-xs font-medium uppercase tracking-wider text-navy/55">
              Inventory Valuation
            </p>
            <p className="mt-2 font-sans text-2xl font-bold tracking-tight tabular-nums text-navy">
              {formatRupee(metrics.totalValuation)}
            </p>
          </div>
        </section>

        <section className="mt-8">
          <Table
            columns={COLUMNS}
            data={filteredProducts}
            rowKey="sku"
            emptyMessage="No catalog items match your search."
          />
        </section>
      </main>

      <Footer
        brandName="MasonVault"
        description="Internal catalog, inventory valuation, and lodge fulfillment console."
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        size="sm"
        title="Add Catalog Item"
        subtitle="Create a new vault product priced in INR."
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="add-product-form">
              Save Item
            </Button>
          </>
        }
      >
        <form id="add-product-form" className="space-y-4" onSubmit={handleAddProduct}>
          <Input
            label="Product Name"
            required
            placeholder="e.g., Warden Collar Jewel"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <Input
            label="Category"
            required
            placeholder="Regalia"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Opening Stock"
              type="number"
              min="0"
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
            />
            <Input
              label="Price (₹)"
              type="number"
              min="0"
              step="0.01"
              placeholder="4999"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
