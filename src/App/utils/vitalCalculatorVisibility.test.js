import { isVitalCalculatorEnabled } from './vitalCalculatorVisibility';

describe('isVitalCalculatorEnabled', () => {
  it('returns false when the calculator is explicitly disabled', () => {
    const configs = [{ id: 'bmi', visible: false }, { id: 'bsa', visible: true }];

    expect(isVitalCalculatorEnabled(configs, 'bmi')).toBe(false);
    expect(isVitalCalculatorEnabled(configs, 'bsa')).toBe(true);
  });

  it('defaults to enabled when no config exists', () => {
    expect(isVitalCalculatorEnabled([], 'bmi')).toBe(true);
    expect(isVitalCalculatorEnabled(null, 'bsa')).toBe(true);
  });
});
