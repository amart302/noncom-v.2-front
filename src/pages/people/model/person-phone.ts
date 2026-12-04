export const maskPhone = (phone = '') => {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return 'Не указан';
  return digits.length === 11 && /^[78]/.test(digits)
    ? `+7 (${digits[1]}••) •••-••-${digits.slice(-2)}`
    : `••• ${digits.slice(-2)}`;
};
