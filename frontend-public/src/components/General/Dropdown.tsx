import { useT } from "../../i18n";
import "../../styles/general/dropdown.css";

type DropdownOption<T extends string | number = string | number> = {
  label: string;
  value: T;
};

type Props<T extends string | number> = {
  value: T;
  options: readonly DropdownOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  label?: string;
};

function Dropdown<T extends string | number>({
  value,
  options,
  onChange,
  placeholder,
  label,
}: Props<T>) {
  const t = useT();
  return (
    <div className="dropdown-wrapper">
      <label htmlFor="select">{label}</label>
      <select
        id="select"
        value={String(value)}
        aria-label={t("listings.sortLabel")}
        onChange={(e) => {
          const selected = options.find(
            (o) => String(o.value) === e.target.value,
          );
          if (selected) onChange(selected.value);
        }}
      >
        {placeholder && <option value="">{placeholder}</option>}

        {options.map((opt) => (
          <option key={String(opt.value)} value={String(opt.value)}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default Dropdown;
