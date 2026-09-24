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
    expect(isVitalFieldVisible(rows, 'temperature_method')).toBe(true);
  });

  it('couples temperature and temperature_method visibility so if one is off, both are off', () => {
    const rowsWithTempOff = [
      { id: 'temperature', visible: false },
      { id: 'temperature_method', visible: true },
    ];
    expect(isVitalFieldVisible(rowsWithTempOff, 'temperature')).toBe(false);
    expect(isVitalFieldVisible(rowsWithTempOff, 'temperature_method')).toBe(false);

    const rowsWithMethodOff = [
      { id: 'temperature', visible: true },
      { id: 'temperature_method', visible: false },
    ];
    expect(isVitalFieldVisible(rowsWithMethodOff, 'temperature')).toBe(false);
    expect(isVitalFieldVisible(rowsWithMethodOff, 'temperature_method')).toBe(false);

    const rowsWithBothOn = [
      { id: 'temperature', visible: true },
      { id: 'temperature_method', visible: true },
    ];
    expect(isVitalFieldVisible(rowsWithBothOn, 'temperature')).toBe(true);
    expect(isVitalFieldVisible(rowsWithBothOn, 'temperature_method')).toBe(true);
  });
});

