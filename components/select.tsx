"use client";

import { useMemo } from "react";
import type { SingleValue } from "react-select";
import CreatableSelect from "react-select/creatable";

type Props = {
	onChangeAction: (value?: string) => void;
	onCreateAction?: (value: string) => void;
	options?: { label: string; value: string }[];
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
	const onSelect = (option: SingleValue<{ label: string; value: string }>) => {
		onChangeAction(option?.value);
	};

	const formattedValue = useMemo(() => {
		return options.find((option) => option.value === value);
	}, [options, value]);

	return (
		<CreatableSelect
			placeholder={placeholder}
			className="text-sm h-10"
			styles={{
				control: (base) => ({
					...base,
					borderColor: "#E2E8F0",
					":hover": {
						borderColor: "#E2E8F0",
					},
				}),
			}}
			value={formattedValue}
			onChange={onSelect}
			options={options}
			onCreateOption={onCreateAction}
			isDisabled={disabled}
		/>
	);
}
