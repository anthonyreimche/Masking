//#region src/rt.ts
var e, t;
function n(n) {
	t = n, e = n.react;
}
//#endregion
//#region src/masks.ts
var r = [
	"red",
	"orange",
	"yellow",
	"green",
	"aqua",
	"blue",
	"purple",
	"magenta"
], i = ["core.basic"];
function a() {
	return {
		exposure: 0,
		contrast: 0,
		highlights: 0,
		shadows: 0,
		whites: 0,
		blacks: 0,
		saturation: 0,
		vibrance: 0,
		temperature: 0,
		tint: 0,
		texture: 0,
		clarity: 0,
		dehaze: 0,
		sharpness: 0
	};
}
function o() {
	return {
		lo: 0,
		hi: 1,
		loFeather: .1,
		hiFeather: .1
	};
}
function s() {
	return {
		r: .18,
		g: .18,
		b: .18,
		hueRange: .15,
		satRange: .3,
		smoothness: .25
	};
}
function c(e) {
	return [
		"hue",
		"saturation",
		"luminance"
	].every((t) => r.every((n) => e[t][n] === 0));
}
function l(e) {
	return e.contrast !== 0 || e.saturation !== 0 || e.vibrance !== 0 || e.whites !== 0 || e.blacks !== 0 || e.clarity !== 0 || e.sharpness !== 0 || e.texture !== 0 || e.dehaze !== 0;
}
//#endregion
//#region src/transform.ts
function u(e, t) {
	let n = Array(9);
	for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) n[r * 3 + i] = e[r * 3 + 0] * t[0 + i] + e[r * 3 + 1] * t[3 + i] + e[r * 3 + 2] * t[6 + i];
	return n;
}
function d(e, t, n) {
	let r = e[0] * t + e[1] * n + e[2], i = e[3] * t + e[4] * n + e[5], a = e[6] * t + e[7] * n + e[8], o = a === 0 ? 1e-6 : a;
	return {
		x: r / o,
		y: i / o
	};
}
function f(e) {
	let t = Math.cos(e), n = Math.sin(e);
	return [
		t,
		-n,
		0,
		n,
		t,
		0,
		0,
		0,
		1
	];
}
function p(e, t) {
	return [
		e,
		0,
		0,
		0,
		t,
		0,
		0,
		0,
		1
	];
}
function m(e, t) {
	return [
		1,
		0,
		e,
		0,
		1,
		t,
		0,
		0,
		1
	];
}
function h(e) {
	return [[
		e,
		0,
		-.5 * e,
		0,
		1,
		-.5,
		0,
		0,
		1
	], [
		1 / e,
		0,
		.5,
		0,
		1,
		.5,
		0,
		0,
		1
	]];
}
function g(e, t, n) {
	return {
		theta: e * Math.PI / 180,
		gh: t.perspectiveH / 100 * .6,
		gv: t.perspectiveV / 100 * .6,
		as: 1.5 ** (t.aspect / 100),
		s: 2 ** ((t.scale - 100) / 200),
		tx: t.offsetX / 100 * .5 * n,
		ty: t.offsetY / 100 * .5,
		fh: t.flipH ? -1 : 1,
		fv: t.flipV ? -1 : 1
	};
}
function _(e, t, n) {
	let { theta: r, gh: i, gv: a, as: o, s, tx: c, ty: l, fh: d, fv: _ } = g(e, t, n), [v, y] = h(n), b = p(d, _), x = [
		1,
		0,
		0,
		0,
		1,
		0,
		-i,
		-a,
		1
	], S = p(1 / o, o), C = p(1 / s, 1 / s), w = m(-c, -l), T = u(f(r), b);
	return T = u(T, x), T = u(T, S), T = u(T, C), T = u(T, w), u(y, u(T, v));
}
function v(e, t, n) {
	let { theta: r, gh: i, gv: a, as: o, s, tx: c, ty: l, fh: d, fv: _ } = g(e, t, n), [v, y] = h(n), b = [
		1,
		0,
		0,
		0,
		1,
		0,
		i,
		a,
		1
	], x = p(d, _), S = u(m(c, l), p(s, s));
	return S = u(S, p(o, 1 / o)), S = u(S, b), S = u(S, x), S = u(S, f(-r)), u(y, u(S, v));
}
//#endregion
//#region src/state.ts
var y = {
	size: "brushSize",
	feather: "brushFeather",
	opacity: "brushOpacity",
	flow: "brushFlow"
}, b = {
	activeTool: "none",
	maskToolType: "radial",
	maskCompMode: "add",
	maskAddTarget: "new",
	selectedMaskId: null,
	selectedComponentId: null,
	hoveredMaskId: null,
	maskTab: "coverage",
	brushPreview: !1,
	brushErase: !1,
	maskColorPicking: !1
};
function x() {
	let e = t.develop.brush.defaults;
	return {
		...b,
		brushSize: e.size,
		brushFeather: e.feather,
		brushOpacity: e.opacity,
		brushFlow: e.flow
	};
}
var S, C = /* @__PURE__ */ new Set(), w = () => S;
function T(e) {
	S = {
		...S,
		...e
	};
	for (let e of C) e();
}
var E = !1, D = () => E, ee = (e) => {
	E = e;
}, O = () => ee(!1), k = () => {
	E = !1, T(x());
}, A = (e) => (C.add(e), () => void C.delete(e)), te = () => e.useSyncExternalStore(A, w), j = () => T({
	activeTool: "none",
	selectedMaskId: null,
	selectedComponentId: null,
	hoveredMaskId: null
}), M = 0, N = (e) => `${e}-${Date.now().toString(36)}-${M++}`, P = () => t.stores.useDevelopStore.getState().params.masks, F = (e) => t.stores.useDevelopStore.getState().setParam("masks", e), I = (e, t) => F(P().map((n) => n.id === e ? {
	...n,
	components: t(n.components)
} : n));
function L(e, t) {
	return P().find((t) => t.id === e)?.components.find((e) => e.id === t);
}
function ne(e) {
	P().length >= 16 || (F([...P(), e]), T({
		selectedMaskId: e.id,
		selectedComponentId: e.components[e.components.length - 1]?.id ?? null,
		maskTab: "coverage"
	}));
}
function R(e, t) {
	I(e, (e) => [...e, t]), T({
		selectedMaskId: e,
		selectedComponentId: t.id
	});
}
function z(e, t, n) {
	I(e, (e) => e.map((e) => e.id === t ? {
		...e,
		...n
	} : e));
}
function re(e, t) {
	let n = [];
	for (let r of P()) {
		if (r.id !== e) {
			n.push(r);
			continue;
		}
		let i = r.components.filter((e) => e.id !== t);
		i.length > 0 && n.push({
			...r,
			components: i
		});
	}
	F(n);
	let r = !n.some((t) => t.id === e);
	T({
		selectedMaskId: r ? null : S.selectedMaskId,
		selectedComponentId: S.selectedComponentId === t ? null : S.selectedComponentId,
		hoveredMaskId: r && S.hoveredMaskId === e ? null : S.hoveredMaskId
	});
}
function ie(e, t) {
	I(e, (e) => e.map((e) => {
		if (e.id !== t) return e;
		let n = e.mode === "add" ? "subtract" : e.mode === "subtract" ? "intersect" : "add";
		return {
			...e,
			mode: n
		};
	}));
}
function ae(e) {
	let t = e === "lumRange" ? { lumRange: o() } : { colorRange: s() }, n = P().find((e) => e.id === S.selectedMaskId) ?? null;
	if (n) {
		let r = n.components.length > 0 ? "intersect" : "add";
		R(n.id, {
			id: N("comp"),
			kind: e,
			mode: r,
			invert: !1,
			...t
		});
	} else ne({
		id: N("mask"),
		name: e === "lumRange" ? "Luminance" : "Colour",
		visible: !0,
		invert: !1,
		opacity: 100,
		adj: a(),
		panels: [...i],
		components: [{
			id: N("comp"),
			kind: e,
			mode: "add",
			invert: !1,
			...t
		}]
	});
}
function B(e, t, n) {
	I(e, (e) => e.map((e) => e.id === t && e.brush ? {
		...e,
		brush: {
			...e.brush,
			dabs: [...e.brush.dabs, n]
		}
	} : e));
}
var V = [], oe = () => t.develop.useMaskComponentKinds?.() ?? V, H = () => t.extensions?.useSettled() ?? !0, U = (e) => e.reduce((e, t) => e + t.components.filter((e) => e.kind === "extension").length, 0);
function se(e, t, n, r) {
	if (U(P()) >= 4) return null;
	let o = {
		id: N("comp"),
		kind: "extension",
		mode: r,
		invert: !1,
		extension: t
	};
	if (e !== "new") return R(e, o), {
		maskId: e,
		compId: o.id
	};
	if (P().length >= 16) return null;
	let s = {
		id: N("mask"),
		name: n,
		visible: !0,
		invert: !1,
		opacity: 100,
		adj: a(),
		panels: [...i],
		components: [o]
	};
	return ne(s), {
		maskId: s.id,
		compId: o.id
	};
}
function ce(e, t, n) {
	I(e, (e) => e.map((e) => e.id === t && e.extension ? {
		...e,
		extension: {
			...e.extension,
			values: {
				...e.extension.values,
				...n
			}
		}
	} : e));
}
var le = (e, n) => t.stores.useDevelopStore.getState().updateMask(e, { name: n });
function ue(e) {
	F(P().filter((t) => t.id !== e)), T({
		selectedMaskId: S.selectedMaskId === e ? null : S.selectedMaskId,
		selectedComponentId: S.selectedMaskId === e ? null : S.selectedComponentId,
		hoveredMaskId: S.hoveredMaskId === e ? null : S.hoveredMaskId
	});
}
//#endregion
//#region src/viz.ts
function de(e, t, n, r, i = null) {
	return t && e.some((e) => e.id === t) ? t : i && n === i ? null : n && r === "coverage" && e.some((e) => e.id === n) ? n : null;
}
function fe(e, t) {
	if (t.activeTool !== "mask" || t.maskToolType !== "brush") return null;
	let n = e.find((e) => e.id === t.selectedMaskId), r = n?.components.find((e) => e.id === t.selectedComponentId);
	return !n || !r?.brush || r.mode !== "add" || r.invert || n.invert ? null : {
		maskId: n.id,
		dabs: r.brush.dabs
	};
}
//#endregion
//#region src/MaskCanvas.tsx
function pe(e, t, n, r, i) {
	let a = d(n, r, i), o = (a.x - t.x) / t.width, s = (a.y - t.y) / t.height;
	return {
		x: e.x + o * e.w,
		y: e.y + s * e.h
	};
}
var W = 13, me = .06, he = Math.PI / 12, G = {
	add: "#4aa3ff",
	addDim: "rgba(255,255,255,0.5)",
	sub: "#ff7a4a",
	subDim: "rgba(255,150,90,0.5)"
};
function ge(e, t, n, r) {
	let i = (r, i) => pe(e, t, n, r, i), a = (e, t, n, i) => ({
		x: n + e / r,
		y: i + t
	});
	return {
		toScreen: i,
		radialHandle: (e, t) => {
			if (t === "center") return i(e.cx, e.cy);
			let n = Math.cos(e.angle), o = Math.sin(e.angle), s = 0, c = 0;
			t === "e" ? s = e.rx * r : t === "w" ? s = -e.rx * r : c = t === "n" ? -e.ry : t === "s" ? e.ry : -(e.ry + me);
			let l = a(n * s - o * c, o * s + n * c, e.cx, e.cy);
			return i(l.x, l.y);
		},
		rotatedEllipsePath: (e) => {
			let t = Math.cos(e.angle), n = Math.sin(e.angle), o = [];
			for (let s = 0; s <= 48; s++) {
				let c = s / 48 * Math.PI * 2, l = e.rx * r * Math.cos(c), u = e.ry * Math.sin(c), d = a(t * l - n * u, n * l + t * u, e.cx, e.cy), f = i(d.x, d.y);
				o.push(`${f.x.toFixed(1)},${f.y.toFixed(1)}`);
			}
			return "M" + o.join("L") + "Z";
		}
	};
}
function _e() {
	let e = { at: null }, t = /* @__PURE__ */ new Set();
	return {
		get: () => e,
		set(n) {
			e = n;
			for (let e of t) e();
		},
		subscribe(e) {
			return t.add(e), () => void t.delete(e);
		}
	};
}
function K(e, t, n) {
	let r = (t.x - e.x) * n, i = t.y - e.y, a = Math.hypot(r, i);
	if (a < 1e-6) return t;
	let o = Math.round(Math.atan2(i, r) / (Math.PI / 4)) * (Math.PI / 4);
	return {
		x: e.x + Math.cos(o) * a / n,
		y: e.y + Math.sin(o) * a
	};
}
function ve({ rect: n }) {
	let r = t.stores.useDevelopStore, o = r((e) => e.params.masks), c = r((e) => e.params.straighten), l = r((e) => e.params.transform), u = r((e) => e.params.crop), { region: f, imageAspect: p, rect: m } = t.develop.useDevelopOverlay(), h = te(), g = oe(), { activeTool: y, maskToolType: b, selectedMaskId: x, selectedComponentId: S, maskColorPicking: C } = h, [E] = e.useState(_e), [D, ee] = e.useState(null), O = e.useRef(null), k = e.useRef(null), A = e.useMemo(() => n, [
		n.x,
		n.y,
		n.w,
		n.h
	]), j = f ?? u, M = e.useMemo(() => v(c, l, p), [
		c,
		l,
		p
	]), P = e.useMemo(() => _(c, l, p), [
		c,
		l,
		p
	]), { toScreen: F, radialHandle: I } = ge(A, j, M, p), ie = (e, t) => {
		let n = (e - A.x) / A.w, r = (t - A.y) / A.h;
		return d(P, j.x + n * j.width, j.y + r * j.height);
	}, ae = (e) => t.develop.framePoint(e.currentTarget, e.clientX, e.clientY), V = r.getState, H = o.find((e) => e.id === x) ?? null, U = H?.components.find((e) => e.id === S) ?? null;
	function ce(e, t) {
		let n = U;
		if (!n) return null;
		if (n.kind === "radial" && n.radial) {
			let r = I(n.radial, "rotate");
			if (Math.hypot(e - r.x, t - r.y) <= W) return "radial-rotate";
			for (let [r, i] of [
				["e", "radial-e"],
				["w", "radial-w"],
				["n", "radial-n"],
				["s", "radial-s"]
			]) {
				let a = I(n.radial, r);
				if (Math.hypot(e - a.x, t - a.y) <= W) return i;
			}
			let i = I(n.radial, "center");
			if (Math.hypot(e - i.x, t - i.y) <= W) return "radial-move";
		} else if (n.kind === "linear" && n.linear) {
			let r = F(n.linear.x0, n.linear.y0), i = F(n.linear.x1, n.linear.y1);
			if (Math.hypot(e - r.x, t - r.y) <= W) return "linear-p0";
			if (Math.hypot(e - i.x, t - i.y) <= W) return "linear-p1";
		}
		return null;
	}
	function le(e) {
		let t = N("mask");
		return ne({
			id: t,
			name: e.kind[0].toUpperCase() + e.kind.slice(1),
			visible: !0,
			invert: !1,
			opacity: 100,
			adj: a(),
			panels: [...i],
			components: [e]
		}), t;
	}
	function ue(e) {
		return e.maskAddTarget === "new" ? "new" : e.selectedMaskId && o.some((t) => t.id === e.selectedMaskId) ? e.selectedMaskId : "new";
	}
	async function de(e, n, r, i) {
		if (!m) return;
		let a = (r - m.x) / m.w, o = (i - m.y) / m.h;
		if (a < 0 || a > 1 || o < 0 || o > 1) return;
		let c = V().photoId, l = await t.develop.probeMaskColour(a, o), u = V().photoId === c ? L(e, n) : void 0;
		l && u && (z(e, n, { colorRange: {
			...u.colorRange ?? s(),
			r: l[0],
			g: l[1],
			b: l[2]
		} }), V().commitEdit("Colour Range Pick"));
	}
	function pe(e, t, n, r) {
		if (t.x < 0 || t.x > 1 || t.y < 0 || t.y > 1) return;
		let i = {
			u: t.x,
			v: t.y,
			alt: n.altKey,
			shift: n.shiftKey
		}, a = e.commitLabel ?? e.label, o = ue(r);
		if (o !== "new" && H?.id === o && U?.extension?.type === e.type && H && U?.extension) {
			let n = e.onPoint?.(U.extension.values, i);
			if (!n) return;
			z(H.id, U.id, { extension: {
				type: e.type,
				values: n
			} }), O.current = {
				kind: "extension",
				maskId: H.id,
				compId: U.id,
				downSrc: t,
				commitLabel: a
			};
			return;
		}
		let s = e.onPoint?.(e.create(), i) ?? e.create(), c = se(o, {
			type: e.type,
			values: s
		}, e.label, o === "new" ? "add" : r.maskCompMode);
		c && (T({ maskAddTarget: "current" }), O.current = {
			kind: "extension",
			maskId: c.maskId,
			compId: c.compId,
			downSrc: t,
			commitLabel: a
		});
	}
	let me = (e) => {
		let t = w();
		if (e.button !== 0 || t.activeTool !== "mask") return;
		let { x: n, y: r } = ae(e);
		e.currentTarget.setPointerCapture(e.pointerId);
		let i = ie(n, r);
		if (t.maskColorPicking && H && U?.kind === "colorRange") {
			T({
				maskColorPicking: !1,
				activeTool: "none"
			}), de(H.id, U.id, n, r);
			return;
		}
		let a = ce(n, r);
		if (a && H && U) {
			O.current = {
				kind: a,
				maskId: H.id,
				compId: U.id,
				downSrc: i
			};
			return;
		}
		if (b !== "brush" && b !== "radial" && b !== "linear") {
			let n = g.find((e) => e.type === b);
			n && pe(n, i, e, t);
			return;
		}
		let s = t.maskCompMode;
		if (b === "brush") {
			let n = ue(t), r, a, c = n === "new" ? null : o.find((e) => e.id === n), l = c?.components.find((e) => e.id === t.selectedComponentId) ?? null, u = l && l.kind === "brush" && l.mode === s ? l : null;
			if (u && c) r = c.id, a = u.id, T({
				selectedMaskId: r,
				selectedComponentId: a
			});
			else {
				a = N("comp");
				let e = {
					id: a,
					kind: "brush",
					mode: s,
					invert: !1,
					brush: {
						dabs: [],
						feather: t.brushFeather
					}
				};
				n === "new" ? r = le(e) : (r = n, R(r, e)), T({ maskAddTarget: "current" });
			}
			let d = {
				radius: t.brushSize,
				erase: e.altKey || t.brushErase,
				feather: t.brushFeather,
				opacity: t.brushOpacity,
				flow: t.brushFlow
			};
			if (e.shiftKey && k.current) {
				let e = k.current, n = Math.hypot((i.x - e.x) * p, i.y - e.y), o = Math.max(1, Math.ceil(n / (t.brushSize * .25)));
				for (let t = 1; t <= o; t++) {
					let n = t / o;
					B(r, a, {
						x: e.x + (i.x - e.x) * n,
						y: e.y + (i.y - e.y) * n,
						...d,
						strokeStart: t === 1 || void 0
					});
				}
			} else B(r, a, {
				x: i.x,
				y: i.y,
				...d,
				strokeStart: !0
			});
			k.current = i, O.current = {
				kind: "brush",
				maskId: r,
				compId: a,
				downSrc: i,
				lastDab: i
			};
			return;
		}
		let c = ue(t), l = N("comp"), u = b === "radial" ? {
			id: l,
			kind: "radial",
			mode: s,
			invert: !1,
			radial: {
				cx: i.x,
				cy: i.y,
				rx: .001,
				ry: .001,
				feather: .5,
				angle: 0
			}
		} : {
			id: l,
			kind: "linear",
			mode: s,
			invert: !1,
			linear: {
				x0: i.x,
				y0: i.y,
				x1: i.x,
				y1: i.y
			}
		}, d;
		c === "new" ? d = le(u) : (d = c, R(d, u)), T({ maskAddTarget: "current" }), O.current = {
			kind: b === "radial" ? "create-radial" : "create-linear",
			maskId: d,
			compId: l,
			downSrc: i,
			fromCenter: e.altKey
		};
	}, G = (e) => {
		let { x: t, y: n } = ae(e);
		E.set({ at: {
			x: t,
			y: n,
			alt: e.altKey
		} });
		let r = O.current;
		if (!r) {
			y === "mask" && ee(ce(t, n));
			return;
		}
		let i = ie(t, n), a = e.shiftKey, o = L(r.maskId, r.compId);
		switch (r.kind) {
			case "create-radial": {
				let e, t, n, o;
				if (r.fromCenter ? (e = r.downSrc.x, t = r.downSrc.y, n = Math.max(.001, Math.abs(i.x - r.downSrc.x)), o = Math.max(.001, Math.abs(i.y - r.downSrc.y))) : (e = (r.downSrc.x + i.x) / 2, t = (r.downSrc.y + i.y) / 2, n = Math.max(.001, Math.abs(i.x - r.downSrc.x) / 2), o = Math.max(.001, Math.abs(i.y - r.downSrc.y) / 2)), a) {
					let e = Math.max(n * p, o);
					n = e / p, o = e;
				}
				z(r.maskId, r.compId, { radial: {
					cx: e,
					cy: t,
					rx: n,
					ry: o,
					feather: .5,
					angle: 0
				} });
				break;
			}
			case "create-linear": {
				let e = a ? K(r.downSrc, i, p) : i;
				z(r.maskId, r.compId, { linear: {
					x0: r.downSrc.x,
					y0: r.downSrc.y,
					x1: e.x,
					y1: e.y
				} });
				break;
			}
			case "radial-move":
				o?.radial && z(r.maskId, r.compId, { radial: {
					...o.radial,
					cx: i.x,
					cy: i.y
				} });
				break;
			case "radial-e":
			case "radial-w":
			case "radial-n":
			case "radial-s": {
				if (!o?.radial) break;
				let t = o.radial, n = (i.x - t.cx) * p, s = i.y - t.cy, c = Math.cos(-t.angle), l = Math.sin(-t.angle), u = c * n - l * s, d = l * n + c * s, f = t.angle, m = r.kind === "radial-e" || r.kind === "radial-w", h = m ? u : d, g = m ? t.rx * p : t.ry, _ = r.kind === "radial-e" || r.kind === "radial-s" ? 1 : -1, v, y = t.cx, b = t.cy;
				if (e.altKey) v = Math.abs(h);
				else {
					let e = -_ * g;
					v = Math.abs(h - e) / 2;
					let n = (h + e) / 2, r = m ? Math.cos(f) * n : -Math.sin(f) * n, i = m ? Math.sin(f) * n : Math.cos(f) * n;
					y = t.cx + r / p, b = t.cy + i;
				}
				let x = t.rx, S = t.ry;
				m ? x = Math.max(.002, v / p) : S = Math.max(.002, v), a && (m && t.rx > 1e-4 ? S = Math.max(.002, t.ry * (x / t.rx)) : !m && t.ry > 1e-4 && (x = Math.max(.002, t.rx * (S / t.ry)))), z(r.maskId, r.compId, { radial: {
					...t,
					rx: x,
					ry: S,
					cx: y,
					cy: b
				} });
				break;
			}
			case "radial-rotate": {
				if (!o?.radial) break;
				let e = (i.x - o.radial.cx) * p, t = i.y - o.radial.cy, n = Math.atan2(t, e) + Math.PI / 2;
				a && (n = Math.round(n / he) * he), z(r.maskId, r.compId, { radial: {
					...o.radial,
					angle: n
				} });
				break;
			}
			case "linear-p0": {
				if (!o?.linear) break;
				let e = a ? K({
					x: o.linear.x1,
					y: o.linear.y1
				}, i, p) : i;
				z(r.maskId, r.compId, { linear: {
					...o.linear,
					x0: e.x,
					y0: e.y
				} });
				break;
			}
			case "linear-p1": {
				if (!o?.linear) break;
				let e = a ? K({
					x: o.linear.x0,
					y: o.linear.y0
				}, i, p) : i;
				z(r.maskId, r.compId, { linear: {
					...o.linear,
					x1: e.x,
					y1: e.y
				} });
				break;
			}
			case "brush": {
				let t = w(), n = r.lastDab ?? r.downSrc;
				Math.hypot((i.x - n.x) * p, i.y - n.y) >= t.brushSize * .25 && (B(r.maskId, r.compId, {
					x: i.x,
					y: i.y,
					radius: t.brushSize,
					erase: e.altKey || t.brushErase,
					feather: t.brushFeather,
					opacity: t.brushOpacity,
					flow: t.brushFlow
				}), r.lastDab = i, k.current = i);
				break;
			}
		}
	}, ve = () => {
		let e = O.current;
		if (O.current = null, !e) return;
		let t = L(e.maskId, e.compId);
		e.kind === "create-radial" && t?.radial && (t.radial.rx < .01 || t.radial.ry < .01) || e.kind === "create-linear" && t?.linear && Math.hypot(t.linear.x1 - t.linear.x0, t.linear.y1 - t.linear.y0) < .01 ? (re(e.maskId, e.compId), T({
			selectedMaskId: null,
			selectedComponentId: null
		})) : V().commitEdit(e.commitLabel ?? "Mask");
	}, ye = xe(), be = fe(o, h), { BrushMaskTint: Ce } = t.develop;
	return /* @__PURE__ */ e.createElement("div", {
		"data-mask-canvas": "",
		style: {
			position: "absolute",
			inset: 0,
			cursor: t.cursors.resolve(y === "mask" ? C ? "pick" : "crosshair" : "default"),
			touchAction: "none"
		},
		onPointerDown: me,
		onPointerMove: G,
		onPointerUp: ve,
		onPointerLeave: () => E.set({ at: null })
	}, be && /* @__PURE__ */ e.createElement(Ce, { dabs: be.dabs }), /* @__PURE__ */ e.createElement("svg", { style: {
		position: "absolute",
		inset: 0,
		width: "100%",
		height: "100%",
		pointerEvents: "none"
	} }, y === "mask" && /* @__PURE__ */ e.createElement(ye, {
		masks: o,
		selectedMaskId: x,
		selectedComponentId: S,
		hovered: D,
		rect: A,
		crop: j,
		forward: M,
		imageAspect: p,
		kinds: g
	})), /* @__PURE__ */ e.createElement(Se, { pointer: E }));
}
function ye({ masks: t, selectedMaskId: n, selectedComponentId: r, hovered: i, rect: a, crop: o, forward: s, imageAspect: c, kinds: l }) {
	let { toScreen: u, radialHandle: d, rotatedEllipsePath: f } = ge(a, o, s, c);
	return /* @__PURE__ */ e.createElement(e.Fragment, null, t.flatMap((t) => t.components.map((a) => {
		let o = a.id === r && t.id === n, s = a.mode === "subtract", c = o ? s ? G.sub : G.add : s ? G.subDim : G.addDim, p = s ? G.sub : G.add, m = t.id + ":" + a.id;
		if (a.kind === "radial" && a.radial) {
			let t = a.radial, n = d(t, "center"), r = d(t, "rotate"), l = (e) => i === e && o ? 6 : 5;
			return /* @__PURE__ */ e.createElement("g", { key: m }, /* @__PURE__ */ e.createElement("path", {
				d: f(t),
				fill: "none",
				stroke: c,
				strokeWidth: o ? 1.8 : 1.4,
				strokeDasharray: s ? "5 4" : void 0
			}), o && /* @__PURE__ */ e.createElement("line", {
				x1: n.x,
				y1: n.y,
				x2: r.x,
				y2: r.y,
				stroke: p,
				strokeWidth: 1,
				opacity: .6
			}), o && /* @__PURE__ */ e.createElement("circle", {
				cx: n.x,
				cy: n.y,
				r: l("radial-move"),
				fill: p
			}), o && [
				["radial-e", "e"],
				["radial-w", "w"],
				["radial-n", "n"],
				["radial-s", "s"]
			].map(([n, r]) => {
				let i = d(t, r);
				return /* @__PURE__ */ e.createElement("circle", {
					key: n,
					cx: i.x,
					cy: i.y,
					r: l(n),
					fill: "#fff",
					stroke: p,
					strokeWidth: 1.5
				});
			}), o && /* @__PURE__ */ e.createElement("circle", {
				cx: r.x,
				cy: r.y,
				r: l("radial-rotate") + 1,
				fill: p,
				stroke: "#fff",
				strokeWidth: 1.5
			}));
		}
		if (a.kind === "linear" && a.linear) {
			let t = u(a.linear.x0, a.linear.y0), n = u(a.linear.x1, a.linear.y1), r = n.x - t.x, s = n.y - t.y, l = Math.hypot(r, s) || 1, d = -s / l * 400, f = r / l * 400;
			return /* @__PURE__ */ e.createElement("g", { key: m }, /* @__PURE__ */ e.createElement("line", {
				x1: t.x,
				y1: t.y,
				x2: n.x,
				y2: n.y,
				stroke: c,
				strokeWidth: 1.2
			}), /* @__PURE__ */ e.createElement("line", {
				x1: t.x - d,
				y1: t.y - f,
				x2: t.x + d,
				y2: t.y + f,
				stroke: c,
				strokeWidth: 1.2,
				strokeDasharray: "4 4"
			}), /* @__PURE__ */ e.createElement("line", {
				x1: n.x - d,
				y1: n.y - f,
				x2: n.x + d,
				y2: n.y + f,
				stroke: c,
				strokeWidth: 1.2
			}), o && /* @__PURE__ */ e.createElement("circle", {
				cx: t.x,
				cy: t.y,
				r: i === "linear-p0" ? 6 : 5,
				fill: "#fff",
				stroke: p,
				strokeWidth: 1.5
			}), o && /* @__PURE__ */ e.createElement("circle", {
				cx: n.x,
				cy: n.y,
				r: i === "linear-p1" ? 6 : 5,
				fill: p,
				stroke: "#fff",
				strokeWidth: 1.5
			}));
		}
		if (a.kind === "extension" && a.extension && o) {
			let { type: t, values: n } = a.extension, r = l.find((e) => e.type === t)?.markers?.(n) ?? [];
			return /* @__PURE__ */ e.createElement("g", { key: m }, r.map((t, n) => {
				let r = u(t.u, t.v);
				return /* @__PURE__ */ e.createElement("circle", {
					key: n,
					"data-marker": "",
					cx: Number(r.x.toFixed(1)),
					cy: Number(r.y.toFixed(1)),
					r: 5,
					fill: "rgba(0,0,0,0.25)",
					stroke: t.subtract ? G.sub : G.add,
					strokeWidth: 1.8
				});
			}));
		}
		return null;
	})));
}
var be = null, xe = () => be ??= e.memo(ye);
function Se({ pointer: n }) {
	let { at: r } = e.useSyncExternalStore(n.subscribe, n.get), { activeTool: i, maskToolType: a, brushErase: o, maskCompMode: s, brushSize: c, brushFeather: l, brushPreview: u } = te();
	if (i !== "mask" || a !== "brush") return null;
	let { BrushCursor: d } = t.develop;
	return /* @__PURE__ */ e.createElement(e.Fragment, null, r && /* @__PURE__ */ e.createElement(d, {
		at: {
			x: r.x,
			y: r.y
		},
		size: c,
		feather: l,
		erase: r.alt || o || s === "subtract"
	}), u && /* @__PURE__ */ e.createElement(d, {
		at: "centre",
		size: c,
		feather: l
	}));
}
function Ce(e, n) {
	let r = w(), i = r.activeTool === "mask";
	if (e === "mask.delete") return !r.selectedMaskId || !r.selectedComponentId ? i || !!r.selectedMaskId : (n && (re(r.selectedMaskId, r.selectedComponentId), t.stores.useDevelopStore.getState().commitEdit("Delete Component")), !0);
	let a = t.develop.brush.step(e, {
		size: r.brushSize,
		feather: r.brushFeather,
		opacity: r.brushOpacity,
		flow: r.brushFlow
	});
	if (!a || !i || a.key === "size" && r.maskToolType !== "brush") return !1;
	if (n) {
		let e = {};
		e[y[a.key]] = a.value, T(e);
	}
	return !0;
}
var we = {
	overlay: ve,
	zoomable: !0,
	onEscape: j,
	onAction: (e) => Ce(e, !0),
	wants: (e) => Ce(e, !1)
}, q = "safelight-masks", J = {
	panel: `${q}-panel`,
	head: `${q}-head`,
	hint: `${q}-hint`,
	list: `${q}-list`,
	row: `${q}-row`,
	on: `${q}-on`,
	kinds: `${q}-kinds`,
	glyph: `${q}-glyph`,
	name: `${q}-name`,
	invert: `${q}-invert`,
	remove: `${q}-remove`,
	editor: `${q}-editor`,
	section: `${q}-section`,
	mode: `${q}-mode`,
	add: `${q}-add`,
	subtract: `${q}-subtract`,
	intersect: `${q}-intersect`,
	icon: `${q}-icon`,
	note: `${q}-note`,
	noteText: `${q}-note-text`,
	dim: `${q}-dim`,
	panels: `${q}-panels`,
	controls: `${q}-controls`,
	ranges: `${q}-ranges`,
	fields: `${q}-fields`,
	swatch: `${q}-swatch`
}, Te = (e, t) => `color-mix(in srgb, ${e} ${t}%, transparent)`;
function Ee(e) {
	return `
:where(.${J.panel} > :not(:last-child)) { margin-block: 0 0.5rem; }
:where(.${J.head}) { display: flex; align-items: center; justify-content: space-between; }
:where(.${J.hint}) { font-size: 10px; color: ${e.textMuted}; }
:where(.${J.list} > :not(:last-child)) { margin-block: 0 0.125rem; }
:where(.${J.row}) { display: flex; cursor: pointer; align-items: center; gap: 0.375rem; border-radius: 0.25rem; padding: 0.25rem 0.375rem; font-size: 11px; color: ${e.textSecondary}; }
:where(.${J.row}:hover) { background-color: ${e.surface2}; }
:where(.${J.row}.${J.on}) { background-color: ${e.rowSelected}; color: ${e.textPrimary}; }
:where(.${J.kinds}) { display: inline-flex; flex-shrink: 0; gap: 0.25em; color: ${e.textMuted}; }
:where(.${J.glyph}) { display: inline-block; width: 1.2em; text-align: center; }
:where(.${J.name}) { flex: 1 1 0%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
:where(.${J.invert}) { border-radius: 0.25rem; padding: 0 0.25rem; color: ${e.textMuted}; }
:where(.${J.invert}:hover) { color: ${e.textPrimary}; }
:where(.${J.invert}.${J.on}) { color: ${e.accent}; }
:where(.${J.remove}) { border-radius: 0.25rem; padding: 0 0.25rem; color: ${e.textMuted}; }
:where(.${J.remove}:hover) { color: ${e.labelRed}; }
:where(.${J.editor}) { border-top: 1px solid ${e.borderSubtle}; padding-top: 0.5rem; }
:where(.${J.editor} > :not(:last-child)) { margin-block: 0 0.5rem; }
:where(.${J.section} > :not(:last-child)) { margin-block: 0 0.375rem; }
:where(.${J.mode}) { width: 1rem; flex-shrink: 0; border-radius: 0.25rem; text-align: center; font-weight: 700; }
:where(.${J.mode}.${J.add}) { color: ${e.accent}; }
:where(.${J.mode}.${J.subtract}) { color: ${e.labelYellow}; }
:where(.${J.mode}.${J.intersect}) { color: ${e.labelBlue}; }
:where(.${J.icon}) { width: 0.75rem; flex-shrink: 0; text-align: center; color: ${e.textMuted}; }
:where(.${J.note}) { display: flex; align-items: center; justify-content: space-between; }
:where(.${J.noteText}) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; color: ${e.textMuted}; }
:where(.${J.dim}) { opacity: 0.7; }
:where(.${J.panels}) { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem; }
:where(.${J.controls}) { border-radius: 0.25rem; background-color: ${Te(e.surface2, 40)}; padding: 0.375rem; }
:where(.${J.ranges}) { border-radius: 0.25rem; background-color: ${Te(e.surface2, 40)}; padding: 0.375rem; }
:where(.${J.fields}) { display: flex; flex-wrap: wrap; column-gap: 0.5rem; row-gap: 0.25rem; }
:where(.${J.swatch}) { height: 0.625rem; width: 0.625rem; border-radius: 0.125rem; }
html.sl-larger-text .${J.hint}, html.sl-larger-text .${J.noteText} { font-size: 12px !important; }
html.sl-larger-text .${J.row} { font-size: 13px !important; line-height: 1.45 !important; }
`;
}
//#endregion
//#region src/MasksPanel.tsx
var De = [
	{
		type: "radial",
		label: "Radial"
	},
	{
		type: "linear",
		label: "Linear"
	},
	{
		type: "brush",
		label: "Brush"
	}
], Oe = [{
	kind: "lumRange",
	label: "Luminance Range"
}, {
	kind: "colorRange",
	label: "Colour Range"
}], ke = {
	radial: "◯",
	linear: "▤",
	brush: "✎",
	lumRange: "◐",
	colorRange: "⬤"
}, Ae = {
	radial: "Radial",
	linear: "Linear",
	brush: "Brush",
	lumRange: "Luminance",
	colorRange: "Colour"
}, je = "✧", Me = "(not installed)", Ne = (e) => e.kind === "extension" ? e.extension?.type ?? e.kind : e.kind, Pe = (e) => e in ke, Fe = (e, t) => e.find((e) => e.type === t), Ie = (e, t) => Pe(e) ? ke[e] : Fe(t, e)?.icon ?? je, Le = (e, t, n) => Pe(e) ? Ae[e] : Fe(t, e)?.label ?? (n ? Me : e.slice(e.lastIndexOf(".") + 1)), Re = {
	add: "+",
	subtract: "−",
	intersect: "∩"
}, ze = {
	add: J.add,
	subtract: J.subtract,
	intersect: J.intersect
}, Be = {
	add: "Add (union) — click to cycle",
	subtract: "Subtract (carve) — click to cycle",
	intersect: "Intersect (confine) — click to cycle"
}, Ve = (e) => e ? ` ${J.on}` : "", He = [{
	value: "coverage",
	label: "Coverage"
}, {
	value: "adjust",
	label: "Adjust"
}];
function Ue({ def: n, onRemove: r }) {
	let { Button: i, Card: a, Section: o } = t.ui, s = n.component;
	return /* @__PURE__ */ e.createElement(a, null, /* @__PURE__ */ e.createElement(o, {
		title: n.title,
		right: /* @__PURE__ */ e.createElement(i, {
			variant: "ghost",
			size: "sm",
			onClick: r,
			title: `Remove ${n.title} (resets its values)`,
			"aria-label": `Remove ${n.title}`
		}, "×")
	}, /* @__PURE__ */ e.createElement(s, null)));
}
function We() {
	let { Panel: n, Slider: r, MaskScope: i, ContextMenu: o } = t.components, { Button: s, Card: c, List: l, ListRow: u, SegmentedControl: d, Section: f } = t.ui, p = t.develop.labels.updateProcessing, { BrushControls: m } = t.develop, h = t.stores.useDevelopStore, g = h((e) => e.params.masks), _ = h((e) => e.commitEdit), v = h((e) => e.updateMask), y = h((e) => e.updateMaskAdj), b = h((e) => e.seedMaskPanelValues), x = h((e) => e.clearMaskPanelValues), S = t.develop.useOlderProcessing(), C = h((e) => (e.params.processVersion ?? 1) < 2), w = oe(), E = H(), D = t.develop.useMaskPanels(), ee = t.develop.useCanvasToolHeld(), k = te(), { activeTool: A, maskToolType: M, maskCompMode: N, selectedMaskId: P, selectedComponentId: F, maskTab: I } = k, L = A === "mask";
	e.useEffect(() => {
		ee || (L && T({ activeTool: "none" }), O());
	}, [L, ee]);
	let ne = g.length >= 16, R = g.find((e) => e.id === P) ?? null, B = R?.components.find((e) => e.id === F) ?? null, [V, se] = e.useState(null), ce = (e, t) => T({
		maskToolType: e,
		maskCompMode: t,
		maskAddTarget: R ? "current" : "new",
		activeTool: "mask",
		maskColorPicking: !1
	}), de = (e) => T({
		selectedMaskId: null,
		maskToolType: e,
		maskCompMode: "add",
		maskAddTarget: "new",
		activeTool: "mask",
		maskColorPicking: !1
	}), fe = () => T({
		activeTool: "none",
		maskColorPicking: !1
	}), pe = (e) => {
		T({ maskTab: "coverage" }), e === "lumRange" || e === "colorRange" ? (T({ selectedMaskId: null }), fe(), ae(e), _("New Mask")) : de(e);
	}, W = (e) => {
		e === "lumRange" || e === "colorRange" ? (fe(), ae(e), _("Add Component")) : (T({ selectedComponentId: null }), ce(e, "add"));
	}, me = (e) => (t) => {
		let n = t.currentTarget.getBoundingClientRect();
		se({
			pick: e,
			x: n.left,
			y: n.bottom
		});
	}, he = C ? `Needs the current processing: use ${p} on this photo first` : U(g) >= 4 ? "A photo holds at most 4 of these" : void 0, G = L ? Fe(w, M) : void 0, ge = N === "subtract" ? "subtract" : "add", _e = M === "brush" ? `Paint to ${ge}` : M === "colorRange" ? "Click the photo to pick the target colour" : G ? "Click the photo to place a point" : `Drag on the photo to ${ge} a ${Le(M, w, E).toLowerCase()}`, K = (e) => S && e.extensionParams, ve = R ? D.filter((e) => R.panels.includes(e.id)) : [], ye = R ? R.panels.filter((e) => !D.some((t) => t.id === e)) : [], be = () => {
		if (R) {
			y(R.id, a());
			for (let e of ve) b(R.id, e.owns);
			_("Mask Reset");
		}
	}, xe = (e) => {
		R && (b(R.id, e.owns), v(R.id, { panels: [...R.panels, e.id] }), _("Add Mask Panel"));
	}, Se = (e) => {
		if (!R) return;
		let t = D.find((t) => t.id === e);
		t && x(R.id, t.owns), v(R.id, { panels: R.panels.filter((t) => t !== e) }), _("Remove Mask Panel");
	}, Ce = R ? D.filter((e) => !R.panels.includes(e.id)) : [], we = (e, t) => {
		T({
			selectedMaskId: e.id,
			selectedComponentId: t.id
		});
		let n = t.kind === "radial" || t.kind === "linear" || t.kind === "brush" ? t.kind : t.extension && Fe(w, t.extension.type) ? t.extension.type : null;
		n && T({
			maskToolType: n,
			maskCompMode: t.mode === "subtract" ? "subtract" : "add",
			maskAddTarget: "current",
			activeTool: "mask"
		});
	}, q = (e) => {
		let t = [];
		for (let n of e.components) t.includes(Ne(n)) || t.push(Ne(n));
		return t;
	}, Te = () => T({
		selectedMaskId: null,
		selectedComponentId: null,
		hoveredMaskId: null
	});
	return /* @__PURE__ */ e.createElement(n, {
		title: "Masking",
		defaultOpen: !0
	}, /* @__PURE__ */ e.createElement("div", {
		className: J.panel,
		onClick: (e) => {
			e.target === e.currentTarget && Te();
		}
	}, /* @__PURE__ */ e.createElement(s, {
		full: !0,
		onClick: me(pe),
		disabled: ne,
		title: ne ? "Mask limit reached (16)" : void 0
	}, "+ Create Mask ▾"), V && /* @__PURE__ */ e.createElement(o, {
		x: V.x,
		y: V.y,
		items: Ge(V.pick, w, he),
		onClose: () => se(null)
	}), /* @__PURE__ */ e.createElement("div", { className: J.head }, /* @__PURE__ */ e.createElement("span", { className: J.hint }, G ? G.label : `${g.length}/16 masks`), L && /* @__PURE__ */ e.createElement(s, {
		size: "sm",
		onClick: j,
		title: _e
	}, "Done")), L && M === "brush" && /* @__PURE__ */ e.createElement(m, {
		settings: {
			size: k.brushSize,
			feather: k.brushFeather,
			opacity: k.brushOpacity,
			flow: k.brushFlow
		},
		onChange: (e) => T({
			brushSize: e.size,
			brushFeather: e.feather,
			brushOpacity: e.opacity,
			brushFlow: e.flow
		}),
		onPreview: (e) => T({ brushPreview: e }),
		erase: k.brushErase,
		onEraseChange: (e) => T({ brushErase: e })
	}), g.length > 0 && /* @__PURE__ */ e.createElement(l, {
		ariaLabel: "Masks",
		onBackgroundClick: Te
	}, g.map((t) => {
		let n = t.visible !== !1;
		return /* @__PURE__ */ e.createElement(u, {
			key: t.id,
			label: t.name,
			leading: /* @__PURE__ */ e.createElement("span", { className: J.kinds }, q(t).map((t) => /* @__PURE__ */ e.createElement("span", {
				key: t,
				className: J.glyph
			}, Ie(t, w)))),
			detail: `(${t.components.length})`,
			selected: t.id === P,
			dimmed: !n,
			visible: n,
			onToggleVisible: () => {
				v(t.id, { visible: !n }), _("Mask Visibility");
			},
			onClick: () => T({
				selectedMaskId: t.id,
				selectedComponentId: t.components[0]?.id ?? null,
				maskTab: "coverage"
			}),
			onMouseEnter: () => T({ hoveredMaskId: t.id }),
			onMouseLeave: () => T({ hoveredMaskId: null }),
			onRename: (e) => {
				le(t.id, e), _("Rename Mask");
			},
			actions: [{
				label: "Invert whole mask",
				icon: "⊘",
				pressed: t.invert === !0,
				onClick: () => {
					v(t.id, { invert: !t.invert }), _("Mask Invert");
				}
			}],
			onRemove: () => {
				ue(t.id), _("Delete Mask");
			},
			removeLabel: `Delete ${t.name}`
		});
	})), R && /* @__PURE__ */ e.createElement("div", { className: J.editor }, /* @__PURE__ */ e.createElement(d, {
		size: "sm",
		value: I,
		onChange: (e) => T({ maskTab: e === "adjust" ? "adjust" : "coverage" }),
		options: He
	}), I === "coverage" ? /* @__PURE__ */ e.createElement("div", { className: J.section }, /* @__PURE__ */ e.createElement("div", { className: J.list }, R.components.map((t) => /* @__PURE__ */ e.createElement("div", {
		key: t.id,
		onClick: () => we(R, t),
		className: J.row + Ve(t.id === F)
	}, /* @__PURE__ */ e.createElement("button", {
		type: "button",
		onClick: (e) => {
			e.stopPropagation(), ie(R.id, t.id), _("Component Mode");
		},
		title: Be[t.mode],
		className: `${J.mode} ${ze[t.mode]}`
	}, Re[t.mode]), /* @__PURE__ */ e.createElement("span", { className: J.icon }, Ie(Ne(t), w)), /* @__PURE__ */ e.createElement("span", {
		className: J.name,
		title: t.kind === "extension" && !Fe(w, Ne(t)) ? Ne(t) : void 0
	}, Le(Ne(t), w, E)), /* @__PURE__ */ e.createElement("button", {
		type: "button",
		onClick: (e) => {
			e.stopPropagation(), z(R.id, t.id, { invert: !t.invert }), _("Component Invert");
		},
		title: "Invert this component",
		"aria-label": "Invert this component",
		"aria-pressed": t.invert,
		className: J.invert + Ve(t.invert)
	}, "⊘"), /* @__PURE__ */ e.createElement("button", {
		type: "button",
		onClick: (e) => {
			e.stopPropagation(), re(R.id, t.id), _("Delete Component");
		},
		title: "Delete component",
		"aria-label": "Delete component",
		className: J.remove
	}, "×")))), /* @__PURE__ */ e.createElement(s, {
		size: "sm",
		full: !0,
		onClick: me(W)
	}, "+ Add Component ▾"), B && /* @__PURE__ */ e.createElement(Ye, {
		key: B.id,
		maskId: R.id,
		comp: B
	})) : /* @__PURE__ */ e.createElement("div", { className: J.section }, /* @__PURE__ */ e.createElement(f, {
		title: "Amount",
		right: /* @__PURE__ */ e.createElement(s, {
			variant: "ghost",
			size: "sm",
			onClick: be,
			title: "Reset this mask's adjustments"
		}, "Reset")
	}, /* @__PURE__ */ e.createElement(r, {
		label: "Opacity",
		value: R.opacity,
		min: 0,
		max: 100,
		step: 1,
		defaultValue: 100,
		onChange: (e) => v(R.id, { opacity: e }),
		onCommit: () => void _("Mask Amount")
	})), /* @__PURE__ */ e.createElement(i, {
		key: R.id,
		maskId: R.id
	}, ve.filter((e) => !K(e)).map((t) => /* @__PURE__ */ e.createElement(Ue, {
		key: t.id,
		def: t,
		onRemove: () => Se(t.id)
	}))), ve.filter(K).map((t) => /* @__PURE__ */ e.createElement(c, { key: t.id }, /* @__PURE__ */ e.createElement("div", { className: J.note }, /* @__PURE__ */ e.createElement("span", { className: J.noteText }, t.title, " ", /* @__PURE__ */ e.createElement("span", { className: J.dim }, "(needs ", p, ")")), /* @__PURE__ */ e.createElement("button", {
		type: "button",
		onClick: () => Se(t.id),
		title: `Remove ${t.title} (resets its values)`,
		className: J.remove
	}, "×")))), ye.map((t) => /* @__PURE__ */ e.createElement(c, { key: t }, /* @__PURE__ */ e.createElement("div", { className: J.note }, /* @__PURE__ */ e.createElement("span", { className: J.noteText }, t, " ", /* @__PURE__ */ e.createElement("span", { className: J.dim }, "(not installed)")), /* @__PURE__ */ e.createElement("button", {
		type: "button",
		onClick: () => Se(t),
		title: `Remove ${t}`,
		className: J.remove
	}, "×")))), Ce.length > 0 && /* @__PURE__ */ e.createElement("div", { className: J.panels }, /* @__PURE__ */ e.createElement("span", { className: J.hint }, "Adjust:"), Ce.map((t) => /* @__PURE__ */ e.createElement(s, {
		key: t.id,
		size: "sm",
		onClick: () => xe(t),
		disabled: K(t),
		title: K(t) ? `${t.title} in a mask needs the current processing: use ${p} on this photo first` : void 0
	}, "+ ", t.title)))))));
}
function Ge(e, t, n) {
	return [
		...De.map((t) => ({
			label: t.label,
			icon: ke[t.type],
			onClick: () => e(t.type)
		})),
		"separator",
		...Oe.map((t) => ({
			label: t.label,
			icon: ke[t.kind],
			onClick: () => e(t.kind)
		})),
		...t.length === 0 ? [] : ["separator", ...t.map((t) => ({
			label: t.label,
			icon: t.icon ?? je,
			onClick: () => e(t.type),
			disabled: n !== void 0,
			title: n
		}))]
	];
}
var Ke = null;
function qe() {
	if (Ke) return Ke;
	class t extends e.Component {
		state = { failed: !1 };
		static getDerivedStateFromError() {
			return { failed: !0 };
		}
		componentDidCatch(e, t) {
			console.error(`Masking: the ${this.props.label} controls failed`, e);
		}
		render() {
			return this.state.failed ? null : this.props.children;
		}
	}
	return Ke = t, t;
}
function Je({ maskId: n, comp: r, kind: i }) {
	let a = t.stores.useDevelopStore((e) => e.commitEdit), o = i.Controls;
	if (!o || !r.extension) return null;
	let s = qe(), { Stack: c } = t.ui;
	return /* @__PURE__ */ e.createElement("div", { className: J.controls }, /* @__PURE__ */ e.createElement(c, { gap: 4 }, /* @__PURE__ */ e.createElement(s, { label: i.label }, /* @__PURE__ */ e.createElement(o, {
		values: r.extension.values,
		setValues: (e) => ce(n, r.id, e),
		commit: (e) => void a(e)
	}))));
}
var Y = (e) => Math.round(e * 100);
function X({ label: n, title: r, value: i, onChange: a, onCommit: o }) {
	let { Field: s, NumberInput: c } = t.ui;
	return /* @__PURE__ */ e.createElement(s, { label: n }, /* @__PURE__ */ e.createElement(c, {
		value: i,
		onChange: a,
		onBlur: o,
		title: r,
		"aria-label": r
	}));
}
function Ye({ maskId: n, comp: r }) {
	let { Slider: i, PickerIcon: a } = t.components, { Button: o, Row: s, Section: c, Stack: l } = t.ui, u = t.stores.useDevelopStore((e) => e.commitEdit), { maskColorPicking: d } = te(), f = oe(), p = t.accessibility.useKeyboardCanvasEditing(), m = () => void u("Mask Geometry");
	if (r.kind === "extension" && r.extension) {
		let t = Fe(f, r.extension.type);
		return t ? /* @__PURE__ */ e.createElement(Je, {
			maskId: n,
			comp: r,
			kind: t
		}) : null;
	}
	if (r.kind === "radial" && r.radial) {
		let t = r.radial, a = (e) => z(n, r.id, { radial: {
			...t,
			...e
		} });
		return /* @__PURE__ */ e.createElement("div", { className: J.controls }, /* @__PURE__ */ e.createElement(l, { gap: 8 }, p && /* @__PURE__ */ e.createElement(c, { title: "Geometry" }, /* @__PURE__ */ e.createElement("div", { className: J.fields }, /* @__PURE__ */ e.createElement(X, {
			label: "X",
			title: "Centre X (%)",
			value: Y(t.cx),
			onChange: (e) => a({ cx: e / 100 }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(X, {
			label: "Y",
			title: "Centre Y (%)",
			value: Y(t.cy),
			onChange: (e) => a({ cy: e / 100 }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(X, {
			label: "W",
			title: "Radius X (%)",
			value: Y(t.rx),
			onChange: (e) => a({ rx: Math.max(0, e / 100) }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(X, {
			label: "H",
			title: "Radius Y (%)",
			value: Y(t.ry),
			onChange: (e) => a({ ry: Math.max(0, e / 100) }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(X, {
			label: "∠",
			title: "Angle (degrees)",
			value: Math.round(t.angle * 180 / Math.PI),
			onChange: (e) => a({ angle: e * Math.PI / 180 }),
			onCommit: m
		}))), /* @__PURE__ */ e.createElement(l, { gap: 2 }, /* @__PURE__ */ e.createElement(i, {
			label: "Feather",
			value: Math.round(t.feather * 100),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 50,
			onChange: (e) => a({ feather: e / 100 }),
			onCommit: () => void u("Mask Feather")
		}))));
	}
	if (r.kind === "linear" && r.linear) {
		if (!p) return null;
		let t = r.linear, i = (e) => z(n, r.id, { linear: {
			...t,
			...e
		} });
		return /* @__PURE__ */ e.createElement("div", { className: J.controls }, /* @__PURE__ */ e.createElement(c, { title: "Geometry" }, /* @__PURE__ */ e.createElement("div", { className: J.fields }, /* @__PURE__ */ e.createElement(X, {
			label: "X1",
			title: "Start X (%)",
			value: Y(t.x0),
			onChange: (e) => i({ x0: e / 100 }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(X, {
			label: "Y1",
			title: "Start Y (%)",
			value: Y(t.y0),
			onChange: (e) => i({ y0: e / 100 }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(X, {
			label: "X2",
			title: "End X (%)",
			value: Y(t.x1),
			onChange: (e) => i({ x1: e / 100 }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(X, {
			label: "Y2",
			title: "End Y (%)",
			value: Y(t.y1),
			onChange: (e) => i({ y1: e / 100 }),
			onCommit: m
		}))));
	}
	if (r.kind === "lumRange" && r.lumRange) {
		let t = r.lumRange, a = (e) => z(n, r.id, { lumRange: {
			...t,
			...e
		} }), o = () => void u("Lum Range");
		return /* @__PURE__ */ e.createElement("div", { className: J.ranges }, /* @__PURE__ */ e.createElement(c, { title: "Luminance range" }, /* @__PURE__ */ e.createElement(l, { gap: 2 }, /* @__PURE__ */ e.createElement(i, {
			label: "Low",
			value: Y(t.lo),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 0,
			onChange: (e) => a({ lo: Math.min(e / 100, t.hi) }),
			onCommit: o
		}), /* @__PURE__ */ e.createElement(i, {
			label: "High",
			value: Y(t.hi),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 100,
			onChange: (e) => a({ hi: Math.max(e / 100, t.lo) }),
			onCommit: o
		}), /* @__PURE__ */ e.createElement(i, {
			label: "Low Falloff",
			value: Y(t.loFeather),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 10,
			onChange: (e) => a({ loFeather: e / 100 }),
			onCommit: o
		}), /* @__PURE__ */ e.createElement(i, {
			label: "High Falloff",
			value: Y(t.hiFeather),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 10,
			onChange: (e) => a({ hiFeather: e / 100 }),
			onCommit: o
		}))));
	}
	if (r.kind === "colorRange" && r.colorRange) {
		let t = r.colorRange, f = (e) => z(n, r.id, { colorRange: {
			...t,
			...e
		} }), p = () => void u("Colour Range"), m = (e) => Math.round((e <= .0031308 ? e * 12.92 : 1.055 * e ** (1 / 2.4) - .055) * 255), h = `rgb(${m(t.r)}, ${m(t.g)}, ${m(t.b)})`;
		return /* @__PURE__ */ e.createElement("div", { className: J.ranges }, /* @__PURE__ */ e.createElement(c, {
			title: "Colour range",
			right: /* @__PURE__ */ e.createElement(o, {
				size: "sm",
				active: d,
				"aria-pressed": d,
				onClick: () => T(d ? {
					activeTool: "none",
					maskColorPicking: !1
				} : {
					activeTool: "mask",
					maskToolType: "colorRange",
					maskColorPicking: !0
				}),
				title: "Pick a target colour from the image"
			}, /* @__PURE__ */ e.createElement(s, {
				gap: 4,
				align: "center"
			}, /* @__PURE__ */ e.createElement(a, { size: 12 }), /* @__PURE__ */ e.createElement("span", {
				className: J.swatch,
				style: { backgroundColor: h }
			}), "Pick"))
		}, /* @__PURE__ */ e.createElement(l, { gap: 2 }, /* @__PURE__ */ e.createElement(i, {
			label: "Hue Range",
			value: Y(t.hueRange),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 15,
			onChange: (e) => f({ hueRange: e / 100 }),
			onCommit: p
		}), /* @__PURE__ */ e.createElement(i, {
			label: "Sat Range",
			value: Y(t.satRange),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 30,
			onChange: (e) => f({ satRange: e / 100 }),
			onCommit: p
		}), /* @__PURE__ */ e.createElement(i, {
			label: "Smoothness",
			value: Y(t.smoothness),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 25,
			onChange: (e) => f({ smoothness: e / 100 }),
			onCommit: p
		}))));
	}
	return null;
}
var Xe = {
	title: "Masking",
	keywords: [
		"delete",
		"component",
		"mask"
	],
	fields: [{
		key: "deleteWithoutTool",
		label: "Delete removes the selected component with no tool on",
		hint: "While a mask is selected, a plain drag on the photo no longer pans it and a click no longer zooms; Ctrl+drag still pans.",
		type: "boolean",
		default: !1
	}]
};
//#endregion
//#region src/curve.ts
function Ze(e) {
	let t = [...e].sort((e, t) => e.x - t.x), n = t.length;
	if (n === 0) return (e) => e;
	if (n === 1) return () => et(t[0].y);
	let r = t.map((e) => e.x), i = t.map((e) => e.y), a = [];
	for (let e = 0; e < n - 1; e++) {
		let t = r[e + 1] - r[e];
		a.push(t === 0 ? 0 : (i[e + 1] - i[e]) / t);
	}
	let o = Array(n);
	o[0] = a[0], o[n - 1] = a[n - 2];
	for (let e = 1; e < n - 1; e++) o[e] = a[e - 1] * a[e] <= 0 ? 0 : (a[e - 1] + a[e]) / 2;
	for (let e = 0; e < n - 1; e++) {
		if (a[e] === 0) {
			o[e] = 0, o[e + 1] = 0;
			continue;
		}
		let t = o[e] / a[e], n = o[e + 1] / a[e], r = t * t + n * n;
		if (r > 9) {
			let i = 3 / Math.sqrt(r);
			o[e] = i * t * a[e], o[e + 1] = i * n * a[e];
		}
	}
	return (e) => {
		if (e <= r[0]) return et(i[0]);
		if (e >= r[n - 1]) return et(i[n - 1]);
		let t = 0;
		for (; t < n - 1 && e > r[t + 1];) t++;
		let a = r[t + 1] - r[t], s = (e - r[t]) / a, c = s * s, l = c * s, u = 2 * l - 3 * c + 1, d = l - 2 * c + s, f = -2 * l + 3 * c, p = l - c;
		return et(u * i[t] + d * a * o[t] + f * i[t + 1] + p * a * o[t + 1]);
	};
}
function Qe(e, t, n = 0) {
	let r = Ze(e.rgb), i = Ze(e.red), a = Ze(e.green), o = Ze(e.blue);
	for (let e = 0; e < 256; e++) {
		let s = r(e / 255), c = n + e * 4;
		t[c] = Math.round(i(s) * 255), t[c + 1] = Math.round(a(s) * 255), t[c + 2] = Math.round(o(s) * 255), t[c + 3] = 255;
	}
	return t;
}
function $e(e) {
	return [
		"rgb",
		"red",
		"green",
		"blue"
	].every((t) => {
		let n = e[t];
		return n.length === 2 && n[0].x === 0 && n[0].y === 0 && n[1].x === 1 && n[1].y === 1;
	});
}
function et(e) {
	return e < 0 ? 0 : e > 1 ? 1 : e;
}
//#endregion
//#region src/stages.ts
var tt = "safelight.masks.coverage", nt = "// Coverage of one component (0..1), before add/subtract combine. px is the\n// current pixel's working (scene-linear) colour and pxL its luma — used by the\n// parametric range masks (luminance / colour).\nfloat compCoverage(int i, vec2 uv, vec3 px, float pxL) {\n  int type = uCompType[i];\n  vec4 gA = uCompGeoA[i];\n  vec4 gB = uCompGeoB[i];\n  float m = 0.0;\n  if (type == 0) {\n    // Linear gradient: ramp 0->1 projected onto the drag direction.\n    vec2 p0 = gA.xy;\n    vec2 p1 = gA.zw;\n    vec2 dir = p1 - p0;\n    float len2 = max(dot(dir, dir), 1e-6);\n    m = clamp(dot(uv - p0, dir) / len2, 0.0, 1.0);\n  } else if (type == 1) {\n    // Radial: 1 inside, feathered to 0 at the edge, in screen-proportional space.\n    vec2 ctr = gA.xy;\n    vec2 rad = max(gA.zw, vec2(1e-4));\n    float feather = gB.x;\n    float ang = gB.y;\n    vec2 q = vec2((uv.x - ctr.x) * uImageAspect, uv.y - ctr.y);\n    float ca = cos(ang);\n    float sa = sin(ang);\n    vec2 qr = vec2(ca * q.x + sa * q.y, -sa * q.x + ca * q.y);\n    vec2 radS = vec2(rad.x * uImageAspect, rad.y);\n    float d = length(qr / radS);\n    m = 1.0 - smoothstep(1.0 - feather, 1.0, d);\n  } else if (type == 3) {\n    // Luminance range: 1 inside [lo,hi], soft ramps of width loF/hiF at the ends.\n    float lo = gA.x;\n    float hi = gA.y;\n    float loF = max(gA.z, 1e-4);\n    float hiF = max(gA.w, 1e-4);\n    float lower = smoothstep(lo - loF, lo, pxL);\n    float upper = 1.0 - smoothstep(hi, hi + hiF, pxL);\n    m = lower * upper;\n  } else if (type == 4) {\n    // Colour range: closeness to a target colour, measured in hue + chroma.\n    vec3 tgt = gA.xyz;\n    float hueRange = max(gA.w, 1e-3);\n    float satRange = max(gB.x, 1e-3);\n    float smth = gB.y;\n    // Compare in a tone-normalized chroma space so exposure differences along\n    // the same hue don't break the match. Direction of the colour vector ~ hue,\n    // its length relative to luma ~ saturation.\n    float tL = max(luma(tgt), 1e-4);\n    vec3 pd = px - vec3(pxL);\n    vec3 td = tgt - vec3(tL);\n    float pLen = length(pd);\n    float tLen = length(td);\n    float hueDist = 1.0 - (dot(pd, td) / max(pLen * tLen, 1e-4)); // 0 = same hue\n    float satDist = abs(pLen / max(pxL, 1e-3) - tLen / tL);       // chroma mismatch\n    float hueM = 1.0 - smoothstep(hueRange, hueRange + smth + 1e-3, hueDist);\n    float satM = 1.0 - smoothstep(satRange, satRange + smth + 1e-3, satDist);\n    // Near-neutral target/pixel have no meaningful hue — fall back to chroma only.\n    float chromaW = smoothstep(0.01, 0.05, tLen);\n    m = mix(satM, hueM * satM, chromaW);\n  }", rt = " else if (type == 5) {\n    int ch = uCompBrushCh[i];\n    vec4 r = textureLod(uMaskRasters, uv, 0.0);\n    m = ch < 0 || textureSize(uMaskRasters, 0).x < 2 ? 0.0 : (ch == 0 ? r.r : (ch == 1 ? r.g : (ch == 2 ? r.b : r.a)));\n  }", it = " else {\n    // Brush: prebaked coverage from the atlas channel. ch < 0 marks a brush with\n    // no atlas slot (beyond the 4 the RGBA atlas holds) — it contributes nothing\n    // rather than borrowing channel 0's coverage.\n    vec4 cov = texture(uMaskTex, uv);\n    int ch = uCompBrushCh[i];\n    m = ch < 0 ? 0.0 : (ch == 0 ? cov.r : (ch == 1 ? cov.g : (ch == 2 ? cov.b : cov.a)));\n  }\n  if (uCompInvert[i] == 1) m = 1.0 - m;\n  return clamp(m, 0.0, 1.0);\n}", at = (e) => nt + (e >= 3 ? rt : "") + it, ot = 4;
function st(e) {
	let t = {}, n = 0;
	for (let r of e) for (let e of r.components) e.kind === "extension" && e.extension && (t[e.id] = n < ot ? n : -1, n++);
	return t;
}
var Z = (e, t, n) => ({
	key: e,
	glslType: "int",
	length: n,
	size: t,
	default: Array(n).fill(0)
}), Q = (e, t, n) => ({
	key: e,
	glslType: "vec4",
	length: n,
	size: t,
	default: Array(n * 4).fill(0)
}), $ = (e, t) => [...e, ...Array(t - e.length).fill(0)];
function ct(e) {
	if (e.kind === "linear" && e.linear) return {
		type: 0,
		a: [
			e.linear.x0,
			e.linear.y0,
			e.linear.x1,
			e.linear.y1
		],
		b: [
			0,
			0,
			0,
			0
		]
	};
	if (e.kind === "radial" && e.radial) return {
		type: 1,
		a: [
			e.radial.cx,
			e.radial.cy,
			e.radial.rx,
			e.radial.ry
		],
		b: [
			e.radial.feather,
			e.radial.angle,
			0,
			0
		]
	};
	if (e.kind === "lumRange" && e.lumRange) {
		let t = e.lumRange;
		return {
			type: 3,
			a: [
				t.lo,
				t.hi,
				t.loFeather,
				t.hiFeather
			],
			b: [
				0,
				0,
				0,
				0
			]
		};
	}
	if (e.kind === "colorRange" && e.colorRange) {
		let t = e.colorRange;
		return {
			type: 4,
			a: [
				t.r,
				t.g,
				t.b,
				t.hueRange
			],
			b: [
				t.satRange,
				t.smoothness,
				0,
				0
			]
		};
	}
	return {
		type: e.kind === "linear" ? 0 : e.kind === "radial" ? 1 : e.kind === "lumRange" ? 3 : e.kind === "colorRange" ? 4 : 2,
		a: [
			0,
			0,
			0,
			0
		],
		b: [
			0,
			0,
			0,
			0
		]
	};
}
function lt(e, t) {
	return e >= 3 ? {
		type: 5,
		ch: t ?? -1
	} : {
		type: 2,
		ch: -1
	};
}
var ut = 0, dt = (e) => ({
	id: tt,
	name: "Masking",
	phase: "scene-linear",
	anchor: "masks",
	glsl: "",
	helpers: at(e),
	uniforms: [
		{
			key: "uMaskCount",
			glslType: "int",
			default: 0
		},
		Z("uMaskInvert", "MAX_MASKS", 16),
		{
			key: "uMaskOpacity",
			glslType: "float",
			length: 16,
			size: "MAX_MASKS",
			default: Array(16).fill(0)
		},
		{
			key: "uCompCount",
			glslType: "int",
			default: 0
		},
		Z("uCompMaskIdx", "MAX_COMPONENTS", 24),
		Z("uCompMode", "MAX_COMPONENTS", 24),
		Z("uCompType", "MAX_COMPONENTS", 24),
		Z("uCompInvert", "MAX_COMPONENTS", 24),
		Z("uCompBrushCh", "MAX_COMPONENTS", 24),
		Q("uCompGeoA", "MAX_COMPONENTS", 24),
		Q("uCompGeoB", "MAX_COMPONENTS", 24),
		Q("uMaskAdj0", "MAX_MASKS", 16),
		Q("uMaskAdj1", "MAX_MASKS", 16),
		Q("uMaskAdj2", "MAX_MASKS", 16),
		Q("uMaskAdj3", "MAX_MASKS", 16),
		Z("uMaskHasHsl", "MAX_MASKS", 16),
		Q("uMaskHsl", "MAX_MASKS * 6", 96),
		Z("uMaskHasCurve", "MAX_MASKS", 16),
		...e === 1 ? [] : [Z("uMaskHasDisplay", "MAX_MASKS", 16)]
	],
	textures: [{
		key: "uMaskCurves",
		kind: "photo"
	}, ...e >= 3 ? [{
		key: "uMaskRasters",
		kind: "dynamic"
	}] : []],
	dormantWhen: { uMaskCount: 0 },
	derive: ({ masks: t }) => {
		let n = t.slice(0, 16), i = /* @__PURE__ */ new Map();
		for (let e of t) for (let t of e.components) t.kind === "brush" && t.brush && i.size < 4 && i.set(t.id, i.size);
		let a = [];
		n.forEach((e, t) => {
			for (let n of e.components) a.length < 24 && a.push({
				mi: t,
				c: n
			});
		});
		let o = st(t), s = a.map(({ c: t }) => t.kind === "extension" ? lt(e, o[t.id]) : null), u = a.map(({ c: e }, t) => {
			let n = ct(e), r = s[t];
			return r ? {
				...n,
				type: r.type
			} : n;
		}), d = Array(384).fill(0);
		n.forEach((e, t) => {
			e.hsl && !c(e.hsl) && r.forEach((n, r) => {
				d[t * 24 + r] = e.hsl.hue[n] / 100, d[t * 24 + 8 + r] = e.hsl.saturation[n] / 100, d[t * 24 + 16 + r] = e.hsl.luminance[n] / 100;
			});
		});
		let f = /* @__PURE__ */ new Uint8Array(16384);
		for (let e = 0; e < 16; e++) for (let t = 0; t < 256; t++) f.set([
			t,
			t,
			t,
			255
		], (e * 256 + t) * 4);
		let p = n.map((e, t) => !e.toneCurve || $e(e.toneCurve) ? 0 : (Qe(e.toneCurve, f, t * 256 * 4), 1)), m = (e) => $(n.flatMap((t) => e(t.adj)), 64);
		return {
			uMaskCount: n.length,
			uMaskInvert: $(n.map((e) => +!!e.invert), 16),
			uMaskOpacity: $(n.map((e) => e.visible === !1 ? 0 : e.opacity / 100), 16),
			uCompCount: a.length,
			uCompMaskIdx: $(a.map(({ mi: e }) => e), 24),
			uCompMode: $(a.map(({ c: e }) => e.mode === "subtract" ? 1 : e.mode === "intersect" ? 2 : 0), 24),
			uCompType: $(u.map((e) => e.type), 24),
			uCompInvert: $(a.map(({ c: e }, t) => e.invert && !s[t] ? 1 : 0), 24),
			uCompBrushCh: $(a.map(({ c: e }, t) => s[t]?.ch ?? i.get(e.id) ?? -1), 24),
			uCompGeoA: $(u.flatMap((e) => e.a), 96),
			uCompGeoB: $(u.flatMap((e) => e.b), 96),
			uMaskAdj0: m((e) => [
				e.exposure,
				e.contrast,
				e.highlights,
				e.shadows
			]),
			uMaskAdj1: m((e) => [
				e.saturation,
				e.temperature,
				e.tint,
				e.clarity
			]),
			uMaskAdj2: m((e) => [
				e.sharpness,
				e.whites,
				e.blacks,
				e.vibrance
			]),
			uMaskAdj3: m((e) => [
				e.texture,
				e.dehaze,
				0,
				0
			]),
			uMaskHasHsl: $(n.map((e) => e.hsl && !c(e.hsl) ? 1 : 0), 16),
			uMaskHsl: d,
			uMaskHasCurve: $(p, 16),
			uMaskCurves: {
				data: f,
				width: 256,
				height: 16,
				format: "rgba8",
				version: ++ut
			},
			...e === 1 ? {} : { uMaskHasDisplay: $(n.map((e) => +!!l(e.adj)), 16) }
		};
	}
}), ft = "core.masks", pt = "safelight.masks.styles", mt = 3, ht = [], gt = (e, t) => e.hoveredMaskId !== t.hoveredMaskId && Object.keys(t).every((n) => n === "hoveredMaskId" || e[n] === t[n]);
function _t(e) {
	n(e), k(), e.registerStylesheet({
		id: pt,
		css: Ee(e.ui.tokens)
	}), e.registerProcessingStage(dt(3)), e.registerSettings(Xe), e.registerPanel({
		id: ft,
		title: "Masking",
		component: We,
		defaultDock: {
			module: "develop",
			direction: "left",
			order: 0,
			width: 240,
			height: 240
		},
		modules: ["develop"],
		onReset: () => {
			T({
				selectedMaskId: null,
				selectedComponentId: null,
				hoveredMaskId: null
			}), e.stores.useDevelopStore.getState().resetParams(["masks"], "Reset Masking");
		}
	});
	for (let e of ht) e();
	let t = e.stores.useDevelopStore, r = w(), i = () => {
		let t = w(), n = gt(r, t);
		r = t;
		let i = t.activeTool === "mask" || !!t.selectedMaskId && e.settings.get("deleteWithoutTool", !1);
		i === D() || i && n || (ee(i), e.develop.setCanvasTool(i ? we : null), i && e.develop.prewarmStages?.());
	}, a = null, o = () => {
		let n = w(), { masks: r } = t.getState().params, i = fe(r, n)?.maskId ?? null, o = de(r, n.hoveredMaskId, n.selectedMaskId, n.maskTab, i);
		o !== a && (a = o, e.develop.showMaskCoverage(o));
	};
	ht = [
		A(i),
		e.settings.onChange((e) => {
			e === "deleteWithoutTool" && i();
		}),
		A(o),
		t.subscribe(o),
		t.subscribe((e, t) => {
			e.photoId !== t.photoId && T({
				activeTool: "none",
				selectedMaskId: null,
				selectedComponentId: null,
				hoveredMaskId: null,
				maskColorPicking: !1
			});
		})
	];
}
function vt() {
	for (let e of ht) e();
	ht = [], k(), t.develop.setCanvasTool(null), t.develop.showMaskCoverage(null);
}
//#endregion
export { mt as LINE, ft as PANEL_ID, pt as STYLESHEET_ID, _t as activate, vt as deactivate };

//# sourceMappingURL=index.js.map