import { normalisePhone } from '@/lib/phone';
import { normaliseVehicleNumber } from '@/lib/vehicle';

describe('normalisePhone', () => {
  it.each(['9876543210', '+91 98765 43210', '91-9876543210', '098765 43210'])(
    'reads %s as the same number',
    (input) => expect(normalisePhone(input)).toBe('9876543210')
  );

  it.each(['', '12345', '1234567890', '98765432101', '98765abcde'])(
    'rejects "%s"',
    (input) => expect(normalisePhone(input)).toBeNull()
  );
});

describe('normaliseVehicleNumber', () => {
  it.each(['KL01AB1234', 'kl 01 ab 1234', 'KL-01-AB-1234'])(
    'reads %s as the same vehicle',
    (input) => expect(normaliseVehicleNumber(input)).toBe('KL01AB1234')
  );

  it('accepts a BH series number', () => {
    expect(normaliseVehicleNumber('22 BH 1234 AA')).toBe('22BH1234AA');
  });

  it.each(['', 'KL', '1234', 'KL01AB12345'])(
    'rejects "%s"',
    (input) => expect(normaliseVehicleNumber(input)).toBeNull()
  );
});
