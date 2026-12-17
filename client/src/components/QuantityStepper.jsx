// − 1 + box. Used on the product page and in the cart.
// size "lg" = product page (54px tall), "sm" = cart rows (44px)
export default function QuantityStepper({ value, min = 1, max = 10, onChange, size = 'lg', disabled = false }) {
  const button =
    size === 'lg'
      ? 'h-[54px] w-12 text-[20px]'
      : 'h-11 w-11 text-[18px]';
  const number = size === 'lg' ? 'w-8 text-[16px]' : 'w-7';

  return (
    <div className="flex items-center border border-line-strong bg-white">
      <button
        type="button"
        aria-label="Decrease quantity"
        className={`${button} disabled:cursor-not-allowed disabled:text-line-strong`}
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <span className={`${number} text-center font-semibold`}>{value}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        className={`${button} disabled:cursor-not-allowed disabled:text-line-strong`}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}
