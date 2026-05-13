export function sum(values: number[]) {
	return values.reduce((a, b) => a + b, 0);
}

export function mean(values: number[], sampleSize?: number) {
	if (values.length === 0) return 0;
	if (sampleSize && sampleSize === 0) return 0;
	return sum(values) / (sampleSize ?? values.length);
}

export function std(values: number[]) {
	const m = mean(values);
	const variance = mean(values.map((val) => (val - m) ** 2));
	return Math.sqrt(variance);
}
