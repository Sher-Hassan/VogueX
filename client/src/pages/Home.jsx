import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Truck, RefreshCw, ShieldCheck, Headphones } from 'lucide-react';
import api from '../api/axios.js';
import ProductCard from '../components/ProductCard.jsx';
import { HeroRack, JacketDrawing, HoodieDrawing, BagDrawing, OvershirtDrawing } from '../components/Illustrations.jsx';

const FEATURES = [
  { icon: Truck, title: 'FREE SHIPPING', text: 'On orders over $50' },
  { icon: RefreshCw, title: 'EASY RETURNS', text: '30-day return policy' },
  { icon: ShieldCheck, title: 'DEMO CHECKOUT', text: 'No real payments taken' },
  { icon: Headphones, title: '24/7 SUPPORT', text: "We're here to help" },
];

const CATEGORY_CARDS = [
  { title: 'Men', text: 'Sharp looks for every day', cta: 'SHOP MEN →', to: '/shop?collection=Men', art: <JacketDrawing className="absolute -bottom-3.5 -right-1.5 w-[190px]" /> },
  { title: 'Women', text: 'Soft layers, clean lines', cta: 'SHOP WOMEN →', to: '/shop?collection=Women', art: <HoodieDrawing className="absolute -bottom-3.5 -right-1.5 w-[190px]" /> },
  { title: 'Accessories', text: 'Finish the look', cta: 'SHOP ACCESSORIES →', to: '/shop?category=womens-bags', art: <BagDrawing className="absolute -bottom-1 right-1 w-[170px]" /> },
  { title: 'Sale', text: 'Up to 50% off selected items', cta: 'SHOP SALE →', to: '/shop?sale=true', art: <SaleTag /> },
];

export default function Home() {
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subscribed, setSubscribed] = useState(false);

  // Best sellers = featured products (the best-rated ones from the seed)
  useEffect(() => {
    api
      .get('/products', { params: { featured: true, limit: 4 } })
      .then((res) => setBestSellers(res.data.products))
      .catch(() => setBestSellers([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      {/* First screen: hero + features strip fill the screen below the navbar.
          --top-bars-height is the height of the announcement bar + navbar,
          measured in StoreLayout. svh = the visible screen height. */}
      <div className="flex min-h-[calc(100svh-var(--top-bars-height,0px))] flex-col">
        {/* Hero (grows to fill the space the features strip leaves) */}
        <section className="flex flex-1 flex-col bg-sand">
          <div className="container-wide flex min-h-[600px] flex-1 flex-wrap items-center gap-10">
            <div className="flex flex-[1_1_440px] flex-col gap-6 py-16">
              <span className="text-[13px] font-semibold tracking-[.2em] text-gold-dark">NEW SEASON · WINTER 2026</span>
              <h1 className="font-display text-[72px] font-semibold leading-[1.02]">
                Timeless style.
                <br />
                Made for you.
              </h1>
              <p className="max-w-[440px] text-[17px] leading-[1.6] text-body">
                Premium basics, relaxed fits and everyday layers — curated pieces you'll reach for every morning.
              </p>
              <div className="mt-2 flex flex-wrap gap-3.5">
                <Link to="/shop" className="btn-dark flex items-center gap-2.5 px-[30px] py-[17px]">
                  SHOP NOW <ArrowRight size={18} strokeWidth={1.6} />
                </Link>
                <Link to="/shop?sort=newest" className="btn-outline px-7 py-4">
                  EXPLORE NEW ARRIVALS
                </Link>
              </div>
            </div>
            <div className="flex flex-[1_1_520px] justify-center self-end">
              <HeroRack />
            </div>
          </div>
        </section>

        {/* Features strip */}
        <section className="bg-ink text-cream">
          <div className="container-wide grid grid-cols-4 gap-6 py-[30px]">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-center gap-3.5">
                <Icon size={30} strokeWidth={1.6} className="shrink-0 text-gold-light" />
                <div>
                  <div className="text-[13px] font-semibold tracking-[.08em]">{title}</div>
                  <div className="mt-[3px] text-[13px] text-stone">{text}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Shop by category */}
      <section className="container-vx pt-[88px]">
        <div className="mb-10 flex flex-col items-center gap-2.5">
          <span className="section-label">SHOP BY CATEGORY</span>
          <h2 className="font-display text-[42px] font-semibold">Find your style</h2>
        </div>
        <div className="grid grid-cols-4 gap-5">
          {CATEGORY_CARDS.map((card) => (
            <Link
              key={card.title}
              to={card.to}
              className="relative flex h-[300px] flex-col gap-1.5 overflow-hidden bg-card p-7 hover:text-ink"
            >
              <span className="font-display text-[26px] font-semibold">{card.title}</span>
              <span className="text-[13.5px] text-muted">{card.text}</span>
              <span className="mt-1.5 text-[12px] font-semibold tracking-[.12em] underline underline-offset-4 hover:text-gold-dark">
                {card.cta}
              </span>
              {card.art}
            </Link>
          ))}
        </div>
      </section>

      {/* Best sellers */}
      <section className="container-vx pt-[88px]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="section-label">MOST LOVED</span>
            <h2 className="font-display text-[42px] font-semibold">Best sellers</h2>
          </div>
          <Link to="/shop" className="border-b-[1.5px] border-ink pb-[3px] text-[13px] font-semibold tracking-[.12em]">
            VIEW ALL PRODUCTS
          </Link>
        </div>
        <div className="grid grid-cols-4 gap-6">
          {loading
            ? Array.from({ length: 4 }, (_, i) => <div key={i} className="aspect-[4/5] animate-pulse bg-card" />)
            : bestSellers.map((product) => <ProductCard key={product._id} product={product} showWishlist />)}
        </div>
      </section>

      {/* Promo banners */}
      <section className="container-vx grid grid-cols-3 gap-5 pt-[88px]">
        <div className="col-span-2 flex min-h-[320px] items-center justify-between gap-6 bg-sand p-14">
          <div className="flex max-w-[360px] flex-col gap-4">
            <span className="section-label">THE WINTER EDIT</span>
            <h3 className="font-display text-[40px] font-semibold leading-[1.1]">Layers that work as hard as you do</h3>
            <Link to="/shop" className="btn-dark self-start px-[26px] py-[15px] text-[12.5px]">
              SHOP THE EDIT
            </Link>
          </div>
          <OvershirtDrawing className="w-[240px] shrink-0" />
        </div>
        <div className="flex flex-col justify-center gap-3.5 bg-ink p-11 text-cream">
          <span className="text-[12px] font-semibold tracking-[.24em] text-gold-light">FIRST ORDER</span>
          <span className="font-display text-[56px] font-semibold leading-none">10% off</span>
          <span className="text-[15px] leading-[1.55] text-stone">Create an account and use the code below at checkout.</span>
          <span className="self-start border-[1.5px] border-dashed border-gold-light px-[18px] py-2.5 text-[15px] font-semibold tracking-[.16em] text-gold-light">
            WELCOME10
          </span>
        </div>
      </section>

      {/* Newsletter (UI only: nothing is saved) */}
      <section className="container-vx py-[88px]">
        <div className="flex flex-wrap items-center justify-between gap-8 border-y border-line py-12">
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-[32px] font-semibold">Join the list</h2>
            <span className="text-[15px] text-muted">
              {subscribed ? "Thanks — you're on the list. (Demo only: nothing is saved.)" : 'New drops and members-only offers, once a week.'}
            </span>
          </div>
          <form
            className="flex flex-[0_1_480px]"
            onSubmit={(e) => {
              e.preventDefault();
              setSubscribed(true);
              e.target.reset();
            }}
          >
            <label htmlFor="nl-email" className="sr-only">
              Email address
            </label>
            <input
              id="nl-email"
              type="email"
              required
              placeholder="Your email address"
              className="h-[52px] min-w-0 flex-1 border-[1.5px] border-r-0 border-ink bg-white px-[18px] text-[15px] outline-none"
            />
            <button type="submit" className="btn-dark h-[52px] px-7 text-[12.5px]">
              SUBSCRIBE
            </button>
          </form>
        </div>
      </section>
    </>
  );
}

// Red "UP TO 50% OFF" tag on the Sale category card
function SaleTag() {
  return (
    <div
      className="absolute bottom-[34px] right-[34px] flex h-[140px] w-[120px] rotate-[8deg] flex-col items-center justify-center bg-sale text-white"
      style={{ clipPath: 'polygon(50% 0,100% 18%,100% 100%,0 100%,0 18%)' }}
    >
      <span className="mt-3.5 text-[12px] font-semibold tracking-[.1em]">UP TO</span>
      <span className="text-[40px] font-bold leading-none">50%</span>
      <span className="text-[14px] font-semibold">OFF</span>
    </div>
  );
}
