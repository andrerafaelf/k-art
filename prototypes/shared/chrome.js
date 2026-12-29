import { LOGO_MARK, LOGO_WORD, LOGO_TAG } from './brand.js';

/** Header and the switch between prototypes. `colours` is [mark, word, tag] */
export function chrome(current, colours = ['#d6f906', '#fff', '#fff']) {
	const paths = [LOGO_MARK, LOGO_WORD, LOGO_TAG].map((set, i) => set.map((d) => `<path fill="${colours[i]}" d="${d}"/>`).join('')).join('');
	document.body.insertAdjacentHTML('afterbegin', `<header class="top"><a class="logo" href="#" aria-label="K'ART Racing Team"><svg viewBox="0 0 800.56 178.63">${paths}</svg></a>
<nav aria-label="Menu">${['Equipa', 'Pilotos', 'Temporada', 'Notícias', 'Parceiros', 'Loja', 'Contacto'].map((x) => `<a href="#">${x}</a>`).join('')}</nav><button class="menu">Menu</button></header>`);
	document.body.insertAdjacentHTML('beforeend', `<div class="pick" role="navigation" aria-label="Protótipos">${[1, 2, 3].map((n) => `<a href="${n}.html" ${n === current ? 'aria-current="page"' : ''} aria-label="Protótipo ${n}">${n}</a>`).join('')}</div>`);
}
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;

export function program(gl, vs, fs) {
	const p = gl.createProgram();
	for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
		const s = gl.createShader(type);
		gl.shaderSource(s, '#version 300 es\n' + src);
		gl.compileShader(s);
		if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
		gl.attachShader(p, s);
	}
	gl.linkProgram(p);
	if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
	const u = {};
	for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
		const n = gl.getActiveUniform(p, i).name.replace('[0]', '');
		u[n] = gl.getUniformLocation(p, n);
	}
	return { p, u };
}
/** Smooth, tileable random texture with mipmaps: four independent channels */
export function noise(gl, size = 512) {
	const d = new Uint8Array(size * size * 4);
	let s = 7;
	for (let i = 0; i < d.length; i++) d[i] = (s = (s * 16807) % 2147483647) >> 8;
	const t = gl.createTexture();
	gl.bindTexture(gl.TEXTURE_2D, t);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
	finish(gl, gl.REPEAT);
	return t;
}
export function finish(gl, wrap) {
	gl.generateMipmap(gl.TEXTURE_2D);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
	const a = gl.getExtension('EXT_texture_filter_anisotropic');
	if (a) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, gl.getParameter(a.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
}
