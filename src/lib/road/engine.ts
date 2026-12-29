import type { PageId } from '#lib/i18n.ts';
import { BOX, N, clamp, heading, lerp, mix, nearest, smooth, theLap, turn } from './geometry.ts';
import { LAYERS, loadFlag, loadLettering, paintGrid, paintLogo, paintTitle, type GridDriver } from './paint.ts';
import { VERTEX, fragment } from './shader.ts';

// The road behind the site. Every page has its own place on the lap with its
// title painted there; going to another page drives to it. The home page is the
// lap itself, driven by scrolling.

export type Place = PageId | 'home';

/** Where each page is, as a share of the lap: always on a straight */
export const PLACES: Record<Place, number> = {
	home: 0.628,
	team: 0.822,
	drivers: 0.704,
	season: 0.006,
	news: 0.075,
	hall: 0.503,
	partners: 0.268,
	shop: 0.406,
	contact: 0.537
};
/** How far past the headline the starting grid is, in metres */
const GRID = 47;
/** The home page's lap stops at the headline, the grid, the season, the logo and the finished circuit */
export const LEGS = 4;
/** Seconds the car takes over each leg at least, however fast the page is scrolled */
const PACE = [1.1, 0.9, 1.5, 2.4];
/** The home page's own boards, close together so the lap is short: the season follows the grid, the logo the first corners */
const SEASON = 0.712;
const LOGO = PLACES.team;

/** Boards: two for titles, so the old one is still there while driving away from it */
const [GRID_LAYER, LOGO_LAYER, SEASON_LAYER] = [2, 3, 4];
const NOWHERE = -9999;

interface Pose {
	s: number;
	x: number;
	y: number;
	z: number;
	yaw: number;
	pitch: number;
	roll: number;
	fov: number;
	high: number;
	/** Moves the view sideways, in half windows, to leave room for the text on the left */
	shift: number;
	/** Moves the view up, in half windows, for the text at the bottom of short phones */
	raise?: number;
}

export interface Scene {
	place: Place;
	lines: string[];
	drivers: GridDriver[];
	/** Painted on the home page's lap */
	season: string[];
}

/** Seconds and metres of the drive up to a page's title */
const ARRIVE = { time: 1.5, far: 48 };
const LEAVE = 0.26;

/** From 0 to 1 at an even pace, pulling away and braking gently */
const ease = (x: number) => {
	const t = clamp(x);
	const [a, b] = [0.12, 0.22];
	const v = 1 / (1 - a / 2 - b / 2);
	return t < a ? (v * t * t) / (2 * a) : t > 1 - b ? 1 - (v * (1 - t) ** 2) / (2 * b) : v * (t - a / 2);
};

export function createRoad(canvas: HTMLCanvasElement, onframe: (k: number) => void, onfail: () => void) {
	const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
	if (!gl) return undefined;

	const lap = theLap();
	const LEN = lap.len;
	const calm = matchMedia('(prefers-reduced-motion: reduce)');
	const small = Math.min(innerWidth, innerHeight) < 600;
	const size = small ? 512 : 1024;

	// ---------- program and textures ----------
	const program = gl.createProgram();
	for (const [type, src] of [
		[gl.VERTEX_SHADER, VERTEX],
		[gl.FRAGMENT_SHADER, fragment(LEN)]
	] as const) {
		const s = gl.createShader(type)!;
		gl.shaderSource(s, src);
		gl.compileShader(s);
		gl.attachShader(program, s);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		console.warn('Road:', gl.getProgramInfoLog(program));
		return undefined;
	}
	gl.useProgram(program);
	const u = (name: string) => gl.getUniformLocation(program, name);
	const at = Object.fromEntries(
		['eye', 'fwd', 'rgt', 'up', 'lens', 'res', 'speed', 'fresh', 'time', 'high', 'current', 'boards'].map((n) => [n, u(n)])
	);

	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	const q = gl.getAttribLocation(program, 'q');
	gl.enableVertexAttribArray(q);
	gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);

	const plain = () => {
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	};
	const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
	const filtered = (target: number, wrap: number) => {
		gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
		gl.texParameteri(target, gl.TEXTURE_WRAP_S, wrap);
		gl.texParameteri(target, gl.TEXTURE_WRAP_T, wrap);
		if (sharp) gl.texParameterf(target, sharp.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
	};

	const near = nearest(lap);
	gl.activeTexture(gl.TEXTURE0);
	gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
	gl.pixelStorei(gl.UNPACK_ALIGNMENT, 2);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16UI, near.w, near.h, 0, gl.RED_INTEGER, gl.UNSIGNED_SHORT, near.ids);
	plain();

	const pts = new Float32Array(N * 8);
	for (let i = 0; i < N; i++) {
		pts.set([lap.px[i], lap.py[i], lap.curve[i], lap.line[i]], i * 4);
		pts.set([lap.kerb[0][i], lap.kerb[1][i], lap.paint[0][i], lap.paint[1][i]], (N + i) * 4);
	}
	gl.activeTexture(gl.TEXTURE1);
	gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, N, 2, 0, gl.RGBA, gl.FLOAT, pts);
	plain();

	// Random grain, the same on every visit
	const grain = new Uint8Array(512 * 512 * 4);
	for (let i = 0, s = 7; i < grain.length; i++) grain[i] = (s = (s * 16807) % 2147483647) >> 8;
	gl.activeTexture(gl.TEXTURE2);
	gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 512, 512, 0, gl.RGBA, gl.UNSIGNED_BYTE, grain);
	gl.generateMipmap(gl.TEXTURE_2D);
	filtered(gl.TEXTURE_2D, gl.REPEAT);

	gl.activeTexture(gl.TEXTURE3);
	gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
	gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
	gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(size * 3)) + 1, gl.RGBA8, size, size * 3, LAYERS);
	filtered(gl.TEXTURE_2D_ARRAY, gl.CLAMP_TO_EDGE);

	['near', 'pts', 'grit', 'board'].forEach((n, i) => gl.uniform1i(u(n), i));
	gl.uniform4f(u('box'), ...BOX);

	const boards = new Float32Array(LAYERS).fill(NOWHERE);
	const put = (layer: number, art: HTMLCanvasElement) =>
		gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, size, size * 3, 1, gl.RGBA, gl.UNSIGNED_BYTE, art);

	// ---------- the camera ----------
	const spot = (p: Place) => PLACES[p] * LEN;
	const phone = () => smooth(0.9, 1.7, innerHeight / innerWidth);

	/** Standing at s and looking down the road; low is 1 at a driver's height, 0 above it */
	function stand(s: number, low: number, z: number, pitch: number, lateral = 0): Pose {
		const h = heading(lap, s);
		return {
			s,
			x: lerp(lap, lap.px, s) - Math.sin(h) * lateral,
			y: lerp(lap, lap.py, s) + Math.cos(h) * lateral,
			z: mix(z, 0.62, low),
			// A driver looks further into the corner
			yaw: h + turn(h, heading(lap, s + mix(5, 10, low))) * 0.8,
			pitch: mix(pitch, -0.075, low),
			roll: clamp(lerp(lap, lap.curve, s) * -1.6, -0.13, 0.13) * low,
			fov: mix(0.52, 0.8, phone()),
			high: 0,
			shift: 0.26 * (1 - phone()) * (1 - low)
		};
	}

	/** The home page: k is how far down the lap the visitor has scrolled, from 0 to 1 */
	function homeView(k: number, back: number): Pose {
		const tall = innerHeight / innerWidth;
		const ph = phone();
		// Where the car stands at each stop, how high, and how far down it looks.
		// On the last leg it rolls on a little past the logo while the view rises.
		const stops = [
			{ s: spot('home') - mix(3.9, 10.5, ph), z: mix(5.3, 7.6, ph), pitch: mix(-0.6, -0.5, ph) },
			{ s: spot('home') + GRID - mix(5.6, 9, ph), z: mix(8.2, 9, ph), pitch: mix(-0.66, -0.55, ph) },
			{ s: LEN * SEASON - mix(4.3, 9, ph), z: mix(5.3, 7.4, ph), pitch: mix(-0.6, -0.55, ph) },
			{ s: LEN * LOGO - mix(4.1, 8.4, ph), z: mix(5.2, 6.6, ph), pitch: mix(-0.625, -0.6, ph) },
			{ s: LEN * LOGO + 16, z: mix(5.2, 6.6, ph), pitch: mix(-0.625, -0.6, ph) }
		];
		const leg = Math.min(Math.floor(k * LEGS), LEGS - 1);
		const last = leg === LEGS - 1;
		// A little scroll either side of a stop leaves the car standing
		const t = clamp((k * LEGS - leg - 0.04) / 0.92);
		const [a, b] = [stops[leg], stops[leg + 1]];
		const s = mix(a.s, b.s, ease(t));
		// Down towards a driver's height as it pulls away, and up again to read the
		// next one; less on a short hop, where it would only bob
		const dip = last ? 0 : smooth(20, 90, b.s - a.s);
		const low = clamp(Math.max(dip * smooth(0.04, 0.34, t) * (1 - smooth(0.62, 0.95, t)), smooth(4, 26, back)));
		const p = stand(s - back, low, mix(a.z, b.z, smooth(0.3, 0.7, t)), mix(a.pitch, b.pitch, smooth(0.3, 0.7, t)), leg ? lerp(lap, lap.line, s) * low : 0);
		p.raise = 0.46 * ph * (1 - smooth(600, 780, innerHeight)) * (leg ? 0 : 1 - smooth(0, 0.4, t));

		// The finish: up off the road in one movement until the whole circuit is in
		// view. It keeps looking at the asphalt ahead, and only leaves it for the
		// middle of the circuit as fast as the height makes that distance look small.
		const rise = last ? smooth(0, 1, t) : 0;
		if (rise === 0) return p;
		const reach = p.z / Math.tan(-p.pitch);
		const [ax, ay] = [p.x + Math.cos(p.yaw) * reach, p.y + Math.sin(p.yaw) * reach];
		p.roll *= 1 - rise;
		p.fov = mix(p.fov, 0.5, rise);
		const upright = ph > 0.5;
		const top = upright
			? Math.max(262 / (2 * p.fov), (215 * tall) / (2 * p.fov)) * 1.1
			: Math.max((262 * tall) / (2 * p.fov), 215 / (2 * p.fov)) * 1.12;
		const z = Math.exp(mix(Math.log(p.z), Math.log(top), rise));
		const e = ((z - p.z) / (top - p.z)) ** 1.7;
		p.z = z;
		p.pitch = mix(p.pitch, -Math.PI / 2, smooth(0, 0.75, rise));
		p.yaw += turn(p.yaw, upright ? 0 : -Math.PI / 2) * smooth(0.05, 0.95, rise);
		const away = z / Math.tan(-p.pitch);
		p.x = mix(ax, upright ? -22 : -74, e) - Math.cos(p.yaw) * away;
		p.y = mix(ay, -6, e) - Math.sin(p.yaw) * away;
		p.high = smooth(0.35, 1, rise);
		p.shift *= 1 - e;
		return p;
	}

	/** Any other page: k is how much of its opening has scrolled away */
	function pageView(place: Place, k: number, back: number): Pose {
		const ph = phone();
		const low = clamp(Math.max(smooth(4, 26, back), smooth(0.1, 0.9, k) * 0.75));
		return stand(spot(place) - mix(4.3, 8.4, ph) - back + k * 7, low, mix(5.2, 6.6, ph), mix(-0.625, -0.6, ph));
	}

	// ---------- running it ----------
	let scene: Scene | undefined;
	let from: { place: Place; at: number } | undefined;
	let k = 0;
	let shown = 0;
	let rate = 0;
	let layer = 0;
	let arrived = 0;
	let speed = 0;
	let lastS = 0;
	let last = 0;
	let look = [0, 0];
	let want = [0, 0];
	let visible = false;
	let raf = 0;
	let scale = Math.min(devicePixelRatio, small ? 1.5 : 1.5);
	let slow = 0;
	let dead = false;
	let ready = false;
	let turnNo = 0;

	/** Set when the canvas needs a new size, which clears it, so only right before drawing */
	let stale = true;

	const again = () => {
		if (!raf && visible && ready && !dead && !document.hidden) raf = requestAnimationFrame(frame);
	};
	const wake = () => {
		if (!raf) last = 0;
		again();
	};
	const fit = () => {
		stale = true;
		wake();
	};

	function pose(now: number): Pose {
		const p = scene!.place;
		// Pulling away from the page being left
		if (from) {
			const t = (now - from.at) / 1000 / LEAVE;
			if (t < 1) return from.place === 'home' ? homeView(0.0, -16 * t * t) : pageView(from.place, t * 0.5, -14 * t * t);
			from = undefined;
			place();
			arrived = now;
			lastS = NaN;
		}
		const t = clamp((now - arrived) / 1000 / ARRIVE.time);
		const back = calm.matches ? 0 : ARRIVE.far * (1 - t) ** 3;
		return p === 'home' ? homeView(shown, back * (1 - smooth(0, 0.05, shown))) : pageView(p, shown, back);
	}

	function frame(now: number) {
		raf = 0;
		if (!scene || !visible || dead) return;
		const still = calm.matches;
		// 60 a second while driving is plenty on faster screens, and 30 while only the mist moves
		const driving = Math.abs(shown - k) > 0.0002 || !!from || now - arrived < ARRIVE.time * 1000;
		if (last && now - last < (driving ? 12 : 29)) return again();
		if (stale) {
			stale = false;
			canvas.width = Math.round(canvas.clientWidth * scale);
			canvas.height = Math.round(canvas.clientHeight * scale);
			gl!.viewport(0, 0, canvas.width, canvas.height);
		}
		const dt = last ? clamp((now - last) / 1000, 0.001, 0.05) : 0.016;
		if (still) shown = k;
		else if (scene.place === 'home') {
			const top = 1 / LEGS / PACE[Math.min(Math.floor(shown * LEGS), LEGS - 1)];
			rate = mix(rate, clamp((k - shown) * 5.5, -top, top), 1 - Math.exp(-dt * 9));
			shown = clamp(shown + rate * dt);
			if (Math.abs(k - shown) < 0.0002 && Math.abs(rate) < 0.002) shown = k;
		} else shown = mix(shown, k, 1 - Math.exp(-dt * 5.5));
		look = look.map((a, i) => mix(a, still ? 0 : want[i], 1 - Math.exp(-dt * 3)));

		const c = pose(now);
		const v = Number.isNaN(lastS) ? 42 : Math.abs(c.s - lastS) / dt;
		speed = still || !last ? 0 : mix(speed, clamp(v / 42), 1 - Math.exp(-dt * 9));
		lastS = c.s;
		last = now;

		const free = 1 - c.high;
		c.yaw += look[0] * 0.05 * free;
		c.pitch += look[1] * 0.02 * free;
		if (c.z < 2 && !still) {
			c.z += Math.sin(now * 0.061) * 0.008 * speed;
			c.pitch += Math.sin(now * 0.083) * 0.0022 * speed;
		}

		const [cy, sy, cp, sp] = [Math.cos(c.yaw), Math.sin(c.yaw), Math.cos(c.pitch), Math.sin(c.pitch)];
		const [cr, sr] = [Math.cos(c.roll), Math.sin(c.roll)];
		const r0 = [-sy, cy, 0];
		const u0 = [-cy * sp, -sy * sp, cp];
		gl!.uniform3f(at.eye, c.x, c.y, c.z);
		const right = [r0[0] * cr + u0[0] * sr, r0[1] * cr + u0[1] * sr, u0[2] * sr];
		const aside = (c.shift * c.fov * canvas.width) / canvas.height;
		const up = [u0[0] * cr - r0[0] * sr, u0[1] * cr - r0[1] * sr, u0[2] * cr];
		const down = (c.raise ?? 0) * c.fov;
		const [fx, fy, fz] = [cy * cp, sy * cp, sp].map((f, i) => f - right[i] * aside - up[i] * down);
		gl!.uniform3f(at.fwd, fx, fy, fz);
		gl!.uniform3f(at.rgt, right[0], right[1], right[2]);
		gl!.uniform3f(at.up, up[0], up[1], up[2]);
		gl!.uniform2f(at.lens, (c.fov * canvas.width) / canvas.height, c.fov);
		gl!.uniform2f(at.res, canvas.width, canvas.height);
		gl!.uniform1f(at.speed, speed);
		gl!.uniform1f(at.fresh, still ? 99 : ((now - arrived) / 1000) * 20 - 4);
		gl!.uniform1f(at.time, still ? 0 : now / 1000);
		gl!.uniform1f(at.high, c.high);
		gl!.uniform1i(at.current, layer);
		gl!.uniform1fv(at.boards, boards);
		gl!.drawArrays(gl!.TRIANGLES, 0, 3);
		onframe(shown);

		// Step the sharpness down on machines that can't keep up
		if (driving && dt > 0.026) {
			if (++slow > 20 && scale > 0.5) {
				scale *= 0.8;
				slow = 0;
				stale = true;
			}
		} else if (driving) slow = Math.max(0, slow - 0.5);

		if (still) {
			if (shown !== k) again();
			return;
		}
		again();
	}

	const onpointer = (e: PointerEvent) => {
		if (e.pointerType === 'mouse') want = [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2];
	};
	const onlost = (e: Event) => {
		e.preventDefault();
		dead = true;
		onfail();
	};
	addEventListener('pointermove', onpointer, { passive: true });
	document.addEventListener('visibilitychange', wake);
	canvas.addEventListener('webglcontextlost', onlost);
	const sizes = new ResizeObserver(fit);
	sizes.observe(canvas);

	/** Puts the boards of the page being shown on the road */
	function place() {
		if (!scene) return;
		// The page just left takes its title with it: the home page's boards may share that road
		boards[1 - layer] = NOWHERE;
		const home = scene.place === 'home';
		boards[GRID_LAYER] = home ? spot('home') + GRID : NOWHERE;
		boards[LOGO_LAYER] = home ? LEN * LOGO : NOWHERE;
		boards[SEASON_LAYER] = home && scene.season.length ? LEN * SEASON : NOWHERE;
	}

	let painted = '';

	/** The grid is painted at once, and again with the flags when they have loaded */
	const flags = new Map<string, CanvasImageSource>();
	async function addFlags(drivers: GridDriver[]) {
		const { flagUrl } = await import('#lib/flags.ts');
		const codes = [...new Set(drivers.map((d) => d.country))].filter((c) => !flags.has(c));
		const loaded = await Promise.allSettled(codes.map(async (c) => flags.set(c, await loadFlag(flagUrl(c)))));
		if (dead || scene?.drivers !== drivers || !loaded.some((l) => l.status === 'fulfilled')) return;
		put(GRID_LAYER, paintGrid(size, drivers, flags));
		gl!.generateMipmap(gl!.TEXTURE_2D_ARRAY);
		fit();
	}

	return {
		/** Goes to a page. Drives there when another one is showing. */
		async go(next: Scene) {
			const mine = ++turnNo;
			await loadLettering([...next.lines, ...next.season, ...next.drivers.map((d) => d.number + d.last)].join(' ')).catch(() => {});
			if (dead || mine !== turnNo) return;

			const moved = scene?.place !== next.place;
			if (moved) layer = 1 - layer;
			put(layer, paintTitle(size, next.lines));
			boards[layer] = spot(next.place);
			const fixed = JSON.stringify([next.drivers, next.season]);
			if (painted !== fixed) {
				painted = fixed;
				put(GRID_LAYER, paintGrid(size, next.drivers, flags));
				put(LOGO_LAYER, paintLogo(size));
				if (next.season.length) put(SEASON_LAYER, paintTitle(size, next.season));
			}
			gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
			if (moved) {
				const now = performance.now();
				from = scene && visible && !calm.matches ? { place: scene.place, at: now } : undefined;
				arrived = now;
				shown = k;
				rate = 0;
				lastS = NaN;
			}
			scene = next;
			// Leaving a page, its boards stay until it is out of sight
			if (!from) place();
			ready = true;
			fit();
			if (next.place === 'home') void addFlags(next.drivers).catch(() => {});
		},
		/** How far the page has scrolled, and whether any of the road is on screen */
		scroll(progress: number, onscreen: boolean) {
			k = progress;
			// Out of sight there is nothing to drive to
			if (!onscreen) shown = k;
			visible = onscreen;
			wake();
		},
		destroy() {
			dead = true;
			cancelAnimationFrame(raf);
			sizes.disconnect();
			removeEventListener('pointermove', onpointer);
			document.removeEventListener('visibilitychange', wake);
			canvas.removeEventListener('webglcontextlost', onlost);
			gl.getExtension('WEBGL_lose_context')?.loseContext();
		}
	};
}

export type Road = NonNullable<ReturnType<typeof createRoad>>;

/**
 * Where a page's place shows in the finished view of the home page's lap, as
 * shares of the window. The same sums as homeView at k = 1.
 */
export function onMap(place: Place, width: number, height: number) {
	const lap = theLap();
	const s = PLACES[place] * lap.len + 12;
	const fov = 0.5;
	const top = Math.max((262 * (height / width)) / (2 * fov), 215 / (2 * fov)) * 1.12;
	const half = top * fov;
	return {
		x: 0.5 + (lerp(lap, lap.px, s) + 74) / (2 * half * (width / height)),
		y: 0.5 + (lerp(lap, lap.py, s) + 6) / (2 * half)
	};
}
