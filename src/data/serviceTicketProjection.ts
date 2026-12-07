// Public Equipment Passport projection of SPGo equipment service tickets.
// The SPGo endpoint returns only records whose neutral summary a Digital HQ publisher approved; private notes,
// people, costs and unapproved photos never leave the server. This module re-validates the shape so a malformed
// or unexpected response renders as "unavailable" instead of partial data.
export type PublicServiceRecord = {
  reference: string;
  category: string;
  status: 'resolved' | 'in_service_review';
  reportedOn: string;
  summary: string;
  approvedAt: string;
  photoUrls: string[];
};
export type PublicServiceFeed = { assetCode: string; source: string; generatedAt: string; records: PublicServiceRecord[] };

export const SERVICE_TICKET_ENDPOINT = '/api/fleet_service.php';
export const STALE_AFTER_MS = 15 * 60 * 1000;

export function serviceTicketFeedUrl(assetCode: string) {
  return `${SERVICE_TICKET_ENDPOINT}?action=public&asset_code=${encodeURIComponent(assetCode)}`;
}
export function publicServicePhotoUrl(id: number) {
  return `${SERVICE_TICKET_ENDPOINT}?action=public_media&id=${id}`;
}

const text = (value: unknown, max: number) => typeof value === 'string' && value.trim() !== '' && value.length <= max;

export function parsePublicServiceFeed(payload: unknown, assetCode: string): PublicServiceFeed {
  const data = payload as Record<string, unknown> | null;
  if (!data || data.ok !== true || data.asset_code !== assetCode || data.source !== 'spgo_fleet_service_tickets'
    || !text(data.generated_at, 40) || Number.isNaN(Date.parse(String(data.generated_at))) || !Array.isArray(data.records)) {
    throw new Error('Invalid service ticket feed');
  }
  const records = data.records.flatMap((raw): PublicServiceRecord[] => {
    const r = raw as Record<string, unknown>;
    if (!r || !/^SVC-\d{1,10}$/.test(String(r.reference)) || !text(r.category, 80) || !text(r.summary, 500)
      || !text(r.approved_at, 40) || !/^\d{4}-\d{2}-\d{2}$/.test(String(r.reported_on))
      || (r.status !== 'resolved' && r.status !== 'in_service_review') || !Array.isArray(r.photo_ids)) return [];
    const ids = r.photo_ids.filter((id): id is number => Number.isSafeInteger(id) && (id as number) > 0).slice(0, 8);
    return [{ reference: String(r.reference), category: String(r.category), status: r.status, reportedOn: String(r.reported_on),
      summary: String(r.summary), approvedAt: String(r.approved_at), photoUrls: ids.map(publicServicePhotoUrl) }];
  });
  return { assetCode, source: String(data.source), generatedAt: String(data.generated_at), records };
}

export function isServiceFeedStale(feed: PublicServiceFeed, now = Date.now()) {
  return now - Date.parse(feed.generatedAt) > STALE_AFTER_MS;
}
