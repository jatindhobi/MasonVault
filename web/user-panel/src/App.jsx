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

const MEMBER_ORDERS = [
  {
    orderNumber: 'ORD-2026-104',
    item: 'Master Mason Ceremonial Apron',
    date: '02 Dec 2026',
    total: 11999,
    status: 'Delivered',
    dispatchNote: 'Delivered to Lodge Secretary Desk',
  },
  {
    orderNumber: 'ORD-2026-118',
    item: 'Archival Minute Ledger',
    date: '10 Dec 2026',
    total: 5299,
    status: 'In Transit',
    dispatchNote: 'Insured courier dispatch — expected within 2 business days',
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [session, setSession] = useState(null);
  const [lodgeNumber, setLodgeNumber] = useState('Lodge #42');

  const displayName = session?.user?.name || 'Guest Member';
  const activeLodge = session?.user?.lodgeNumber || lodgeNumber;

  const totalSpent = useMemo(
    () => MEMBER_ORDERS.reduce((sum, order) => sum + order.total, 0),
    []
  );

  const handleLogout = async () => {
    try {
      if (session?.refreshToken) {
        await authApi.logout(session.refreshToken, session.accessToken);
      }
    } catch {
      // Clear local state cleanly
    } finally {
      setSession(null);
    }
  };

  const orderColumns = [
    {
      key: 'orderNumber',
      header: 'Order',
      render: (row) => <span className="font-medium text-navy">{row.orderNumber}</span>,
    },
    { key: 'item', header: 'Item' },
    { key: 'date', header: 'Placed On' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
            row.status === 'Delivered'
              ? 'bg-navy-50 text-navy'
              : 'bg-gold-100 text-gold-700'
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      key: 'total',
      header: 'Total (₹)',
      align: 'right',
      render: (row) => (
        <span className="font-sans font-semibold tabular-nums text-navy">{formatRupee(row.total)}</span>
      ),
    },
    {
      key: 'action',
      header: '',
      align: 'right',
      render: (row) => (
        <Button variant="ghost" size="sm" onClick={() => setSelectedOrder(row)}>
          Receipt
        </Button>
      ),
    },
  ];

  const navLinks = ['Overview', 'Orders', 'Profile'].map((label) => ({
    label,
    href: `#${label.toLowerCase()}`,
    active: activeTab === label,
    onClick: () => {
      setActiveTab(label);
      if (label === 'Profile') {
        setProfileModalOpen(true);
      }
    },
  }));

  return (
    <div id="top" className="flex min-h-screen flex-col bg-cream-50 text-navy">
      <Header
        brandName="MasonVault"
        subtitle="Member Portal"
        navLinks={navLinks}
        actions={
          session ? (
            <Button
              variant="outline"
              size="sm"
              className="border-gold/50 text-cream hover:border-gold hover:bg-gold hover:text-cream"
              onClick={handleLogout}
            >
              Sign Out
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setAuthModalOpen(true)}
            >
              Sign In
            </Button>
          )
        }
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <section className="flex flex-col justify-between gap-6 rounded-2xl border border-navy/10 bg-white p-7 shadow-soft sm:flex-row sm:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
              Verified Member Account
            </p>
            <h1 className="mt-1.5 font-serif text-3xl font-semibold text-navy">
              Welcome, {displayName}
            </h1>
            <p className="mt-1 text-sm text-navy/65">
              Affiliation: <span className="font-medium text-navy">{activeLodge}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {!session && (
              <Button variant="primary" onClick={() => setAuthModalOpen(true)}>
                Sign In with Lodge Account
              </Button>
            )}
            <Button variant="outline" onClick={() => setProfileModalOpen(true)}>
              Lodge Details
            </Button>
          </div>
        </section>

        {/* Minimalist KPI Summary */}
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-navy/10 bg-white p-6 shadow-soft">
            <p className="text-xs font-medium uppercase tracking-wider text-navy/55">
              Total Requisitions
            </p>
            <p className="mt-2 font-sans text-2xl font-bold tracking-tight tabular-nums text-navy">
              {MEMBER_ORDERS.length} Orders
            </p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-6 shadow-soft">
            <p className="text-xs font-medium uppercase tracking-wider text-navy/55">
              Cumulative Value
            </p>
            <p className="mt-2 font-sans text-2xl font-bold tracking-tight tabular-nums text-navy">
              {formatRupee(totalSpent)}
            </p>
          </div>
          <div className="rounded-2xl border border-navy/10 bg-white p-6 shadow-soft">
            <p className="text-xs font-medium uppercase tracking-wider text-navy/55">
              Registry Status
            </p>
            <p className="mt-2 font-sans text-2xl font-bold tracking-tight text-gold">
              Active Standing
            </p>
          </div>
        </section>

        {/* Order History */}
        <section id="orders" className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-navy">
              Recent Lodge Orders
            </h2>
            <span className="text-xs text-navy/55">Currency: INR (₹)</span>
          </div>
          <Table
            columns={orderColumns}
            data={MEMBER_ORDERS}
            rowKey="orderNumber"
          />
        </section>
      </main>

      <Footer
        brandName="MasonVault"
        description="Dedicated lodge member portal for tracking ceremonial requisitions and verified credentials."
      />

      <Modal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        size="sm"
        title="Lodge Affiliation"
        subtitle="Update your active lodge reference for order dispatches."
        footer={
          <>
            <Button variant="ghost" onClick={() => setProfileModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setProfileModalOpen(false)}>
              Save Details
            </Button>
          </>
        }
      >
        <Input
          label="Lodge Number"
          value={lodgeNumber}
          onChange={(e) => setLodgeNumber(e.target.value)}
          placeholder="Lodge #42"
        />
      </Modal>

      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        size="sm"
        title={selectedOrder ? `Order ${selectedOrder.orderNumber}` : ''}
        subtitle={selectedOrder?.date}
        footer={
          <Button variant="primary" onClick={() => setSelectedOrder(null)}>
            Done
          </Button>
        }
      >
        {selectedOrder && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-navy/10 pb-2.5">
              <span className="text-navy/60">Item</span>
              <span className="font-medium text-navy">{selectedOrder.item}</span>
            </div>
            <div className="flex justify-between border-b border-navy/10 pb-2.5">
              <span className="text-navy/60">Status</span>
              <span className="font-medium text-navy">{selectedOrder.status}</span>
            </div>
            <div className="flex justify-between border-b border-navy/10 pb-2.5">
              <span className="text-navy/60">Total Paid</span>
              <span className="font-sans font-semibold tabular-nums text-navy">
                {formatRupee(selectedOrder.total)}
              </span>
            </div>
            <p className="pt-1 text-xs text-navy/65">{selectedOrder.dispatchNote}</p>
          </div>
        )}
      </Modal>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(data) => {
          setSession(data);
          if (data?.user?.lodgeNumber) {
            setLodgeNumber(data.user.lodgeNumber);
          }
        }}
      />
    </div>
  );
}
