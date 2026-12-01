import { X, Plus, Minus, ShoppingBag, ArrowRight, Trash2 } from 'lucide-react';
import type { OriginCoffee, GrindOption } from '../data/origins';

export interface BagItem {
  coffee: OriginCoffee;
  grind: GrindOption;
  qty: number;
}

interface BagDrawerProps {
  open: boolean;
  onClose: () => void;
  items: BagItem[];
  onUpdateQty: (id: string, grind: GrindOption, delta: number) => void;
  onRemove: (id: string, grind: GrindOption) => void;
  onNavigate: (route: string) => void;
}

export function BagDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onNavigate,
}: BagDrawerProps) {
  const subtotal = items.reduce((sum, item) => sum + item.coffee.price * item.qty, 0);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Roast Bag"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#F5EFE6]/10 bg-[#120E0D] text-[#F5EFE6] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#F5EFE6]/10 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#D99B26]" />
            <span className="font-display text-2xl font-semibold tracking-wide">
              Your Roast <span className="italic font-normal text-[#D99B26]">Bag</span>
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close bag"
            className="p-2 text-[#A69C91] transition-colors hover:text-[#F5EFE6]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-display text-3xl italic text-[#F5EFE6]">Your bag is empty.</p>
              <p className="mt-2 max-w-xs text-xs text-[#8F857A]">
                Explore our three single-origin micro-lots roasted fresh every Monday.
              </p>
              <button
                onClick={() => {
                  onClose();
                  onNavigate('/collection');
                }}
                className="mt-6 border border-[#D99B26] px-6 py-3 font-mono-spec text-[11px] tracking-[0.18em] text-[#D99B26] uppercase hover:bg-[#D99B26] hover:text-[#0E0B0A] transition-colors"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            <ul className="space-y-5">
              {items.map((item) => (
                <li
                  key={`${item.coffee.id}-${item.grind}`}
                  className="flex items-center gap-4 border-b border-[#F5EFE6]/10 pb-5"
                >
                  <img
                    src={item.coffee.image}
                    alt={item.coffee.name}
                    className="h-20 w-14 object-contain"
                  />
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-lg font-semibold leading-tight">
                        {item.coffee.name}
                      </p>
                      <button
                        onClick={() => onRemove(item.coffee.id, item.grind)}
                        aria-label={`Remove ${item.coffee.name} ${item.grind}`}
                        className="text-[#8F857A] hover:text-[#C84B31] transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-0.5 font-mono-spec text-[10px] tracking-[0.12em] text-[#D99B26] uppercase">
                      {item.grind} • {item.coffee.weight}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <button
                          onClick={() => onUpdateQty(item.coffee.id, item.grind, -1)}
                          aria-label="Decrease quantity"
                          className="border border-[#F5EFE6]/15 p-1 text-[#A69C91] hover:border-[#D99B26] hover:text-[#F5EFE6]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono-spec text-xs">{item.qty}</span>
                        <button
                          onClick={() => onUpdateQty(item.coffee.id, item.grind, 1)}
                          aria-label="Increase quantity"
                          className="border border-[#F5EFE6]/15 p-1 text-[#A69C91] hover:border-[#D99B26] hover:text-[#F5EFE6]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-mono-spec text-sm text-[#F5EFE6]">
                        ${item.coffee.price * item.qty}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#F5EFE6]/10 px-6 py-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono-spec text-xs tracking-[0.16em] text-[#A69C91] uppercase">
                Subtotal
              </span>
              <span className="font-display text-3xl italic font-semibold text-[#F5EFE6]">
                ${subtotal}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => {
                  onClose();
                  onNavigate('/cart');
                }}
                className="border border-[#F5EFE6]/25 py-3.5 font-mono-spec text-[10.5px] tracking-[0.16em] text-[#F5EFE6] uppercase transition-colors hover:border-[#D99B26] hover:text-[#D99B26]"
              >
                View Cart
              </button>
              <button
                onClick={() => {
                  onClose();
                  onNavigate('/checkout');
                }}
                className="btn-fill-slide group flex items-center justify-center gap-2 py-3.5 font-mono-spec text-[10.5px] font-medium tracking-[0.16em] uppercase"
              >
                <span className="inline-flex items-center gap-1.5">
                  Checkout
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
