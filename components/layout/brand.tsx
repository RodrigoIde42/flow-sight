import Image from "next/image";
import Link from "next/link";

export default function Brand() {
	return (
		<Link href="/" className="flex items-center gap-x-3">
			<Image
				src="/logo.png"
				width={36}
				height={36}
				alt=""
				className="rounded-lg"
			/>
			<span className="text-xl font-semibold tracking-tight text-foreground">
				FlowSight
			</span>
		</Link>
	);
}
