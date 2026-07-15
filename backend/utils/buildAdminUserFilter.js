/**
 * Builds MongoDB filters for admin user listing.
 *
 * Legacy users created before `role` was added may have no role field —
 * they are treated as regular users and included in default listings.
 */
function buildAdminUserFilter(query = {}) {
  const search = (query.search || '').trim();
  const conditions = [];

  if (query.role === 'admin') {
    conditions.push({ role: 'admin' });
  } else if (query.role === 'user') {
    conditions.push({
      $or: [{ role: 'user' }, { role: { $exists: false } }, { role: null }],
    });
  }
  // No role query param → return all accounts (user + admin + legacy)

  if (query.suspended === 'true') {
    conditions.push({ isSuspended: true });
  } else if (query.suspended === 'false') {
    conditions.push({ $or: [{ isSuspended: false }, { isSuspended: { $exists: false } }] });
  }

  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    conditions.push({
      $or: [{ name: regex }, { email: regex }, { institution: regex }, { area: regex }],
    });
  }

  if (conditions.length === 0) return {};
  if (conditions.length === 1) return conditions[0];
  return { $and: conditions };
}

/** Count non-admin users (includes legacy docs without role) */
function nonAdminUserCountFilter() {
  return { role: { $ne: 'admin' } };
}

module.exports = { buildAdminUserFilter, nonAdminUserCountFilter };
