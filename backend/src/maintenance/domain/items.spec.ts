import { describe, expect, it } from 'vitest';
import { ExpenseCategory, MaintenanceType } from '../../generated/prisma/enums.js';
import { ledgerCategory, resolveItems } from './items.js';

describe('resolveItems', () => {
  it('orders a vidange with the oil change first, whatever order it was ticked in', () => {
    const result = resolveItems([
      { type: MaintenanceType.AIR_FILTER },
      { type: MaintenanceType.OIL_FILTER, scheduleId: 'filter' },
      { type: MaintenanceType.OIL_CHANGE, scheduleId: 'oil' },
    ]);

    expect(result).toEqual({
      ok: true,
      items: [
        { type: 'OIL_CHANGE', scheduleId: 'oil' },
        { type: 'OIL_FILTER', scheduleId: 'filter' },
        { type: 'AIR_FILTER', scheduleId: null },
      ],
    });
  });

  it('refuses a visit where nothing was done', () => {
    expect(resolveItems([])).toMatchObject({ ok: false });
  });

  it('refuses the same part twice', () => {
    const result = resolveItems([{ type: MaintenanceType.TIRES }, { type: MaintenanceType.TIRES }]);
    expect(result).toEqual({ ok: false, message: 'items lists TIRES more than once' });
  });

  it('refuses an item that names no type', () => {
    const result = resolveItems([[] as unknown as { type: MaintenanceType }]);
    expect(result).toEqual({ ok: false, message: 'items must each name a maintenance type' });
  });

  it('refuses two jobs counting toward the same schedule', () => {
    const result = resolveItems([
      { type: MaintenanceType.OIL_CHANGE, scheduleId: 'oil' },
      { type: MaintenanceType.OIL_FILTER, scheduleId: 'oil' },
    ]);
    expect(result).toEqual({ ok: false, message: 'items names the same scheduleId more than once' });
  });
});

describe('ledgerCategory', () => {
  it('files tyres and inspections under their own categories', () => {
    expect(ledgerCategory([MaintenanceType.TIRES])).toBe(ExpenseCategory.TIRES);
    expect(ledgerCategory([MaintenanceType.INSPECTION])).toBe(ExpenseCategory.INSPECTION);
  });

  it('files a visit that mixes jobs under maintenance', () => {
    expect(ledgerCategory([MaintenanceType.TIRES, MaintenanceType.BRAKE_PADS])).toBe(
      ExpenseCategory.MAINTENANCE,
    );
    expect(ledgerCategory([MaintenanceType.OIL_CHANGE, MaintenanceType.AIR_FILTER])).toBe(
      ExpenseCategory.MAINTENANCE,
    );
  });
});
