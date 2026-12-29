import { LOGO_H, LOGO_MARK, LOGO_TAG, LOGO_W, LOGO_WORD } from '#lib/brand.ts';
import { clamp } from './geometry.ts';

// What is painted on the asphalt. Each board covers the width of the road and
// BOARD metres of it, with the far end at the top. Letters are stretched along
// the road, as real road lettering is, to read right from a driver's height.

export const BOARD = 24;
export const LAYERS = 5;
const W = 1024;
const H = 3072;

const FONT = 'condensed 850 400px "Archivo Variable"';
const LIME = '#d6f906';
const BLUE = '#44b8f3';
const PLATE = '#feda00';

type Ctx = CanvasRenderingContext2D;

export const loadLettering = (text: string) => document.fonts.load(FONT, text || 'K');

/** A word filling w by h, left aligned; short words keep their proportions instead of filling the width */
function word(g: Ctx, text: string, x: number, y: number, w: number, h: number, colour: string) {
	g.save();
	g.font = FONT;
	g.fillStyle = colour;
	const m = g.measureText(text);
	const cap = g.measureText('H').actualBoundingBoxAscent;
	const natural = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
	g.translate(x, y + h);
	g.scale(Math.min(w / natural, (h / cap) * 0.62), h / cap);
	g.fillText(text, m.actualBoundingBoxLeft, 0);
	g.restore();
}

/** How wide a word is at a height, in its own proportions on the road */
function wide(g: Ctx, text: string, h: number) {
	g.save();
	g.font = FONT;
	const m = g.measureText(text);
	const cap = g.measureText('H').actualBoundingBoxAscent;
	g.restore();
	return (m.actualBoundingBoxRight + m.actualBoundingBoxLeft) * (h / cap) * 0.62;
}

function board(size: number, draw: (g: Ctx) => void) {
	const c = document.createElement('canvas');
	c.width = size;
	c.height = size * 3;
	const g = c.getContext('2d')!;
	g.scale(size / W, size / W);
	draw(g);
	return c;
}

/** A title, last line nearest and in lime */
export const paintTitle = (size: number, lines: string[]) =>
	board(size, (g) => {
		const text = lines.map((l) => l.replace(/[\s.,…]+$/, '').trim().toLocaleUpperCase('pt')).filter(Boolean);
		const n = Math.max(text.length, 1);
		const gap = 190;
		const h = Math.min(860, (H - 150 - gap * (n - 1)) / n);
		text.forEach((t, i) => {
			const y = H - 40 - (n - i) * h - (n - 1 - i) * gap;
			word(g, t, 40, y, 944, h, i === n - 1 ? LIME : '#fff');
		});
	});

export interface GridDriver {
	number: number;
	last: string;
	country: string;
}

/** Places on the starting grid */
export const PLACES_ON_GRID = 8;

/**
 * The starting grid, two by two, in the order the drivers are listed: number,
 * then flag and surname. More than six drivers stand closer together.
 */
export const paintGrid = (size: number, drivers: GridDriver[], flags: Map<string, CanvasImageSource>) =>
	board(size, (g) => {
		const places = clamp(drivers.length, 6, PLACES_ON_GRID);
		const pitch = 2880 / places;
		// Heights are for a pitch of 480
		g.scale(1, pitch / 480);
		const bottom = (H * 480) / pitch;
		for (let i = 0; i < places; i++) {
			const x = i % 2 ? 545 : 75;
			const y = bottom - 660 - i * 480;
			g.fillStyle = '#fff';
			g.fillRect(x, y, 404, 26);
			g.fillRect(x, y, 26, 250);
			g.fillRect(x + 378, y, 26, 250);
			const d = drivers[i];
			if (!d) continue;
			const t = String(d.number);
			const w = t.length > 2 ? 290 : t.length > 1 ? 242 : 134;
			word(g, t, x + (404 - w) / 2, y + 80, w, 330, PLATE);
			// A small line under the number, flag and surname centred together
			const name = d.last.toLocaleUpperCase('pt');
			const long = Math.min(wide(g, name, 78), 215);
			const left = x + (404 - long - 58) / 2;
			const flag = flags.get(d.country);
			if (flag) g.drawImage(flag, left, y + 452, 46, 78);
			word(g, name, left + 58, y + 452, long, 78, '#fff');
		}
	});

/** A country's flag, ready to paint. Firefox needs the size written in the file. */
export async function loadFlag(url: string) {
	const svg = (await (await fetch(url)).text()).replace('<svg ', '<svg width="640" height="480" ');
	const img = new Image();
	img.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
	await img.decode();
	return img;
}

/** The whole logo in the team's colours, at the near end like the titles */
export const paintLogo = (size: number) =>
	board(size, (g) => {
		g.translate(42, H - 40 - LOGO_H * 6.4);
		g.scale(940 / LOGO_W, 6.4);
		g.fillStyle = LIME;
		for (const d of LOGO_MARK) g.fill(new Path2D(d));
		g.fillStyle = BLUE;
		for (const d of [...LOGO_WORD, ...LOGO_TAG]) g.fill(new Path2D(d));
	});
