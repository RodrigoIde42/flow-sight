import { useOpenAccount } from "@/features/accounts/hooks/use-open-accounts";

type Props = {
	account: string;
	accountId: string;
};

export default function AccountColumn({ account, accountId }: Props) {
	const { onOpen: onOpenAccount } = useOpenAccount();

	const onClick = () => {
		onOpenAccount(accountId);
	};

	return (
		<button
			type="button"
			onClick={onClick}
			className="flex items-center cursor-pointer hover:underline"
		>
			{account}
		</button>
	);
}
