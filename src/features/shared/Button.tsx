import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant?: 'solid' | 'outline';
}

const VARIANT_CLASSES = {
  solid: 'bg-orange-800 text-white shadow-sm hover:bg-orange-900',
  outline: 'border border-orange-800 bg-white text-orange-900 hover:bg-orange-50'
};

const Button = ({ variant = 'solid', type = 'button', ...props }: ButtonProps) => (
  <button
    type={type}
    className={`min-h-11 rounded-lg px-5 py-2 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60 ${VARIANT_CLASSES[variant]}`}
    {...props}
  />
);

export default Button;
