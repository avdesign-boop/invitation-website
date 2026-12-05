const FALSE_VALUES = new Set(["false", "off", "0", "no"]);

function flag(name: string, defaultValue: boolean): boolean {
  const value = process.env[name]?.trim().toLowerCase();
  if (!value) {
    return defaultValue;
  }
  return !FALSE_VALUES.has(value);
}

export function signupEnabled(): boolean {
  return flag("SIGNUP_ENABLED", true);
}

export function billingEnabled(): boolean {
  return flag("BILLING_ENABLED", true);
}

export function deviceVerificationEnabled(): boolean {
  return flag("DEVICE_VERIFICATION_ENABLED", true);
}
