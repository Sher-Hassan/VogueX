// Dark strip above the navbar.
// full = the three-part bar used on the home page; otherwise the single centred message.
export default function AnnouncementBar({ full = false }) {
  const coupon = (
    <span>
      New here? Get 10% off your first order · Code <b className="text-gold-light">WELCOME10</b>
    </span>
  );

  if (!full) {
    return (
      <div className="bg-ink px-6 py-2.5 text-center text-[12.5px] tracking-[.04em] text-cream">
        {coupon}
      </div>
    );
  }

  return (
    <div className="bg-ink text-[12.5px] tracking-[.04em] text-cream">
      <div className="container-wide flex flex-wrap justify-between gap-4 py-2.5">
        <span>Free shipping on orders over $50</span>
        {coupon}
        <span>MERN demo store · payments are simulated</span>
      </div>
    </div>
  );
}
