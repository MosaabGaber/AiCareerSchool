// The only place Claude course prices live. Change prices or the deadline here.
//
// Server components and API routes call getClaudePricing() on every request and
// pass the result down, so the page, the checkout and the saved amount all use
// the server's clock. Client components should use the `pricing` prop they get.

export const CLAUDE_PRICING = {
  /** Last second of the launch price, Cairo time. */
  launchDeadline: '2027-01-09T23:59:59+02:00',
  /** The same day, as written in the launch line. */
  launchLastDayAr: '9 يناير',
  group: { launch: 2500, regular: 4000 },
  private: { launch: 10500, regular: 15000 },
} as const;

export interface ClaudePlanPrice {
  price: number;
  priceStr: string;
  /** Crossed-out price. Only set while the launch price is on. */
  oldPriceStr: string | null;
  /** "Launch price until..." line. Only set while the launch price is on. */
  launchLine: string | null;
}

export interface ClaudePricing {
  isLaunch: boolean;
  group: ClaudePlanPrice;
  private: ClaudePlanPrice;
}

const fmt = (n: number) => n.toLocaleString('en-US');

export function getClaudePricing(now: number = Date.now()): ClaudePricing {
  const isLaunch = now <= Date.parse(CLAUDE_PRICING.launchDeadline);
  const plan = ({ launch, regular }: { launch: number; regular: number }): ClaudePlanPrice => {
    const price = isLaunch ? launch : regular;
    return {
      price,
      priceStr: fmt(price),
      oldPriceStr: isLaunch ? fmt(regular) : null,
      launchLine: isLaunch
        ? `سعر الافتتاح لحد ${CLAUDE_PRICING.launchLastDayAr}، بعدها ${fmt(regular)} جنيه`
        : null,
    };
  };
  return { isLaunch, group: plan(CLAUDE_PRICING.group), private: plan(CLAUDE_PRICING.private) };
}
