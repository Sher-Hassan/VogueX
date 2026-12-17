// − 1 + box. Used on the product page (and later in the cart).
// size "lg" = product page (54px tall), "sm" = cart rows
export default function QuantityStepper({ value, min = 1, max = 10, onChange, size = 'lg', disabled = false }) {
  const height = size === 'lg' ? 'h-[54px] w-12' : 'h-10 w-10';
  const button = `${height} text-[20px] disabled:cursor-not-allowed disabled:text-line-strong`;

  return (
    <div className="flex items-center border border-line-strong bg-white">
      <button
        type="button"
        aria-label="Decrease quantity"
        className={button}
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <span className="w-8 text-center text-[16px] font-semibold">{value}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        className={button}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}
