export const PERMISSION_POLICY = {
  PUBLIC_VIEW: true,
  APPROVED_MEMBER_REQUIRED_FOR_DOWNLOAD: true,
  APPROVED_MEMBER_REQUIRED_FOR_COMMENTING: true,
  APPROVED_MEMBER_REQUIRED_FOR_MEMBER_ACTIONS: true,
  OWNER_HAS_UNRESTRICTED_ACCESS: true,
} as const;

export function hasApprovedMemberPermission(params: {
  user: unknown;
  isOwner?: boolean;
  isAdmin?: boolean;
  isTeacher?: boolean;
  registrationStatus?: string | null;
}): boolean {
  if (!params.user) return false;
  if (params.isOwner && PERMISSION_POLICY.OWNER_HAS_UNRESTRICTED_ACCESS) {
    return true;
  }
  return Boolean(
    params.isAdmin ||
      params.isTeacher ||
      params.registrationStatus === 'approved',
  );
}
