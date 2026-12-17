import { Link } from 'react-router-dom';

// TEMPORARY: stands in for pages that are built in later phases
// (cart, sign in, checkout, admin). Removed once they exist.
export default function ComingSoon({ title }) {
  return (
    <main className="container-vx flex flex-col items-start gap-4 py-24">
      <span className="section-label">COMING IN A LATER PHASE</span>
      <h1 className="font-display text-[42px] font-semibold">{title}</h1>
      <Link to="/shop" className="btn-dark px-7 py-4">
        CONTINUE SHOPPING
      </Link>
    </main>
  );
}
