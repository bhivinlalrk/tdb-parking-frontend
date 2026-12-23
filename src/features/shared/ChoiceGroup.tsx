import { useId } from 'react';

interface Choice {
  value: string;
  label: string;
}

interface ChoiceGroupProps {
  label: string;
  choices: Choice[];
  value: string;
  onChange: (value: string) => void;
  /** Tailwind grid columns, to suit the number of choices. */
  columns: string;
}

/** One choice from a short list. Native radio buttons, so the arrow keys work. */
const ChoiceGroup = ({ label, choices, value, onChange, columns }: ChoiceGroupProps) => {
  const name = useId();

  return (
    <fieldset>
      <legend className="mb-3 font-semibold text-stone-800">{label}</legend>
      <div className={`grid gap-2 ${columns}`}>
        {choices.map((choice) => (
          <label
            key={choice.value}
            className="flex min-h-12 cursor-pointer items-center justify-center rounded-lg border border-stone-500 bg-white px-2 py-2 text-center font-medium transition-colors hover:border-orange-800 hover:bg-orange-50 has-checked:border-orange-800 has-checked:bg-orange-800 has-checked:text-white has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-orange-800"
          >
            <input
              type="radio"
              className="sr-only"
              name={name}
              value={choice.value}
              checked={choice.value === value}
              onChange={() => onChange(choice.value)}
            />
            {choice.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
};

export default ChoiceGroup;
