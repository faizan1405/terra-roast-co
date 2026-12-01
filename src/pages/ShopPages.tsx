import { useState } from 'react';
import { ArrowRight, ArrowLeft, Plus, Minus, Trash2, Check, MapPin, Clock, Mail } from 'lucide-react';
import { ORIGINS, type OriginCoffee, type GrindOption } from '../data/origins';
import { GrindSelector } from '../components/GrindSelector';
import type { BagItem } from '../components/BagDrawer';

export interface DemoOrder {
  orderNumber: string;
  customerName: string;
  email: string;
  address: string;
  items: BagItem[];
  total: number;
}

/* 1. COFFEE COLLECTION PAGE */
export function CollectionPage({
  selectedGrind,
  onSelectGrind,
  onAddToBag,
  onNavigate,
}: {
  selectedGrind: GrindOption;
  onSelectGrind: (g: GrindOption) => void;
  onAddToBag: (c: OriginCoffee, g: GrindOption) => void;
  onNavigate: (r: string) => void;
}) {
  const [filter, setFilter] = useState<string>('All');
  const filters = ['All', 'Light-Medium', 'Medium', 'Medium-Dark'];
  const visible = filter === 'All' ? ORIGINS : ORIGINS.filter((o) => o.roastLevel === filter);

  return (
    <main className="mx-auto max-w-[1440px] px-5 pt-32 pb-24 md:px-14">
      <div className="mb-12 flex flex-col justify-between gap-6 border-b border-[#F5EFE6]/10 pb-10 md:flex-row md:items-end">
        <div>
          <p className="font-mono-spec text-[11px] tracking-[0.22em] text-[#D99B26] uppercase">Single-Origin Catalog</p>
          <h1 className="mt-2 font-display text-5xl font-semibold leading-[0.95] md:text-7xl">
            The Roast <span className="italic font-normal text-[#D99B26]">Collection</span>
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`border px-4 py-2 font-mono-spec text-[10.5px] tracking-[0.16em] uppercase transition-colors ${
                filter === f
                  ? 'border-[#D99B26] bg-[#D99B26] text-[#0E0B0A] font-medium'
                  : 'border-[#F5EFE6]/15 text-[#A69C91] hover:border-[#F5EFE6]/45 hover:text-[#F5EFE6]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((coffee) => (
          <article
            key={coffee.id}
            className="group flex flex-col border border-[#F5EFE6]/10 bg-[#14110F]/80 transition-colors duration-400 hover:border-[#D99B26]/45"
          >
            <button
              type="button"
              onClick={() => onNavigate(`/product/${coffee.id}`)}
              className="relative flex h-[340px] items-center justify-center overflow-hidden border-b border-[#F5EFE6]/10 bg-[#100D0C] p-6"
            >
              <span className="pointer-events-none absolute top-4 left-4 font-display text-5xl italic text-[#F5EFE6]/[0.07]">
                {coffee.number}
              </span>
              <img
                src={coffee.image}
                alt={coffee.name}
                className="h-[260px] w-auto object-contain drop-shadow-[0_24px_36px_rgba(0,0,0,0.85)] transition-transform duration-500 ease-out group-hover:-translate-y-2.5 group-hover:-rotate-2 group-hover:scale-105"
              />
            </button>
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <p className="font-mono-spec text-[10px] tracking-[0.18em] uppercase" style={{ color: coffee.accent }}>
                  {coffee.region} • {coffee.roastLevel}
                </p>
                <div className="mt-2 flex items-baseline justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/product/${coffee.id}`)}
                    className="text-left font-display text-3xl font-semibold hover:text-[#D99B26] transition-colors"
                  >
                    {coffee.name}
                  </button>
                  <span className="font-display text-2xl italic">${coffee.price}</span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A69C91]">{coffee.description}</p>
              </div>
              <div className="mt-6 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate(`/product/${coffee.id}`)}
                  className="flex-1 border border-[#F5EFE6]/20 py-3 font-mono-spec text-[10.5px] tracking-[0.16em] uppercase hover:border-[#D99B26] hover:text-[#D99B26] transition-colors"
                >
                  Details
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectGrind(selectedGrind);
                    onAddToBag(coffee, selectedGrind);
                  }}
                  className="btn-fill-slide flex-1 py-3 font-mono-spec text-[10.5px] font-medium tracking-[0.16em] uppercase"
                >
                  <span>Quick Add</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

/* 2. INDIVIDUAL PRODUCT DETAIL PAGE */
export function ProductDetailPage({
  coffeeId,
  selectedGrind,
  onSelectGrind,
  onAddToBag,
  onNavigate,
}: {
  coffeeId: string;
  selectedGrind: GrindOption;
  onSelectGrind: (g: GrindOption) => void;
  onAddToBag: (c: OriginCoffee, g: GrindOption, qty?: number) => void;
  onNavigate: (r: string) => void;
}) {
  const coffee = ORIGINS.find((o) => o.id === coffeeId) || ORIGINS[0];
  const [qty, setQty] = useState(1);

  return (
    <main className="mx-auto max-w-[1440px] px-5 pt-28 pb-24 md:px-14">
      <button
        type="button"
        onClick={() => onNavigate('/collection')}
        className="mb-8 inline-flex items-center gap-2 font-mono-spec text-[11px] tracking-[0.18em] text-[#A69C91] uppercase hover:text-[#D99B26] transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Collection
      </button>

      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
        <div className="relative flex min-h-[440px] items-center justify-center border border-[#F5EFE6]/10 bg-[#14110F] p-10 lg:col-span-5 lg:min-h-[580px]">
          <span className="pointer-events-none absolute top-5 left-5 font-display text-7xl italic text-[#F5EFE6]/[0.06]">
            {coffee.number}
          </span>
          <img
            src={coffee.image}
            alt={coffee.name}
            className="h-[360px] w-auto object-contain drop-shadow-[0_36px_54px_rgba(0,0,0,0.88)] lg:h-[440px]"
          />
          <div className="absolute right-5 bottom-5 text-right font-mono-spec text-[11px] tracking-[0.16em] text-[#A69C91] uppercase">
            <div>{coffee.weight}</div>
            <div style={{ color: coffee.accent }}>{coffee.roastLevel} Roast</div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="font-mono-spec text-[11px] tracking-[0.18em] uppercase" style={{ color: coffee.accent }}>
            {coffee.region} • {coffee.elevation} • {coffee.process}
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h1 className="font-display text-5xl font-semibold leading-[0.95] md:text-6xl">{coffee.name}</h1>
            <span className="font-display text-4xl italic">${coffee.price}</span>
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-[#B8AFA4] md:text-base">{coffee.description}</p>

          <div className="grid grid-cols-2 gap-x-8 gap-y-4 border-y border-[#F5EFE6]/10 py-5">
            {(Object.entries(coffee.metrics) as [string, number][]).map(([label, val]) => (
              <div key={label}>
                <div className="mb-1.5 flex justify-between font-mono-spec text-[10.5px] tracking-[0.18em] uppercase">
                  <span className="text-[#A69C91]">{label}</span>
                  <span>{val}%</span>
                </div>
                <div className="h-1.5 w-full bg-[#F5EFE6]/10">
                  <div className="h-full" style={{ width: `${val}%`, backgroundColor: coffee.accent }} />
                </div>
              </div>
            ))}
          </div>

          <GrindSelector selected={selectedGrind} onChange={onSelectGrind} accent={coffee.accent} />

          <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center">
            <div className="inline-flex items-center border border-[#F5EFE6]/20">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="px-4 py-3.5 text-[#A69C91] hover:text-[#F5EFE6]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center font-mono-spec text-sm">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label="Increase quantity"
                className="px-4 py-3.5 text-[#A69C91] hover:text-[#F5EFE6]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => onAddToBag(coffee, selectedGrind, qty)}
              className="btn-fill-slide group flex-1 py-4 font-mono-spec text-[11px] font-medium tracking-[0.18em] uppercase"
            >
              <span className="inline-flex items-center justify-center gap-2.5">
                Add {selectedGrind} to Bag — ${coffee.price * qty}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Other Origins */}
      <div className="mt-20 border-t border-[#F5EFE6]/10 pt-12">
        <p className="mb-6 font-mono-spec text-[11px] tracking-[0.22em] text-[#D99B26] uppercase">Explore Other Origins</p>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {ORIGINS.filter((o) => o.id !== coffee.id).map((other) => (
            <button
              key={other.id}
              type="button"
              onClick={() => onNavigate(`/product/${other.id}`)}
              className="flex items-center gap-5 border border-[#F5EFE6]/10 bg-[#14110F] p-5 text-left transition-colors hover:border-[#D99B26]/50"
            >
              <img src={other.image} alt={other.name} className="h-24 w-16 object-contain" />
              <div>
                <p className="font-mono-spec text-[10px] tracking-[0.16em] uppercase" style={{ color: other.accent }}>
                  {other.number} • {other.roastLevel}
                </p>
                <p className="mt-1 font-display text-2xl font-semibold">{other.name}</p>
                <p className="font-mono-spec text-xs text-[#A69C91]">${other.price} • {other.weight}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}

/* 3. DEDICATED CART PAGE + EMPTY CART STATE */
export function CartPage({
  items,
  onUpdateQty,
  onRemove,
  onNavigate,
}: {
  items: BagItem[];
  onUpdateQty: (id: string, grind: GrindOption, delta: number) => void;
  onRemove: (id: string, grind: GrindOption) => void;
  onNavigate: (r: string) => void;
}) {
  const subtotal = items.reduce((s, i) => s + i.coffee.price * i.qty, 0);

  return (
    <main className="mx-auto max-w-[1440px] px-5 pt-32 pb-24 md:px-14">
      <p className="font-mono-spec text-[11px] tracking-[0.22em] text-[#D99B26] uppercase">Roast Selection</p>
      <h1 className="mt-2 font-display text-5xl font-semibold md:text-7xl">
        Your Shopping <span className="italic font-normal text-[#D99B26]">Cart</span>
      </h1>

      {items.length === 0 ? (
        <div className="mt-12 border border-[#F5EFE6]/10 bg-[#14110F] px-6 py-20 text-center">
          <h2 className="font-display text-4xl italic text-[#F5EFE6]">Your roast bag is empty.</h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-[#A69C91]">
            Every Monday we roast 200 bags per single-origin micro-lot. Choose your origin and grind to reserve a batch.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/collection')}
            className="btn-fill-slide mt-8 inline-flex items-center gap-2 px-8 py-4 font-mono-spec text-[11px] font-medium tracking-[0.18em] uppercase"
          >
            <span>Explore Origins →</span>
          </button>
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {items.map((item) => (
              <div
                key={`${item.coffee.id}-${item.grind}`}
                className="flex flex-col items-start justify-between gap-6 border border-[#F5EFE6]/10 bg-[#14110F] p-6 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-5">
                  <img src={item.coffee.image} alt={item.coffee.name} className="h-24 w-16 object-contain" />
                  <div>
                    <p className="font-display text-2xl font-semibold">{item.coffee.name}</p>
                    <p className="font-mono-spec text-[11px] tracking-[0.14em] text-[#D99B26] uppercase">
                      Grind: {item.grind} • {item.coffee.weight}
                    </p>
                    <p className="mt-1 font-mono-spec text-xs text-[#A69C91]">${item.coffee.price} each</p>
                  </div>
                </div>
                <div className="flex items-center gap-5">
                  <div className="flex items-center border border-[#F5EFE6]/15">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.coffee.id, item.grind, -1)}
                      aria-label="Decrease quantity"
                      className="p-2.5 text-[#A69C91] hover:text-[#F5EFE6]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center font-mono-spec text-xs">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.coffee.id, item.grind, 1)}
                      aria-label="Increase quantity"
                      className="p-2.5 text-[#A69C91] hover:text-[#F5EFE6]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span className="w-16 text-right font-display text-2xl italic">${item.coffee.price * item.qty}</span>
                  <button
                    type="button"
                    onClick={() => onRemove(item.coffee.id, item.grind)}
                    aria-label="Remove item"
                    className="text-[#8F857A] hover:text-[#C84B31]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit border border-[#F5EFE6]/10 bg-[#14110F] p-8 lg:col-span-4">
            <h2 className="font-display text-3xl font-semibold">Order Summary</h2>
            <div className="mt-6 space-y-3 border-y border-[#F5EFE6]/10 py-5 font-mono-spec text-xs">
              <div className="flex justify-between text-[#A69C91]">
                <span>SUBTOTAL</span>
                <span className="text-[#F5EFE6]">${subtotal}</span>
              </div>
              <div className="flex justify-between text-[#A69C91]">
                <span>ROASTERY SHIPPING</span>
                <span className="text-[#D99B26]">COMPLIMENTARY</span>
              </div>
            </div>
            <div className="mt-5 flex items-baseline justify-between">
              <span className="font-mono-spec text-xs tracking-[0.16em] text-[#A69C91] uppercase">Total</span>
              <span className="font-display text-4xl italic">${subtotal}</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/checkout')}
              className="btn-fill-slide mt-6 w-full py-4 font-mono-spec text-[11px] font-medium tracking-[0.18em] uppercase"
            >
              <span>Proceed to Checkout →</span>
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}

/* 4. DEMO CHECKOUT PAGE WITH VALIDATION */
export function CheckoutPage({
  items,
  onCompleteOrder,
  onNavigate,
}: {
  items: BagItem[];
  onCompleteOrder: (order: DemoOrder) => void;
  onNavigate: (r: string) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [error, setError] = useState('');
  const total = items.reduce((s, i) => s + i.coffee.price * i.qty, 0);

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-[1440px] px-5 pt-32 pb-24 text-center md:px-14">
        <h1 className="font-display text-5xl italic">No items to check out.</h1>
        <button
          type="button"
          onClick={() => onNavigate('/collection')}
          className="btn-fill-slide mt-6 px-8 py-4 font-mono-spec text-[11px] tracking-[0.18em] uppercase"
        >
          <span>Return to Collection</span>
        </button>
      </main>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || !address.trim() || !city.trim()) {
      setError('Please complete all required shipping fields with a valid email.');
      return;
    }
    const num = `TR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    onCompleteOrder({
      orderNumber: num,
      customerName: name.trim(),
      email: email.trim(),
      address: `${address.trim()}, ${city.trim()}`,
      items,
      total,
    });
  };

  return (
    <main className="mx-auto max-w-[1440px] px-5 pt-32 pb-24 md:px-14">
      <p className="font-mono-spec text-[11px] tracking-[0.22em] text-[#D99B26] uppercase">Frontend Demo Checkout</p>
      <h1 className="mt-2 font-display text-5xl font-semibold md:text-7xl">
        Reserve Your <span className="italic font-normal text-[#D99B26]">Roast Batch</span>
      </h1>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <form onSubmit={handleSubmit} noValidate className="space-y-5 border border-[#F5EFE6]/10 bg-[#14110F] p-8 lg:col-span-7">
          {error && (
            <div className="border border-[#C84B31] bg-[#C84B31]/15 px-4 py-3 text-xs text-[#F5EFE6]">{error}</div>
          )}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block font-mono-spec text-[10.5px] tracking-[0.16em] text-[#A69C91] uppercase">Full Name *</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Alex Mercer" className="w-full border border-[#F5EFE6]/15 bg-[#0E0B0A] px-4 py-3.5 text-sm text-[#F5EFE6] focus:border-[#D99B26] focus:outline-none" />
            </div>
            <div>
              <label className="mb-2 block font-mono-spec text-[10.5px] tracking-[0.16em] text-[#A69C91] uppercase">Email Address *</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="alex@example.com" className="w-full border border-[#F5EFE6]/15 bg-[#0E0B0A] px-4 py-3.5 text-sm text-[#F5EFE6] focus:border-[#D99B26] focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="mb-2 block font-mono-spec text-[10.5px] tracking-[0.16em] text-[#A69C91] uppercase">Street Address *</label>
            <input value={address} onChange={(e) => setAddress(e.target.value)} required placeholder="412 Obsidian Way" className="w-full border border-[#F5EFE6]/15 bg-[#0E0B0A] px-4 py-3.5 text-sm text-[#F5EFE6] focus:border-[#D99B26] focus:outline-none" />
          </div>
          <div>
            <label className="mb-2 block font-mono-spec text-[10.5px] tracking-[0.16em] text-[#A69C91] uppercase">City &amp; Postal Code *</label>
            <input value={city} onChange={(e) => setCity(e.target.value)} required placeholder="Portland, OR 97209" className="w-full border border-[#F5EFE6]/15 bg-[#0E0B0A] px-4 py-3.5 text-sm text-[#F5EFE6] focus:border-[#D99B26] focus:outline-none" />
          </div>
          <p className="font-mono-spec text-[10.5px] text-[#8F857A]">
            DEMO NOTICE: No payment is charged and no personal data leaves your browser.
          </p>
          <button type="submit" className="btn-fill-slide w-full py-4 font-mono-spec text-[11px] font-medium tracking-[0.18em] uppercase">
            <span>Place Demo Order — ${total} →</span>
          </button>
        </form>

        <aside className="h-fit border border-[#F5EFE6]/10 bg-[#14110F] p-8 lg:col-span-5">
          <h2 className="font-display text-3xl font-semibold">Items in Batch</h2>
          <ul className="mt-5 space-y-4 border-y border-[#F5EFE6]/10 py-5">
            {items.map((item) => (
              <li key={`${item.coffee.id}-${item.grind}`} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-display text-lg font-semibold">{item.coffee.name}</p>
                  <p className="font-mono-spec text-[10px] text-[#D99B26] uppercase">{item.grind} × {item.qty}</p>
                </div>
                <span className="font-mono-spec">${item.coffee.price * item.qty}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex items-baseline justify-between">
            <span className="font-mono-spec text-xs text-[#A69C91] uppercase">Total</span>
            <span className="font-display text-4xl italic">${total}</span>
          </div>
        </aside>
      </div>
    </main>
  );
}

/* 5. ORDER CONFIRMATION PAGE */
export function ConfirmationPage({ order, onNavigate }: { order: DemoOrder | null; onNavigate: (r: string) => void }) {
  return (
    <main className="mx-auto max-w-3xl px-5 pt-36 pb-24 text-center md:px-14">
      <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#D99B26] text-[#D99B26]">
        <Check className="h-6 w-6" />
      </div>
      <p className="mt-6 font-mono-spec text-[11px] tracking-[0.22em] text-[#D99B26] uppercase">
        Demo Order Confirmed • #{order?.orderNumber || 'TR-2026-DEMO'}
      </p>
      <h1 className="mt-3 font-display text-5xl font-semibold md:text-7xl">
        Roasted Fresh <span className="italic font-normal text-[#D99B26]">Monday.</span>
      </h1>
      <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#A69C91]">
        Thank you{order ? `, ${order.customerName}` : ''}. Your single-origin micro-lot reservation is logged locally for this demonstration.
      </p>

      {order && (
        <div className="mt-10 border border-[#F5EFE6]/10 bg-[#14110F] p-8 text-left">
          <div className="flex justify-between border-b border-[#F5EFE6]/10 pb-4 font-mono-spec text-xs text-[#A69C91]">
            <span>SHIP TO: {order.address}</span>
            <span className="text-[#D99B26]">TOTAL: ${order.total}</span>
          </div>
          <ul className="mt-4 space-y-3">
            {order.items.map((item) => (
              <li key={`${item.coffee.id}-${item.grind}`} className="flex justify-between text-sm">
                <span>{item.coffee.name} ({item.grind}) × {item.qty}</span>
                <span className="font-mono-spec">${item.coffee.price * item.qty}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="btn-fill-slide mt-10 inline-flex items-center gap-2 px-8 py-4 font-mono-spec text-[11px] font-medium tracking-[0.18em] uppercase"
      >
        <span>Return to Home →</span>
      </button>
    </main>
  );
}

/* 6. ABOUT OUR CRAFT PAGE */
export function AboutPage({ onNavigate }: { onNavigate: (r: string) => void }) {
  return (
    <main className="mx-auto max-w-[1440px] px-5 pt-32 pb-24 md:px-14">
      <p className="font-mono-spec text-[11px] tracking-[0.22em] text-[#D99B26] uppercase">About Our Craft</p>
      <h1 className="mt-2 max-w-3xl font-display text-5xl font-semibold leading-[0.94] md:text-7xl">
        Architecture of <span className="italic font-normal text-[#D99B26]">High-Altitude Roast.</span>
      </h1>
      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="space-y-6 text-sm leading-relaxed text-[#B8AFA4] md:text-base lg:col-span-5">
          <p>
            Terra Roast Co. began with a single premise: specialty coffee deserves the same precision, transparency, and restraint as fine wine or architectural craft.
          </p>
          <p>
            Every micro-lot is sourced directly from washing stations above 1,650 meters, roasted in 15kg cast-iron drums on Mondays, and sealed within 120 minutes.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/collection')}
            className="btn-fill-slide mt-4 inline-flex items-center gap-2 px-8 py-4 font-mono-spec text-[11px] font-medium tracking-[0.18em] uppercase"
          >
            <span>Explore the Collection →</span>
          </button>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
          <img src="/assets/hero-bag-stage.png" alt="Terra Roast packaging" className="h-80 w-full border border-[#F5EFE6]/10 object-cover" />
          <img src="/assets/macro-pour-splash.png" alt="Espresso crema extraction" className="h-80 w-full border border-[#F5EFE6]/10 object-cover" />
        </div>
      </div>
    </main>
  );
}

/* 7. CONTACT PAGE */
export function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <main className="mx-auto max-w-[1440px] px-5 pt-32 pb-24 md:px-14">
      <p className="font-mono-spec text-[11px] tracking-[0.22em] text-[#D99B26] uppercase">Roastery &amp; Wholesale</p>
      <h1 className="mt-2 font-display text-5xl font-semibold md:text-7xl">
        Visit or <span className="italic font-normal text-[#D99B26]">Connect</span>
      </h1>
      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="flex gap-4 border-t border-[#F5EFE6]/10 pt-5">
            <MapPin className="h-5 w-5 text-[#D99B26]" />
            <div>
              <p className="font-mono-spec text-xs text-[#F5EFE6] uppercase">Portland Roastery</p>
              <p className="mt-1 text-sm text-[#A69C91]">412 Obsidian Way, Portland, OR 97209</p>
            </div>
          </div>
          <div className="flex gap-4 border-t border-[#F5EFE6]/10 pt-5">
            <Clock className="h-5 w-5 text-[#D99B26]" />
            <div>
              <p className="font-mono-spec text-xs text-[#F5EFE6] uppercase">Tasting Bar Hours</p>
              <p className="mt-1 text-sm text-[#A69C91]">Monday – Saturday, 7:00 AM – 4:00 PM</p>
            </div>
          </div>
          <div className="flex gap-4 border-t border-[#F5EFE6]/10 pt-5">
            <Mail className="h-5 w-5 text-[#D99B26]" />
            <div>
              <p className="font-mono-spec text-xs text-[#F5EFE6] uppercase">Wholesale &amp; Press</p>
              <p className="mt-1 text-sm text-[#A69C91]">roastery@terraroast.demo</p>
            </div>
          </div>
        </div>
        <div className="border border-[#F5EFE6]/10 bg-[#14110F] p-8 lg:col-span-7">
          {sent ? (
            <div className="py-12 text-center">
              <p className="font-display text-3xl italic text-[#D99B26]">Message received.</p>
              <p className="mt-2 text-xs text-[#A69C91]">Demo confirmation — our roastery team responds within 24 hours.</p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="space-y-4"
            >
              <input required placeholder="Your Name" className="w-full border border-[#F5EFE6]/15 bg-[#0E0B0A] px-4 py-3.5 text-sm text-[#F5EFE6]" />
              <input type="email" required placeholder="Your Email" className="w-full border border-[#F5EFE6]/15 bg-[#0E0B0A] px-4 py-3.5 text-sm text-[#F5EFE6]" />
              <textarea required rows={4} placeholder="Tell us about your cafe, tasting inquiry, or order..." className="w-full border border-[#F5EFE6]/15 bg-[#0E0B0A] px-4 py-3.5 text-sm text-[#F5EFE6]" />
              <button type="submit" className="btn-fill-slide w-full py-4 font-mono-spec text-[11px] font-medium tracking-[0.18em] uppercase">
                <span>Send Inquiry →</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
