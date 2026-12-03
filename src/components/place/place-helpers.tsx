import type { LngLat, Local } from "@/lib/data/schema";
import { getCategoryToken } from "@/lib/theme/categories";

/**
 * Builds an external Google Maps directions URL from `[lng, lat]` coordinates.
 */
export function buildGoogleMapsDirectionsUrl(coordinates: LngLat): string {
  const [lng, lat] = coordinates;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lng}`)}`;
}

export function buildTelHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  return `tel:${digits}`;
}

export function buildWhatsAppUrl(whatsapp: string): string {
  const digits = whatsapp.replace(/\D/g, "");
  return `https://wa.me/${digits}`;
}

export function buildInstagramUrl(instagram: string): string {
  const trimmed = instagram.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const handle = trimmed.replace(/^@+/, "");
  return `https://instagram.com/${encodeURIComponent(handle)}`;
}

export interface PlaceBadgesProps {
  place: Local;
}

/**
 * Renders the WCAG AA category badge (color + icon + label).
 */
export function PlaceBadges({ place }: PlaceBadgesProps) {
  const category = getCategoryToken(place.categoria);
  const CategoryIcon = category.icon;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className="inline-flex items-center gap-1.5 rounded-full border-2 px-2.5 py-0.5 text-xs font-bold"
        style={{
          backgroundColor: category.badgeBg,
          color: category.badgeText,
          borderColor: category.borderColor,
        }}
      >
        <CategoryIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{category.label}</span>
      </span>
    </div>
  );
}
