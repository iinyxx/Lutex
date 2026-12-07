/**
 * Aggregates permissions from a list of roles assigned to a member.
 *
 * @param roleObjects - Array of all role objects in the guild.
 * @param memberRoles - Array of role IDs assigned to the member.
 * @returns The aggregated permissions as a BigInt.
 */
export default function aggregatePermissions(
  roleObjects: { id: string; permissions: string }[],
  memberRoles: string[]
): bigint {
  return roleObjects.reduce((aggregated, role) => {
    if (!memberRoles.includes(role.id)) return aggregated;

    try {
      const permBigInt = BigInt(role.permissions);
      return aggregated | permBigInt;
    } catch (err) {
      console.warn(`Invalid permission value for role ${role.id}:`, role.permissions);
      return aggregated;
    }
  }, BigInt(0));
}