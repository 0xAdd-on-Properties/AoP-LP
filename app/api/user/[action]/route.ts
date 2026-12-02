import { NextRequest, NextResponse } from 'next/server';
import { stackServerApp } from '@/lib/stack-server';
import { getDbUser } from '@/lib/db-user';
import { TRADE_VALUES, SERVICE_CITIES } from '@/lib/service-options';
import { neon } from '@neondatabase/serverless';

const VALID_ROLES = [
  'general_user',
  'investor',
  'dealer_broker',
  'property_owner',
  'builder',
  'materials_supplier',
  'service_provider',
] as const;

const PROVIDER_ROLES = ['service_provider', 'builder'];

function cleanList(value: unknown, allowed: readonly string[] | null, max: number): string[] {
  if (!Array.isArray(value)) return [];
  const out = value.filter((v): v is string => typeof v === 'string' && (!allowed || allowed.includes(v)));
  return Array.from(new Set(out)).slice(0, max);
}

function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const t = value.trim();
  return t ? t.slice(0, max) : null;
}

function cleanInt(value: unknown, max: number): number | null {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.min(Math.floor(n), max) : null;
}

export async function GET(req: NextRequest, { params }: { params: { action: string } }) {
  const dbUser = await getDbUser(req);
  if (!dbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (params.action === 'me') {
    return NextResponse.json({ role: dbUser.role, is_admin: dbUser.is_admin });
  }

  // "My AoP Network": platform-wide headcount per group. Everyone gets the signed-up counts;
  // CRM-derived numbers (mapped prospects, connected) are internal and admin-only.
  if (params.action === 'network') {
    const neonSql = neon(process.env.DATABASE_URL!);
    const [byRole, architects, crm] = await Promise.all([
      neonSql`SELECT role::text AS role, COUNT(*)::int AS n FROM users WHERE role IS NOT NULL GROUP BY role`,
      neonSql`SELECT COUNT(*)::int AS n FROM users u JOIN service_provider_profiles p ON p.user_id = u.id
              WHERE u.role = 'service_provider' AND 'architect' = ANY(p.trades)`,
      dbUser.is_admin
        ? neonSql`SELECT persona, COUNT(*)::int AS mapped, COUNT(*) FILTER (WHERE connect_status = 'connected')::int AS connected
                  FROM crm_companies WHERE persona IN ('architect', 'contractor') GROUP BY persona`
        : Promise.resolve([] as { persona: string; mapped: number; connected: number }[]),
    ]);
    const n = (role: string) => (byRole.find((r) => r.role === role)?.n as number | undefined) ?? 0;
    const c = (persona: string) => crm.find((r) => r.persona === persona);
    const row = (key: string, label: string, onboarded: number, persona?: string) => ({
      key,
      label,
      onboarded,
      mapped: dbUser.is_admin && persona ? c(persona)?.mapped ?? 0 : null,
      connected: dbUser.is_admin && persona ? c(persona)?.connected ?? 0 : null,
    });
    return NextResponse.json({
      is_admin: dbUser.is_admin,
      network: [
        row('property_owners', 'Property owners', n('property_owner')),
        row('builders', 'Builders', n('builder'), 'contractor'),
        row('architects', 'Architects', (architects[0]?.n as number | undefined) ?? 0, 'architect'),
        row('agents', 'Agents', n('dealer_broker')),
        row('investors', 'Investors', n('investor')),
        row('buyers', 'Buyers', n('general_user')),
      ],
    });
  }

  if (params.action === 'provider-profile') {
    if (!dbUser.is_admin && (!dbUser.role || !PROVIDER_ROLES.includes(dbUser.role))) {
      return NextResponse.json({ error: 'Only service providers and builders have a provider profile' }, { status: 403 });
    }
    const neonSql = neon(process.env.DATABASE_URL!);
    const rows = await neonSql`
      SELECT p.business_name, p.trades, p.cities, p.whatsapp, p.rate_note, p.experience_years,
             p.crew_size, p.about, p.verified, u.phone
      FROM users u
      LEFT JOIN service_provider_profiles p ON p.user_id = u.id
      WHERE u.id = ${dbUser.id}
    `;
    const r = rows[0] ?? {};
    return NextResponse.json({
      profile: {
        business_name: r.business_name ?? '',
        trades: r.trades ?? [],
        cities: r.cities ?? [],
        phone: r.phone ?? '',
        whatsapp: r.whatsapp ?? '',
        rate_note: r.rate_note ?? '',
        experience_years: r.experience_years ?? null,
        crew_size: r.crew_size ?? null,
        about: r.about ?? '',
        verified: r.verified ?? false,
        exists: r.business_name !== undefined && (r.trades?.length ?? 0) > 0,
      },
    });
  }

  return NextResponse.json({ error: 'Not found' }, { status: 404 });
}

export async function POST(req: NextRequest, { params }: { params: { action: string } }) {
  const user = await stackServerApp.getUser({ tokenStore: req });
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const sql = neon(process.env.DATABASE_URL!);

  if (params.action === 'sync') {
    const rows = await sql`
      INSERT INTO users (stack_user_id, email, display_name)
      VALUES (${user.id}, ${user.primaryEmail ?? null}, ${user.displayName ?? null})
      ON CONFLICT (stack_user_id) DO UPDATE
        SET email        = EXCLUDED.email,
            display_name = EXCLUDED.display_name,
            updated_at   = NOW()
      RETURNING role
    `;
    return NextResponse.json({ ok: true, role: rows[0]?.role ?? null });
  }

  if (params.action === 'role') {
    const body = await req.json().catch(() => null);
    const role = body?.role;
    if (!VALID_ROLES.includes(role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }
    await sql`
      UPDATE users
      SET role = ${role}, updated_at = NOW()
      WHERE stack_user_id = ${user.id}
    `;
    return NextResponse.json({ ok: true, role });
  }

  if (params.action === 'provider-profile') {
    const dbUser = await getDbUser(req);
    if (!dbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!dbUser.is_admin && (!dbUser.role || !PROVIDER_ROLES.includes(dbUser.role))) {
      return NextResponse.json({ error: 'Only service providers and builders have a provider profile' }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ error: 'Invalid body' }, { status: 400 });

    const trades = cleanList(body.trades, TRADE_VALUES, 20);
    const cities = cleanList(body.cities, SERVICE_CITIES, 30);
    if (trades.length === 0) {
      return NextResponse.json({ error: 'Pick at least one trade you work in' }, { status: 400 });
    }
    if (cities.length === 0) {
      return NextResponse.json({ error: 'Pick at least one city you cover' }, { status: 400 });
    }

    const businessName = cleanText(body.business_name, 120);
    const phone = cleanText(body.phone, 20);
    await sql`
      INSERT INTO service_provider_profiles
        (user_id, business_name, trades, cities, whatsapp, rate_note, experience_years, crew_size, about)
      VALUES
        (${dbUser.id}, ${businessName}, ${trades}, ${cities}, ${cleanText(body.whatsapp, 20)},
         ${cleanText(body.rate_note, 200)}, ${cleanInt(body.experience_years, 70)},
         ${cleanInt(body.crew_size, 5000)}, ${cleanText(body.about, 1000)})
      ON CONFLICT (user_id) DO UPDATE SET
        business_name = EXCLUDED.business_name, trades = EXCLUDED.trades, cities = EXCLUDED.cities,
        whatsapp = EXCLUDED.whatsapp, rate_note = EXCLUDED.rate_note,
        experience_years = EXCLUDED.experience_years, crew_size = EXCLUDED.crew_size,
        about = EXCLUDED.about, updated_at = NOW()
    `;
    // Mirror contact details onto the users row so accepted quotes can reveal them.
    await sql`
      UPDATE users SET phone = COALESCE(${phone}, phone), company_name = COALESCE(${businessName}, company_name),
             updated_at = NOW()
      WHERE id = ${dbUser.id}
    `;
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Not found' }, { status: 404 });
}
