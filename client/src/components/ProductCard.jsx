import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { formatPrice } from '../utils/format.js';
import { isOnSale, getDiscountPercent } from '../utils/pricing.js';
import { getCardLabel } from '../utils/categories.js';

const NEW_DAYS = 30;

// "NEW" = added by the admin (not imported from DummyJSON) in the last 30 days
const isNew = (product) =>
  !product.sourceId && Date.now() - new Date(product.createdAt).getTime() < NEW_DAYS * 24 * 60 * 60 * 1000;

// Product tile used on the home page, the shop grid and "You may also like".
// compact: smaller text and no category line ("You may also like")
// showWishlist: heart button in the corner (home page best sellers)
export default function ProductCard({ product, compact = false, showWishlist = false }) {
  const onSale = isOnSale(product);
  const textSize = compact ? 'text-[15.5px]' : 'text-[16px]';

  return (
    <div className="relative">
      <Link to={`/product/${product._id}`} className="group flex flex-col gap-2.5 hover:text-ink">
        <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-card">
          {onSale ? (
            <span className="absolute left-3.5 top-3.5 z-10 bg-sale px-[9px] py-[5px] text-[11px] font-semibold tracking-[.1em] text-white">
              −{getDiscountPercent(product)}%
            </span>
          ) : (
            isNew(product) && (
              <span className="absolute left-3.5 top-3.5 z-10 bg-ink px-[9px] py-[5px] text-[11px] font-semibold tracking-[.1em] text-white">
                NEW
              </span>
            )
          )}
          {/* mix-blend-multiply lets white photo backgrounds blend into the beige card */}
          <img
            src={product.thumbnail || product.images?.[0]}
            alt={product.title}
            loading="lazy"
            className="h-full w-full object-contain p-6 mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        {!compact && <span className="text-[12px] tracking-[.06em] text-muted-light">{getCardLabel(product)}</span>}

        <div className="flex justify-between gap-2">
          <span className={`${textSize} font-medium group-hover:text-gold-dark`}>{product.title}</span>
          <span className={`${textSize} shrink-0 font-semibold`}>
            {onSale ? (
              <>
                <s className="mr-1.5 font-normal text-strike">{formatPrice(product.price)}</s>
                <span className="text-sale">{formatPrice(product.salePrice)}</span>
              </>
            ) : (
              formatPrice(product.price)
            )}
          </span>
        </div>
      </Link>

      {showWishlist && (
        <button
          aria-label={`Add ${product.title} to wishlist`}
          className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center hover:text-gold-dark"
        >
          <Heart size={22} strokeWidth={1.6} />
        </button>
      )}
    </div>
  );
}
