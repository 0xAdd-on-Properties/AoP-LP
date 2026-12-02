import { NextRequest, NextResponse } from 'next/server';
import { getDbUser, sql } from '@/lib/db-user';
import { PERSONAS } from '@/lib/view-as';

export async function GET(req: NextRequest) {
  const dbUser = await getDbUser(req);
  if (!dbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!dbUser.is_admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const [usersByRole, properties, projects, skus, orders, quotationRequests, suppliers, recentLeads] = await Promise.all([
    sql`SELECT COALESCE(role::text, 'unset') AS role, COUNT(*)::int AS count FROM users GROUP BY role ORDER BY count DESC`,
    sql`SELECT COUNT(*)::int AS count FROM properties`,
    sql`SELECT COUNT(*)::int AS count FROM projects`,
    sql`SELECT COUNT(*)::int AS count FROM skus`,
    sql`SELECT status, COUNT(*)::int AS count FROM orders GROUP BY status`,
    sql`SELECT status, COUNT(*)::int AS count FROM quotation_requests GROUP BY status`,
    sql`SELECT scope, COUNT(*)::int AS count, COUNT(*) FILTER (WHERE verified)::int AS verified_count FROM supplier_directory GROUP BY scope`,
    sql`SELECT id, lead_type, name, email, phone, city, message, status, created_at FROM service_leads ORDER BY created_at DESC LIMIT 50`,
  ]);

  const totalUsers = usersByRole.reduce((sum: number, r: any) => sum + r.count, 0);

  // Persona pipeline: mapped (prospects we've identified), onboarded (signed up with
  // that role) and in connect (onboarded users with real activity: SKUs, quotes,
  // listings, requests or orders).
  const [mappedRows, funnelRows] = await Promise.all([
    sql`
      SELECT
        CASE WHEN persona = 'supplier' THEN 'materials_supplier' ELSE 'service_provider' END AS persona,
        COUNT(*)::int AS mapped,
        COUNT(*) FILTER (WHERE listed OR stage IN ('VERIFIED', 'ONBOARDED'))::int AS verified
      FROM crm_companies GROUP BY 1`,
    sql`
      SELECT u.role::text AS role, COUNT(*)::int AS onboarded,
        COUNT(*) FILTER (WHERE
          (u.role = 'materials_supplier' AND EXISTS (SELECT 1 FROM skus s WHERE s.supplier_id = u.id)) OR
          (u.role = 'service_provider' AND EXISTS (SELECT 1 FROM quotes q WHERE q.provider_id = u.id)) OR
          (u.role = 'builder' AND (EXISTS (SELECT 1 FROM projects p WHERE p.builder_id = u.id) OR EXISTS (SELECT 1 FROM quotes q WHERE q.provider_id = u.id))) OR
          (u.role IN ('dealer_broker', 'property_owner') AND EXISTS (SELECT 1 FROM properties pr WHERE pr.owner_id = u.id)) OR
          (u.role IN ('general_user', 'investor') AND (EXISTS (SELECT 1 FROM quotation_requests qr WHERE qr.requester_id = u.id) OR EXISTS (SELECT 1 FROM orders o WHERE o.buyer_id = u.id)))
        )::int AS in_connect
      FROM users u WHERE u.role IS NOT NULL GROUP BY u.role`,
  ]);
  const mappedBy: Record<string, any> = Object.fromEntries(mappedRows.map((r: any) => [r.persona, r]));
  const funnelBy: Record<string, any> = Object.fromEntries(funnelRows.map((r: any) => [r.role, r]));
  const personas = PERSONAS.map((p) => ({
    id: p.id,
    label: p.label,
    mapped: mappedBy[p.id]?.mapped ?? 0,
    verified: mappedBy[p.id]?.verified ?? 0,
    onboarded: funnelBy[p.id]?.onboarded ?? 0,
    in_connect: funnelBy[p.id]?.in_connect ?? 0,
  }));

  const [crmBySource, crmListed] = await Promise.all([
    sql`SELECT source, COUNT(*)::int AS n FROM crm_companies GROUP BY source ORDER BY n DESC`,
    sql`SELECT COUNT(*)::int AS n FROM crm_companies WHERE listed`,
  ]);

  return NextResponse.json({
    crm: {
      total: crmBySource.reduce((sum: number, r: any) => sum + r.n, 0),
      listed: crmListed[0]?.n ?? 0,
      bySource: crmBySource,
    },
    personas,
    totalUsers,
    usersByRole,
    propertiesCount: properties[0]?.count ?? 0,
    projectsCount: projects[0]?.count ?? 0,
    skusCount: skus[0]?.count ?? 0,
    ordersByStatus: orders,
    quotationRequestsByStatus: quotationRequests,
    suppliersByScope: suppliers,
    recentLeads,
  });
}
