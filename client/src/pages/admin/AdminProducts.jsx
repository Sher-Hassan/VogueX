import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, RefreshCw } from 'lucide-react';
import api, { getErrorMessage } from '../../api/axios.js';
import { AdminHeader, AdminUser, StatCard, SearchInput, AdminPagination, SkeletonRows } from '../../components/AdminUI.jsx';
import StatusChip, { getProductStatus } from '../../components/StatusChip.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { CATEGORIES, getCategoryLabel } from '../../utils/categories.js';
import { formatPrice, formatDateTime } from '../../utils/format.js';
import { isOnSale } from '../../utils/pricing.js';

const PAGE_SIZE = 8; // rows per page, as in the mockup

export default function AdminProducts() {
  const { showToast } = useToast();
  // Filters
  const [search, setSearch] = useState(''); // what is typed in the box
  const [q, setQ] = useState(''); // the search actually sent (after a short pause)
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);

  // Data from the API
  const [data, setData] = useState({ products: [], pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  const [orderCount, setOrderCount] = useState(null);

  // Changing this number makes the page load the list and stats again
  const [reloadKey, setReloadKey] = useState(0);
  const reload = () => setReloadKey((k) => k + 1);

  // Re-sync banner
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [syncError, setSyncError] = useState('');

  // Delete dialog: the product being deleted (null = dialog closed)
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Wait 300 ms after the last key press before searching
  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Load one page of products (hidden ones too, newest first)
  useEffect(() => {
    let ignore = false; // ignore answers that arrive after the filters changed again
    setLoading(true);
    const params = { all: true, sort: 'newest', limit: PAGE_SIZE, page };
    if (q) params.q = q;
    if (category) params.category = category;

    api
      .get('/products', { params })
      .then((res) => {
        if (ignore) return;
        // e.g. the last product of the last page was deleted → go back one page
        if (res.data.products.length === 0 && page > 1) {
          setPage(page - 1);
          return;
        }
        setData(res.data);
        setError('');
      })
      .catch((err) => !ignore && setError(getErrorMessage(err, 'Could not load the products')))
      .finally(() => !ignore && setLoading(false));

    return () => {
      ignore = true;
    };
  }, [q, category, page, reloadKey]);

  // Numbers for the stat cards
  useEffect(() => {
    api.get('/products/stats').then((res) => setStats(res.data)).catch(() => {});
    api.get('/orders/stats').then((res) => setOrderCount(res.data.totalOrders)).catch(() => {});
  }, [reloadKey]);

  const handleSync = async () => {
    setSyncing(true);
    setSyncMessage('');
    setSyncError('');
    try {
      const res = await api.post('/products/sync');
      setSyncMessage(`${res.data.created} created, ${res.data.updated} updated`);
      showToast('Catalogue re-synced from the products API');
      reload();
    } catch (err) {
      setSyncError(getErrorMessage(err, 'Re-sync failed'));
    } finally {
      setSyncing(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError('');
    try {
      await api.delete(`/products/${toDelete._id}`);
      showToast(`Product deleted: ${toDelete.title}`);
      setToDelete(null);
      reload();
    } catch (err) {
      setDeleteError(getErrorMessage(err, 'Could not delete the product'));
    } finally {
      setDeleting(false);
    }
  };

  const closeDialog = () => {
    setToDelete(null);
    setDeleteError('');
  };

  return (
    <>
      <AdminHeader title="Products" subtitle="Create, edit and remove items in the store catalogue.">
        <AdminUser />
      </AdminHeader>

      <div className="grid grid-cols-4 gap-4">
        <StatCard label="TOTAL PRODUCTS" value={stats?.total} />
        <StatCard label="IN STOCK" value={stats?.inStock} />
        <StatCard label="LOW / OUT OF STOCK" value={stats?.lowOrOut} danger />
        <StatCard label="ORDERS (DEMO)" value={orderCount} />
      </div>

      {/* Re-sync banner */}
      <div className="flex flex-wrap items-center gap-[14px] rounded-lg bg-[#F4ECDD] px-[18px] py-[14px]">
        <RefreshCw size={20} strokeWidth={1.6} className="text-[#6E5228]" aria-hidden="true" />
        <span className="flex-1 text-[14px] text-[#4A3A20]" aria-live="polite">
          Catalogue seeded from the dummy products API
          {stats?.lastSync && <> · last sync {formatDateTime(stats.lastSync)}</>}
          {syncMessage && <> · {syncMessage}</>}
          {syncError && <span className="text-danger"> · {syncError}</span>}
        </span>
        <button
          type="button"
          onClick={handleSync}
          disabled={syncing}
          className="h-10 rounded-md border-[1.5px] border-[#6E5228] px-4 text-[12.5px] font-semibold tracking-[.08em] text-[#4A3A20] hover:bg-[#6E5228] hover:text-white disabled:opacity-60"
        >
          {syncing ? 'SYNCING…' : 'RE-SYNC FROM API'}
        </button>
      </div>

      <div className="admin-card overflow-hidden">
        {/* Search, category filter, add button */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-[18px] py-4">
          <div className="flex flex-wrap gap-[10px]">
            <SearchInput
              id="admin-product-search"
              label="Search products"
              placeholder="Search by name or SKU"
              value={search}
              onChange={setSearch}
              className="h-[42px] w-[260px]"
            />
            <label htmlFor="admin-category" className="sr-only">
              Category
            </label>
            <select
              id="admin-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="h-[42px] rounded-md border border-line-strong bg-white px-[10px] text-[14px] outline-none focus:border-ink"
            >
              <option value="">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <Link to="/admin/products/new" className="btn-admin-dark h-[42px] px-[18px]">
            <Plus size={18} strokeWidth={1.6} aria-hidden="true" />
            ADD PRODUCT
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col" className="w-[34%]">PRODUCT</th>
                <th scope="col" className="w-[15%]">CATEGORY</th>
                <th scope="col" className="w-[12%]">PRICE</th>
                <th scope="col" className="w-[10%]">STOCK</th>
                <th scope="col" className="w-[15%]">STATUS</th>
                <th scope="col" className="w-[14%] !text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className={loading ? 'opacity-60' : ''}>
              {loading && data.products.length === 0 && !error && <SkeletonRows columns={6} />}
              {error && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-danger">{error}</td>
                </tr>
              )}
              {!error && !loading && data.products.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-muted">
                    No products match your search.
                  </td>
                </tr>
              )}
              {!error &&
                data.products.map((product) => (
                  <ProductRow key={product._id} product={product} onDelete={() => setToDelete(product)} />
                ))}
            </tbody>
          </table>
        </div>

        <AdminPagination
          page={data.page || page}
          pages={data.pages || 1}
          total={data.total}
          limit={PAGE_SIZE}
          noun="products"
          onPageChange={setPage}
        />
      </div>

      {toDelete && (
        <ConfirmDialog
          title={`Delete “${toDelete.title}”?`}
          message="This removes the product from MongoDB and the storefront. This can't be undone."
          confirmLabel="Delete product"
          onConfirm={handleDelete}
          onCancel={closeDialog}
          busy={deleting}
          error={deleteError}
        />
      )}
    </>
  );
}

function ProductRow({ product, onDelete }) {
  const status = getProductStatus(product);
  const editLink = `/admin/products/${product._id}/edit`;

  return (
    <tr>
      <th scope="row" className="font-medium">
        <div className="flex items-center gap-[14px]">
          <div className="flex h-[54px] w-[46px] shrink-0 items-center justify-center rounded bg-card">
            {product.thumbnail && (
              <img src={product.thumbnail} alt="" className="h-full w-full object-contain p-1 mix-blend-multiply" />
            )}
          </div>
          <div className="flex flex-col gap-[3px]">
            <span>{product.title}</span>
            <span className="text-[12.5px] font-normal text-muted">SKU {product.sku}</span>
          </div>
        </div>
      </th>
      <td>{getCategoryLabel(product.category)}</td>
      <td className="whitespace-nowrap font-semibold">
        {isOnSale(product) ? (
          <>
            <span className="text-sale">{formatPrice(product.salePrice)}</span>{' '}
            <s className="text-[13px] font-normal text-strike">{formatPrice(product.price)}</s>
          </>
        ) : (
          formatPrice(product.price)
        )}
      </td>
      <td>{product.stock}</td>
      <td>
        <StatusChip tone={status.tone}>{status.label}</StatusChip>
      </td>
      <td className="!text-right">
        <div className="flex justify-end gap-1">
          <Link
            to={editLink}
            aria-label={`Edit ${product.title}`}
            className="flex h-10 w-10 items-center justify-center rounded-md hover:bg-page-admin"
          >
            <Pencil size={20} strokeWidth={1.6} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${product.title}`}
            className="flex h-10 w-10 items-center justify-center rounded-md text-danger hover:bg-[#F6E1DE]"
          >
            <Trash2 size={20} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>
      </td>
    </tr>
  );
}
