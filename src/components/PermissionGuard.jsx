export default function PermissionGuard({ company, user, permission, children, fallback = null }) {
  if (!company || !user) return fallback;

  const member = company.members?.find(m => m.user._id === user._id);
  if (!member) return fallback;

  // Owner has all permissions
  if (company.owner === user._id) return children;

  // Check role-based permissions
  const hasPermission = member.permissions?.[permission] || 
    (member.role === 'admin' && ['canCreateTasks', 'canEditAllTasks', 'canDeleteTasks'].includes(permission)) ||
    (member.role === 'manager' && ['canCreateTasks', 'canCreateSprints'].includes(permission));

  return hasPermission ? children : fallback;
}