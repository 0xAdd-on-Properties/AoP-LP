// Shown on pages that describe features still in development, so nothing on them can be
// mistaken for a live product, a real balance, or an investment offer.
export default function PreviewBanner({ feature }: { feature: string }) {
  return (
    <div className="bg-amber-50 border-b border-amber-100 pt-20 sm:pt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <p className="text-sm text-amber-900">
          <span className="font-semibold">Preview.</span> {feature} is in development and not available yet. Properties, prices, returns and
          figures on this page are illustrative examples, not offers or investment advice.
        </p>
        <button
          type="button"
          data-enquire={`Join the waitlist: ${feature}`}
          className="shrink-0 self-start sm:self-auto px-4 py-1.5 rounded-full text-xs font-semibold bg-amber-900 text-white hover:bg-amber-950 transition-colors"
        >
          Notify me at launch
        </button>
      </div>
    </div>
  );
}
