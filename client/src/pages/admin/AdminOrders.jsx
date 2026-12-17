import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import api, { getErrorMessage } from '../../api/axios.js';
import { AdminHeader, StatCard, SearchInput, AdminPagination, SkeletonRows } from '../../components/AdminUI.jsx';
import StatusChip, { ORDER_STATUSES, getOrderStatus } from '../../components/StatusChip.jsx';
import OrderDrawer from '../../components/OrderDrawer.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatPrice, formatDate, getInitials } from '../../utils/format.js';
import { PAYMENT_LABELS, getCustomerName, countItems } from '../../utils/orders.js';

const PAGE_SIZE = 8; // rows per page, as in the mockup

// Tabs above the table: "All" + one per status
const TABS = [{ value: 'all', label: 'All' }, ...ORDER_STATUSES];

export default function AdminOrders() {
  const { showToast } = useToast();
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState(''); // what is typed in the box
  const [q, setQ] = useState(''); // the search actually sent (after a short pause)
  const [page, setPage] = useState(1);

  const [data, setData] = useState({ orders: [], pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [openOrder, setOpenOrder] = useState(null); // order shown in the drawer
  const [exporting, setExporting] = useState(false);

  // Wait 300 ms after the last key press before searching
  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Load one page of orders (newest first)
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    const params = { status, limit: PAGE_SIZE, page };
    if (q) params.q = q;

    api
      .get('/orders', { params })
      .then((res) => {
        if (ignore) return;
        setData(res.data);
        setError('');
      })
      .catch((err) => !ignore && setError(getErrorMessage(err, 'Could not load the orders')))
      .finally(() => !ignore && setLoading(false));

    return () => {
      ignore = true;
    };
  }, [status, q, page, reloadKey]);

  useEffect(() => {
    api.get('/orders/stats').then((res) => setStats(res.data)).catch(() => {});
  }, [reloadKey]);

  // The drawer changed an order's status: show the new status straight away,
  // then reload (the order may no longer belong in the selected tab)
  const handleOrderUpdated = (updated) => {
    showToast(`Order #${updated.orderNumber} is now ${getOrderStatus(updated.status).label}`);
    setOpenOrder(updated);
    setReloadKey((k) => k + 1);
  };

  // Export CSV: download every order that matches the current tab and search.
  // The file is built in the browser, no server code needed.
  const handleExport = async () => {
    setExporting(true);
    try {
      const params = { status, limit: 0 }; // limit 0 = all orders
      if (q) params.q = q;
      const res = await api.get('/orders', { params });
      downloadCsv(res.data.orders);
      showToast(`Exported ${res.data.orders.length} orders to CSV`);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not export the orders'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <AdminHeader title="Orders" subtitle="Orders placed through the demo checkout. No real payments are processed.">
        <button
          type="button"
          onClick={handleExport}
          disabled={exporting || data.total === 0}
          className="btn-admin-outline h-[42px] px-4 text-[13.5px] font-medium"
        >
          <Download size={18} strokeWidth={1.6} aria-hidden="true" />
          {exporting ? 'Exporting…' : 'Export CSV'}
        </button>
      </AdminHeader>

      <div className="grid grid-cols-4 gap-4">
        <StatCard label="TOTAL ORDERS" value={stats?.totalOrders} />
        <StatCard label="DEMO REVENUE" value={stats && formatPrice(stats.revenue)} />
        <StatCard label="TO FULFIL" value={stats?.toFulfil} />
        <StatCard label="CUSTOMERS" value={stats?.customers} />
      </div>

      <div className="admin-card overflow-hidden">
        {/* Status tabs and search */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-row px-[18px] py-3">
          <div role="tablist" aria-label="Order status" className="flex flex-wrap gap-1">
            {TABS.map((tab) => {
              const active = tab.value === status;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setStatus(tab.value);
                    setPage(1);
                  }}
                  className={`h-10 rounded-md px-[14px] text-[13.5px] font-medium ${
                    active ? 'bg-ink text-white' : 'hover:bg-page-admin'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <SearchInput
            id="admin-order-search"
            label="Search orders"
            placeholder="Search order or customer"
            value={search}
            onChange={setSearch}
            className="h-10 w-[240px]"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col" className="w-[12%]">ORDER</th>
                <th scope="col" className="w-[20%]">CUSTOMER</th>
                <th scope="col" className="w-[13%]">DATE</th>
                <th scope="col" className="w-[8%]">ITEMS</th>
                <th scope="col" className="w-[11%]">TOTAL</th>
                <th scope="col" className="w-[15%]">PAYMENT</th>
                <th scope="col" className="w-[13%]">STATUS</th>
                <th scope="col" className="w-[8%]">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className={loading ? 'opacity-60' : ''}>
              {loading && data.orders.length === 0 && !error && <SkeletonRows columns={8} />}
              {error && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-danger">{error}</td>
                </tr>
              )}
              {!error && !loading && data.orders.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-muted">
                    {q || status !== 'all' ? 'No orders match your search.' : 'No orders yet.'}
                  </td>
                </tr>
              )}
              {!error &&
                data.orders.map((order) => {
                  const chip = getOrderStatus(order.status);
                  const name = getCustomerName(order);
                  return (
                    <tr key={order._id}>
                      <th scope="row" className="font-semibold">#{order.orderNumber}</th>
                      <td>
                        <div className="flex items-center gap-[10px]">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand text-[12px] font-semibold">
                            {getInitials(name)}
                          </span>
                          <span>{name}</span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap">{formatDate(order.createdAt)}</td>
                      <td>{countItems(order)}</td>
                      <td className="font-semibold">{formatPrice(order.total)}</td>
                      <td>{PAYMENT_LABELS[order.paymentMethod]}</td>
                      <td>
                        <StatusChip tone={chip.tone}>{chip.label}</StatusChip>
                      </td>
                      <td className="!text-right">
                        <button
                          type="button"
                          onClick={() => setOpenOrder(order)}
                          aria-label={`View order ${order.orderNumber}`}
                          className="text-[13.5px] font-medium underline underline-offset-[3px] hover:text-gold-dark"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        <AdminPagination
          page={data.page || page}
          pages={data.pages || 1}
          total={data.total}
          limit={PAGE_SIZE}
          noun="orders"
          onPageChange={setPage}
          showNumbers={false}
        />
      </div>

      {openOrder && (
        <OrderDrawer order={openOrder} onClose={() => setOpenOrder(null)} onUpdated={handleOrderUpdated} />
      )}
    </>
  );
}

// Build a .csv file from the orders and let the browser download it
function downloadCsv(orders) {
  const header = [
    'Order', 'Date', 'Customer', 'Email', 'Items', 'Subtotal', 'Discount',
    'Shipping', 'Total', 'Payment', 'Paid', 'Status', 'Coupon',
  ];
  const rows = orders.map((o) => [
    o.orderNumber,
    new Date(o.createdAt).toISOString().slice(0, 10),
    getCustomerName(o),
    o.shippingAddress.email,
    countItems(o),
    o.subtotal.toFixed(2),
    o.discount.toFixed(2),
    o.shippingFee.toFixed(2),
    o.total.toFixed(2),
    PAYMENT_LABELS[o.paymentMethod],
    o.isPaid ? 'Yes' : 'No',
    getOrderStatus(o.status).label,
    o.couponCode || '',
  ]);

  // Put every value in quotes (and double any quotes inside) so commas in
  // names don't break the columns. Text starting with = + - @ gets a ' in
  // front, so a spreadsheet never runs a customer's name as a formula.
  const toCell = (value) => {
    let text = String(value);
    if (/^[=+\-@]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const toLine = (values) => values.map(toCell).join(',');
  const csv = [header, ...rows].map(toLine).join('\r\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `voguex-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}
