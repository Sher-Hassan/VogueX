import { Link } from 'react-router-dom';

// full = the big footer with link columns (home page);
// otherwise the slim one-line footer used on the other store pages.
export default function Footer({ full = false }) {
  if (!full) {
    return (
      <footer className="bg-ink text-stone">
        <div className="container-wide flex flex-wrap justify-between gap-4 py-7 text-[13px]">
          <span className="font-display text-[20px] font-semibold tracking-[.06em] text-white">
            VOGUE<span className="text-gold-light">X</span>
          </span>
          <span>© 2026 VogueX · MERN stack demo — not a real store</span>
        </div>
      </footer>
    );
  }

  const columns = [
    {
      title: 'SHOP',
      links: [
        ['Men', '/shop?collection=Men'],
        ['Women', '/shop?collection=Women'],
        ['Accessories', '/shop?category=womens-bags'],
        ['Sale', '/shop?sale=true'],
      ],
    },
    {
      title: 'HELP',
      links: [
        ['Shipping', '/'],
        ['Returns', '/'],
        ['Size guide', '/'],
        ['Contact', '/'],
      ],
    },
    {
      title: 'ACCOUNT',
      links: [
        ['Sign in', '/login'],
        ['Register', '/login?tab=register'],
        ['Cart', '/cart'],
        ['Admin panel', '/admin/products'],
      ],
    },
  ];

  return (
    <footer className="bg-ink text-stone">
      <div className="container-wide flex flex-col gap-12 pb-7 pt-16">
        <div className="grid grid-cols-5 gap-8">
          <div className="col-span-2 flex flex-col gap-3.5">
            <span className="font-display text-[28px] font-semibold tracking-[.06em] text-white">
              VOGUE<span className="text-gold-light">X</span>
            </span>
            <span className="max-w-[320px] text-[14px] leading-[1.6]">
              A demo clothing store built with the MERN stack — MongoDB, Express, React and Node.js.
            </span>
          </div>
          {columns.map((column) => (
            <div key={column.title} className="flex flex-col gap-3 text-[14px]">
              <span className="text-[12px] font-semibold tracking-[.16em] text-white">{column.title}</span>
              {column.links.map(([label, to]) => (
                <Link key={label} to={to}>
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-between gap-4 border-t border-[#3A3530] pt-6 text-[13px]">
          <span>© 2026 VogueX. Student project — not a real store.</span>
          <span>Product data from a dummy products API</span>
        </div>
      </div>
    </footer>
  );
}
