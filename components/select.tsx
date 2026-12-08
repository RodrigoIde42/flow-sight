"use client";

import { useMemo } from "react";
import type { SingleValue, StylesConfig } from "react-select";
import CreatableSelect from "react-select/creatable";

type Option = { label: string; value: string };

// react-select paints its own (light) colors; map every part to the theme
// tokens so the menu stays readable in the dark theme.
const selectStyles: StylesConfig<Option, false> = {
	control: (base, state) => ({
		...base,
		minHeight: "2.25rem",
		backgroundColor: "color-mix(in oklab, var(--color-input) 30%, transparent)",
		borderColor: state.isFocused ? "var(--color-ring)" : "var(--color-input)",
		borderRadius: "calc(var(--radius) - 2px)",
		boxShadow: state.isFocused
			? "0 0 0 3px color-mix(in oklab, var(--color-ring) 50%, transparent)"
			: "none",
		":hover": { borderColor: "var(--color-ring)" },
		opacity: state.isDisabled ? 0.5 : 1,
	}),
	singleValue: (base) => ({ ...base, color: "var(--color-foreground)" }),
	input: (base) => ({ ...base, color: "var(--color-foreground)" }),
	placeholder: (base) => ({ ...base, color: "var(--color-muted-foreground)" }),
	menu: (base) => ({
		...base,
		backgroundColor: "var(--color-popover)",
		border: "1px solid var(--color-border)",
		borderRadius: "calc(var(--radius) - 2px)",
		boxShadow: "0 10px 30px rgb(0 0 0 / 0.35)",
		overflow: "hidden",
		zIndex: 50,
	}),
	menuList: (base) => ({ ...base, padding: 4 }),
	option: (base, state) => ({
		...base,
		borderRadius: "calc(var(--radius) - 4px)",
		cursor: "pointer",
		color: state.isSelected
			? "var(--color-primary-foreground)"
			: "var(--color-popover-foreground)",
		backgroundColor: state.isSelected
			? "var(--color-primary)"
			: state.isFocused
				? "var(--color-accent)"
				: "transparent",
		":active": { backgroundColor: "var(--color-accent)" },
	}),
	noOptionsMessage: (base) => ({
		...base,
		color: "var(--color-muted-foreground)",
	}),
	indicatorSeparator: (base) => ({
		...base,
		backgroundColor: "var(--color-border)",
	}),
	dropdownIndicator: (base) => ({
		...base,
		color: "var(--color-muted-foreground)",
		":hover": { color: "var(--color-foreground)" },
	}),
};

type Props = {
	onChangeAction: (value?: string) => void;
	onCreateAction?: (value: string) => void;
	options?: Option[];
	value?: string | null | undefined;
	disabled?: boolean;
	placeholder?: string;
};

export default function Select({
	value,
	onChangeAction,
	onCreateAction,
	disabled,
	options = [],
	placeholder,
}: Props) {
	const onSelect = (option: SingleValue<Option>) => {
		onChangeAction(option?.value);
	};

	const formattedValue = useMemo(() => {
		return options.find((option) => option.value === value);
	}, [options, value]);

	return (
		<CreatableSelect
			placeholder={placeholder}
			className="text-sm h-10"
			styles={selectStyles}
			value={formattedValue}
			onChange={onSelect}
			options={options}
			onCreateOption={onCreateAction}
			isDisabled={disabled}
		/>
	);
}
