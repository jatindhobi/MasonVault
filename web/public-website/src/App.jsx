import React, { useMemo, useState } from 'react';
import {
  Header,
  Footer,
  Button,
  Input,
  Modal,
  Table,
  AuthModal,
  formatRupee,
  authApi,
} from '@masonvault/shared-ui';

const CATALOG = [
  {
    id: 'MV-101',
    name: 'Master Mason Ceremonial Apron',
    category: 'Regalia',
    price: 11999,
    availability: 'In Stock',
    material: 'Fine Lambskin & Grosgrain Silk',
    description:
      'Hand-finished ceremonial apron with silver bullion rosettes and tailored adjustable waist belt.',
  },
  {
    id: 'MV-102',
    name: 'Brass Lodge Gavel & Sounding Block',
    category: 'Lodge Supplies',
    price: 7499,
    availability: 'In Stock',
    material: 'Turned Rosewood & Cast Brass',
    description:
      'Balanced ceremonial gavel paired with a resonant turned sounding block for lodge proceedings.',
  },
  {
    id: 'MV-103',
    name: 'Archival Minute Ledger',
    category: 'Archives',
    price: 5299,
    availability: 'Limited',
    material: 'Full-Grain Leather & Acid-Free Paper',
    description:
      'Smyth-sewn 300-page archival minute book embossed in subtle gold foil for permanent lodge records.',
  },
  {
    id: 'MV-104',
    name: 'Officer Collar Jewel Set',
    category: 'Regalia',
    price: 9499,
    availability: 'In Stock',
    material: 'Gold-Plated Brass & Velvet Case',
    description:
      'Precision-cast officer collar jewel presented in a custom navy velvet presentation box.',
  },
  {
    id: 'MV-105',
    name: 'Ceremonial Tracing Board Folio',
    category: 'Archives',
    price: 6899,
    availability: 'In Stock',
    material: 'Cotton Rag Print & Linen Sleeve',
    description:
      'Museum-grade archival print suite crafted for lodge instruction and heritage display.',
  },
  {
    id: 'MV-106',
    name: 'Gilded Working Tools Case',
    category: 'Lodge Supplies',
    price: 8499,
    availability: 'In Stock',
    material: 'Brushed Brass & Walnut Tray',
    description:
      'Complete ceremonial working tools housed in an engraved walnut presentation tray.',
  },
];

const CATEGORIES = ['All', 'Regalia', 'Lodge Supplies', 'Archives'];

function CategoryArtwork({ category }) {
  if (category === 'Regalia') {
    return (
      <svg
        className="h-12 w-12 text-navy/80"
        viewBox="0 0 48 48"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        aria-hidden="true"
      >
        <path d="M12 14h24v18l-12 7-12-7V14z" />
        <path d="M12 14l12 8 12-8" stroke="#8C6A1F" />
        <circle cx="24" cy="28" r="2.2" stroke="#8C6A1F" />
      </svg>
    );
  }
  if (category === 'Lodge Supplies') {
    return (
      <svg
        className="h-12 w-12 text-navy/80"
        viewBox="0 0 48 48"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        aria-hidden="true"
      >
        <path d="M18 14h16v7H18z" />
        <path d="M26 21v14" stroke="#8C6A1F" />
        <path d="M13 37h22" />
      </svg>
    );
  }
  return (
    <svg
      className="h-12 w-12 text-navy/80"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      <rect x="13" y="10" width="22" height="28" rx="2" />
      <path d="M18 10v28" stroke="#8C6A1F" />
      <path d="M23 18h7M23 23h7" />
    </svg>
  );
}

const PRICE_COLUMNS = [
  { key: 'id', header: 'SKU' },
  {
    key: 'name',
    header: 'Item',
    render: (row) => (
      <div>
        <p className="font-medium text-navy">{row.name}</p>
        <p className="text-xs text-navy/55">{row.material}</p>
      </div>
    ),
  },
  { key: 'category', header: 'Collection' },
  {
    key: 'availability',
    header: 'Availability',
    render: (row) => (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
          row.availability === 'In Stock'
            ? 'bg-navy-50 text-navy'
            : 'bg-gold-100 text-gold-700'
        }`}
      >
        {row.availability}
      </span>
    ),
  },
  {
    key: 'price',
    header: 'Price (₹)',
    align: 'right',
    render: (row) => (
      <span className="font-sans font-semibold tabular-nums text-navy">{formatRupee(row.price)}</span>
    ),
  },
];

export default function App() {
  const [activeSection, setActiveSection] = useState('Collections');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [session, setSession] = useState(null);
  const [inquiryNotice, setInquiryNotice] = useState('');

  const filteredCatalog = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return CATALOG.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleLogout = async () => {
    try {
      if (session?.refreshToken) {
        await authApi.logout(session.refreshToken, session.accessToken);
      }
    } catch {
      // Clear local session regardless of network failure
    } finally {
      setSession(null);
    }
  };

  const navLinks = [
    { label: 'Collections', href: '#collections' },
    { label: 'Craftsmanship', href: '#craftsmanship' },
    { label: 'Price Schedule', href: '#pricing' },
  ].map((item) => ({
    ...item,
    active: activeSection === item.label,
    onClick: () => {
      setActiveSection(item.label);
      const el = document.querySelector(item.href);
      el?.scrollIntoView({ behavior: 'smooth' });
    },
  }));

  return (
    <div id="top" className="flex min-h-screen flex-col bg-cream text-navy">
      <Header
        brandName="MasonVault"
        subtitle="Heritage & Lodge Supply"
        navLinks={navLinks}
        actions={
          session ? (
            <div className="flex items-center gap-3">
              <span className="text-xs text-cream/85">
                {session.user.name} &middot;{' '}
                <span className="text-gold-400">{session.user.lodgeNumber}</span>
              </span>
              <Button
                variant="outline"
                size="sm"
                className="border-gold/50 text-cream hover:border-gold hover:bg-gold hover:text-cream"
                onClick={handleLogout}
              >
                Sign Out
              </Button>
            </div>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setAuthModalOpen(true)}
            >
              Member Sign In
            </Button>
          )
        }
      />

      <main className="flex-1">
        {/* Editorial Minimalist Hero */}
        <section className="border-b border-navy/10 bg-gradient-to-b from-cream-50 to-cream">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
                Bespoke Fraternal Regalia &amp; Archives
              </p>
              <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight tracking-tight text-navy sm:text-5xl">
                Crafted with Heritage.
                <br />
                Built to Endure.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-navy/75">
                MasonVault supplies verified lodges across India with ceremonial aprons,
                cast-brass instruments, and archival ledgers finished by master artisans.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => {
                    document
                      .getElementById('collections')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Explore Collection
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setAuthModalOpen(true)}
                >
                  {session ? 'Member Account Active' : 'Member Portal Access'}
                </Button>
              </div>
            </div>

            {/* Minimalist Featured Highlight Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-navy/10 bg-white p-7 shadow-card">
                <div className="flex items-center justify-between border-b border-navy/8 pb-4">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                    Signature Piece
                  </span>
                  <span className="text-xs text-navy/50">SKU MV-101</span>
                </div>

                <div className="my-6 flex flex-col items-center rounded-xl bg-cream-50 py-8">
                  <CategoryArtwork category="Regalia" />
                  <p className="mt-3 font-serif text-lg font-semibold text-navy">
                    Master Mason Apron
                  </p>
                  <p className="mt-1 text-xs text-navy/60">
                    Lambskin &amp; Hand-Embroidered Silk
                  </p>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div>
                    <p className="text-xs text-navy/55">Lodge Price</p>
                    <p className="font-sans text-xl font-bold tracking-tight tabular-nums text-navy">
                      {formatRupee(11999)}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedProduct(CATALOG[0])}
                  >
                    View Details
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Curated Collection Grid */}
        <section id="collections" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-navy/10 pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                Curated Catalog
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-navy">
                Ceremonial &amp; Lodge Collection
              </h2>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      selectedCategory === category
                        ? 'bg-navy text-cream'
                        : 'bg-white text-navy/70 hover:bg-cream-200 hover:text-navy'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
              <div className="w-full sm:w-56">
                <Input
                  aria-label="Search collection"
                  placeholder="Search catalog..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          {filteredCatalog.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-navy/10 bg-white py-14 text-center">
              <p className="font-serif text-lg text-navy">No matching items found.</p>
              <p className="mt-1 text-sm text-navy/60">
                Try clearing your search or selecting another collection.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCatalog.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col justify-between rounded-2xl border border-navy/10 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/45 hover:shadow-card"
                >
                  <div>
                    <div className="flex h-36 items-center justify-center rounded-xl bg-cream-50 transition-colors group-hover:bg-cream-100">
                      <CategoryArtwork category={item.category} />
                    </div>
                    <div className="mt-5 flex items-center justify-between text-xs text-navy/55">
                      <span>{item.category}</span>
                      <span>{item.id}</span>
                    </div>
                    <h3 className="mt-1.5 font-serif text-lg font-semibold text-navy">
                      {item.name}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-navy/65">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-navy/8 pt-4">
                    <span className="font-sans text-lg font-bold tracking-tight tabular-nums text-navy">
                      {formatRupee(item.price)}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-gold-700 hover:bg-gold-50 hover:text-gold-700"
                      onClick={() => {
                        setInquiryNotice('');
                        setSelectedProduct(item);
                      }}
                    >
                      Details &rarr;
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Craftsmanship Pillars */}
        <section
          id="craftsmanship"
          className="border-y border-navy/10 bg-white"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                01 &middot; Materials
              </p>
              <h3 className="mt-2 font-serif text-xl font-semibold text-navy">
                Authentic Craftsmanship
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-navy/65">
                Every apron, jewel, and archival volume is inspected for material purity
                and traditional proportions before dispatch.
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                02 &middot; Verification
              </p>
              <h3 className="mt-2 font-serif text-xl font-semibold text-navy">
                Lodge Registry Access
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-navy/65">
                Orders are linked directly to verified lodge numbers so secretaries and
                members can track requisitions effortlessly.
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                03 &middot; Fulfillment
              </p>
              <h3 className="mt-2 font-serif text-xl font-semibold text-navy">
                Insured Pan-India Delivery
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-navy/65">
                Discreet, cushioned packaging with full transit insurance for individual
                members and bulk lodge requisitions.
              </p>
            </div>
          </div>
        </section>

        {/* Transparent Lodge Price Schedule */}
        <section id="pricing" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                Lodge Reference
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-navy">
                Official Price Schedule
              </h2>
            </div>
            <p className="text-xs text-navy/60">
              All listed prices are in Indian Rupees (INR).
            </p>
          </div>

          <Table
            columns={PRICE_COLUMNS}
            data={filteredCatalog}
            rowKey="id"
            emptyMessage="No catalog items match your filter."
          />
        </section>
      </main>

      <Footer
        columns={[
          {
            title: 'Collections',
            links: [
              { label: 'Ceremonial Regalia', href: '#collections' },
              { label: 'Lodge Supplies', href: '#collections' },
              { label: 'Archival Ledgers', href: '#collections' },
            ],
          },
          {
            title: 'Lodge Services',
            links: [
              { label: 'Price Schedule', href: '#pricing' },
              { label: 'Member Verification', href: '#craftsmanship' },
              { label: 'Care & Preservation', href: '#craftsmanship' },
            ],
          },
          {
            title: 'Concierge',
            links: [
              {
                label: 'Member Sign In',
                href: '#signin',
                onClick: () => setAuthModalOpen(true),
              },
              { label: 'Bulk Lodge Orders', href: '#pricing' },
            ],
          },
        ]}
      />

      {/* Product Detail Modal */}
      <Modal
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        title={selectedProduct?.name}
        subtitle={
          selectedProduct
            ? `${selectedProduct.category} · SKU ${selectedProduct.id}`
            : undefined
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => setSelectedProduct(null)}>
              Close
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!session) {
                  setSelectedProduct(null);
                  setAuthModalOpen(true);
                  return;
                }
                setInquiryNotice(
                  `Requisition noted for ${session.user.name} (${session.user.lodgeNumber}).`
                );
              }}
            >
              {session ? 'Request Requisition' : 'Sign In to Order'}
            </Button>
          </>
        }
      >
        {selectedProduct && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-cream-50 px-5 py-4">
              <div>
                <p className="text-xs text-navy/55">Material Specification</p>
                <p className="mt-0.5 text-sm font-medium text-navy">
                  {selectedProduct.material}
                </p>
              </div>
              <p className="font-sans text-xl font-bold tracking-tight tabular-nums text-navy">
                {formatRupee(selectedProduct.price)}
              </p>
            </div>
            <p className="text-sm leading-relaxed text-navy/75">
              {selectedProduct.description}
            </p>
            {inquiryNotice && (
              <p className="rounded-lg border border-gold/40 bg-gold-50 px-3.5 py-2.5 text-xs font-medium text-gold-700">
                {inquiryNotice}
              </p>
            )}
          </div>
        )}
      </Modal>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(data) => setSession(data)}
      />
    </div>
  );
}
