import { useEffect, useState } from 'react';
import api from './api/axios.js';

// TEMPORARY Phase 1 page: proves that Tailwind tokens, Google Fonts and
// the /api proxy all work. It is replaced by real routes in Phase 3.
const swatches = [
  'ink', 'page', 'page-admin', 'sand', 'card', 'line', 'line-strong', 'muted',
  'muted-light', 'gold', 'gold-dark', 'sale', 'success', 'danger',
];

// Full class names written out so Tailwind includes them in the build
const swatchClass = {
  ink: 'bg-ink', page: 'bg-page', 'page-admin': 'bg-page-admin', sand: 'bg-sand',
  card: 'bg-card', line: 'bg-line', 'line-strong': 'bg-line-strong', muted: 'bg-muted',
  'muted-light': 'bg-muted-light', gold: 'bg-gold', 'gold-dark': 'bg-gold-dark',
  sale: 'bg-sale', success: 'bg-success', danger: 'bg-danger',
};

export default function App() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/health')
      .then((res) => setHealth(res.data))
      .catch(() => setError('API not reachable. Is the server running?'));
  }, []);

  return (
    <div className="container-vx py-16">
      <h1 className="font-display text-5xl font-semibold tracking-wide">
        VOGUE<span className="text-gold">X</span>
      </h1>
      <p className="mt-3 text-muted">Phase 1 setup check (temporary page)</p>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold">API health</h2>
        <pre className="mt-3 border border-line bg-card p-4 text-sm">
          {error || (health ? JSON.stringify(health, null, 2) : 'Loading…')}
        </pre>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold">Design tokens</h2>
        <div className="mt-4 grid grid-cols-7 gap-4">
          {swatches.map((name) => (
            <div key={name} className="text-sm">
              <div className={`h-14 border border-line ${swatchClass[name]}`} />
              <p className="mt-1">{name}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
