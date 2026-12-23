import { screen, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { en } from '@/i18n/en';

/** Any 6 digits are accepted. */
export const OTP = '123456';

export const windowRow = (time: string) => {
  const row = screen.getAllByRole('listitem').find(({ textContent }) => textContent?.startsWith(time));
  if (!row) throw new Error(`No window at ${time}`);
  return row;
};

export const openForm = async (user: UserEvent, time: string) => {
  await user.click(await screen.findByRole('button', { name: en.selectWindowAt(time) }));
};

export const vehicleInput = (position: number) =>
  screen.getByRole('textbox', { name: en.vehicleLabel(position) });

export const vehicleType = (position: number, name: string) =>
  within(screen.getByRole('group', { name: en.vehicleTypeLabel(position) }))
    .getByRole('radio', { name });

export const fillForm = async (user: UserEvent, vehicles: string[]) => {
  await user.type(screen.getByLabelText(en.nameLabel), 'Anu');
  await user.type(screen.getByLabelText(en.phoneLabel), '+91 98765 43210');
  await user.selectOptions(screen.getByLabelText(en.spacesLabel), String(vehicles.length));
  for (const [index, vehicle] of vehicles.entries()) {
    await user.type(vehicleInput(index + 1), vehicle);
  }
};

export const submit = (user: UserEvent) => user.click(screen.getByRole('button', { name: en.submit }));

export const enterCode = async (user: UserEvent, code: string) => {
  const input = await screen.findByLabelText(en.otpLabel);
  await user.clear(input);
  await user.type(input, code);
  await user.click(screen.getByRole('button', { name: en.otpVerify }));
};

/** Presses Book with a phone number that still has to be verified, and verifies it. */
export const submitAndVerify = async (user: UserEvent) => {
  await submit(user);
  await enterCode(user, OTP);
};
