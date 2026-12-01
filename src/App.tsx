import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import { ArrowRight, ArrowDown, ShoppingBag, Menu, X, Check } from 'lucide-react';
import { ORIGINS, type GrindOption, type OriginCoffee } from './data/origins';
import { BagDrawer, type BagItem } from './components/BagDrawer';
import { GrindSelector } from './components/GrindSelector';
import {
  CollectionPage,
  ProductDetailPage,
  CartPage,
  CheckoutPage,
  ConfirmationPage,
  AboutPage,
  ContactPage,
  type DemoOrder,
} from './pages/ShopPages';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const BAG_STORAGE_KEY = 'terra_roast_bag_v1';

function loadSavedBag(): BagItem[] {
  try {
    const raw = localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function useMagnetic() {
  const onMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.16;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.16;
    gsap.to(el, { x, y, duration: 0.3, ease: 'power2.out' });
  };
  const onMouseLeave = (e: React.MouseEvent<HTMLElement>) => {
    gsap.to(e.currentTarget, { x: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, 0.45)' });
  };
  return { onMouseMove, onMouseLeave };
}

function parseHashRoute(): string {
  const h = window.location.hash;
  if (!h || !h.startsWith('#/')) return '/';
  return h.slice(1);
}

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const bagStageRef = useRef<HTMLDivElement>(null);
  const gsapRevertRef = useRef<(() => void) | null>(null);
  const [route, setRoute] = useState<string>(parseHashRoute);
  const [scrolled, setScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeOriginIdx, setActiveOriginIdx] = useState(0);
  const [selectedGrind, setSelectedGrind] = useState<GrindOption>('Whole Bean');
  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState<BagItem[]>(loadSavedBag);
  const [lastOrder, setLastOrder] = useState<DemoOrder | null>(null);
  const [dropEmail, setDropEmail] = useState('');
  const [dropReserved, setDropReserved] = useState(false);
  const [bagTilt, setBagTilt] = useState({ rx: 0, ry: 0 });

  const magnetic = useMagnetic();
  const activeOrigin: OriginCoffee = ORIGINS[activeOriginIdx];
  const totalBagCount = bagItems.reduce((sum, i) => sum + i.qty, 0);

  // Persist cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {
      // ignore storage quota errors
    }
  }, [bagItems]);

  // Sync hash routing (ignore in-page anchors like #pour-transition)
  useEffect(() => {
    const onHash = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (nextRoute: string) => {
    // Revert SplitText & ScrollTrigger pin-spacers synchronously BEFORE React unmounts '/'
    gsapRevertRef.current?.();
    gsapRevertRef.current = null;
    ScrollTrigger.getAll().forEach((st) => st.kill(true));
    window.location.hash = nextRoute;
    setRoute(nextRoute);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleAddToBag = (coffee: OriginCoffee, grind: GrindOption = selectedGrind, qty = 1) => {
    setBagItems((prev) => {
      const idx = prev.findIndex((i) => i.coffee.id === coffee.id && i.grind === grind);
      if (idx >= 0) {
        return prev.map((item, i) => (i === idx ? { ...item, qty: item.qty + qty } : item));
      }
      return [...prev, { coffee, grind, qty }];
    });
    setBagOpen(true);
  };

  const handleUpdateQty = (id: string, grind: GrindOption, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.coffee.id === id && item.grind === grind ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (id: string, grind: GrindOption) => {
    setBagItems((prev) => prev.filter((item) => !(item.coffee.id === id && item.grind === grind)));
  };

  const handleCompleteOrder = (order: DemoOrder) => {
    setLastOrder(order);
    setBagItems([]);
    navigate('/confirmation');
  };

  const handleDropSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (dropEmail.trim()) {
      setDropReserved(true);
      setDropEmail('');
    }
  };

  const handleStageTilt = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setBagTilt({ rx: -py * 10, ry: px * 12 });
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return () => window.removeEventListener('scroll', onScroll);

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    if (!bagStageRef.current) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const el = bagStageRef.current.querySelector('.origin-bag-active');
    if (el) {
      gsap.fromTo(el, { y: 20, scale: 0.94, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out' });
    }
  }, [activeOriginIdx]);

  // Run Homepage GSAP animations only when on '/'
  useGSAP(
    () => {
      if (route !== '/') return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;

      gsap.from('.nav-item-reveal', { y: -14, opacity: 0, stagger: 0.06, duration: 0.6, ease: 'power3.out' });

      const splitLine1 = new SplitText('.hero-title-1', { type: 'chars,words' });
      const splitLine2 = new SplitText('.hero-title-2', { type: 'chars,words' });

      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
      intro
        .from('.hero-eyebrow', { y: 16, opacity: 0, duration: 0.6 })
        .from(splitLine1.chars, { yPercent: 115, opacity: 0, stagger: 0.022, duration: 0.78 }, '-=0.35')
        .from(splitLine2.chars, { yPercent: 115, opacity: 0, stagger: 0.018, duration: 0.78 }, '-=0.58')
        .from('.hero-bag-wrap', { y: 36, scale: 0.94, opacity: 0, duration: 0.9 }, '-=0.72')
        .from('.hero-ing', { scale: 0.78, opacity: 0, stagger: 0.08, duration: 0.68 }, '-=0.62')
        .from('.hero-copy-reveal', { y: 18, opacity: 0, stagger: 0.1, duration: 0.62 }, '-=0.52');

      const heroTl = gsap.timeline({
        scrollTrigger: { trigger: '#hero-stage', start: 'top top', end: '+=135%', pin: true, scrub: true },
      });

      heroTl
        .to('.hero-bg-word', { yPercent: -14, letterSpacing: '0.1em', opacity: 0.035, ease: 'none' }, 0)
        .to('.hero-bag-img', { rotate: 7, scale: 1.06, yPercent: 2, ease: 'none' }, 0)
        .to('.ing-orange', { yPercent: -22, xPercent: 14, rotate: 24, ease: 'none' }, 0)
        .to('.ing-bean-1', { yPercent: -35, xPercent: -18, rotate: -30, ease: 'none' }, 0)
        .to('.ing-bean-2', { yPercent: 32, xPercent: 22, rotate: 36, ease: 'none' }, 0)
        .to('.ing-cacao', { yPercent: 28, xPercent: -16, rotate: -20, ease: 'none' }, 0)
        .to('.hero-foreground', { yPercent: -10, opacity: 0.25, ease: 'none' }, 0.35);

      const pourSplit = new SplitText('.pour-heading', { type: 'lines,words' });
      gsap.from(pourSplit.words, {
        yPercent: 110, opacity: 0, stagger: 0.05, duration: 0.75, ease: 'power3.out',
        scrollTrigger: { trigger: '#pour-transition', start: 'top 80%', toggleActions: 'play none none reverse' },
      });

      gsap.fromTo(
        '.pour-reveal-frame',
        { clipPath: 'inset(14% 8% 14% 8% round 4px)', scale: 1.06 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px)', scale: 1, ease: 'none',
          scrollTrigger: { trigger: '#pour-transition', start: 'top 85%', end: 'top 20%', scrub: true },
        }
      );

      gsap.to('.pour-kinetic-left', {
        xPercent: -10, ease: 'none',
        scrollTrigger: { trigger: '#pour-transition', start: 'top bottom', end: 'bottom top', scrub: true },
      });
      gsap.to('.pour-kinetic-right', {
        xPercent: 10, ease: 'none',
        scrollTrigger: { trigger: '#pour-transition', start: 'top bottom', end: 'bottom top', scrub: true },
      });

      const originsSplit = new SplitText('.origins-heading', { type: 'words' });
      gsap.from(originsSplit.words, {
        yPercent: 100, opacity: 0, stagger: 0.06, duration: 0.72, ease: 'power3.out',
        scrollTrigger: { trigger: '#origins', start: 'top 78%', toggleActions: 'play none none reverse' },
      });

      gsap.from('.craft-step', {
        x: -28, opacity: 0, stagger: 0.14, duration: 0.7, ease: 'power3.out',
        scrollTrigger: { trigger: '#craft', start: 'top 75%', toggleActions: 'play none none reverse' },
      });

      gsap.fromTo(
        '.craft-curtain',
        { clipPath: 'inset(0% 0% 100% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)', duration: 1.0, ease: 'power3.inOut',
          scrollTrigger: { trigger: '#craft', start: 'top 72%', toggleActions: 'play none none reverse' },
        }
      );

      gsap.fromTo(
        '.craft-parallax-img',
        { yPercent: -8, scale: 1.08 },
        {
          yPercent: 8, scale: 1, ease: 'none',
          scrollTrigger: { trigger: '#craft', start: 'top bottom', end: 'bottom top', scrub: true },
        }
      );

      const clubSplit = new SplitText('.club-heading', { type: 'words' });
      gsap.from(clubSplit.words, {
        yPercent: 90, opacity: 0, stagger: 0.05, duration: 0.7, ease: 'power3.out',
        scrollTrigger: { trigger: '#club', start: 'top 80%', toggleActions: 'play none none reverse' },
      });

      // RESTORED Act 6: Footer Columns & Watermark Reveal
      gsap.from('.footer-col', {
        y: 26, opacity: 0, stagger: 0.08, duration: 0.65, ease: 'power3.out',
        scrollTrigger: { trigger: '#site-footer', start: 'top 88%', toggleActions: 'play none none reverse' },
      });
      gsap.from('.footer-watermark', {
        yPercent: 30, opacity: 0, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: '#site-footer', start: 'top 85%', toggleActions: 'play none none reverse' },
      });

      requestAnimationFrame(() => ScrollTrigger.refresh());

      const revertAll = () => {
        splitLine1.revert();
        splitLine2.revert();
        pourSplit.revert();
        originsSplit.revert();
        clubSplit.revert();
      };
      gsapRevertRef.current = revertAll;
      return revertAll;
    },
    { scope: containerRef, dependencies: [route], revertOnUpdate: true }
  );

  const isProductRoute = route.startsWith('/product/');
  const productId = isProductRoute ? route.replace('/product/', '') : '';

  return (
    <div ref={containerRef} className="min-h-screen bg-[#0E0B0A] text-[#F5EFE6]">
      {/* COMPLETE RESPONSIVE NAVIGATION */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled || route !== '/'
            ? 'bg-[#0E0B0A]/94 backdrop-blur-md border-b border-[#F5EFE6]/10 py-3.5'
            : 'bg-transparent py-6'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 md:px-14">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="nav-item-reveal whitespace-nowrap font-display text-2xl font-semibold tracking-[0.06em] text-[#F5EFE6] sm:text-3xl"
          >
            Terra Roast <span className="italic font-normal text-[#D99B26]">Co.</span>
          </button>

          <nav className="hidden items-center gap-9 font-mono-spec text-[11px] tracking-[0.18em] text-[#C7BEB3] md:flex">
            <button type="button" onClick={() => navigate('/collection')} className={`nav-item-reveal nav-link-underline uppercase transition-colors hover:text-[#F5EFE6] ${route === '/collection' ? 'text-[#D99B26]' : ''}`}>Collection</button>
            <button type="button" onClick={() => navigate('/about')} className={`nav-item-reveal nav-link-underline uppercase transition-colors hover:text-[#F5EFE6] ${route === '/about' ? 'text-[#D99B26]' : ''}`}>Our Craft</button>
            <button type="button" onClick={() => navigate('/contact')} className={`nav-item-reveal nav-link-underline uppercase transition-colors hover:text-[#F5EFE6] ${route === '/contact' ? 'text-[#D99B26]' : ''}`}>Contact</button>
            <button type="button" onClick={() => navigate('/cart')} className={`nav-item-reveal nav-link-underline uppercase transition-colors hover:text-[#F5EFE6] ${route === '/cart' ? 'text-[#D99B26]' : ''}`}>Cart</button>
          </nav>

          <div className="nav-item-reveal flex items-center gap-3">
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="inline-flex items-center gap-2 whitespace-nowrap border border-[#D99B26]/65 px-3.5 py-2 font-mono-spec text-[10px] tracking-[0.16em] text-[#D99B26] transition-all duration-300 hover:bg-[#D99B26] hover:text-[#0E0B0A] sm:px-5 sm:py-2.5 sm:text-[11px]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              BAG ({totalBagCount})
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="p-2 text-[#F5EFE6] md:hidden"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <nav className="flex flex-col gap-4 border-t border-[#F5EFE6]/10 bg-[#0E0B0A]/98 px-6 py-6 font-mono-spec text-xs tracking-[0.2em] text-[#F5EFE6] uppercase md:hidden">
            <button type="button" className="text-left" onClick={() => navigate('/')}>Home</button>
            <button type="button" className="text-left" onClick={() => navigate('/collection')}>Collection</button>
            <button type="button" className="text-left" onClick={() => navigate('/about')}>About Our Craft</button>
            <button type="button" className="text-left" onClick={() => navigate('/contact')}>Contact</button>
            <button type="button" className="text-left" onClick={() => navigate('/cart')}>Cart ({totalBagCount})</button>
          </nav>
        )}
      </header>

      {/* ROUTE CONTENT */}
      {route === '/collection' ? (
        <CollectionPage
          selectedGrind={selectedGrind}
          onSelectGrind={setSelectedGrind}
          onAddToBag={handleAddToBag}
          onNavigate={navigate}
        />
      ) : isProductRoute ? (
        <ProductDetailPage
          coffeeId={productId}
          selectedGrind={selectedGrind}
          onSelectGrind={setSelectedGrind}
          onAddToBag={handleAddToBag}
          onNavigate={navigate}
        />
      ) : route === '/cart' ? (
        <CartPage
          items={bagItems}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemoveItem}
          onNavigate={navigate}
        />
      ) : route === '/checkout' ? (
        <CheckoutPage
          items={bagItems}
          onCompleteOrder={handleCompleteOrder}
          onNavigate={navigate}
        />
      ) : route === '/confirmation' ? (
        <ConfirmationPage order={lastOrder} onNavigate={navigate} />
      ) : route === '/about' ? (
        <AboutPage onNavigate={navigate} />
      ) : route === '/contact' ? (
        <ContactPage />
      ) : (
        <>
          {/* ACT 1: MONUMENTAL LAYERED HERO (RESTORED "ZERO COMPROMISE." HOVER LIGHT-UP) */}
          <section
            id="hero-stage"
            className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden px-5 pt-22 pb-6 md:px-14 lg:h-screen lg:pt-24 lg:pb-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-[120px] md:left-[64%]"
              style={{ background: 'radial-gradient(circle, #D99B26 0%, #6B4226 42%, transparent 72%)' }}
            />

            <div
              aria-hidden="true"
              className="hero-bg-word pointer-events-none absolute inset-x-0 top-1/2 z-10 -translate-y-1/2 select-none text-center font-display text-[20vw] italic font-semibold leading-none tracking-[-0.02em] text-[#F5EFE6]/[0.055] whitespace-nowrap"
            >
              Terra Roast
            </div>

            <div className="relative mx-auto my-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="hero-foreground relative z-30 lg:col-span-6">
                <p className="hero-eyebrow mb-4 font-mono-spec text-[11px] tracking-[0.22em] text-[#D99B26] uppercase">
                  Small-Batch Single Origin • Ethiopia Yirgacheffe
                </p>
                <h1 className="font-display text-[clamp(3.9rem,7.4vw,6.9rem)] font-semibold leading-[0.91] tracking-[-0.025em]">
                  <span className="hero-title-1 block overflow-hidden text-[#F5EFE6]">Bold Origin.</span>
                  <span className="hero-title-2 text-outline-gold block overflow-hidden italic font-normal">
                    Zero Compromise.
                  </span>
                </h1>
                <p className="hero-copy-reveal mt-6 max-w-md text-sm leading-relaxed text-[#B8AFA4] md:text-[15.5px]">
                  High-altitude washed heirloom beans roasted in micro-batches for luminous blood-orange acidity, dark cacao depth, and velvet crema.
                </p>
                <div className="hero-copy-reveal mt-8 flex flex-wrap items-center gap-6">
                  <button
                    type="button"
                    onClick={() => navigate('/collection')}
                    {...magnetic}
                    className="btn-fill-slide group inline-flex items-center gap-3 px-8 py-4 font-mono-spec text-[11px] font-medium tracking-[0.18em] uppercase"
                  >
                    <span className="inline-flex items-center gap-3">
                      Explore Collection
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </button>
                  <a
                    href="#pour-transition"
                    className="nav-link-underline inline-flex items-center gap-2 font-mono-spec text-[11px] tracking-[0.18em] text-[#F5EFE6] uppercase"
                  >
                    The Pour <ArrowDown className="h-3.5 w-3.5 text-[#D99B26]" />
                  </a>
                </div>
              </div>

              <div className="hero-bag-wrap relative z-20 flex items-center justify-center lg:col-span-6">
                <img src="/assets/orange-peel.png" alt="Dried blood orange tasting note" className="hero-ing ing-orange pointer-events-none absolute -top-6 right-4 z-10 w-24 opacity-95 drop-shadow-[0_18px_28px_rgba(0,0,0,0.75)] md:w-36" />
                <img src="/assets/bean-1.png" alt="Single dark-roasted Arabica bean" className="hero-ing ing-bean-1 pointer-events-none absolute top-10 left-4 z-30 w-12 -rotate-12 drop-shadow-[0_14px_20px_rgba(0,0,0,0.85)] md:left-10 md:w-16" />
                <img src="/assets/bag-ethiopia-cutout.png" alt="TERRA ROAST CO. Ethiopia Yirgacheffe Specialty Coffee Bag" className="hero-bag-img relative z-20 w-[260px] -rotate-3 select-none drop-shadow-[0_42px_65px_rgba(0,0,0,0.9)] sm:w-[320px] md:w-[360px] lg:w-[400px]" />
                <img src="/assets/bean-2.png" alt="Roasted coffee beans" className="hero-ing ing-bean-2 pointer-events-none absolute right-2 bottom-6 z-30 w-20 rotate-12 drop-shadow-[0_18px_26px_rgba(0,0,0,0.85)] md:right-8 md:w-28" />
                <img src="/assets/cacao-nib.png" alt="Raw dark cacao nibs" className="hero-ing ing-cacao pointer-events-none absolute bottom-2 left-2 z-10 w-20 opacity-90 drop-shadow-[0_16px_24px_rgba(0,0,0,0.8)] md:left-8 md:w-28" />
              </div>
            </div>

            <div className="relative z-30 mx-auto mt-8 flex w-full max-w-[1440px] flex-col justify-between gap-4 border-t border-[#F5EFE6]/10 pt-5 font-mono-spec text-[11px] tracking-[0.18em] text-[#8F857A] uppercase sm:flex-row sm:items-center">
              <div>Elevation 2,100m • Roasted to Order</div>
              <div className="flex flex-wrap gap-6 text-[#D99B26]">
                <span>01 Blood Orange</span>
                <span>02 Jasmine</span>
                <span>03 Dark Cacao</span>
              </div>
            </div>
          </section>

          {/* ACT 2: CINEMATIC POUR */}
          <section id="pour-transition" className="relative mx-auto max-w-[1440px] overflow-hidden px-5 py-24 md:px-14 md:py-36">
            <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="font-mono-spec text-[11px] tracking-[0.22em] text-[#D99B26] uppercase">01 — Extraction Craft</p>
                <h2 className="pour-heading mt-2 overflow-hidden font-display text-5xl font-semibold leading-[0.95] tracking-[-0.02em] md:text-7xl">
                  The Pour &amp; <span className="italic font-normal text-[#D99B26]">Velvet Crema</span>
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-[#A69C91]">
                Calibrated for 9-bar pressure and 93°C clarity—unlocking dense tiger-stripe crema without burnt bitterness.
              </p>
            </div>

            <div className="pour-reveal-frame relative overflow-hidden border border-[#F5EFE6]/10 bg-[#14110F]">
              <img src="/assets/macro-pour-splash.png" alt="High-speed macro espresso pour" className="h-[46vh] w-full object-cover md:h-[68vh]" />
              <div className="absolute right-4 bottom-4 border border-[#F5EFE6]/15 bg-[#0E0B0A]/80 px-4 py-2 font-mono-spec text-[10px] tracking-[0.2em] text-[#D99B26] uppercase backdrop-blur-sm">
                1/4000s Macro • 28s Extraction
              </div>
            </div>

            <div className="mt-8 overflow-hidden border-y border-[#F5EFE6]/10 py-4">
              <div className="pour-kinetic-left font-display text-3xl italic font-medium tracking-[0.06em] text-[#F5EFE6]/85 whitespace-nowrap md:text-4xl">
                93°C Clarity &nbsp;•&nbsp; 9 Bar Extraction &nbsp;•&nbsp; 18g Dose / 36g Yield &nbsp;•&nbsp; Zero Bitterness
              </div>
              <div className="pour-kinetic-right mt-1 font-mono-spec text-xs tracking-[0.22em] text-[#D99B26]/80 uppercase whitespace-nowrap md:text-sm">
                SMALL-BATCH CAST-IRON DRUM ROAST &nbsp;•&nbsp; NITROGEN-FLUSHED FRESHNESS &nbsp;•&nbsp; DIRECT TRADE
              </div>
            </div>
          </section>

          {/* ACT 3: INTERACTIVE THREE-ORIGIN SHOWCASE + UPGRADED GRIND SELECTOR */}
          <section id="origins" className="relative overflow-hidden border-t border-[#F5EFE6]/10 py-24 md:py-36">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-[680px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-[140px] transition-colors duration-700"
              style={{ background: `radial-gradient(circle, ${activeOrigin.accent} 0%, transparent 70%)` }}
            />

            <div className="relative mx-auto max-w-[1440px] px-5 md:px-14">
              <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div>
                  <p className="font-mono-spec text-[11px] tracking-[0.22em] text-[#D99B26] uppercase">02 — Single-Origin Collection</p>
                  <h2 className="origins-heading mt-2 overflow-hidden font-display text-5xl font-semibold leading-[0.95] tracking-[-0.02em] md:text-7xl">
                    Three Distinct <span className="italic font-normal text-[#D99B26]">Terroirs</span>
                  </h2>
                </div>

                <div className="flex flex-wrap gap-2">
                  {ORIGINS.map((origin, idx) => {
                    const isActive = idx === activeOriginIdx;
                    return (
                      <button
                        key={origin.id}
                        type="button"
                        onClick={() => setActiveOriginIdx(idx)}
                        className={`border px-4 py-2.5 font-mono-spec text-[11px] tracking-[0.16em] uppercase transition-all duration-300 ${
                          isActive
                            ? 'border-transparent text-[#0E0B0A] font-medium'
                            : 'border-[#F5EFE6]/15 text-[#A69C91] hover:border-[#F5EFE6]/45 hover:text-[#F5EFE6]'
                        }`}
                        style={isActive ? { backgroundColor: origin.accent } : undefined}
                      >
                        {origin.number} {origin.name.split(' ')[0]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
                <div
                  ref={bagStageRef}
                  onMouseMove={handleStageTilt}
                  onMouseLeave={() => setBagTilt({ rx: 0, ry: 0 })}
                  className="group relative flex min-h-[420px] items-center justify-center border border-[#F5EFE6]/10 bg-[#14110F]/75 p-8 transition-colors duration-500 hover:border-[#D99B26]/40 lg:col-span-5 lg:min-h-[560px]"
                  style={{ perspective: '900px' }}
                >
                  <span className="pointer-events-none absolute top-5 left-5 font-display text-7xl italic font-semibold text-[#F5EFE6]/[0.06]">
                    {activeOrigin.number}
                  </span>
                  <img
                    key={activeOrigin.id}
                    src={activeOrigin.image}
                    alt={activeOrigin.name}
                    className="origin-bag-active relative z-10 h-[340px] w-auto object-contain drop-shadow-[0_36px_52px_rgba(0,0,0,0.88)] transition-transform duration-300 ease-out lg:h-[420px]"
                    style={{
                      transform: `rotateX(${bagTilt.rx}deg) rotateY(${bagTilt.ry}deg) translateY(${bagTilt.rx !== 0 ? -8 : 0}px) scale(${bagTilt.rx !== 0 ? 1.04 : 1})`,
                    }}
                  />
                  <div className="absolute right-5 bottom-5 text-right font-mono-spec text-[11px] tracking-[0.16em] text-[#A69C91] uppercase">
                    <div>{activeOrigin.weight}</div>
                    <div style={{ color: activeOrigin.accent }}>{activeOrigin.roastLevel} Roast</div>
                  </div>
                </div>

                <div className="space-y-6 lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-3 font-mono-spec text-[11px] tracking-[0.18em] uppercase" style={{ color: activeOrigin.accent }}>
                    <span>{activeOrigin.region}</span>
                    <span>•</span>
                    <span>{activeOrigin.elevation}</span>
                    <span>•</span>
                    <span>{activeOrigin.process}</span>
                  </div>

                  <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <h3 className="font-display text-4xl font-semibold tracking-[-0.02em] md:text-6xl">
                      {activeOrigin.name}
                    </h3>
                    <span className="font-display text-4xl italic font-medium text-[#F5EFE6]">
                      ${activeOrigin.price}
                    </span>
                  </div>

                  <p className="max-w-xl text-sm leading-relaxed text-[#B8AFA4] md:text-[15.5px]">
                    {activeOrigin.description}
                  </p>

                  <div className="grid grid-cols-2 gap-x-8 gap-y-3 border-y border-[#F5EFE6]/10 py-5">
                    {(Object.entries(activeOrigin.metrics) as [string, number][]).map(([label, val]) => (
                      <div key={label}>
                        <div className="mb-1 flex justify-between font-mono-spec text-[10.5px] tracking-[0.18em] uppercase">
                          <span className="text-[#A69C91]">{label}</span>
                          <span className="text-[#F5EFE6]">{val}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-[#F5EFE6]/10">
                          <div className="h-full transition-all duration-500 ease-out" style={{ width: `${val}%`, backgroundColor: activeOrigin.accent }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* UPGRADED GRIND SELECTOR WITH TEXTURE VISUAL & BREW RECIPE */}
                  <GrindSelector selected={selectedGrind} onChange={setSelectedGrind} accent={activeOrigin.accent} />

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <button
                      type="button"
                      onClick={() => handleAddToBag(activeOrigin, selectedGrind)}
                      {...magnetic}
                      className="btn-fill-slide group inline-flex flex-1 items-center justify-center gap-3 px-8 py-4 font-mono-spec text-[11px] font-medium tracking-[0.18em] uppercase"
                    >
                      <span className="inline-flex items-center gap-3">
                        Add {selectedGrind} — ${activeOrigin.price}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${activeOrigin.id}`)}
                      className="border border-[#F5EFE6]/20 px-6 py-4 font-mono-spec text-[11px] tracking-[0.16em] text-[#F5EFE6] uppercase transition-colors hover:border-[#D99B26] hover:text-[#D99B26]"
                    >
                      Full Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ACT 4: BEAN-TO-CUP CRAFT */}
          <section id="craft" className="border-t border-[#F5EFE6]/10 py-24 md:py-36">
            <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-14 px-5 md:px-14 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="font-mono-spec text-[11px] tracking-[0.22em] text-[#D99B26] uppercase">03 — Bean-to-Cup Craft</p>
                <h2 className="mt-2 font-display text-5xl font-semibold leading-[0.96] tracking-[-0.02em] md:text-6xl">
                  Obsessive From <span className="italic font-normal text-[#D99B26]">Highland Soil</span> to Cup.
                </h2>

                <div className="mt-10 space-y-6">
                  {[
                    { num: '01', title: 'Direct-Trade Micro-Lots', body: 'We pay 3× commodity minimums directly to smallholder washing stations in Gedeb, Huila, and Antigua.' },
                    { num: '02', title: 'Cast-Iron Drum Roasting', body: 'Roasted in 15kg batches with real-time bean-temperature telemetry to preserve delicate floral aromatics.' },
                    { num: '03', title: 'Sealed Within 120 Minutes', body: 'Nitrogen-flushed matte pouches lock in peak degassing aromatics before leaving our roastery every Tuesday.' },
                  ].map((step) => (
                    <div key={step.num} className="craft-step group flex gap-5 border-t border-[#F5EFE6]/10 pt-6 transition-colors duration-300 hover:border-[#D99B26]/50">
                      <span className="font-mono-spec text-sm font-medium text-[#D99B26] transition-transform duration-300 group-hover:translate-x-1">{step.num}</span>
                      <div>
                        <h3 className="font-display text-2xl font-semibold tracking-[-0.01em]">{step.title}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#A69C91]">{step.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="craft-curtain relative overflow-hidden border border-[#F5EFE6]/10 lg:col-span-7">
                <img src="/assets/hero-bag-stage.png" alt="TERRA ROAST CO. studio craft packaging" className="craft-parallax-img h-[420px] w-full object-cover md:h-[580px]" />
                <blockquote className="border-t border-[#F5EFE6]/10 bg-[#14110F] p-6 md:p-8">
                  <p className="font-display text-2xl italic leading-snug text-[#F5EFE6] md:text-3xl">
                    “Great coffee should taste like the mountain it grew on—never like the roaster that burned it.”
                  </p>
                  <footer className="mt-3 font-mono-spec text-[11px] tracking-[0.2em] text-[#D99B26] uppercase">
                    — Head Roaster, Terra Roast Co.
                  </footer>
                </blockquote>
              </div>
            </div>
          </section>

          {/* ACT 5: MONDAY MICRO-LOT DROP */}
          <section id="club" className="bg-[#F5EFE6] text-[#0E0B0A]">
            <div className="overflow-hidden border-y border-[#0E0B0A]/15 py-3.5">
              <div className="animate-marquee font-mono-spec text-xs font-medium tracking-[0.22em] uppercase">
                {Array.from({ length: 8 }).map((_, i) => (
                  <span key={i} className="mx-6">ROASTED MONDAYS • SHIPPED TUESDAYS • 200 BAGS PER MICRO-LOT •</span>
                ))}
              </div>
            </div>

            <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-5 py-20 md:px-14 md:py-28 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="font-mono-spec text-[11px] font-medium tracking-[0.22em] text-[#9C5A3C] uppercase">04 — Limited Release Club</p>
                <h2 className="club-heading mt-2 overflow-hidden font-display text-5xl font-semibold leading-[0.94] tracking-[-0.025em] md:text-7xl">
                  Join The Monday <span className="italic font-normal text-[#9C5A3C]">Micro-Lot Drop.</span>
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#4A403A] md:text-[15.5px]">
                  Get early access to rare experimental harvests before they sell out—plus brewing recipes dialed in for every roast.
                </p>
              </div>

              <div className="lg:col-span-5">
                {dropReserved ? (
                  <div className="flex items-center gap-3 border border-[#0E0B0A]/20 bg-[#EAE3D9] p-6">
                    <Check className="h-5 w-5 text-[#9C5A3C]" />
                    <div>
                      <p className="font-display text-2xl font-semibold">You’re on the Monday Drop list.</p>
                      <p className="text-xs text-[#4A403A]">Demo confirmation — no email was transmitted.</p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleDropSubmit} className="flex flex-col gap-3 sm:flex-row">
                    <input
                      type="email"
                      required
                      value={dropEmail}
                      onChange={(e) => setDropEmail(e.target.value)}
                      placeholder="Enter your email address"
                      className="flex-1 border border-[#0E0B0A]/25 bg-white px-4 py-4 text-sm text-[#0E0B0A] placeholder:text-[#7A6F67] focus:border-[#0E0B0A] focus:outline-none"
                    />
                    <button
                      type="submit"
                      {...magnetic}
                      className="bg-[#0E0B0A] px-7 py-4 font-mono-spec text-[11px] font-medium tracking-[0.18em] text-[#F5EFE6] uppercase transition-colors hover:bg-[#9C5A3C]"
                    >
                      Reserve Spot
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>
        </>
      )}

      {/* ARCHITECTURAL FOOTER (ALL LINKS WORKING) */}
      <footer id="site-footer" className="border-t border-[#F5EFE6]/10 bg-[#0B0908] pt-20 pb-10 text-[#A69C91]">
        <div className="mx-auto max-w-[1440px] px-5 md:px-14">
          <div className="grid grid-cols-2 gap-10 pb-16 md:grid-cols-4">
            <div className="footer-col">
              <h4 className="mb-4 font-mono-spec text-[11px] tracking-[0.22em] text-[#D99B26] uppercase">Origins</h4>
              <ul className="space-y-2.5 text-sm">
                <li><button type="button" onClick={() => navigate('/product/ethiopia')} className="hover:text-[#F5EFE6] transition-colors">Ethiopia Yirgacheffe</button></li>
                <li><button type="button" onClick={() => navigate('/product/colombia')} className="hover:text-[#F5EFE6] transition-colors">Colombia Pink Bourbon</button></li>
                <li><button type="button" onClick={() => navigate('/product/guatemala')} className="hover:text-[#F5EFE6] transition-colors">Guatemala Antigua</button></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4 className="mb-4 font-mono-spec text-[11px] tracking-[0.22em] text-[#D99B26] uppercase">Shop &amp; Story</h4>
              <ul className="space-y-2.5 text-sm">
                <li><button type="button" onClick={() => navigate('/collection')} className="hover:text-[#F5EFE6] transition-colors">Full Collection</button></li>
                <li><button type="button" onClick={() => navigate('/about')} className="hover:text-[#F5EFE6] transition-colors">About Our Craft</button></li>
                <li><button type="button" onClick={() => navigate('/cart')} className="hover:text-[#F5EFE6] transition-colors">Shopping Cart</button></li>
                <li><button type="button" onClick={() => navigate('/contact')} className="hover:text-[#F5EFE6] transition-colors">Contact Roastery</button></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4 className="mb-4 font-mono-spec text-[11px] tracking-[0.22em] text-[#D99B26] uppercase">Roastery</h4>
              <p className="text-sm leading-relaxed">
                412 Obsidian Way<br />
                Portland, OR 97209<br />
                Mon–Sat: 7am – 4pm
              </p>
            </div>
            <div className="footer-col">
              <h4 className="mb-4 font-mono-spec text-[11px] tracking-[0.22em] text-[#D99B26] uppercase">Scale Flow Demo</h4>
              <p className="text-sm leading-relaxed">
                Isolated specialty coffee storefront engineered with React 19, Vite, Tailwind v4, GSAP SplitText &amp; Lenis.
              </p>
            </div>
          </div>

          <div className="overflow-hidden border-t border-[#F5EFE6]/10 pt-8 text-center">
            <div className="footer-watermark select-none font-display text-[12vw] italic font-semibold leading-none tracking-[-0.02em] text-[#F5EFE6]/[0.07]">
              Terra Roast Co.
            </div>
            <div className="mt-4 flex flex-col justify-between gap-2 font-mono-spec text-[10.5px] tracking-[0.16em] text-[#6E655E] uppercase sm:flex-row">
              <span>© 2026 Terra Roast Co. All Rights Reserved.</span>
              <span>Crafted by Scale Flow Website Studio</span>
            </div>
          </div>
        </div>
      </footer>

      <BagDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        items={bagItems}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
        onNavigate={navigate}
      />
    </div>
  );
}
