import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { claimsApi } from '../../lib/claimsApi';
import { useAuthStore } from '../../stores/authStore';

export function IncomingClaims() {
  const user = useAuthStore((state) => state.user);
  const { data: claims, isError } = useQuery({
    queryKey: ['incoming-claims', user?.id, user?.role],
    queryFn: claimsApi.getIncomingClaims,
    enabled: !!user,
    refetchInterval: 5000,
  });

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold text-slate-900">Incoming ownership claims</h2>
      {claims?.length ? (
        <ul className="mt-3 divide-y divide-slate-100">
          {claims.map((claim) => (
            <li key={claim._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <span className="font-semibold">{claim.listingId?.title || 'Removed listing'}</span>
                <p className="text-sm text-slate-600">{claim.claimantId?.name || 'Former student'} · {claim.status}</p>
              </div>
              {claim.listingId && <Link className="text-sm font-semibold text-indigo-700" to={`/marketplace/${claim.listingId._id}#ownership-claims`}>View claim</Link>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-slate-600">
          {isError ? 'Could not load incoming claims.' : claims ? 'No incoming claims yet.' : 'Loading incoming claims…'}
        </p>
      )}
    </section>
  );
}
