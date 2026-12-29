import { LOGO_MARK, LOGO_WORD } from '#lib/brand.ts';

// What is painted on the asphalt. Each board covers the width of the road and
// BOARD metres of it, with the far end at the top. Letters are stretched along
// the road, as real road lettering is, to read right from a driver's height.

export const BOARD = 24;
export const LAYERS = 5;
const W = 1024;
const H = 3072;

const FONT = 'condensed 850 400px "Archivo Variable"';
const LIME = '#d6f906';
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

/** The starting grid, two by two, in the order the drivers are listed */
export const paintGrid = (size: number, numbers: number[]) =>
	board(size, (g) => {
		for (let i = 0; i < 6; i++) {
			const x = i % 2 ? 560 : 90;
			const y = H - 560 - i * 480;
			g.fillStyle = '#fff';
			g.fillRect(x, y, 374, 26);
			g.fillRect(x, y, 26, 250);
			g.fillRect(x + 348, y, 26, 250);
			const n = numbers[i];
			if (n === undefined) continue;
			const t = String(n);
			const w = t.length > 2 ? 290 : t.length > 1 ? 242 : 134;
			word(g, t, x + (374 - w) / 2, y + 90, w, 330, PLATE);
		}
	});

/** K'ART, without the small print under it, which can't be read on a road */
export const paintLogo = (size: number) =>
	board(size, (g) => {
		g.translate(62, 1500);
		g.scale(900 / 800.56, 5.4);
		g.fillStyle = LIME;
		for (const d of LOGO_MARK) g.fill(new Path2D(d));
		g.fillStyle = '#fff';
		for (const d of LOGO_WORD) g.fill(new Path2D(d));
	});
