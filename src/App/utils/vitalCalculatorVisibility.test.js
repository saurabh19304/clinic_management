import { isVitalCalculatorEnabled, isVitalFieldVisible } from './vitalCalculatorVisibility';

describe('isVitalCalculatorEnabled', () => {
  it('returns false when the calculator is explicitly disabled', () => {
    const configs = [{ id: 'bmi', visible: false }, { id: 'bsa', visible: true }];

    expect(isVitalCalculatorEnabled(configs, 'bmi')).toBe(false);
    expect(isVitalCalculatorEnabled(configs, 'bsa')).toBe(true);
  });

  it('defaults to enabled for standard calculators and disabled for waist_hip when no config exists', () => {
    expect(isVitalCalculatorEnabled([], 'bmi')).toBe(true);
    expect(isVitalCalculatorEnabled(null, 'bsa')).toBe(true);
    expect(isVitalCalculatorEnabled([], 'waist_hip')).toBe(false);
    expect(isVitalCalculatorEnabled([], 'quicki')).toBe(false);
  });

  it('correctly matches aliases like waist-hip or waist_hip_ratio', () => {
    const configs = [{ id: 'waist_hip', visible: false }];
    expect(isVitalCalculatorEnabled(configs, 'waist-hip')).toBe(false);
    expect(isVitalCalculatorEnabled(configs, 'waist_hip_ratio')).toBe(false);
    expect(isVitalCalculatorEnabled(configs, 'hip_ratio')).toBe(false);

    const enabledConfigs = [{ id: 'waist_hip', visible: true }];
    expect(isVitalCalculatorEnabled(enabledConfigs, 'waist_hip')).toBe(true);
    expect(isVitalCalculatorEnabled(enabledConfigs, 'hip_ratio')).toBe(true);
  });
});

describe('isVitalFieldVisible', () => {
  it('respects vitalSettingRows visibility', () => {
    const rows = [
      { id: 'waist', visible: false },
      { id: 'hip', visible: true },
    ];
    expect(isVitalFieldVisible(rows, 'waist')).toBe(false);
    expect(isVitalFieldVisible(rows, 'hip')).toBe(true);
    expect(isVitalFieldVisible(rows, 'temperature')).toBe(true);
  });
});

