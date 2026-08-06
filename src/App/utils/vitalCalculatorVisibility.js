export function isVitalCalculatorEnabled(calculatorConfigs = [], calculatorId) {
  if (!calculatorId) return true;

  const config = (calculatorConfigs || []).find((item) => item?.id === calculatorId);
  if (!config) return true;

  return config.visible !== false;
}
