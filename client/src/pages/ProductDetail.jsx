import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShoppingBag, Heart, Truck, RefreshCw, ShieldCheck, Check } from 'lucide-react';
import api from '../api/axios.js';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import QuantityStepper from '../components/QuantityStepper.jsx';
import { formatPrice } from '../utils/format.js';
import { getItemPrice, isOnSale } from '../utils/pricing.js';
import { getCardLabel, getCategoryLabel, getCategoryGroup } from '../utils/categories.js';

const LOW_STOCK_LIMIT = 5;
const MAX_QTY = 10;

// Text for the "Details & fit" section, depending on the kind of product
const FIT_TEXT = {
  clothing: 'Regular fit — take your usual size, or size down for a closer fit. Machine wash cold.',
  shoes: 'True to size — if you are between sizes, take the larger one. Wipe clean with a damp cloth.',
  bags: 'One size. Wipe clean with a soft, dry cloth and store it in its dust bag.',
};

// Choose a starting size: "M" if the product has it, otherwise the first size
const defaultSize = (sizes = []) => (sizes.includes('M') ? 'M' : sizes[0] || '');

export default function ProductDetail() {
  const { id } = useParams();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  // Load the product, then 4 other products from the same category
  useEffect(() => {
    setProduct(null);
    setError('');
    api
      .get(`/products/${id}`)
      .then((res) => {
        const p = res.data;
        setProduct(p);
        setActiveImage(0);
        setColor(p.colors[0]?.name || '');
        setSize(defaultSize(p.sizes));
        setQty(1);
        return api.get('/products', { params: { category: p.category, limit: 5 } });
      })
      .then((res) => setRelated(res.data.products.filter((p) => p._id !== id).slice(0, 4)))
      .catch((err) => setError(err.response?.status === 404 ? 'This product was not found.' : 'Could not load this product.'));
  }, [id]);

  if (error) {
    return (
      <main className="container-vx flex flex-col items-start gap-4 py-24">
        <h1 className="font-display text-[40px] font-semibold">{error}</h1>
        <Link to="/shop" className="btn-dark px-7 py-4">
          BACK TO SHOP
        </Link>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="container-vx flex gap-16 pb-24 pt-[84px]">
        <div className="aspect-[4/5] flex-[1_1_620px] animate-pulse bg-card" />
        <div className="flex flex-[1_1_440px] flex-col gap-4">
          <div className="h-12 w-3/4 animate-pulse bg-card" />
          <div className="h-8 w-1/4 animate-pulse bg-card" />
          <div className="h-32 animate-pulse bg-card" />
        </div>
      </main>
    );
  }

  const outOfStock = product.stock === 0;
  const maxQty = Math.max(1, Math.min(MAX_QTY, product.stock));
  const unitPrice = getItemPrice(product);
  const images = product.images.length ? product.images : [product.thumbnail];

  const handleAdd = () => {
    addItem(product, { size, color, qty });
    setAdded(true);
    showToast(`Added to cart: ${product.title}`);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <main className="container-vx pt-7">
      {/* Breadcrumb */}
      <div className="mb-7 text-[13px] text-muted">
        <Link to="/">Home</Link> / <Link to="/shop">Shop</Link> /{' '}
        <Link to={`/shop?category=${product.category}`}>{getCategoryLabel(product.category)}</Link> /{' '}
        <span className="text-ink">{product.title}</span>
      </div>

      <div className="flex flex-wrap items-start gap-16">
        {/* Gallery: thumbnails on the left, big image on the right */}
        <div className="flex min-w-0 flex-[1_1_620px] gap-4">
          <div className="flex flex-[0_0_88px] flex-col gap-3">
            {images.map((src, index) => (
              <button
                key={src}
                aria-label={`View image ${index + 1}`}
                onClick={() => setActiveImage(index)}
                className={`h-[110px] bg-card p-2.5 ${index === activeImage ? 'border-[1.5px] border-ink' : 'border border-line hover:border-ink'}`}
              >
                <img src={src} alt="" className="h-full w-full object-contain mix-blend-multiply" />
              </button>
            ))}
          </div>
          <div className="relative flex aspect-[4/5] flex-1 items-center justify-center bg-card">
            {product.isFeatured && (
              <span className="absolute left-[18px] top-[18px] bg-ink px-2.5 py-1.5 text-[11px] font-semibold tracking-[.1em] text-white">
                BEST SELLER
              </span>
            )}
            <img
              src={images[activeImage]}
              alt={product.title}
              className="h-full w-full object-contain p-10 mix-blend-multiply"
            />
          </div>
        </div>

        {/* Product information */}
        <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-[22px]">
          <div className="flex flex-col gap-2.5">
            <span className="text-[12px] font-semibold tracking-[.2em] text-gold-dark">{getCardLabel(product)}</span>
            <h1 className="font-display text-[46px] font-semibold leading-[1.08]">{product.title}</h1>
            <span className="text-[26px] font-semibold">
              {isOnSale(product) ? (
                <>
                  <s className="mr-2.5 font-normal text-strike">{formatPrice(product.price)}</s>
                  <span className="text-sale">{formatPrice(product.salePrice)}</span>
                </>
              ) : (
                formatPrice(product.price)
              )}
            </span>
          </div>

          <p className="text-[15.5px] leading-[1.65] text-body">{product.description}</p>

          {/* Colour */}
          {product.colors.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-line pt-[22px]">
              <span className="text-[13px] font-semibold tracking-[.12em]">
                COLOUR: <span className="font-normal tracking-normal">{color}</span>
              </span>
              <div className="flex gap-3">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    aria-label={c.name}
                    title={c.name}
                    aria-pressed={c.name === color}
                    onClick={() => setColor(c.name)}
                    className="h-10 w-10 rounded-full border-[3px] border-page"
                    style={{ background: c.hex, boxShadow: c.name === color ? '0 0 0 2px #1A1816' : '0 0 0 1px #D6CEC2' }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size (all sizes are disabled when the product is out of stock) */}
          {product.sizes.length > 0 && (
            <div className="flex flex-col gap-3">
              <div className="flex justify-between">
                <span className="text-[13px] font-semibold tracking-[.12em]">
                  SIZE: <span className="font-normal tracking-normal">{outOfStock ? '—' : size}</span>
                </span>
                <span className="text-[13px] underline underline-offset-[3px]">Size guide</span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {product.sizes.map((s) => {
                  const active = !outOfStock && s === size;
                  return (
                    <button
                      key={s}
                      disabled={outOfStock}
                      aria-pressed={active}
                      onClick={() => setSize(s)}
                      className={`h-12 text-[14px] ${s.length > 4 ? 'col-span-2' : ''} ${
                        active
                          ? 'border-[1.5px] border-ink bg-ink font-semibold text-white'
                          : outOfStock
                            ? 'cursor-not-allowed border border-line-strong bg-white text-strike line-through'
                            : 'border border-line-strong bg-white hover:border-ink'
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity, Add to cart, wishlist */}
          <div className="mt-1 flex items-stretch gap-3">
            <QuantityStepper value={qty} max={maxQty} onChange={setQty} disabled={outOfStock} />
            <button
              onClick={handleAdd}
              disabled={outOfStock}
              className="btn-dark flex flex-1 items-center justify-center gap-2.5 tracking-[.14em] disabled:cursor-not-allowed disabled:bg-strike"
            >
              {added ? <Check size={19} strokeWidth={1.6} /> : <ShoppingBag size={19} strokeWidth={1.6} />}
              {outOfStock ? 'OUT OF STOCK' : added ? 'ADDED TO CART' : `ADD TO CART · ${formatPrice(unitPrice * qty)}`}
            </button>
            <button aria-label="Add to wishlist" className="flex w-14 items-center justify-center border border-line-strong bg-white hover:border-ink">
              <Heart size={22} strokeWidth={1.6} />
            </button>
          </div>

          <StockLine stock={product.stock} />

          <div className="grid grid-cols-3 gap-3 bg-card p-[18px]">
            {[
              [Truck, 'Free shipping over $50'],
              [RefreshCw, '30-day returns'],
              [ShieldCheck, 'Demo checkout'],
            ].map(([Icon, text]) => (
              <div key={text} className="flex items-center gap-2.5 text-[13px] leading-[1.35]">
                <Icon size={22} strokeWidth={1.6} className="shrink-0 text-gold-dark" />
                {text}
              </div>
            ))}
          </div>

          <div className="flex flex-col border-t border-line">
            <details open className="border-b border-line py-[18px]">
              <summary className="cursor-pointer text-[13px] font-semibold tracking-[.12em]">DETAILS &amp; FIT</summary>
              <p className="mt-3 text-[14.5px] leading-[1.65] text-body">
                {FIT_TEXT[getCategoryGroup(product.category)]} SKU {product.sku}.
              </p>
            </details>
            <details className="border-b border-line py-[18px]">
              <summary className="cursor-pointer text-[13px] font-semibold tracking-[.12em]">SHIPPING &amp; RETURNS</summary>
              <p className="mt-3 text-[14.5px] leading-[1.65] text-body">
                Orders are simulated in this demo — no item is shipped and no payment is taken.
              </p>
            </details>
          </div>
        </div>
      </div>

      {/* You may also like: other products from the same category */}
      {related.length === 0 && <div className="pb-[88px]" />}
      {related.length > 0 && (
        <section className="pb-[88px] pt-24">
          <div className="mb-7 flex items-end justify-between">
            <h2 className="font-display text-[36px] font-semibold">You may also like</h2>
            <Link
              to={`/shop?category=${product.category}`}
              className="border-b-[1.5px] border-ink pb-[3px] text-[13px] font-semibold tracking-[.12em]"
            >
              VIEW ALL
            </Link>
          </div>
          <div className="grid grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} compact />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

// "In stock — 24 left" (green), "Only 3 left" (low stock) or "Out of stock" (red)
function StockLine({ stock }) {
  let color = 'text-success';
  let dot = 'bg-success';
  let text = `In stock — ${stock} left`;
  if (stock === 0) {
    color = 'text-danger';
    dot = 'bg-danger';
    text = 'Out of stock';
  } else if (stock <= LOW_STOCK_LIMIT) {
    color = 'text-gold-dark';
    dot = 'bg-gold-dark';
    text = `Low stock — only ${stock} left`;
  }
  return (
    <span className={`flex items-center gap-2 text-[13.5px] ${color}`}>
      <span className={`h-2 w-2 rounded-full ${dot}`} />
      {text}
    </span>
  );
}
