import { ExpenseCategory, MaintenanceType } from '../../generated/prisma/enums.js';

export interface ItemInput {
  type: MaintenanceType;
  scheduleId?: string | null;
}

export interface Item {
  type: MaintenanceType;
  scheduleId: string | null;
}

export type ItemsResult = { ok: true; items: Item[] } | { ok: false; message: string };

/** The enum's own order: the oil change leads a vidange, "other" trails everything. */
const ORDER = Object.values(MaintenanceType);

export const byTypeOrder = <T extends { type: MaintenanceType }>(a: T, b: T): number =>
  ORDER.indexOf(a.type) - ORDER.indexOf(b.type);

/**
 * What was done in one visit, in a stable order whatever order it was ticked
 * in. The first item is the visit's headline.
 */
export function resolveItems(input: ItemInput[]): ItemsResult {
  if (input.length === 0) return { ok: false, message: 'items must name at least one thing that was done' };

  const seen = new Set<MaintenanceType>();
  const linked = new Set<string>();
  for (const item of input) {
    // Validation lets a nested array through as an item, so the type is checked again here.
    if (!ORDER.includes(item?.type)) return { ok: false, message: 'items must each name a maintenance type' };
    const { type, scheduleId } = item;
    if (seen.has(type)) return { ok: false, message: `items lists ${type} more than once` };
    seen.add(type);
    if (!scheduleId) continue;
    // One visit counts once toward a schedule.
    if (linked.has(scheduleId))
      return { ok: false, message: 'items names the same scheduleId more than once' };
    linked.add(scheduleId);
  }

  const items = input.map(({ type, scheduleId }) => ({ type, scheduleId: scheduleId ?? null }));
  return { ok: true, items: items.sort(byTypeOrder) };
}

/**
 * Where a visit lands in the ledger. Tyres and inspections have categories of
 * their own, so a manual tyre purchase and a logged tyre change add up
 * together; a visit that mixes jobs is maintenance.
 */
export function ledgerCategory(types: MaintenanceType[]): ExpenseCategory {
  if (types.every((type) => type === MaintenanceType.TIRES)) return ExpenseCategory.TIRES;
  if (types.every((type) => type === MaintenanceType.INSPECTION)) return ExpenseCategory.INSPECTION;
  return ExpenseCategory.MAINTENANCE;
}
