import { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/auth';
import { deleteProduct } from '@/lib/catalog';
import { jsonNoStore } from '@/lib/api-helpers';

export const dynamic = 'force-dynamic';

export async function DELETE(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const user = await authenticateRequest(req);
  if (!user || user.role !== 'superadmin') {
    return jsonNoStore({ error: 'Richiesto ruolo Superadmin' }, 403);
  }
  const pid = decodeURIComponent(context.params.id || '');
  const res = await deleteProduct(pid);
  return jsonNoStore(res, 200);
}
