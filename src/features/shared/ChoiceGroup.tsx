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
}

/** One choice from a short list. Native radio buttons, so the arrow keys work. */
const ChoiceGroup = ({ label, choices, value, onChange }: ChoiceGroupProps) => {
  const name = useId();

  return (
    <fieldset>
      <legend className="mb-2 font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {choices.map((choice) => (
          <label
            key={choice.value}
            className="flex min-h-11 cursor-pointer items-center rounded-md border border-stone-500 bg-white px-4 py-2 hover:bg-stone-100 has-checked:border-orange-800 has-checked:bg-orange-800 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-orange-800"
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
