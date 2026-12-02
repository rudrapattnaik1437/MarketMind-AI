"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  Bell,
  Bookmark,
  Bot,
  Briefcase,
  Filter,
  LayoutDashboard,
  Menu,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  User,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEMO_STOCK_CATALOG } from "@/lib/market-data/demo-data";
import { cn, formatINR, formatPercentChange } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Market Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "AI Stock Analyst", href: "/ai-analyst", icon: Bot },
  { label: "Stock Screener", href: "/screener", icon: Filter },
  { label: "Technical Analysis", href: "/analysis", icon: BarChart3 },
  { label: "Portfolio", href: "/portfolio", icon: Briefcase },
  { label: "Watchlist", href: "/watchlist", icon: Bookmark },
  { label: "Market News", href: "/news", icon: Newspaper },
  { label: "Settings", href: "/settings", icon: Settings },
];

const DEMO_NOTIFICATIONS = [
  {
    id: "n1",
    title: "DEMO: TATAMOTORS +4.18%",
    detail: "Sample volume spike detected on NSE.",
    time: "2m ago",
  },
  {
    id: "n2",
    title: "DEMO: NIFTY BANK Breakout",
    detail: "Sample index crossed 52,150 resistance.",
    time: "18m ago",
  },
  {
    id: "n3",
    title: "System Ready",
    detail: "Connect live NSE/BSE feed in Settings.",
    time: "1h ago",
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return DEMO_STOCK_CATALOG.filter(
      (s) =>
        s.symbol.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        (s.sector ?? "").toLowerCase().includes(q)
    ).slice(0, 6);
  }, [searchQuery]);

  const handleSelectStock = (symbol: string) => {
    setSearchQuery("");
    setSearchFocused(false);
    router.push(`/dashboard?symbol=${encodeURIComponent(symbol)}`);
  };

  const renderNavItems = (isCollapsed: boolean) => (
    <nav className="flex-1 space-y-1 p-2.5">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            title={isCollapsed ? item.label : undefined}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isCollapsed && "justify-center px-2",
              isActive
                ? "bg-primary/15 text-primary border border-primary/30"
                : "text-muted-foreground hover:bg-accent/60 hover:text-foreground border border-transparent"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!isCollapsed && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop collapsible sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 border-r border-border bg-sidebar transition-all duration-200 md:flex md:flex-col",
          collapsed ? "w-16" : "w-60"
        )}
      >
        <div
          className={cn(
            "flex h-14 items-center border-b border-border px-3",
            collapsed ? "justify-center" : "justify-between"
          )}
        >
          {!collapsed && (
            <Link
              href="/dashboard"
              className="flex items-center gap-2 font-semibold tracking-tight text-foreground"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/15 text-primary">
                <Activity className="h-4 w-4" />
              </span>
              <span className="text-sm font-bold tracking-wide">
                MarketMind <span className="text-primary">AI</span>
              </span>
            </Link>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </Button>
        </div>

        {renderNavItems(collapsed)}

        <div className="border-t border-border p-3 text-[11px] text-muted-foreground">
          {collapsed ? (
            <div className="text-center font-mono">IN</div>
          ) : (
            <div className="flex items-center justify-between">
              <span>NSE · BSE Terminal</span>
              <Badge
                variant="outline"
                className="border-primary/30 text-[10px] text-primary"
              >
                v0.1
              </Badge>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col border-r border-border bg-sidebar">
            <div className="flex h-14 items-center justify-between border-b border-border px-4">
              <Link
                href="/dashboard"
                className="flex items-center gap-2 font-semibold"
                onClick={() => setMobileOpen(false)}
              >
                <Activity className="h-4 w-4 text-primary" />
                <span className="text-sm font-bold">
                  MarketMind <span className="text-primary">AI</span>
                </span>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            {renderNavItems(false)}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navigation */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur-sm md:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </Button>

            {/* Mobile/Collapsed brand */}
            <Link
              href="/dashboard"
              className={cn(
                "flex items-center gap-2 font-semibold md:hidden",
                collapsed && "md:flex"
              )}
            >
              <Activity className="h-4 w-4 text-primary" />
              <span className="text-sm font-bold">
                MarketMind <span className="text-primary">AI</span>
              </span>
            </Link>

            {/* Global Stock Search */}
            <div className="relative w-48 sm:w-72 lg:w-96">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                placeholder="Search NSE/BSE stocks (e.g. RELIANCE, TCS)..."
                aria-label="Global stock search"
                className="h-9 bg-background/70 pl-8 text-xs sm:text-sm"
              />
              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-10 z-50 rounded-md border border-border bg-popover p-1 shadow-xl">
                  {searchResults.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-muted-foreground">
                      No matching demo symbols found.
                    </div>
                  ) : (
                    searchResults.map((stock) => {
                      const isPositive = stock.changePercent >= 0;
                      return (
                        <button
                          key={stock.symbol}
                          type="button"
                          onMouseDown={() => handleSelectStock(stock.symbol)}
                          className="flex w-full items-center justify-between rounded-sm px-2.5 py-2 text-left text-xs transition-colors hover:bg-accent"
                        >
                          <div>
                            <div className="font-semibold text-foreground">
                              {stock.symbol}{" "}
                              <span className="ml-1 text-[10px] font-normal text-muted-foreground">
                                {stock.exchange}
                              </span>
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                              {stock.name}
                            </div>
                          </div>
                          <div className="text-right font-mono">
                            <div>{formatINR(stock.lastPrice)}</div>
                            <div
                              className={cn(
                                "text-[11px]",
                                isPositive
                                  ? "text-emerald-400"
                                  : "text-red-400"
                              )}
                            >
                              {formatPercentChange(stock.changePercent)}
                            </div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right status & actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Market Status Indicator */}
            <div
              className="hidden items-center gap-2 rounded-md border border-border bg-background/60 px-2.5 py-1 text-xs sm:flex"
              title="Market status & data mode"
            >
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <span className="font-medium text-muted-foreground">
                NSE/BSE
              </span>
              <Badge
                variant="outline"
                className="border-amber-500/40 bg-amber-500/10 px-1.5 py-0 text-[10px] font-semibold text-amber-300"
              >
                DEMO DATA
              </Badge>
            </div>

            {/* Notifications */}
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="relative h-9 w-9 text-muted-foreground hover:text-foreground"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary" />
              </Button>

              {notifOpen && (
                <div className="absolute right-0 top-11 z-50 w-72 rounded-md border border-border bg-popover p-2 shadow-xl">
                  <div className="flex items-center justify-between border-b border-border px-2 pb-2">
                    <span className="text-xs font-semibold">Notifications</span>
                    <Badge variant="secondary" className="text-[10px]">
                      DEMO
                    </Badge>
                  </div>
                  <div className="mt-1 space-y-1">
                    {DEMO_NOTIFICATIONS.map((n) => (
                      <div
                        key={n.id}
                        className="rounded-sm p-2 text-xs hover:bg-accent/60"
                      >
                        <div className="flex items-center justify-between font-medium">
                          <span>{n.title}</span>
                          <span className="text-[10px] text-muted-foreground">
                            {n.time}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {n.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile */}
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                className="h-9 gap-2 px-2 text-muted-foreground hover:text-foreground"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                aria-label="User profile"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-primary">
                  <User className="h-3.5 w-3.5" />
                </span>
                <span className="hidden text-xs font-medium lg:inline">
                  Researcher
                </span>
              </Button>

              {profileOpen && (
                <div className="absolute right-0 top-11 z-50 w-52 rounded-md border border-border bg-popover p-2 shadow-xl">
                  <div className="border-b border-border px-2 pb-2">
                    <div className="text-xs font-semibold">Guest Researcher</div>
                    <div className="text-[11px] text-muted-foreground">
                      Supabase Auth Ready
                    </div>
                  </div>
                  <div className="mt-1 space-y-1 text-xs">
                    <Link
                      href="/portfolio"
                      onClick={() => setProfileOpen(false)}
                      className="block rounded-sm px-2 py-1.5 hover:bg-accent"
                    >
                      Portfolio
                    </Link>
                    <Link
                      href="/settings"
                      onClick={() => setProfileOpen(false)}
                      className="block rounded-sm px-2 py-1.5 hover:bg-accent"
                    >
                      Settings &amp; API Keys
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
