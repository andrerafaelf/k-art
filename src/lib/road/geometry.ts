import { LAP } from '#lib/faial.ts';

// The lap of the Kartódromo do Faial as evenly spaced points, with what lies
// beside the asphalt at each one: kerbs and the painted blue run-off. Both
// follow the aerial photo: a kerb and then grass inside the corners, and blue in
// only two places, before the last hairpin and along the main straight.
// y grows to the south, as in the drawing, so a positive offset is to the right.

export const N = 1200;
/** Half the width of the road, in metres */
export const HALF = 3.9;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a: number, b: number, x: number) => {
	const t = clamp((x - a) / (b - a));
	return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const turn = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

const at = (i: number) => ((i % N) + N) % N;

/** The path flattened: it only uses M, C and Z */
function flatten(d: string) {
	const tokens = d.match(/-?[\d.]+|[A-Za-z]/g) ?? [];
	const out: [number, number][] = [];
	let i = 0;
	let c = '';
	let [x, y] = [0, 0];
	while (i < tokens.length) {
		if (/[A-Za-z]/.test(tokens[i])) c = tokens[i++];
		if (c === 'Z') break;
		if (c === 'C') {
			const [x1, y1, x2, y2, x3, y3] = tokens.slice(i, i + 6).map(Number);
			i += 6;
			for (let k = 1; k <= 20; k++) {
				const t = k / 20;
				const u = 1 - t;
				const [a, b, e, f] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
				out.push([a * x + b * x1 + e * x2 + f * x3, a * y + b * y1 + e * y2 + f * y3]);
			}
			[x, y] = [x3, y3];
		} else {
			[x, y] = [Number(tokens[i++]), Number(tokens[i++])];
			out.push([x, y]);
			c = 'L';
		}
	}
	out.push(out[0]);
	return out;
}

function blur(src: Float32Array, r: number) {
	const o = new Float32Array(N);
	for (let i = 0; i < N; i++) {
		let t = 0;
		let w = 0;
		for (let k = -r; k <= r; k++) {
			const g = Math.exp((-2.5 * k * k) / (r * r));
			t += src[at(i + k)] * g;
			w += g;
		}
		o[i] = t / w;
	}
	return o;
}

/** One kerb per corner: joins pieces closer than gap points and drops any shorter than least */
function tidy(on: boolean[], gap: number, least: number) {
	const o = [...on];
	const start = o.indexOf(false);
	for (const [value, limit] of [
		[false, gap],
		[true, least]
	] as const)
		for (let k = 0, from = start; k <= N; k++) {
			const i = start + k;
			if (o[at(i)] === value && k < N) continue;
			if (i - from < limit) for (let j = from; j < i; j++) o[at(j)] = !value;
			from = i + 1;
		}
	return o;
}

function build() {
	const flat = flatten(LAP);
	const run = [0];
	for (let k = 1; k < flat.length; k++) run[k] = run[k - 1] + Math.hypot(flat[k][0] - flat[k - 1][0], flat[k][1] - flat[k - 1][1]);
	const len = run[run.length - 1];
	const step = len / N;

	const px = new Float32Array(N);
	const py = new Float32Array(N);
	for (let i = 0, j = 0; i < N; i++) {
		const s = i * step;
		while (run[j + 1] < s) j++;
		const t = (s - run[j]) / (run[j + 1] - run[j] || 1);
		px[i] = mix(flat[j][0], flat[j + 1][0], t);
		py[i] = mix(flat[j][1], flat[j + 1][1], t);
	}

	const head = new Float32Array(N);
	for (let i = 0; i < N; i++) head[i] = Math.atan2(py[at(i + 2)] - py[at(i - 2)], px[at(i + 2)] - px[at(i - 2)]);
	let curve = new Float32Array(N);
	for (let i = 0; i < N; i++) curve[i] = turn(head[at(i - 3)], head[at(i + 3)]) / (6 * step);
	curve = blur(curve, 8);

	// Racing line: inside at the apex, outside before and after it
	const near = blur(curve, 14);
	const far = blur(curve, 46);
	const raw = new Float32Array(N);
	for (let i = 0; i < N; i++) raw[i] = clamp((near[i] * 1.7 - far[i] * 1.5) * 26, -2.5, 2.5);
	const line = blur(raw, 14);

	// Beside the road, for [left, right]: how much kerb, and metres of blue paint.
	// Blurred along the road, so they taper into its edge.
	const kerb = [-1, 1].map((side) => {
		const inside = tidy(
			Array.from(curve, (c) => c * side > 0.028),
			14,
			12
		);
		return blur(Float32Array.from(inside, Number), 5);
	});
	// Only beside straights: inside a bend a wide edge would fold over itself
	const paint = [-1, 1].map((side) => {
		const p = new Float32Array(N);
		for (let i = 0; i < N; i++) {
			const f = i / N;
			if (side > 0 && f > 0.528 && f < 0.576) p[i] = ((f - 0.528) / 0.048) * 5.2;
			if (side < 0 && f > 0.666 && f < 0.738) p[i] = 3.4 * clamp((f - 0.666) / 0.016);
		}
		return blur(p, 3);
	});

	return { px, py, head, curve, line, kerb, paint, len, step };
}

export type Lap = ReturnType<typeof build>;

let lap: Lap | undefined;
export const theLap = () => (lap ??= build());

export const lerp = (l: Lap, arr: Float32Array, s: number) => {
	const f = s / l.step;
	const i = Math.floor(f);
	return mix(arr[at(i)], arr[at(i + 1)], f - i);
};
export const heading = (l: Lap, s: number) => {
	const f = s / l.step;
	const i = Math.floor(f);
	return l.head[at(i)] + turn(l.head[at(i)], l.head[at(i + 1)]) * (f - i);
};

/** Part of the world covered by the lookup below: x, y, width, height */
export const BOX = [-168, -146, 338, 280] as const;

/** For each cell of a grid over the circuit, the closest point of the lap */
export function nearest(l: Lap) {
	const w = 450;
	const h = 373;
	const ids = new Uint16Array(w * h);
	for (let y = 0; y < h; y++)
		for (let x = 0; x < w; x++) {
			const X = BOX[0] + ((x + 0.5) / w) * BOX[2];
			const Y = BOX[1] + ((y + 0.5) / h) * BOX[3];
			let best = 1e9;
			let id = 0;
			const look = (i: number) => {
				const q = (l.px[i] - X) ** 2 + (l.py[i] - Y) ** 2;
				if (q < best) {
					best = q;
					id = i;
				}
			};
			for (let i = 0; i < N; i += 8) look(i);
			for (let k = id - 8, end = id + 8; k <= end; k++) look(at(k));
			ids[y * w + x] = id;
		}
	return { w, h, ids };
}
