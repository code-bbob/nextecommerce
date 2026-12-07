"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigationProgress } from "@/hooks/useNavigationProgress";
import Link from "next/link";
import Image from "next/image";
import {
  Search, ShoppingBag, ShoppingCart, X, Menu, User, ChevronRight, ChevronDown, MapPin,
  Laptop, Smartphone, Keyboard, Headphones, Monitor, Watch, Cable, Gamepad2, Printer, ShieldCheck, Cpu,
  ArrowRight, Tag, Store, Newspaper,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import CartSidebar from "@/components/cartSidebar";
import { logout } from "@/redux/accessSlice";
import customFetch from "@/utils/customFetch";
import publicFetch from "@/utils/publicFetch";
import { getCDNImageUrl } from "@/utils/imageUtils";
import { toSlug } from "@/utils/slugify";
import { SiInstagram, SiFacebook, SiTiktok } from "react-icons/si";

const NAV_CATEGORIES = [
  "laptop",
  "smartphone",
  "keyboard",
  "headphone",
  "monitor",
  "smartwatch",
  "accessories",
  "gadgets",
  "printer",
  "security"
];

// Icon and picture for each category: the icon sits in the category bar, the picture in its mega menu.
const CAT_META = {
  laptop: { icon: Laptop, image: "/images/laptop.webp", title: "Laptops" },
  smartphone: { icon: Smartphone, image: "/images/smartphone.jpg", title: "Smartphones" },
  keyboard: { icon: Keyboard, image: "/images/keyboard.webp", title: "Keyboards" },
  headphone: { icon: Headphones, image: "/images/headphone.webp", title: "Headphones" },
  monitor: { icon: Monitor, image: "/images/monitor.webp", title: "Monitors" },
  smartwatch: { icon: Watch, image: "/images/smartwatch.jpg", title: "Smartwatches" },
  accessories: { icon: Cable, image: "/images/accessories.jpg", title: "Accessories" },
  gadgets: { icon: Gamepad2, image: "/images/gadget.jpg", title: "Gadgets" },
  printer: { icon: Printer, image: "/images/printer.webp", title: "Printers" },
  security: { icon: ShieldCheck, image: "", title: "Security" },
};

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function BlackNavBar({ color = "black" }) {
  const router = useNavigationProgress();
  const dispatch = useDispatch();

  const isLoggedIn = useSelector((s) => s.access.isAuthenticated);
  const cartItems = useSelector((s) => s.cart.items);
  const cartCount = cartItems.reduce((acc, it) => acc + it.quantity, 0);

  const [hasHydrated, setHasHydrated] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [activeCategory, setActiveCategory] = useState(null);
  const [compact, setCompact] = useState(false);
  const [allOpen, setAllOpen] = useState(false);
  const [preFetchedCategories, setPreFetchedCategories] = useState({});

  const debouncedQuery = useDebounce(query, 400);

  // The cart lives in local storage, so its count waits for hydration to match the server render.
  const itemCount = hasHydrated ? cartCount : 0;

  useEffect(() => {
    setHasHydrated(true);
    setMounted(true);
  }, []);

  // Past the first screen the notice bar tucks away and the header slims down.
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setCompact(window.scrollY > 120));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Warm the Store route so first click feels instant.
  useEffect(() => {
    router.prefetch?.("/store");
  }, [router]);

  // Pre-fetch category data on mount (for mega menu)
  useEffect(() => {
    let isCancelled = false;
    async function fetchCategories() {
      try {
        const res = await customFetch("shop/api/navcat/");
        const data = res.ok ? await res.json() : [];
        
        const dataMap = {};
        
        // Parse the response and organize by category
        data.forEach((categoryObj) => {
          Object.entries(categoryObj).forEach(([categoryName, items]) => {
            if (NAV_CATEGORIES.includes(categoryName.toLowerCase())) {
              dataMap[categoryName.toLowerCase()] = items;
            }
          });
        });
        
        if (!isCancelled) setPreFetchedCategories(dataMap);
      } catch (error) {
        if (!isCancelled) setPreFetchedCategories({});
      }
    }
    fetchCategories();
    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    async function fetchSuggestions() {
      if (!debouncedQuery.trim()) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }
      setIsLoading(true);
      try {
        router.prefetch(`/search?q=${encodeURIComponent(debouncedQuery)}`);
        const res = await publicFetch(
          `shop/api/navsearch/?search=${encodeURIComponent(debouncedQuery)}`
        );
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data);
          setShowSuggestions(true);
        } else {
          setSuggestions([]);
          setShowSuggestions(false);
        }
      } catch (e) {
        setSuggestions([]);
        setShowSuggestions(false);
      } finally {
        setIsLoading(false);
      }
    }
    fetchSuggestions();
  }, [debouncedQuery]);

  useEffect(() => {
    if (!mounted) return;
    const prev = document.body.style.overflow;
    const htmlPrev = document.documentElement.style.overflow;
    if (isSidePanelOpen || searchOpen) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      document.body.style.touchAction = "none";
      document.body.style.height = "100vh";
    }
    return () => {
      document.documentElement.style.overflow = htmlPrev;
      document.body.style.overflow = prev;
      document.body.style.touchAction = "auto";
      document.body.style.height = "auto";
    };
  }, [mounted, isSidePanelOpen, searchOpen]);

  useEffect(() => {
    const onDocClick = () => setShowSuggestions(false);
    if (showSuggestions) document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [showSuggestions]);

  const handleLogout = () => {
    dispatch(logout());
    router.push("/auth/login");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchOpen(false);
    setShowSuggestions(false);
    const q = query.trim();
    if (q) {
      router.push(`/search?q=${encodeURIComponent(q)}`);
      setQuery("");
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (id) => {
    router.push(`/product/${id}`);
    setQuery("");
    setSuggestions([]);
    setShowSuggestions(false);
    setSearchOpen(false);
  };


  const formatRs = (n) => Number(n || 0).toLocaleString();
  const cx = (...parts) => parts.filter(Boolean).join(" ");

  // Shared class strings for the header
  const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2 focus-visible:rounded-lg";
  const onBlackFocus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focusblack focus-visible:-outline-offset-[3px]";
  const fade = "transition-colors duration-150 ease-nav motion-reduce:transition-none";
  const inner = "w-full max-w-[1600px] mx-auto px-12 max-[1440px]:px-8 max-md:px-2";
  const iconBtn = cx("inline-grid place-items-center w-11 h-11 rounded-full hover:bg-dt-paper2 active:translate-y-px", fade, focusRing);
  const pill = cx("inline-flex items-center justify-center min-h-11 px-5 rounded-full border border-dt-ink text-[0.9375rem] font-semibold hover:bg-dt-paper2 active:translate-y-px", fade, focusRing);
  const pillSolid = cx(pill, "bg-dt-ink text-dt-paper hover:!bg-dt-ink2");
  const textLink = cx("inline-flex items-center gap-2 min-h-11 px-3 rounded-full text-base font-medium hover:bg-dt-paper2", fade, focusRing);

  const suggestionRow = (item, large = false) => (
    <>
      <span className={cx("relative flex-none overflow-hidden rounded-lg bg-dt-paper2", large ? "w-16 h-16" : "w-12 h-12")}>
        <Image src={getCDNImageUrl(item.image)} alt="" fill sizes={large ? "64px" : "48px"} className="object-contain p-1 mix-blend-multiply" />
      </span>
      <span className="flex flex-col gap-0.5 min-w-0 flex-1">
        <span className="truncate text-[0.9375rem]">{item.name}</span>
        <span className="flex gap-3 text-dt-sm font-semibold tabular-nums">
          <span>Rs {formatRs(item.price)}</span>
          {item.before_deal_price && <s className="text-dt-muted font-normal">Rs {formatRs(item.before_deal_price)}</s>}
        </span>
      </span>
    </>
  );
  const suggestionBtn = cx("flex items-center gap-3 w-full px-3 py-2 rounded-[10px] text-left hover:bg-dt-paper2", fade, focusRing);

  const renderSuggestions = () => {
    if (!showSuggestions || suggestions.length === 0) return null;
    return (
      <div
        className="absolute top-[calc(100%+8px)] inset-x-0 z-50 max-h-[70vh] overflow-y-auto p-2 border border-dt-rule rounded-2xl bg-dt-white shadow-dt-nav"
        role="listbox"
        aria-label="Search suggestions"
      >
        {suggestions.map((item) => (
          <button type="button" key={item.id} className={suggestionBtn} onClick={() => handleSuggestionClick(item.id)}>
            {suggestionRow(item)}
          </button>
        ))}
      </div>
    );
  };

  const chunk = (arr, size) =>
    Array.from({ length: Math.ceil(arr.length / size) }, (v, i) =>
      arr.slice(i * size, i * size + size)
    );

  const label = (cat) => cat.charAt(0).toUpperCase() + cat.slice(1);

  // The sheet that drops under the category band (brand menu and All Categories share it)
  const sheet =
    "pointer-events-auto absolute top-[calc(100%-8px)] inset-x-0 z-40 mx-auto w-[min(1504px,calc(100%-96px))] max-[1440px]:w-[calc(100%-64px)] max-h-[calc(100vh-220px)] overflow-y-auto border border-dt-rule rounded-3xl bg-dt-white text-dt-ink shadow-dt-nav animate-nav-drop motion-reduce:animate-none";

  const renderMegaMenu = () => {
    if (!activeCategory) return null;
    const data = preFetchedCategories[activeCategory];
    const meta = CAT_META[activeCategory];
    const title = meta?.title || label(activeCategory);
    return (
      <div className={sheet} onClick={() => setActiveCategory(null)}>
        <div className="grid grid-cols-[minmax(0,1fr)_280px] gap-12 px-10 pt-8 pb-10">
          <div>
            {data && data.length ? (
              <div className="grid grid-cols-4 gap-x-10 gap-y-8">
                {data.map((brandObj, idx) => {
                  const items = brandObj.series?.length > 0 ? brandObj.series : brandObj.subcategories;
                  const hasManyItems = items && items.length > 10;
                  const itemChunks = hasManyItems ? chunk(items, Math.ceil(items.length / 2)) : [items];

                  return (
                    <div key={idx} className={hasManyItems ? "col-span-2" : undefined}>
                      <Link
                        href={`/${toSlug(activeCategory)}/${toSlug(brandObj.brand)}`}
                        className={cx("inline-flex items-center min-h-9 mb-2 pb-2 border-b-2 border-dt-orange text-[0.9375rem] font-semibold", focusRing)}
                      >
                        {brandObj.brand}
                      </Link>
                      {items && items.length > 0 ? (
                        <div className="grid grid-cols-[repeat(auto-fit,minmax(0,1fr))] gap-x-6">
                          {itemChunks.map((chunkItems, chunkIndex) => (
                            <ul key={chunkIndex} className="m-0 p-0 list-none">
                              {chunkItems.map((item) => (
                                <li key={item.id}>
                                  <Link
                                    href={`/${toSlug(activeCategory)}/${toSlug(brandObj.brand)}/${toSlug(item.name)}`}
                                    className={cx("block py-1 text-dt-ink2 text-dt-sm leading-[1.4] hover:text-dt-ink hover:underline hover:underline-offset-[0.2em]", fade, focusRing)}
                                  >
                                    {item.name}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          ))}
                        </div>
                      ) : (
                        <p className="m-0 text-dt-muted text-dt-sm">No items available</p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="m-0 text-dt-muted text-dt-sm">No data found</p>
            )}
          </div>
          <aside className="flex flex-col items-start gap-4 pl-10 border-l border-dt-rule">
            {meta?.image && (
              <span className="relative block w-full aspect-[4/3] overflow-hidden isolate rounded-2xl bg-dt-paper2">
                <Image src={meta.image} alt="" fill sizes="300px" className="object-cover mix-blend-multiply" />
              </span>
            )}
            <p className="m-0 text-xl font-semibold tracking-[-0.01em]">{title}</p>
            <Link href={`/${toSlug(activeCategory)}`} className={pillSolid}>
              Shop all {title.toLowerCase()}
            </Link>
          </aside>
        </div>
      </div>
    );
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setShowSuggestions(false);
  };

  const storeLinks = [
    { label: "Kathmandu", href: "https://maps.google.com/?q=Digitech+Enterprises+Kathmandu+Nepal" },
    { label: "Pokhara", href: "https://maps.google.com/?q=Digitech+Enterprises+Pokhara+Nepal" },
  ];
  const socials = [
    { label: "Instagram", href: "https://www.instagram.com/digitech_nepal", Icon: SiInstagram },
    { label: "Facebook", href: "https://www.facebook.com/digitech.nepal", Icon: SiFacebook },
    { label: "TikTok", href: "https://www.tiktok.com/@digitech_nepal", Icon: SiTiktok },
  ];

  return (
    <>
      {/* Mobile search sheet */}
      {searchOpen && createPortal(
        <div className="fixed inset-0 z-[1000] text-dt-ink">
          <div className="absolute inset-0 bg-dt-veil animate-nav-fade motion-reduce:animate-none" onClick={closeSearch} />
          <div
            className="absolute inset-x-0 top-0 flex flex-col max-h-[80vh] bg-dt-paper rounded-b-[20px] shadow-dt-nav animate-nav-drop motion-reduce:animate-none"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Search products"
          >
            <form onSubmit={handleSearch} className="flex items-center gap-2 mx-4 my-3 pl-4 pr-1 h-[52px] border border-dt-ink rounded-full">
              <Search size={20} aria-hidden="true" className="flex-none text-dt-muted" />
              <input
                type="text"
                inputMode="search"
                enterKeyHint="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for products, brands…"
                aria-label="Search products"
                className="flex-1 min-w-0 h-full border-0 bg-transparent text-base text-dt-ink outline-none placeholder:text-dt-muted"
                onFocus={() => setShowSuggestions(true)}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSearch(e);
                  }
                  if (e.key === "Escape") closeSearch();
                }}
              />
              {query && (
                <button
                  type="button"
                  className={cx(iconBtn, "!w-9 !h-9")}
                  onClick={() => {
                    setQuery("");
                    setSuggestions([]);
                  }}
                  aria-label="Clear search"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              )}
              <button type="button" className={cx("flex-none inline-flex items-center min-h-11 px-3 text-[0.9375rem] font-semibold rounded-full", focusRing)} onClick={closeSearch}>
                Cancel
              </button>
            </form>

            <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-5 border-t border-dt-rule">
              {isLoading && <p className="py-8 px-2 m-0 text-center text-dt-ink2">Searching…</p>}

              {!isLoading && showSuggestions && suggestions.length > 0 && (
                <>
                  <p className="mt-4 mx-1 mb-2 text-dt-muted text-dt-xs">
                    {suggestions.length} result{suggestions.length !== 1 ? "s" : ""}
                  </p>
                  <ul className="m-0 p-0 list-none [&>li+li]:border-t [&>li+li]:border-dt-rule">
                    {suggestions.map((item) => (
                      <li key={item.id}>
                        <button type="button" className={suggestionBtn} onClick={() => handleSuggestionClick(item.id)}>
                          {suggestionRow(item, true)}
                          <ChevronRight size={16} aria-hidden="true" className="flex-none text-dt-muted" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {!isLoading && showSuggestions && query.trim() && suggestions.length === 0 && (
                <div className="py-8 px-2 text-center text-dt-ink2 text-[0.9375rem]">
                  <p className="m-0 mb-2 text-dt-ink text-lg font-semibold">No products found</p>
                  <p className="m-0 mx-auto max-w-[34ch]">
                    Nothing matches “{query}”. Check the spelling, try another word, or browse by category.
                  </p>
                </div>
              )}

              {!isLoading && !query.trim() && (
                <div className="py-8 px-2 text-center text-dt-ink2 text-[0.9375rem]">
                  <p className="m-0 mb-2 text-dt-ink text-lg font-semibold">Start searching</p>
                  <p className="m-0 mx-auto max-w-[34ch]">Find your favorite products easily.</p>
                  <div className="flex justify-center gap-2 mt-5">
                    <Link href="/store" className={pillSolid} onClick={closeSearch}>Browse store</Link>
                    <Link href="/deals" className={pill} onClick={closeSearch}>View deals</Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      <header
        className={cx(
          "fixed inset-x-0 top-0 z-40 text-dt-ink transition-transform [transition-duration:240ms] ease-nav motion-reduce:transition-none",
          // past the first screen the notice bar tucks away
          compact && "md:-translate-y-11"
        )}
      >
        {/* Notice bar */}
        <div className="h-11 bg-dt-black text-dt-onblack text-dt-sm max-md:hidden">
          <div className={cx(inner, "flex items-center justify-between gap-6 h-full")}>
            <p className="m-0 flex items-center gap-3 min-w-0 whitespace-nowrap">
              <Tag size={16} aria-hidden="true" className="flex-none text-dt-orange" />
              <span className="overflow-hidden text-ellipsis">
                New Year Sale is now live. Use code <strong className="font-bold">“NewYear”</strong> for 20% off!
              </span>
            </p>
            <div className="flex items-center gap-5 pl-5 border-l border-dt-blackrule">
              <div className="flex gap-4 max-[1280px]:hidden">
                {storeLinks.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cx("inline-flex items-center gap-1 min-h-8 rounded-md text-dt-onblack hover:text-dt-orange", fade, onBlackFocus)}
                  >
                    <MapPin size={14} aria-hidden="true" className="text-dt-orange" />
                    {s.label}
                  </a>
                ))}
              </div>
              <div className="flex gap-1">
                {socials.map(({ label: name, href, Icon }) => (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={name}
                    className={cx("inline-grid place-items-center w-8 h-8 rounded-md text-dt-onblackmuted hover:text-dt-orange", fade, onBlackFocus)}
                  >
                    <Icon size={15} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main bar */}
        {/* One floating card holds both rows (desktop): its surface sits behind the main row and the category band */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[56px] h-[134px] pointer-events-none max-md:hidden"
        >
          <div className={cx(inner, "h-full")}>
            <div className="pointer-events-auto h-full -mx-2.5 rounded-[36px] bg-[oklch(99.6%_0.002_250/0.88)] backdrop-blur-xl shadow-dt-nav ring-1 ring-[oklch(17.5%_0.01_255/0.06)]" />
          </div>
        </div>

        {/* Main bar: the card's first row on desktop; on phones a capsule of its own */}
        <div className="relative z-10 h-[84px] pt-3 pointer-events-none max-md:h-[72px] max-md:pt-2 max-md:pb-2">
          <div className={cx(inner, "h-full")}>
            <div
              className={cx(
                "pointer-events-auto flex items-center gap-8 h-full pl-3",
                "max-[1440px]:gap-6 max-md:gap-1 max-md:pl-1.5 max-md:pr-1.5 max-md:rounded-full",
                "max-md:bg-[oklch(99.6%_0.002_250/0.88)] max-md:backdrop-blur-xl max-md:shadow-dt-nav max-md:ring-1 max-md:ring-[oklch(17.5%_0.01_255/0.06)]"
              )}
            >
            <button
              type="button"
              onClick={() => setIsSidePanelOpen(true)}
              className={cx(iconBtn, "hidden max-[1024px]:inline-grid")}
              aria-label="Open menu"
            >
              <Menu size={22} aria-hidden="true" />
            </button>

            <Link
              href="/"
              className={cx(
                "inline-flex flex-none pr-8 border-r border-dt-rule max-[1440px]:pr-6 max-[1024px]:pr-0 max-[1024px]:border-r-0",
                focusRing
              )}
              aria-label="Digitech home"
            >
              <Image src="/images/digiblack.png" alt="Digitech" width={96} height={96} priority className="w-24 h-auto max-[1440px]:w-[84px] max-md:w-16" />
            </Link>

            <form
              onSubmit={handleSearch}
              onClick={(e) => e.stopPropagation()}
              role="search"
              className={cx(
                "relative flex items-center flex-auto max-w-[640px] h-[52px] pl-5 pr-1 border border-dt-rule rounded-full bg-dt-white shadow-dt-soft max-md:hidden",
                "transition-[border-color,box-shadow] duration-150 ease-nav hover:border-dt-muted",
                "focus-within:border-dt-ink focus-within:shadow-[0_6px_20px_-10px_oklch(17.5%_0.01_255/0.25),0_0_0_3px_oklch(50%_0.2_258/0.18)]"
              )}
            >
              <Search size={20} aria-hidden="true" className="flex-none text-dt-ink" />
              <input
                type="text"
                inputMode="search"
                enterKeyHint="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search laptops, phones, brands…"
                aria-label="Search products"
                className="flex-1 min-w-0 h-full px-3 border-0 bg-transparent text-dt-ink text-base outline-none placeholder:text-dt-muted"
                onFocus={() => setShowSuggestions(true)}
              />
              {isLoading && <span className="flex-none mr-3 text-dt-muted text-dt-xs" aria-live="polite">Searching…</span>}
              <button
                type="submit"
                aria-label="Search"
                className={cx("flex-none inline-grid place-items-center w-11 h-11 rounded-full bg-dt-orange text-dt-ink hover:bg-dt-orange2 active:translate-y-px", fade, focusRing)}
              >
                <ArrowRight size={20} aria-hidden="true" />
              </button>
              {renderSuggestions()}
            </form>

            <nav aria-label="Main" className="flex items-center gap-1 ml-auto pr-5 border-r border-dt-rule max-[1024px]:hidden">
              <Link href="/store" className={cx(textLink, "max-[1280px]:[&_svg]:hidden")}><Store size={18} aria-hidden="true" />Store</Link>
              <Link href="/deals" className={cx(textLink, "max-[1280px]:[&_svg]:hidden")}><Tag size={18} aria-hidden="true" />Deals</Link>
              <Link href="/blog" className={cx(textLink, "max-[1280px]:[&_svg]:hidden")}><Newspaper size={18} aria-hidden="true" />Blogs</Link>
            </nav>

            <div className="flex items-center gap-3 max-[1024px]:ml-auto max-md:gap-1">
              <button type="button" onClick={() => setSearchOpen(true)} className={cx(iconBtn, "hidden max-md:inline-grid")} aria-label="Open search">
                <Search size={20} aria-hidden="true" />
              </button>

              {hasHydrated && !isLoggedIn && (
                <Link href="/auth/login" className={cx(textLink, "max-md:w-11 max-md:px-0 max-md:justify-center")}>
                  <User size={20} aria-hidden="true" />
                  <span className="max-md:hidden">Login</span>
                </Link>
              )}
              {hasHydrated && isLoggedIn && (
                <button type="button" onClick={handleLogout} className={cx(textLink, "max-md:w-11 max-md:px-0 max-md:justify-center")}>
                  <User size={20} aria-hidden="true" />
                  <span className="max-md:hidden">Logout</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                aria-label={`Open cart, ${itemCount} item${itemCount !== 1 ? "s" : ""}`}
                className={cx(
                  "relative inline-flex items-center gap-2 min-h-[52px] px-6 rounded-full bg-dt-black text-dt-onblack text-base font-semibold tabular-nums hover:bg-dt-black2 active:translate-y-px",
                  "max-[1280px]:px-5 max-md:min-h-11 max-md:px-3",
                  fade,
                  focusRing,
                  "focus-visible:outline-offset-[3px]"
                )}
              >
                <ShoppingCart size={20} aria-hidden="true" />
                <span className="max-md:hidden">Cart ({itemCount})</span>
                {itemCount > 0 && (
                  <span className="hidden max-md:inline-grid place-items-center absolute top-0.5 right-0 min-w-5 h-5 px-1 rounded-full bg-dt-orange text-dt-ink text-xs font-bold">
                    {itemCount}
                  </span>
                )}
              </button>
            </div>
            </div>
          </div>
        </div>

        <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

        {mounted &&
          isSidePanelOpen &&
          createPortal(
            <div className="fixed inset-0 z-[1000] text-dt-ink">
              <div className="absolute inset-0 bg-dt-veil animate-nav-fade motion-reduce:animate-none" onClick={() => setIsSidePanelOpen(false)} />
              <div
                className="absolute inset-y-0 left-0 flex flex-col w-[min(86vw,360px)] bg-dt-paper shadow-dt-nav animate-nav-slide motion-reduce:animate-none"
                role="dialog"
                aria-label="Menu"
              >
                <div className="flex items-center justify-between h-16 pl-5 pr-2 border-b border-dt-rule">
                  <Image src="/images/digiblack.png" alt="Digitech Enterprises" width={64} height={64} className="w-16 h-auto" />
                  <button type="button" className={iconBtn} onClick={() => setIsSidePanelOpen(false)} aria-label="Close menu">
                    <X size={20} aria-hidden="true" />
                  </button>
                </div>

                <ul className="flex-1 m-0 px-5 py-2 overflow-y-auto list-none [&>li+li]:border-t [&>li+li]:border-dt-rule">
                  {[
                    { href: "/store", label: "Store" },
                    { href: "/deals", label: "Deals" },
                    { href: "/blog", label: "Blogs" },
                    { href: "/laptop", label: "Laptops" },
                    { href: "/smartphone", label: "Smartphones" },
                    { href: "/accessories", label: "Accessories" },
                    { href: "/gadgets", label: "Gadgets" },
                    { href: "/custom-pc-in-nepal", label: "Custom PC" },
                  ].map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={() => setIsSidePanelOpen(false)}
                        className={cx("flex items-center justify-between min-h-14 text-lg", focusRing)}
                      >
                        {link.label}
                        <ChevronRight size={18} aria-hidden="true" className="text-dt-muted" />
                      </Link>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-col gap-3 p-5 border-t border-dt-rule bg-dt-paper2">
                  {hasHydrated && !isLoggedIn && (
                    <Link href="/auth/login" className={pillSolid} onClick={() => setIsSidePanelOpen(false)}>
                      Login
                    </Link>
                  )}
                  {hasHydrated && isLoggedIn && (
                    <button
                      type="button"
                      className={pill}
                      onClick={() => {
                        handleLogout();
                        setIsSidePanelOpen(false);
                      }}
                    >
                      Logout
                    </button>
                  )}
                  <p className="m-0 text-dt-muted text-dt-sm">Stores in Kathmandu and Pokhara</p>
                </div>
              </div>
            </div>,
            document.body
          )}

        {/* Category bar: the black band, the card's second row; All Categories first, Custom PC last */}
        <div
          className="relative h-[62px] pb-2.5 pointer-events-none max-md:hidden"
          onMouseLeave={() => {
            setActiveCategory(null);
            setAllOpen(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setActiveCategory(null);
              setAllOpen(false);
            }
          }}
        >
          <div className={inner}>
            <nav
              aria-label="Categories"
              className={cx(
                "relative pointer-events-auto flex items-center gap-2 h-[52px] pl-3 pr-1.5 rounded-full bg-dt-black text-dt-onblack shadow-dt-nav max-[1024px]:justify-between",
                // while a menu is open, an invisible strip bridges the gap down to it so the pointer can cross
                (activeCategory || allOpen) && "after:absolute after:inset-x-0 after:top-full after:h-4 after:content-['']"
              )}
            >
              <button
                type="button"
                aria-expanded={allOpen}
                onClick={() => {
                  setActiveCategory(null);
                  setAllOpen((v) => !v);
                }}
                onMouseEnter={() => {
                  setActiveCategory(null);
                  setAllOpen(true);
                }}
                className={cx(
                  "flex-none inline-flex items-center gap-2 h-10 px-3 rounded-full text-[0.9375rem] font-semibold whitespace-nowrap hover:bg-dt-black2 max-[1440px]:text-dt-sm",
                  allOpen && "bg-dt-black2",
                  fade,
                  onBlackFocus
                )}
              >
                <Menu size={18} aria-hidden="true" />
                All Categories
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className={cx("flex-none text-dt-onblackmuted transition-transform max-[1440px]:hidden", allOpen && "rotate-180")}
                />
              </button>
              <span aria-hidden="true" className="flex-none w-px h-6 bg-dt-blackrule max-[1024px]:hidden" />
              <div className="flex items-center justify-between flex-1 min-w-0 h-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-[1024px]:hidden">
                {NAV_CATEGORIES.map((cat) => {
                  const active = activeCategory === cat;
                  return (
                    <Link
                      key={cat}
                      href={`/${toSlug(cat)}`}
                      className={cx(
                        "relative inline-flex items-center gap-1 h-10 px-2 rounded-full text-dt-onblack text-[0.9375rem] font-medium whitespace-nowrap hover:bg-dt-black2 max-[1440px]:text-dt-sm",
                        active && "bg-dt-black2",
                        fade,
                        onBlackFocus
                      )}
                      onMouseEnter={() => {
                        setAllOpen(false);
                        setActiveCategory(cat);
                      }}
                      onFocus={() => {
                        setAllOpen(false);
                        setActiveCategory(cat);
                      }}
                    >
                      {label(cat)}
                      <ChevronDown
                        size={14}
                        aria-hidden="true"
                        className={cx(
                          "flex-none transition-transform max-[1280px]:hidden",
                          active ? "rotate-180 text-dt-orange" : "text-dt-onblackmuted"
                        )}
                      />
                    </Link>
                  );
                })}
              </div>
              <Link
                href="/custom-pc-in-nepal"
                onMouseEnter={() => {
                  setActiveCategory(null);
                  setAllOpen(false);
                }}
                className={cx(
                  "flex-none inline-flex items-center gap-2 h-10 px-5 rounded-full bg-dt-orange text-dt-ink text-[0.9375rem] font-bold whitespace-nowrap hover:bg-dt-orange2 active:translate-y-px",
                  "max-[1440px]:px-4 max-[1440px]:text-dt-sm",
                  fade,
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-onblack focus-visible:outline-offset-2"
                )}
              >
                <Monitor size={18} aria-hidden="true" />
                Custom PC
              </Link>
            </nav>
          </div>
        
          {allOpen && (
            <div className={sheet}>
              <ul className="m-0 p-6 list-none grid grid-cols-4 gap-2 max-[1280px]:grid-cols-3">
                {[...NAV_CATEGORIES.map((cat) => ({ href: `/${toSlug(cat)}`, title: CAT_META[cat]?.title || label(cat), Icon: CAT_META[cat]?.icon || Laptop })),
                  { href: "/custom-pc-in-nepal", title: "Custom PC", Icon: Cpu }].map(({ href, title, Icon }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => setAllOpen(false)}
                      className={cx("group flex items-center gap-3 min-h-14 px-3 py-2 rounded-2xl text-[0.9375rem] font-medium hover:bg-dt-paper2", fade, focusRing)}
                    >
                      <span className={cx("inline-grid place-items-center flex-none w-10 h-10 rounded-xl bg-dt-paper2 text-dt-ink group-hover:bg-dt-orange", fade)}>
                        <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      {title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {renderMegaMenu()}
        </div>
      </header>

      {/* Holds the page below the fixed header: 44 notice + the 134px card (12 above it, 14 below); 72 on phones */}
      <div className="h-[204px] max-md:h-[72px]" aria-hidden="true" />
    </>
  );
}
