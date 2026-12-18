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
//#region src/path.ts
var u = .1, d = (e) => e.reduce((e, t) => e + t.components.reduce((e, t) => e + (t.kind === "path" ? t.path?.points.length ?? 0 : 0), 0), 0), f = (e) => d(e) < 128, p = (e, t) => !e.closed && t === 0 && e.points.length >= 3, m = (e, t, n) => ({
	...e,
	points: [
		...e.points.slice(0, t),
		n,
		...e.points.slice(t)
	]
}), h = (e, t, n) => ({
	...e,
	points: e.points.map((e, r) => r === t ? n : e)
});
function g(e, t) {
	let n = e.points.filter((e, n) => n !== t);
	return {
		...e,
		points: n,
		closed: e.closed && n.length >= 3
	};
}
function _(e, t, n, r) {
	let i = -1, a = r;
	return e.forEach((e, r) => {
		let o = Math.hypot(e.x - t, e.y - n);
		o <= a && (i = r, a = o);
	}), i;
}
function v(e, t, n, r) {
	let i = -1, a = r;
	return e.forEach((r, o) => {
		let s = e[(o + e.length - 1) % e.length], c = r.x - s.x, l = r.y - s.y, u = Math.max(0, Math.min(1, ((t - s.x) * c + (n - s.y) * l) / Math.max(c * c + l * l, 1e-12))), d = Math.hypot(s.x + c * u - t, s.y + l * u - n);
		d <= a && (i = o, a = d);
	}), i;
}
//#endregion
//#region src/transform.ts
function y(e, t) {
	let n = Array(9);
	for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) n[r * 3 + i] = e[r * 3 + 0] * t[0 + i] + e[r * 3 + 1] * t[3 + i] + e[r * 3 + 2] * t[6 + i];
	return n;
}
function b(e, t, n) {
	let r = e[0] * t + e[1] * n + e[2], i = e[3] * t + e[4] * n + e[5], a = e[6] * t + e[7] * n + e[8], o = a === 0 ? 1e-6 : a;
	return {
		x: r / o,
		y: i / o
	};
}
function x(e) {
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
function S(e, t) {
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
function ee(e, t) {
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
function te(e) {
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
function C(e, t, n) {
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
function ne(e, t, n) {
	let { theta: r, gh: i, gv: a, as: o, s, tx: c, ty: l, fh: u, fv: d } = C(e, t, n), [f, p] = te(n), m = S(u, d), h = [
		1,
		0,
		0,
		0,
		1,
		0,
		-i,
		-a,
		1
	], g = S(1 / o, o), _ = S(1 / s, 1 / s), v = ee(-c, -l), b = y(x(r), m);
	return b = y(b, h), b = y(b, g), b = y(b, _), b = y(b, v), y(p, y(b, f));
}
function re(e, t, n) {
	let { theta: r, gh: i, gv: a, as: o, s, tx: c, ty: l, fh: u, fv: d } = C(e, t, n), [f, p] = te(n), m = [
		1,
		0,
		0,
		0,
		1,
		0,
		i,
		a,
		1
	], h = S(u, d), g = y(ee(c, l), S(s, s));
	return g = y(g, S(o, 1 / o)), g = y(g, m), g = y(g, h), g = y(g, x(-r)), y(p, y(g, f));
}
//#endregion
//#region src/state.ts
var w = {
	size: "brushSize",
	feather: "brushFeather",
	opacity: "brushOpacity",
	flow: "brushFlow"
}, T = {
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
function ie() {
	let e = t.develop.brush.defaults;
	return {
		...T,
		brushSize: e.size,
		brushFeather: e.feather,
		brushOpacity: e.opacity,
		brushFlow: e.flow
	};
}
var E, ae = /* @__PURE__ */ new Set(), D = () => E;
function O(e) {
	E = {
		...E,
		...e
	};
	for (let e of ae) e();
}
var oe = !1, se = () => oe, k = (e) => {
	oe = e;
}, ce = () => k(!1), A = () => {
	oe = !1, O(ie());
}, j = (e) => (ae.add(e), () => void ae.delete(e)), le = () => e.useSyncExternalStore(j, D), M = () => O({
	activeTool: "none",
	selectedMaskId: null,
	selectedComponentId: null,
	hoveredMaskId: null
}), N = 0, P = (e) => `${e}-${Date.now().toString(36)}-${N++}`, F = () => t.stores.useDevelopStore.getState().params.masks, I = (e) => t.stores.useDevelopStore.getState().setParam("masks", e), L = (e, t) => I(F().map((n) => n.id === e ? {
	...n,
	components: t(n.components)
} : n));
function ue(e, t) {
	return F().find((t) => t.id === e)?.components.find((e) => e.id === t);
}
function de(e) {
	F().length >= 16 || (I([...F(), e]), O({
		selectedMaskId: e.id,
		selectedComponentId: e.components[e.components.length - 1]?.id ?? null,
		maskTab: "coverage"
	}));
}
function R(e, t) {
	L(e, (e) => [...e, t]), O({
		selectedMaskId: e,
		selectedComponentId: t.id
	});
}
function z(e, t, n) {
	L(e, (e) => e.map((e) => e.id === t ? {
		...e,
		...n
	} : e));
}
function fe(e, t) {
	let n = [];
	for (let r of F()) {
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
	I(n);
	let r = !n.some((t) => t.id === e);
	O({
		selectedMaskId: r ? null : E.selectedMaskId,
		selectedComponentId: E.selectedComponentId === t ? null : E.selectedComponentId,
		hoveredMaskId: r && E.hoveredMaskId === e ? null : E.hoveredMaskId
	});
}
function pe(e, t) {
	L(e, (e) => e.map((e) => {
		if (e.id !== t) return e;
		let n = e.mode === "add" ? "subtract" : e.mode === "subtract" ? "intersect" : "add";
		return {
			...e,
			mode: n
		};
	}));
}
function me(e) {
	let n = e === "lumRange" ? { lumRange: o() } : { colorRange: s() }, r = F().find((e) => e.id === E.selectedMaskId) ?? null;
	if (r) {
		let t = r.components.length > 0 ? "intersect" : "add";
		R(r.id, {
			id: P("comp"),
			kind: e,
			mode: t,
			invert: !1,
			...n
		});
	} else de({
		id: P("mask"),
		name: t.i18n.t(e === "lumRange" ? "Luminance" : "Colour"),
		visible: !0,
		invert: !1,
		opacity: 100,
		adj: a(),
		panels: [...i],
		components: [{
			id: P("comp"),
			kind: e,
			mode: "add",
			invert: !1,
			...n
		}]
	});
}
function he(e, t, n) {
	L(e, (e) => e.map((e) => e.id === t && e.brush ? {
		...e,
		brush: {
			...e.brush,
			dabs: [...e.brush.dabs, n]
		}
	} : e));
}
var ge = (e) => typeof e.onPoint != "function", B = [], _e = () => t.develop.useMaskComponentKinds?.() ?? B, V = () => t.extensions?.useSettled() ?? !0, H = (e) => e.reduce((e, t) => e + t.components.filter((e) => e.kind === "extension").length, 0);
function ve(e, t, n, r) {
	if (H(F()) >= 4) return null;
	let o = {
		id: P("comp"),
		kind: "extension",
		mode: r,
		invert: !1,
		extension: t
	};
	if (e !== "new") return R(e, o), {
		maskId: e,
		compId: o.id
	};
	if (F().length >= 16) return null;
	let s = {
		id: P("mask"),
		name: n,
		visible: !0,
		invert: !1,
		opacity: 100,
		adj: a(),
		panels: [...i],
		components: [o]
	};
	return de(s), {
		maskId: s.id,
		compId: o.id
	};
}
function U(e, t, n) {
	L(e, (e) => e.map((e) => e.id === t && e.extension ? {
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
var ye = (e, n) => t.stores.useDevelopStore.getState().updateMask(e, { name: n });
function be(e) {
	I(F().filter((t) => t.id !== e)), O({
		selectedMaskId: E.selectedMaskId === e ? null : E.selectedMaskId,
		selectedComponentId: E.selectedMaskId === e ? null : E.selectedComponentId,
		hoveredMaskId: E.hoveredMaskId === e ? null : E.hoveredMaskId
	});
}
//#endregion
//#region src/viz.ts
function xe(e, t, n, r, i = null) {
	return t && e.some((e) => e.id === t) ? t : i && n === i ? null : n && r === "coverage" && e.some((e) => e.id === n) ? n : null;
}
function Se(e, t) {
	if (t.activeTool !== "mask" || t.maskToolType !== "brush") return null;
	let n = e.find((e) => e.id === t.selectedMaskId), r = n?.components.find((e) => e.id === t.selectedComponentId);
	return !n || !r?.brush || r.mode !== "add" || r.invert || n.invert ? null : {
		maskId: n.id,
		dabs: r.brush.dabs
	};
}
//#endregion
//#region src/MaskCanvas.tsx
function W(e, t, n, r, i) {
	let a = b(n, r, i), o = (a.x - t.x) / t.width, s = (a.y - t.y) / t.height;
	return {
		x: e.x + o * e.w,
		y: e.y + s * e.h
	};
}
var G = 13, Ce = .06, we = Math.PI / 12;
function Te(e, t, n, r) {
	let i = (r, i) => W(e, t, n, r, i), a = (e, t, n, i) => ({
		x: n + e / r,
		y: i + t
	});
	return {
		toScreen: i,
		radialHandle: (e, t) => {
			if (t === "center") return i(e.cx, e.cy);
			let n = Math.cos(e.angle), o = Math.sin(e.angle), s = 0, c = 0;
			t === "e" ? s = e.rx * r : t === "w" ? s = -e.rx * r : c = t === "n" ? -e.ry : t === "s" ? e.ry : -(e.ry + Ce);
			let l = a(n * s - o * c, o * s + n * c, e.cx, e.cy);
			return i(l.x, l.y);
		},
		rotatedEllipsePoints: (e) => {
			let t = Math.cos(e.angle), n = Math.sin(e.angle), o = [];
			for (let s = 0; s < 48; s++) {
				let c = s / 48 * Math.PI * 2, l = e.rx * r * Math.cos(c), u = e.ry * Math.sin(c), d = a(t * l - n * u, n * l + t * u, e.cx, e.cy);
				o.push(i(d.x, d.y));
			}
			return o;
		}
	};
}
function Ee() {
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
function De(e, t, n) {
	let r = (t.x - e.x) * n, i = t.y - e.y, a = Math.hypot(r, i);
	if (a < 1e-6) return t;
	let o = Math.round(Math.atan2(i, r) / (Math.PI / 4)) * (Math.PI / 4);
	return {
		x: e.x + Math.cos(o) * a / n,
		y: e.y + Math.sin(o) * a
	};
}
function Oe({ rect: n }) {
	let r = t.stores.useDevelopStore, o = r((e) => e.params.masks), c = r((e) => e.params.straighten), l = r((e) => e.params.transform), d = r((e) => e.params.crop), { region: y, imageAspect: x, rect: S } = t.develop.useDevelopOverlay(), ee = le(), te = _e(), { activeTool: C, maskToolType: w, selectedMaskId: T, selectedComponentId: ie, maskColorPicking: E } = ee, [ae] = e.useState(Ee), [oe, se] = e.useState(null), [k, ce] = e.useState(null), A = e.useRef(null), j = e.useRef(null), M = e.useMemo(() => n, [
		n.x,
		n.y,
		n.w,
		n.h
	]), N = y ?? d, F = e.useMemo(() => re(c, l, x), [
		c,
		l,
		x
	]), I = e.useMemo(() => ne(c, l, x), [
		c,
		l,
		x
	]), { toScreen: L, radialHandle: pe } = Te(M, N, F, x), me = (e, t) => {
		let n = (e - M.x) / M.w, r = (t - M.y) / M.h;
		return b(I, N.x + n * N.width, N.y + r * N.height);
	}, ge = (e) => t.develop.framePoint(e.currentTarget, e.clientX, e.clientY), B = r.getState, V = o.find((e) => e.id === T) ?? null, H = V?.components.find((e) => e.id === ie) ?? null, U = H?.kind === "path" ? H.path ?? null : null, ye = () => U?.points.map((e) => L(e.x, e.y)) ?? [];
	function be(e, t) {
		let n = H;
		if (!n) return null;
		if (n.kind === "radial" && n.radial) {
			let r = pe(n.radial, "rotate");
			if (Math.hypot(e - r.x, t - r.y) <= G) return "radial-rotate";
			for (let [r, i] of [
				["e", "radial-e"],
				["w", "radial-w"],
				["n", "radial-n"],
				["s", "radial-s"]
			]) {
				let a = pe(n.radial, r);
				if (Math.hypot(e - a.x, t - a.y) <= G) return i;
			}
			let i = pe(n.radial, "center");
			if (Math.hypot(e - i.x, t - i.y) <= G) return "radial-move";
		} else if (n.kind === "linear" && n.linear) {
			let r = L(n.linear.x0, n.linear.y0), i = L(n.linear.x1, n.linear.y1);
			if (Math.hypot(e - r.x, t - r.y) <= G) return "linear-p0";
			if (Math.hypot(e - i.x, t - i.y) <= G) return "linear-p1";
		}
		return null;
	}
	function xe(e) {
		let n = P("mask");
		return de({
			id: n,
			name: t.i18n.t(e.kind[0].toUpperCase() + e.kind.slice(1)),
			visible: !0,
			invert: !1,
			opacity: 100,
			adj: a(),
			panels: [...i],
			components: [e]
		}), n;
	}
	function W(e) {
		return e.maskAddTarget === "new" ? "new" : e.selectedMaskId && o.some((t) => t.id === e.selectedMaskId) ? e.selectedMaskId : "new";
	}
	async function Ce(e, n, r, i) {
		if (!S) return;
		let a = (r - S.x) / S.w, o = (i - S.y) / S.h;
		if (a < 0 || a > 1 || o < 0 || o > 1) return;
		let c = B().photoId, l = await t.develop.probeMaskColour(a, o), u = B().photoId === c ? ue(e, n) : void 0;
		l && u && (z(e, n, { colorRange: {
			...u.colorRange ?? s(),
			r: l[0],
			g: l[1],
			b: l[2]
		} }), B().commitEdit("Colour Range Pick"));
	}
	function Oe(e, t, n, r, i) {
		let a = f(o);
		if (V && H && U) {
			let t = {
				kind: "path-point",
				maskId: V.id,
				compId: H.id,
				downSrc: i
			}, o = ye(), s = _(o, n, r, G);
			if (s >= 0 && e.altKey) return U.points.length > 1 ? z(t.maskId, t.compId, { path: g(U, s) }) : fe(t.maskId, t.compId), B().commitEdit("Delete Path Point"), !0;
			if (s >= 0 && p(U, s)) return z(t.maskId, t.compId, { path: {
				...U,
				closed: !0
			} }), B().commitEdit("Close Path"), !0;
			if (s >= 0) return A.current = {
				...t,
				point: s,
				commitLabel: "Move Path Point"
			}, !0;
			let c = U.closed ? v(o, n, r, G) : -1;
			if (c >= 0 || !U.closed && w === "path") {
				if (!a) return !0;
				let e = c >= 0 ? c : U.points.length;
				return z(t.maskId, t.compId, { path: m(U, e, i) }), A.current = {
					...t,
					point: e,
					commitLabel: "Add Path Point"
				}, !0;
			}
		}
		if (w !== "path") return !1;
		if (!a) return !0;
		let s = {
			id: P("comp"),
			kind: "path",
			mode: t.maskCompMode,
			invert: !1,
			path: {
				points: [i],
				feather: u,
				closed: !1
			}
		}, c = W(t), l = c;
		return c === "new" ? l = xe(s) : R(c, s), O({ maskAddTarget: "current" }), A.current = {
			kind: "path-point",
			maskId: l,
			compId: s.id,
			downSrc: i,
			point: 0,
			commitLabel: "Add Path Point"
		}, !0;
	}
	function ke(e, t, n, r) {
		if (t.x < 0 || t.x > 1 || t.y < 0 || t.y > 1) return;
		let i = {
			u: t.x,
			v: t.y,
			alt: n.altKey,
			shift: n.shiftKey
		}, a = e.commitLabel ?? e.label, o = W(r);
		if (o !== "new" && V?.id === o && H?.extension?.type === e.type && V && H?.extension) {
			let n = e.onPoint?.(H.extension.values, i);
			if (!n) return;
			z(V.id, H.id, { extension: {
				type: e.type,
				values: n
			} }), A.current = {
				kind: "extension",
				maskId: V.id,
				compId: H.id,
				downSrc: t,
				commitLabel: a
			};
			return;
		}
		let s = e.onPoint?.(e.create(), i) ?? e.create(), c = ve(o, {
			type: e.type,
			values: s
		}, e.label, o === "new" ? "add" : r.maskCompMode);
		c && (O({ maskAddTarget: "current" }), A.current = {
			kind: "extension",
			maskId: c.maskId,
			compId: c.compId,
			downSrc: t,
			commitLabel: a
		});
	}
	let Ae = (e) => {
		let t = D();
		if (e.button !== 0 || t.activeTool !== "mask") return;
		let { x: n, y: r } = ge(e);
		e.currentTarget.setPointerCapture(e.pointerId);
		let i = me(n, r);
		if (t.maskColorPicking && V && H?.kind === "colorRange") {
			O({
				maskColorPicking: !1,
				activeTool: "none"
			}), Ce(V.id, H.id, n, r);
			return;
		}
		if (Oe(e, t, n, r, i)) return;
		let a = be(n, r);
		if (a && V && H) {
			A.current = {
				kind: a,
				maskId: V.id,
				compId: H.id,
				downSrc: i
			};
			return;
		}
		if (w !== "brush" && w !== "radial" && w !== "linear") {
			let n = te.find((e) => e.type === w);
			n && ke(n, i, e, t);
			return;
		}
		let s = t.maskCompMode;
		if (w === "brush") {
			let n = W(t), r, a, c = n === "new" ? null : o.find((e) => e.id === n), l = c?.components.find((e) => e.id === t.selectedComponentId) ?? null, u = l && l.kind === "brush" && l.mode === s ? l : null;
			if (u && c) r = c.id, a = u.id, O({
				selectedMaskId: r,
				selectedComponentId: a
			});
			else {
				a = P("comp");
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
				n === "new" ? r = xe(e) : (r = n, R(r, e)), O({ maskAddTarget: "current" });
			}
			let d = {
				radius: t.brushSize,
				erase: e.altKey || t.brushErase,
				feather: t.brushFeather,
				opacity: t.brushOpacity,
				flow: t.brushFlow
			};
			if (e.shiftKey && j.current) {
				let e = j.current, n = Math.hypot((i.x - e.x) * x, i.y - e.y), o = Math.max(1, Math.ceil(n / (t.brushSize * .25)));
				for (let t = 1; t <= o; t++) {
					let n = t / o;
					he(r, a, {
						x: e.x + (i.x - e.x) * n,
						y: e.y + (i.y - e.y) * n,
						...d,
						strokeStart: t === 1 || void 0
					});
				}
			} else he(r, a, {
				x: i.x,
				y: i.y,
				...d,
				strokeStart: !0
			});
			j.current = i, A.current = {
				kind: "brush",
				maskId: r,
				compId: a,
				downSrc: i,
				lastDab: i
			};
			return;
		}
		let c = W(t), l = P("comp"), u = w === "radial" ? {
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
		c === "new" ? d = xe(u) : (d = c, R(d, u)), O({ maskAddTarget: "current" }), A.current = {
			kind: w === "radial" ? "create-radial" : "create-linear",
			maskId: d,
			compId: l,
			downSrc: i,
			fromCenter: e.altKey
		};
	}, K = (e) => {
		let { x: t, y: n } = ge(e);
		ae.set({ at: {
			x: t,
			y: n,
			alt: e.altKey
		} });
		let r = A.current;
		if (!r) {
			if (C === "mask") {
				se(be(t, n));
				let e = _(ye(), t, n, G);
				ce(e >= 0 ? e : null);
			}
			return;
		}
		let i = me(t, n), a = e.shiftKey, o = ue(r.maskId, r.compId);
		switch (r.kind) {
			case "create-radial": {
				let e, t, n, o;
				if (r.fromCenter ? (e = r.downSrc.x, t = r.downSrc.y, n = Math.max(.001, Math.abs(i.x - r.downSrc.x)), o = Math.max(.001, Math.abs(i.y - r.downSrc.y))) : (e = (r.downSrc.x + i.x) / 2, t = (r.downSrc.y + i.y) / 2, n = Math.max(.001, Math.abs(i.x - r.downSrc.x) / 2), o = Math.max(.001, Math.abs(i.y - r.downSrc.y) / 2)), a) {
					let e = Math.max(n * x, o);
					n = e / x, o = e;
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
				let e = a ? De(r.downSrc, i, x) : i;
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
				let t = o.radial, n = (i.x - t.cx) * x, s = i.y - t.cy, c = Math.cos(-t.angle), l = Math.sin(-t.angle), u = c * n - l * s, d = l * n + c * s, f = t.angle, p = r.kind === "radial-e" || r.kind === "radial-w", m = p ? u : d, h = p ? t.rx * x : t.ry, g = r.kind === "radial-e" || r.kind === "radial-s" ? 1 : -1, _, v = t.cx, y = t.cy;
				if (e.altKey) _ = Math.abs(m);
				else {
					let e = -g * h;
					_ = Math.abs(m - e) / 2;
					let n = (m + e) / 2, r = p ? Math.cos(f) * n : -Math.sin(f) * n, i = p ? Math.sin(f) * n : Math.cos(f) * n;
					v = t.cx + r / x, y = t.cy + i;
				}
				let b = t.rx, S = t.ry;
				p ? b = Math.max(.002, _ / x) : S = Math.max(.002, _), a && (p && t.rx > 1e-4 ? S = Math.max(.002, t.ry * (b / t.rx)) : !p && t.ry > 1e-4 && (b = Math.max(.002, t.rx * (S / t.ry)))), z(r.maskId, r.compId, { radial: {
					...t,
					rx: b,
					ry: S,
					cx: v,
					cy: y
				} });
				break;
			}
			case "radial-rotate": {
				if (!o?.radial) break;
				let e = (i.x - o.radial.cx) * x, t = i.y - o.radial.cy, n = Math.atan2(t, e) + Math.PI / 2;
				a && (n = Math.round(n / we) * we), z(r.maskId, r.compId, { radial: {
					...o.radial,
					angle: n
				} });
				break;
			}
			case "linear-p0": {
				if (!o?.linear) break;
				let e = a ? De({
					x: o.linear.x1,
					y: o.linear.y1
				}, i, x) : i;
				z(r.maskId, r.compId, { linear: {
					...o.linear,
					x0: e.x,
					y0: e.y
				} });
				break;
			}
			case "linear-p1": {
				if (!o?.linear) break;
				let e = a ? De({
					x: o.linear.x0,
					y: o.linear.y0
				}, i, x) : i;
				z(r.maskId, r.compId, { linear: {
					...o.linear,
					x1: e.x,
					y1: e.y
				} });
				break;
			}
			case "path-point":
				o?.path && r.point !== void 0 && z(r.maskId, r.compId, { path: h(o.path, r.point, i) });
				break;
			case "brush": {
				let t = D(), n = r.lastDab ?? r.downSrc;
				Math.hypot((i.x - n.x) * x, i.y - n.y) >= t.brushSize * .25 && (he(r.maskId, r.compId, {
					x: i.x,
					y: i.y,
					radius: t.brushSize,
					erase: e.altKey || t.brushErase,
					feather: t.brushFeather,
					opacity: t.brushOpacity,
					flow: t.brushFlow
				}), r.lastDab = i, j.current = i);
				break;
			}
		}
	}, Ne = () => {
		let e = A.current;
		if (A.current = null, !e) return;
		let t = ue(e.maskId, e.compId);
		e.kind === "create-radial" && t?.radial && (t.radial.rx < .01 || t.radial.ry < .01) || e.kind === "create-linear" && t?.linear && Math.hypot(t.linear.x1 - t.linear.x0, t.linear.y1 - t.linear.y0) < .01 ? (fe(e.maskId, e.compId), O({
			selectedMaskId: null,
			selectedComponentId: null
		})) : B().commitEdit(e.commitLabel ?? "Mask");
	}, Pe = je(), q = Se(o, ee), { BrushMaskTint: J } = t.develop;
	return /* @__PURE__ */ e.createElement("div", {
		"data-mask-canvas": "",
		style: {
			position: "absolute",
			inset: 0,
			cursor: t.cursors.resolve(C === "mask" ? E ? "pick" : "crosshair" : "default"),
			touchAction: "none"
		},
		onPointerDown: Ae,
		onPointerMove: K,
		onPointerUp: Ne,
		onPointerLeave: () => ae.set({ at: null })
	}, q && /* @__PURE__ */ e.createElement(J, { dabs: q.dabs }), /* @__PURE__ */ e.createElement("svg", { style: {
		position: "absolute",
		inset: 0,
		width: "100%",
		height: "100%",
		pointerEvents: "none"
	} }, C === "mask" && /* @__PURE__ */ e.createElement(Pe, {
		masks: o,
		selectedMaskId: T,
		selectedComponentId: ie,
		hovered: oe,
		rect: M,
		crop: N,
		forward: F,
		imageAspect: x,
		kinds: te,
		hoveredPoint: k
	})), /* @__PURE__ */ e.createElement(Me, {
		pointer: ae,
		pathEnd: C === "mask" && U && !U.closed ? ye().at(-1) : void 0
	}));
}
function ke({ masks: n, selectedMaskId: r, selectedComponentId: i, hovered: a, rect: o, crop: s, forward: c, imageAspect: l, kinds: u, hoveredPoint: d }) {
	let { toScreen: f, radialHandle: p, rotatedEllipsePoints: m } = Te(o, s, c, l), { HandleDot: h, HandleLine: g, HandleShape: _ } = t.develop;
	return /* @__PURE__ */ e.createElement(e.Fragment, null, n.flatMap((t) => t.components.map((n) => {
		let o = n.id === i && t.id === r, s = n.mode === "subtract", c = t.id + ":" + n.id;
		if (n.kind === "radial" && n.radial) {
			let t = n.radial, r = p(t, "center"), i = p(t, "rotate"), l = (e) => a === e && o;
			return /* @__PURE__ */ e.createElement("g", { key: c }, /* @__PURE__ */ e.createElement(_, {
				points: m(t),
				closed: !0,
				dashed: s,
				selected: o
			}), o && /* @__PURE__ */ e.createElement(g, {
				from: r,
				to: i
			}), o && /* @__PURE__ */ e.createElement(h, {
				at: r,
				hot: l("radial-move"),
				selected: !0
			}), o && [
				["radial-e", "e"],
				["radial-w", "w"],
				["radial-n", "n"],
				["radial-s", "s"]
			].map(([n, r]) => /* @__PURE__ */ e.createElement(h, {
				key: n,
				at: p(t, r),
				hot: l(n),
				selected: !0
			})), o && /* @__PURE__ */ e.createElement(h, {
				at: i,
				hot: l("radial-rotate"),
				selected: !0
			}));
		}
		if (n.kind === "linear" && n.linear) {
			let t = f(n.linear.x0, n.linear.y0), r = f(n.linear.x1, n.linear.y1), i = r.x - t.x, l = r.y - t.y, u = Math.hypot(i, l) || 1, d = -l / u * 400, p = i / u * 400;
			return /* @__PURE__ */ e.createElement("g", { key: c }, /* @__PURE__ */ e.createElement(g, {
				from: t,
				to: r,
				dashed: s,
				selected: o
			}), /* @__PURE__ */ e.createElement(g, {
				from: {
					x: t.x - d,
					y: t.y - p
				},
				to: {
					x: t.x + d,
					y: t.y + p
				},
				dashed: !0,
				selected: o
			}), /* @__PURE__ */ e.createElement(g, {
				from: {
					x: r.x - d,
					y: r.y - p
				},
				to: {
					x: r.x + d,
					y: r.y + p
				},
				dashed: s,
				selected: o
			}), o && /* @__PURE__ */ e.createElement(h, {
				at: t,
				hot: a === "linear-p0",
				selected: !0
			}), o && /* @__PURE__ */ e.createElement(h, {
				at: r,
				hot: a === "linear-p1",
				selected: !0
			}));
		}
		if (n.kind === "path" && n.path) {
			let t = n.path.points.map((e) => f(e.x, e.y));
			return /* @__PURE__ */ e.createElement("g", { key: c }, /* @__PURE__ */ e.createElement(_, {
				points: t,
				closed: n.path.closed,
				dashed: s,
				selected: o
			}), o && t.map((t, n) => /* @__PURE__ */ e.createElement(h, {
				key: n,
				"data-path-point": "",
				at: t,
				hot: d === n,
				selected: !0
			})));
		}
		if (n.kind === "extension" && n.extension && o) {
			let { type: t, values: r } = n.extension, i = u.find((e) => e.type === t)?.markers?.(r) ?? [];
			return /* @__PURE__ */ e.createElement("g", { key: c }, i.map((t, n) => {
				let r = f(t.u, t.v);
				return /* @__PURE__ */ e.createElement(h, {
					key: n,
					"data-marker": "",
					at: {
						x: Number(r.x.toFixed(1)),
						y: Number(r.y.toFixed(1))
					},
					glyph: t.subtract ? "remove" : void 0,
					selected: !0
				});
			}));
		}
		return null;
	})));
}
var Ae = null, je = () => Ae ??= e.memo(ke);
function Me({ pointer: n, pathEnd: r }) {
	let { at: i } = e.useSyncExternalStore(n.subscribe, n.get), { activeTool: a, maskToolType: o, brushErase: s, maskCompMode: c, brushSize: l, brushFeather: u, brushPreview: d } = le();
	if (r && i) {
		let { HandleLine: n } = t.develop;
		return /* @__PURE__ */ e.createElement("svg", { style: {
			position: "absolute",
			inset: 0,
			width: "100%",
			height: "100%",
			pointerEvents: "none"
		} }, /* @__PURE__ */ e.createElement(n, {
			"data-path-next": "",
			from: r,
			to: {
				x: i.x,
				y: i.y
			},
			dashed: !0
		}));
	}
	if (a !== "mask" || o !== "brush") return null;
	let { BrushCursor: f } = t.develop;
	return /* @__PURE__ */ e.createElement(e.Fragment, null, i && /* @__PURE__ */ e.createElement(f, {
		at: {
			x: i.x,
			y: i.y
		},
		size: l,
		feather: u,
		erase: i.alt || s || c === "subtract"
	}), d && /* @__PURE__ */ e.createElement(f, {
		at: "centre",
		size: l,
		feather: u
	}));
}
function K(e, n) {
	let r = D(), i = r.activeTool === "mask";
	if (e === "mask.delete") return !r.selectedMaskId || !r.selectedComponentId ? i || !!r.selectedMaskId : (n && (fe(r.selectedMaskId, r.selectedComponentId), t.stores.useDevelopStore.getState().commitEdit("Delete Component")), !0);
	let a = t.develop.brush.step(e, {
		size: r.brushSize,
		feather: r.brushFeather,
		opacity: r.brushOpacity,
		flow: r.brushFlow
	});
	if (!a || !i || a.key === "size" && r.maskToolType !== "brush") return !1;
	if (n) {
		let e = {};
		e[w[a.key]] = a.value, O(e);
	}
	return !0;
}
var Ne = {
	wants: (e) => K(e, !1),
	onAction: (e) => K(e, !0)
}, Pe = {
	overlay: Oe,
	zoomable: !0,
	onEscape: M,
	onAction: (e) => K(e, !0),
	wants: (e) => K(e, !1)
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
}, Fe = (e, t) => `color-mix(in srgb, ${e} ${t}%, transparent)`;
function Ie(e) {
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
.${J.remove}:hover { color: ${e.labelRed}; }
:where(.${J.editor}) { border-top: 1px solid ${e.borderSubtle}; padding-top: 0.5rem; }
:where(.${J.editor} > :not(:last-child)) { margin-block: 0 0.5rem; }
:where(.${J.section} > :not(:last-child)) { margin-block: 0 0.375rem; }
:where(.${J.mode}) { font-weight: 700; }
.${J.mode}.${J.add} { color: ${e.labelGreen}; }
.${J.mode}.${J.subtract} { color: ${e.labelYellow}; }
.${J.mode}.${J.intersect} { color: ${e.labelBlue}; }
:where(.${J.icon}) { width: 0.75rem; flex-shrink: 0; text-align: center; color: ${e.textMuted}; }
:where(.${J.note}) { display: flex; align-items: center; justify-content: space-between; }
:where(.${J.noteText}) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; color: ${e.textMuted}; }
:where(.${J.dim}) { opacity: 0.7; }
:where(.${J.panels}) { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem; }
:where(.${J.controls}) { border-radius: 0.25rem; background-color: ${Fe(e.surface2, 40)}; padding: 0.375rem; }
:where(.${J.ranges}) { border-radius: 0.25rem; background-color: ${Fe(e.surface2, 40)}; padding: 0.375rem; }
:where(.${J.fields}) { display: flex; flex-wrap: wrap; column-gap: 0.5rem; row-gap: 0.25rem; }
:where(.${J.swatch}) { height: 0.625rem; width: 0.625rem; border-radius: 0.125rem; }
html.sl-larger-text .${J.hint}, html.sl-larger-text .${J.noteText} { font-size: 12px !important; }
html.sl-larger-text .${J.row} { font-size: 13px !important; line-height: 1.45 !important; }
`;
}
//#endregion
//#region src/MasksPanel.tsx
var Le = [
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
	},
	{
		type: "path",
		label: "Path"
	}
], Re = [{
	kind: "lumRange",
	label: "Luminance Range"
}, {
	kind: "colorRange",
	label: "Colour Range"
}], ze = {
	radial: "◯",
	linear: "▤",
	brush: "✎",
	path: "⬠",
	lumRange: "◐",
	colorRange: "⬤"
}, Be = {
	radial: "Radial",
	linear: "Linear",
	brush: "Brush",
	path: "Path",
	lumRange: "Luminance",
	colorRange: "Colour"
}, Ve = "✧", He = "(not installed)", Ue = (e) => e.kind === "extension" ? e.extension?.type ?? e.kind : e.kind, We = (e) => e in ze, Y = (e, t) => e.find((e) => e.type === t), Ge = (e, t) => We(e) ? ze[e] : Y(t, e)?.icon ?? Ve, Ke = (e, t, n, r) => We(e) ? r(Be[e]) : Y(t, e)?.label ?? (n ? r(He) : e.slice(e.lastIndexOf(".") + 1)), qe = {
	add: "+",
	subtract: "−",
	intersect: "∩"
}, Je = {
	add: J.add,
	subtract: J.subtract,
	intersect: J.intersect
}, Ye = {
	add: "Add (union) — click to cycle",
	subtract: "Subtract (carve) — click to cycle",
	intersect: "Intersect (confine) — click to cycle"
}, Xe = {
	add: {
		radial: "Drag on the photo to add a radial",
		linear: "Drag on the photo to add a linear"
	},
	subtract: {
		radial: "Drag on the photo to subtract a radial",
		linear: "Drag on the photo to subtract a linear"
	}
}, Ze = {
	add: "Drag on the photo to add",
	subtract: "Drag on the photo to subtract"
}, Qe = (e) => e ? ` ${J.on}` : "", $e = [{
	value: "coverage",
	label: "Coverage"
}, {
	value: "adjust",
	label: "Adjust"
}];
function et({ def: n, onRemove: r }) {
	let { PanelSwitchBody: i, PanelSwitchButton: a } = t.components, { Button: o, Card: s, Row: c, Section: l } = t.ui, u = n.component, d = t.develop.usePanelSwitch(n.id), f = t.i18n.useT();
	return /* @__PURE__ */ e.createElement(s, null, /* @__PURE__ */ e.createElement(l, {
		title: n.title,
		right: /* @__PURE__ */ e.createElement(c, { gap: 4 }, /* @__PURE__ */ e.createElement(a, {
			panelSwitch: d,
			title: n.title
		}), /* @__PURE__ */ e.createElement(o, {
			variant: "ghost",
			size: "sm",
			onClick: r,
			title: f("Remove {name} (resets its values)", { name: n.title }),
			"aria-label": f("Remove {name}", { name: n.title })
		}, "×"))
	}, /* @__PURE__ */ e.createElement(i, { panelSwitch: d }, /* @__PURE__ */ e.createElement(u, null))));
}
function tt() {
	let { Panel: n, Slider: r, MaskScope: i, ContextMenu: o } = t.components, { Button: s, Card: c, List: l, ListRow: u, SegmentedControl: d, Section: p } = t.ui, m = t.develop.labels.updateProcessing, { BrushControls: h } = t.develop, g = t.stores.useDevelopStore, _ = g((e) => e.params.masks), v = g((e) => e.commitEdit), y = g((e) => e.updateMask), b = g((e) => e.updateMaskAdj), x = g((e) => e.seedMaskPanelValues), S = g((e) => e.clearMaskPanelValues), ee = t.develop.useOlderProcessing(), te = g((e) => (e.params.processVersion ?? 1) < 2), C = _e(), ne = V(), re = t.develop.useMaskPanels(), w = t.develop.useCanvasToolHeld(), T = le(), { activeTool: ie, maskToolType: E, maskCompMode: ae, selectedMaskId: D, selectedComponentId: oe, maskTab: se } = T, k = t.i18n.useT(), A = ie === "mask";
	e.useEffect(() => {
		w || (A && O({ activeTool: "none" }), ce());
	}, [A, w]);
	let j = _.length >= 16, N = _.find((e) => e.id === D) ?? null, P = N?.components.find((e) => e.id === oe) ?? null, [F, I] = e.useState(null), L = (e, t) => O({
		maskToolType: e,
		maskCompMode: t,
		maskAddTarget: N ? "current" : "new",
		activeTool: "mask",
		maskColorPicking: !1
	}), ue = (e) => O({
		selectedMaskId: null,
		maskToolType: e,
		maskCompMode: "add",
		maskAddTarget: "new",
		activeTool: "mask",
		maskColorPicking: !1
	}), de = () => O({
		activeTool: "none",
		maskColorPicking: !1
	}), R = (e, t, n) => {
		de(), ve(t, {
			type: e.type,
			values: e.create()
		}, e.label, "add") && v(n);
	}, he = (e) => {
		O({ maskTab: "coverage" });
		let t = Y(C, e);
		e === "lumRange" || e === "colorRange" ? (O({ selectedMaskId: null }), de(), me(e), v("New Mask")) : t && ge(t) ? (O({ selectedMaskId: null }), R(t, "new", "New Mask")) : ue(e);
	}, B = (e) => {
		let t = Y(C, e);
		e === "lumRange" || e === "colorRange" ? (de(), me(e), v("Add Component")) : t && ge(t) ? R(t, N?.id ?? "new", "Add Component") : (O({ selectedComponentId: null }), L(e, "add"));
	}, U = (e) => (t) => {
		let n = t.currentTarget.getBoundingClientRect();
		I({
			pick: e,
			x: n.left,
			y: n.bottom
		});
	}, xe = te ? k("Needs the current processing: use {label} on this photo first", { label: m }) : void 0, Se = xe ?? (H(_) >= 4 ? k("A photo holds at most {max} of these", { max: 4 }) : void 0), W = A ? Y(C, E) : void 0, G = ae === "subtract" ? "subtract" : "add", Ce = E === "brush" ? k(G === "subtract" ? "Paint to subtract" : "Paint to add") : E === "path" ? nt(P, f(_), k) : k(E === "colorRange" ? "Click the photo to pick the target colour" : W ? "Click the photo to place a point" : Xe[G][E] ?? Ze[G]), we = (e) => ee && e.extensionParams, Te = N ? re.filter((e) => N.panels.includes(e.id)) : [], Ee = N ? N.panels.filter((e) => !re.some((t) => t.id === e)) : [], De = () => {
		if (N) {
			b(N.id, a());
			for (let e of Te) x(N.id, e.owns);
			v("Mask Reset", { detail: "All settings" });
		}
	}, Oe = (e) => {
		N && (x(N.id, e.owns), y(N.id, { panels: [...N.panels, e.id] }), v("Add Mask Panel"));
	}, ke = (e) => {
		if (!N) return;
		let t = re.find((t) => t.id === e);
		t && S(N.id, t.owns), y(N.id, { panels: N.panels.filter((t) => t !== e) }), v("Remove Mask Panel");
	}, Ae = N ? re.filter((e) => !N.panels.includes(e.id)) : [], je = (e, t) => {
		O({
			selectedMaskId: e.id,
			selectedComponentId: t.id
		});
		let n = t.extension ? Y(C, t.extension.type) : void 0, r = t.kind === "radial" || t.kind === "linear" || t.kind === "brush" || t.kind === "path" ? t.kind : n && !ge(n) ? n.type : null;
		r && O({
			maskToolType: r,
			maskCompMode: t.mode === "subtract" ? "subtract" : "add",
			maskAddTarget: "current",
			activeTool: "mask"
		});
	}, Me = (e) => {
		let t = [];
		for (let n of e.components) t.includes(Ue(n)) || t.push(Ue(n));
		return t;
	}, K = () => O({
		selectedMaskId: null,
		selectedComponentId: null,
		hoveredMaskId: null
	});
	return /* @__PURE__ */ e.createElement(n, {
		id: "Masking",
		title: k("Masking"),
		defaultOpen: !0
	}, /* @__PURE__ */ e.createElement("div", {
		className: J.panel,
		onClick: (e) => {
			e.target === e.currentTarget && K();
		}
	}, /* @__PURE__ */ e.createElement(s, {
		full: !0,
		onClick: U(he),
		disabled: j,
		title: j ? k("Mask limit reached ({max})", { max: 16 }) : void 0
	}, `+ ${k("Create Mask")} ▾`), F && /* @__PURE__ */ e.createElement(o, {
		x: F.x,
		y: F.y,
		items: rt(F.pick, C, {
			path: xe,
			extensions: Se
		}, k),
		onClose: () => I(null)
	}), /* @__PURE__ */ e.createElement("div", { className: J.head }, /* @__PURE__ */ e.createElement("span", { className: J.hint }, W ? W.label : k("{count}/{max} masks", {
		count: _.length,
		max: 16
	})), A && /* @__PURE__ */ e.createElement(s, {
		size: "sm",
		onClick: M,
		title: Ce
	}, k("Done"))), A && E === "brush" && /* @__PURE__ */ e.createElement(h, {
		settings: {
			size: T.brushSize,
			feather: T.brushFeather,
			opacity: T.brushOpacity,
			flow: T.brushFlow
		},
		onChange: (e) => O({
			brushSize: e.size,
			brushFeather: e.feather,
			brushOpacity: e.opacity,
			brushFlow: e.flow
		}),
		onPreview: (e) => O({ brushPreview: e }),
		erase: T.brushErase,
		onEraseChange: (e) => O({ brushErase: e })
	}), _.length > 0 && /* @__PURE__ */ e.createElement(l, {
		ariaLabel: k("Masks"),
		onBackgroundClick: K
	}, _.map((t) => {
		let n = t.visible !== !1;
		return /* @__PURE__ */ e.createElement(u, {
			key: t.id,
			label: t.name,
			leading: /* @__PURE__ */ e.createElement("span", { className: J.kinds }, Me(t).map((t) => /* @__PURE__ */ e.createElement("span", {
				key: t,
				className: J.glyph
			}, Ge(t, C)))),
			detail: `(${t.components.length})`,
			selected: t.id === D,
			dimmed: !n,
			visible: n,
			onToggleVisible: () => {
				y(t.id, { visible: !n }), v("Mask Visibility");
			},
			onClick: () => O({
				selectedMaskId: t.id,
				selectedComponentId: t.components[0]?.id ?? null,
				maskTab: "coverage"
			}),
			onMouseEnter: () => O({ hoveredMaskId: t.id }),
			onMouseLeave: () => O({ hoveredMaskId: null }),
			onRename: (e) => {
				ye(t.id, e), v("Rename Mask");
			},
			actions: [{
				label: k("Invert whole mask"),
				icon: "⊘",
				pressed: t.invert === !0,
				onClick: () => {
					y(t.id, { invert: !t.invert }), v("Mask Invert");
				}
			}],
			onRemove: () => {
				be(t.id), v("Delete Mask");
			},
			removeLabel: k("Delete {name}", { name: t.name })
		});
	})), N && /* @__PURE__ */ e.createElement("div", { className: J.editor }, /* @__PURE__ */ e.createElement(d, {
		size: "sm",
		value: se,
		onChange: (e) => O({ maskTab: e === "adjust" ? "adjust" : "coverage" }),
		options: $e.map((e) => ({
			...e,
			label: k(e.label)
		}))
	}), se === "coverage" ? /* @__PURE__ */ e.createElement("div", { className: J.section }, /* @__PURE__ */ e.createElement("div", { className: J.list }, N.components.map((t) => /* @__PURE__ */ e.createElement("div", {
		key: t.id,
		onClick: () => je(N, t),
		className: J.row + Qe(t.id === oe)
	}, /* @__PURE__ */ e.createElement(s, {
		variant: "ghost",
		size: "icon",
		onClick: (e) => {
			e.stopPropagation(), pe(N.id, t.id), v("Component Mode");
		},
		title: k(Ye[t.mode]),
		className: `${J.mode} ${Je[t.mode]}`
	}, qe[t.mode]), /* @__PURE__ */ e.createElement("span", { className: J.icon }, Ge(Ue(t), C)), /* @__PURE__ */ e.createElement("span", {
		className: J.name,
		title: t.kind === "extension" && !Y(C, Ue(t)) ? Ue(t) : void 0
	}, Ke(Ue(t), C, ne, k)), /* @__PURE__ */ e.createElement(s, {
		variant: "ghost",
		size: "icon",
		active: t.invert,
		onClick: (e) => {
			e.stopPropagation(), z(N.id, t.id, { invert: !t.invert }), v("Component Invert");
		},
		title: k("Invert this component"),
		"aria-label": k("Invert this component")
	}, "⊘"), /* @__PURE__ */ e.createElement(s, {
		variant: "ghost",
		size: "icon",
		onClick: (e) => {
			e.stopPropagation(), fe(N.id, t.id), v("Delete Component");
		},
		title: k("Delete component"),
		"aria-label": k("Delete component"),
		className: J.remove
	}, "×")))), /* @__PURE__ */ e.createElement(s, {
		size: "sm",
		full: !0,
		onClick: U(B)
	}, `+ ${k("Add Component")} ▾`), P && /* @__PURE__ */ e.createElement(st, {
		key: P.id,
		maskId: N.id,
		comp: P
	})) : /* @__PURE__ */ e.createElement("div", { className: J.section }, /* @__PURE__ */ e.createElement(p, {
		title: k("Amount"),
		right: /* @__PURE__ */ e.createElement(s, {
			variant: "ghost",
			size: "sm",
			onClick: De,
			title: k("Reset this mask's adjustments")
		}, k("Reset"))
	}, /* @__PURE__ */ e.createElement(r, {
		label: k("Opacity"),
		value: N.opacity,
		min: 0,
		max: 100,
		step: 1,
		defaultValue: 100,
		onChange: (e) => y(N.id, { opacity: e }),
		onCommit: () => void v("Mask Amount")
	})), /* @__PURE__ */ e.createElement(i, {
		key: N.id,
		maskId: N.id
	}, Te.filter((e) => !we(e)).map((t) => /* @__PURE__ */ e.createElement(et, {
		key: t.id,
		def: t,
		onRemove: () => ke(t.id)
	}))), Te.filter(we).map((t) => /* @__PURE__ */ e.createElement(c, { key: t.id }, /* @__PURE__ */ e.createElement("div", { className: J.note }, /* @__PURE__ */ e.createElement("span", { className: J.noteText }, t.title, " ", /* @__PURE__ */ e.createElement("span", { className: J.dim }, k("(needs {label})", { label: m }))), /* @__PURE__ */ e.createElement(s, {
		variant: "ghost",
		size: "icon",
		onClick: () => ke(t.id),
		title: k("Remove {name} (resets its values)", { name: t.title }),
		"aria-label": k("Remove {name}", { name: t.title }),
		className: J.remove
	}, "×")))), Ee.map((t) => /* @__PURE__ */ e.createElement(c, { key: t }, /* @__PURE__ */ e.createElement("div", { className: J.note }, /* @__PURE__ */ e.createElement("span", { className: J.noteText }, t, " ", /* @__PURE__ */ e.createElement("span", { className: J.dim }, k(He))), /* @__PURE__ */ e.createElement(s, {
		variant: "ghost",
		size: "icon",
		onClick: () => ke(t),
		title: k("Remove {name}", { name: t }),
		"aria-label": k("Remove {name}", { name: t }),
		className: J.remove
	}, "×")))), Ae.length > 0 && /* @__PURE__ */ e.createElement("div", { className: J.panels }, /* @__PURE__ */ e.createElement("span", { className: J.hint }, k("Adjust:")), Ae.map((t) => /* @__PURE__ */ e.createElement(s, {
		key: t.id,
		size: "sm",
		onClick: () => Oe(t),
		disabled: we(t),
		title: we(t) ? k("{name} in a mask needs the current processing: use {label} on this photo first", {
			name: t.title,
			label: m
		}) : void 0
	}, "+ ", t.title)))))));
}
function nt(e, t, n) {
	return t ? e?.kind === "path" && e.path?.closed ? n("Drag a point to move it, Alt-click to delete it, click the outline to add one") : n("Click the photo to place points, then the first point to close") : n("A photo holds at most {max} path points", { max: 128 });
}
function rt(e, t, n, r) {
	return [
		...Le.map((t) => ({
			label: r(t.label),
			icon: ze[t.type],
			onClick: () => e(t.type),
			...t.type === "path" && n.path ? {
				disabled: !0,
				title: n.path
			} : {}
		})),
		"separator",
		...Re.map((t) => ({
			label: r(t.label),
			icon: ze[t.kind],
			onClick: () => e(t.kind)
		})),
		...t.length === 0 ? [] : ["separator", ...t.map((t) => ({
			label: t.label,
			icon: t.icon ?? Ve,
			onClick: () => e(t.type),
			disabled: n.extensions !== void 0,
			title: n.extensions
		}))]
	];
}
var it = null;
function at() {
	if (it) return it;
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
	return it = t, t;
}
function ot({ maskId: n, comp: r, kind: i }) {
	let a = t.stores.useDevelopStore((e) => e.commitEdit), o = i.Controls;
	if (!o || !r.extension) return null;
	let s = at(), { Stack: c } = t.ui;
	return /* @__PURE__ */ e.createElement("div", { className: J.controls }, /* @__PURE__ */ e.createElement(c, { gap: 4 }, /* @__PURE__ */ e.createElement(s, { label: i.label }, /* @__PURE__ */ e.createElement(o, {
		values: r.extension.values,
		setValues: (e) => U(n, r.id, e),
		commit: (e) => void a(e)
	}))));
}
var X = (e) => Math.round(e * 100);
function Z({ label: n, title: r, value: i, onChange: a, onCommit: o }) {
	let { Field: s, NumberInput: c } = t.ui;
	return /* @__PURE__ */ e.createElement(s, { label: n }, /* @__PURE__ */ e.createElement(c, {
		value: i,
		onChange: a,
		onBlur: o,
		title: r,
		"aria-label": r
	}));
}
function st({ maskId: n, comp: r }) {
	let { Slider: i, PickerIcon: a } = t.components, { Button: o, Row: s, Section: c, Stack: l } = t.ui, u = t.stores.useDevelopStore((e) => e.commitEdit), { maskColorPicking: d } = le(), f = _e(), p = t.accessibility.useKeyboardCanvasEditing(), m = () => void u("Mask Geometry"), h = t.i18n.useT();
	if (r.kind === "extension" && r.extension) {
		let t = Y(f, r.extension.type);
		return t ? /* @__PURE__ */ e.createElement(ot, {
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
		return /* @__PURE__ */ e.createElement("div", { className: J.controls }, /* @__PURE__ */ e.createElement(l, { gap: 8 }, p && /* @__PURE__ */ e.createElement(c, { title: h("Geometry") }, /* @__PURE__ */ e.createElement("div", { className: J.fields }, /* @__PURE__ */ e.createElement(Z, {
			label: "X",
			title: h("Centre X (%)"),
			value: X(t.cx),
			onChange: (e) => a({ cx: e / 100 }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(Z, {
			label: "Y",
			title: h("Centre Y (%)"),
			value: X(t.cy),
			onChange: (e) => a({ cy: e / 100 }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(Z, {
			label: "W",
			title: h("Radius X (%)"),
			value: X(t.rx),
			onChange: (e) => a({ rx: Math.max(0, e / 100) }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(Z, {
			label: "H",
			title: h("Radius Y (%)"),
			value: X(t.ry),
			onChange: (e) => a({ ry: Math.max(0, e / 100) }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(Z, {
			label: "∠",
			title: h("Angle (degrees)"),
			value: Math.round(t.angle * 180 / Math.PI),
			onChange: (e) => a({ angle: e * Math.PI / 180 }),
			onCommit: m
		}))), /* @__PURE__ */ e.createElement(l, { gap: 2 }, /* @__PURE__ */ e.createElement(i, {
			label: h("Feather"),
			value: Math.round(t.feather * 100),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 50,
			onChange: (e) => a({ feather: e / 100 }),
			onCommit: () => void u("Mask Feather")
		}))));
	}
	if (r.kind === "path" && r.path) {
		let t = r.path;
		return /* @__PURE__ */ e.createElement("div", { className: J.controls }, /* @__PURE__ */ e.createElement(l, { gap: 2 }, /* @__PURE__ */ e.createElement(i, {
			label: h("Feather"),
			value: Math.round(t.feather * 100),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 10,
			onChange: (e) => z(n, r.id, { path: {
				...t,
				feather: e / 100
			} }),
			onCommit: () => void u("Mask Feather")
		})));
	}
	if (r.kind === "linear" && r.linear) {
		if (!p) return null;
		let t = r.linear, i = (e) => z(n, r.id, { linear: {
			...t,
			...e
		} });
		return /* @__PURE__ */ e.createElement("div", { className: J.controls }, /* @__PURE__ */ e.createElement(c, { title: h("Geometry") }, /* @__PURE__ */ e.createElement("div", { className: J.fields }, /* @__PURE__ */ e.createElement(Z, {
			label: "X1",
			title: h("Start X (%)"),
			value: X(t.x0),
			onChange: (e) => i({ x0: e / 100 }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(Z, {
			label: "Y1",
			title: h("Start Y (%)"),
			value: X(t.y0),
			onChange: (e) => i({ y0: e / 100 }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(Z, {
			label: "X2",
			title: h("End X (%)"),
			value: X(t.x1),
			onChange: (e) => i({ x1: e / 100 }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(Z, {
			label: "Y2",
			title: h("End Y (%)"),
			value: X(t.y1),
			onChange: (e) => i({ y1: e / 100 }),
			onCommit: m
		}))));
	}
	if (r.kind === "lumRange" && r.lumRange) {
		let t = r.lumRange, a = (e) => z(n, r.id, { lumRange: {
			...t,
			...e
		} }), o = () => void u("Lum Range");
		return /* @__PURE__ */ e.createElement("div", { className: J.ranges }, /* @__PURE__ */ e.createElement(c, { title: h("Luminance range") }, /* @__PURE__ */ e.createElement(l, { gap: 2 }, /* @__PURE__ */ e.createElement(i, {
			label: h("Low"),
			value: X(t.lo),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 0,
			onChange: (e) => a({ lo: Math.min(e / 100, t.hi) }),
			onCommit: o
		}), /* @__PURE__ */ e.createElement(i, {
			label: h("High"),
			value: X(t.hi),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 100,
			onChange: (e) => a({ hi: Math.max(e / 100, t.lo) }),
			onCommit: o
		}), /* @__PURE__ */ e.createElement(i, {
			label: h("Low Falloff"),
			value: X(t.loFeather),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 10,
			onChange: (e) => a({ loFeather: e / 100 }),
			onCommit: o
		}), /* @__PURE__ */ e.createElement(i, {
			label: h("High Falloff"),
			value: X(t.hiFeather),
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
		} }), p = () => void u("Colour Range"), m = (e) => Math.round((e <= .0031308 ? e * 12.92 : 1.055 * e ** (1 / 2.4) - .055) * 255), g = `rgb(${m(t.r)}, ${m(t.g)}, ${m(t.b)})`;
		return /* @__PURE__ */ e.createElement("div", { className: J.ranges }, /* @__PURE__ */ e.createElement(c, {
			title: h("Colour range"),
			right: /* @__PURE__ */ e.createElement(o, {
				size: "sm",
				active: d,
				"aria-pressed": d,
				onClick: () => O(d ? {
					activeTool: "none",
					maskColorPicking: !1
				} : {
					activeTool: "mask",
					maskToolType: "colorRange",
					maskColorPicking: !0
				}),
				title: h("Pick a target colour from the image")
			}, /* @__PURE__ */ e.createElement(s, {
				gap: 4,
				align: "center"
			}, /* @__PURE__ */ e.createElement(a, { size: 12 }), /* @__PURE__ */ e.createElement("span", {
				className: J.swatch,
				style: { backgroundColor: g }
			}), h("Pick")))
		}, /* @__PURE__ */ e.createElement(l, { gap: 2 }, /* @__PURE__ */ e.createElement(i, {
			label: h("Hue Range"),
			value: X(t.hueRange),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 15,
			onChange: (e) => f({ hueRange: e / 100 }),
			onCommit: p
		}), /* @__PURE__ */ e.createElement(i, {
			label: h("Sat Range"),
			value: X(t.satRange),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 30,
			onChange: (e) => f({ satRange: e / 100 }),
			onCommit: p
		}), /* @__PURE__ */ e.createElement(i, {
			label: h("Smoothness"),
			value: X(t.smoothness),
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
//#endregion
//#region src/curve.ts
function ct(e) {
	let t = [...e].sort((e, t) => e.x - t.x), n = t.length;
	if (n === 0) return (e) => e;
	if (n === 1) return () => dt(t[0].y);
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
		if (e <= r[0]) return dt(i[0]);
		if (e >= r[n - 1]) return dt(i[n - 1]);
		let t = 0;
		for (; t < n - 1 && e > r[t + 1];) t++;
		let a = r[t + 1] - r[t], s = (e - r[t]) / a, c = s * s, l = c * s, u = 2 * l - 3 * c + 1, d = l - 2 * c + s, f = -2 * l + 3 * c, p = l - c;
		return dt(u * i[t] + d * a * o[t] + f * i[t + 1] + p * a * o[t + 1]);
	};
}
function lt(e, t, n = 0) {
	let r = ct(e.rgb), i = ct(e.red), a = ct(e.green), o = ct(e.blue);
	for (let e = 0; e < 256; e++) {
		let s = r(e / 255), c = n + e * 4;
		t[c] = Math.round(i(s) * 255), t[c + 1] = Math.round(a(s) * 255), t[c + 2] = Math.round(o(s) * 255), t[c + 3] = 255;
	}
	return t;
}
function ut(e) {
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
function dt(e) {
	return e < 0 ? 0 : e > 1 ? 1 : e;
}
//#endregion
//#region src/stages.ts
var ft = "safelight.masks.coverage", pt = "// Coverage of one component (0..1), before add/subtract combine. px is the\n// current pixel's working (scene-linear) colour and pxL its luma — used by the\n// parametric range masks (luminance / colour).\nfloat compCoverage(int i, vec2 uv, vec3 px, float pxL) {\n  int type = uCompType[i];\n  vec4 gA = uCompGeoA[i];\n  vec4 gB = uCompGeoB[i];\n  float m = 0.0;\n  if (type == 0) {\n    // Linear gradient: ramp 0->1 projected onto the drag direction.\n    vec2 p0 = gA.xy;\n    vec2 p1 = gA.zw;\n    vec2 dir = p1 - p0;\n    float len2 = max(dot(dir, dir), 1e-6);\n    m = clamp(dot(uv - p0, dir) / len2, 0.0, 1.0);\n  } else if (type == 1) {\n    // Radial: 1 inside, feathered to 0 at the edge, in screen-proportional space.\n    vec2 ctr = gA.xy;\n    vec2 rad = max(gA.zw, vec2(1e-4));\n    float feather = gB.x;\n    float ang = gB.y;\n    vec2 q = vec2((uv.x - ctr.x) * uImageAspect, uv.y - ctr.y);\n    float ca = cos(ang);\n    float sa = sin(ang);\n    vec2 qr = vec2(ca * q.x + sa * q.y, -sa * q.x + ca * q.y);\n    vec2 radS = vec2(rad.x * uImageAspect, rad.y);\n    float d = length(qr / radS);\n    m = 1.0 - smoothstep(1.0 - feather, 1.0, d);\n  } else if (type == 3) {\n    // Luminance range: 1 inside [lo,hi], soft ramps of width loF/hiF at the ends.\n    float lo = gA.x;\n    float hi = gA.y;\n    float loF = max(gA.z, 1e-4);\n    float hiF = max(gA.w, 1e-4);\n    float lower = smoothstep(lo - loF, lo, pxL);\n    float upper = 1.0 - smoothstep(hi, hi + hiF, pxL);\n    m = lower * upper;\n  } else if (type == 4) {\n    // Colour range: closeness to a target colour, measured in hue + chroma.\n    vec3 tgt = gA.xyz;\n    float hueRange = max(gA.w, 1e-3);\n    float satRange = max(gB.x, 1e-3);\n    float smth = gB.y;\n    // Compare in a tone-normalized chroma space so exposure differences along\n    // the same hue don't break the match. Direction of the colour vector ~ hue,\n    // its length relative to luma ~ saturation.\n    float tL = max(luma(tgt), 1e-4);\n    vec3 pd = px - vec3(pxL);\n    vec3 td = tgt - vec3(tL);\n    float pLen = length(pd);\n    float tLen = length(td);\n    float hueDist = 1.0 - (dot(pd, td) / max(pLen * tLen, 1e-4)); // 0 = same hue\n    float satDist = abs(pLen / max(pxL, 1e-3) - tLen / tL);       // chroma mismatch\n    float hueM = 1.0 - smoothstep(hueRange, hueRange + smth + 1e-3, hueDist);\n    float satM = 1.0 - smoothstep(satRange, satRange + smth + 1e-3, satDist);\n    // Near-neutral target/pixel have no meaningful hue — fall back to chroma only.\n    float chromaW = smoothstep(0.01, 0.05, tLen);\n    m = mix(satM, hueM * satM, chromaW);\n  }", mt = " else if (type == 5) {\n    int ch = uCompBrushCh[i];\n    vec4 r = textureLod(uMaskRasters, uv, 0.0);\n    m = ch < 0 || textureSize(uMaskRasters, 0).x < 2 ? 0.0 : (ch == 0 ? r.r : (ch == 1 ? r.g : (ch == 2 ? r.b : r.a)));\n  }", ht = " else {\n    // Brush: prebaked coverage from the atlas channel. ch < 0 marks a brush with\n    // no atlas slot (beyond the 4 the RGBA atlas holds) — it contributes nothing\n    // rather than borrowing channel 0's coverage.\n    vec4 cov = texture(uMaskTex, uv);\n    int ch = uCompBrushCh[i];\n    m = ch < 0 ? 0.0 : (ch == 0 ? cov.r : (ch == 1 ? cov.g : (ch == 2 ? cov.b : cov.a)));\n  }\n  if (uCompInvert[i] == 1) m = 1.0 - m;\n  return clamp(m, 0.0, 1.0);\n}", gt = "vec2 pathPoint(int j) {\n  vec4 pair = uPathPts[j / 2];\n  return j % 2 == 0 ? pair.xy : pair.zw;\n}\n\n", _t = " else if (type == 6) {\n    int first = int(gA.x + 0.5);\n    int count = int(gA.y + 0.5);\n    vec2 aspect = vec2(uImageAspect, 1.0);\n    vec2 q = uv * aspect;\n    float dist = 1e6;\n    bool inside = false;\n    vec2 prev = pathPoint(first + count - 1) * aspect;\n    for (int k = 0; k < count; k++) {\n      vec2 cur = pathPoint(first + k) * aspect;\n      vec2 edge = cur - prev;\n      vec2 off = q - prev;\n      dist = min(dist, length(off - edge * clamp(dot(off, edge) / max(dot(edge, edge), 1e-12), 0.0, 1.0)));\n      if ((cur.y > q.y) != (prev.y > q.y) && q.x < prev.x + off.y * edge.x / edge.y) inside = !inside;\n      prev = cur;\n    }\n    float reach = max(gB.x, 1e-4);\n    m = count < 3 ? 0.0 : 1.0 - smoothstep(-reach, reach, inside ? -dist : dist);\n  }", vt = (e) => e >= 3 ? gt + pt + mt + _t + ht : pt + ht, yt = 4;
function bt(e) {
	let t = {}, n = 0;
	for (let r of e) for (let e of r.components) e.kind === "extension" && e.extension && (t[e.id] = n < yt ? n : -1, n++);
	return t;
}
var Q = (e, t, n) => ({
	key: e,
	glslType: "int",
	length: n,
	size: t,
	default: Array(n).fill(0)
}), xt = (e, t, n) => ({
	key: e,
	glslType: "vec4",
	length: n,
	size: t,
	default: Array(n * 4).fill(0)
}), St = 64, Ct = .125;
function wt(e) {
	let t = /* @__PURE__ */ new Map(), n = [];
	for (let r of e) {
		if (r.kind !== "path" || !r.path?.closed || r.path.points.length < 3) continue;
		let e = n.length / 2;
		if (!(e + r.path.points.length > 128)) {
			t.set(r.id, [e, r.path.points.length]);
			for (let e of r.path.points) n.push(e.x, e.y);
		}
	}
	return {
		at: t,
		points: n
	};
}
var $ = (e, t) => [...e, ...Array(t - e.length).fill(0)];
function Tt(e) {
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
function Et(e, t) {
	return e >= 3 ? {
		type: 5,
		ch: t ?? -1
	} : {
		type: 2,
		ch: -1
	};
}
var Dt = 0, Ot = (e) => ({
	id: ft,
	name: "Masking",
	phase: "scene-linear",
	anchor: "masks",
	glsl: "",
	helpers: vt(e),
	uniforms: [
		{
			key: "uMaskCount",
			glslType: "int",
			default: 0
		},
		Q("uMaskInvert", "MAX_MASKS", 16),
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
		Q("uCompMaskIdx", "MAX_COMPONENTS", 24),
		Q("uCompMode", "MAX_COMPONENTS", 24),
		Q("uCompType", "MAX_COMPONENTS", 24),
		Q("uCompInvert", "MAX_COMPONENTS", 24),
		Q("uCompBrushCh", "MAX_COMPONENTS", 24),
		xt("uCompGeoA", "MAX_COMPONENTS", 24),
		xt("uCompGeoB", "MAX_COMPONENTS", 24),
		xt("uMaskAdj0", "MAX_MASKS", 16),
		xt("uMaskAdj1", "MAX_MASKS", 16),
		xt("uMaskAdj2", "MAX_MASKS", 16),
		xt("uMaskAdj3", "MAX_MASKS", 16),
		Q("uMaskHasHsl", "MAX_MASKS", 16),
		xt("uMaskHsl", "MAX_MASKS * 6", 96),
		Q("uMaskHasCurve", "MAX_MASKS", 16),
		...e === 1 ? [] : [Q("uMaskHasDisplay", "MAX_MASKS", 16)],
		...e >= 3 ? [{
			key: "uPathPts",
			glslType: "vec4",
			length: St,
			default: Array(St * 4).fill(0)
		}] : []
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
		let o = bt(t), s = a.map(({ c: t }) => t.kind === "extension" ? Et(e, o[t.id]) : null), u = wt(a.map(({ c: e }) => e)), d = a.map(({ c: t }, n) => {
			let r = Tt(t), i = s[n];
			if (i) return {
				...r,
				type: i.type
			};
			let a = e >= 3 && t.kind === "path" && t.path ? u.at.get(t.id) : void 0;
			return !a || !t.path ? r : {
				type: 6,
				a: [
					a[0],
					a[1],
					0,
					0
				],
				b: [
					t.path.feather * t.path.feather * Ct,
					0,
					0,
					0
				]
			};
		}), f = Array(384).fill(0);
		n.forEach((e, t) => {
			e.hsl && !c(e.hsl) && r.forEach((n, r) => {
				f[t * 24 + r] = e.hsl.hue[n] / 100, f[t * 24 + 8 + r] = e.hsl.saturation[n] / 100, f[t * 24 + 16 + r] = e.hsl.luminance[n] / 100;
			});
		});
		let p = /* @__PURE__ */ new Uint8Array(16384);
		for (let e = 0; e < 16; e++) for (let t = 0; t < 256; t++) p.set([
			t,
			t,
			t,
			255
		], (e * 256 + t) * 4);
		let m = n.map((e, t) => !e.toneCurve || ut(e.toneCurve) ? 0 : (lt(e.toneCurve, p, t * 256 * 4), 1)), h = (e) => $(n.flatMap((t) => e(t.adj)), 64);
		return {
			uMaskCount: n.length,
			uMaskInvert: $(n.map((e) => +!!e.invert), 16),
			uMaskOpacity: $(n.map((e) => e.visible === !1 ? 0 : e.opacity / 100), 16),
			uCompCount: a.length,
			uCompMaskIdx: $(a.map(({ mi: e }) => e), 24),
			uCompMode: $(a.map(({ c: e }) => e.mode === "subtract" ? 1 : e.mode === "intersect" ? 2 : 0), 24),
			uCompType: $(d.map((e) => e.type), 24),
			uCompInvert: $(a.map(({ c: e }, t) => e.invert && !s[t] ? 1 : 0), 24),
			uCompBrushCh: $(a.map(({ c: e }, t) => s[t]?.ch ?? i.get(e.id) ?? -1), 24),
			uCompGeoA: $(d.flatMap((e) => e.a), 96),
			uCompGeoB: $(d.flatMap((e) => e.b), 96),
			uMaskAdj0: h((e) => [
				e.exposure,
				e.contrast,
				e.highlights,
				e.shadows
			]),
			uMaskAdj1: h((e) => [
				e.saturation,
				e.temperature,
				e.tint,
				e.clarity
			]),
			uMaskAdj2: h((e) => [
				e.sharpness,
				e.whites,
				e.blacks,
				e.vibrance
			]),
			uMaskAdj3: h((e) => [
				e.texture,
				e.dehaze,
				0,
				0
			]),
			uMaskHasHsl: $(n.map((e) => e.hsl && !c(e.hsl) ? 1 : 0), 16),
			uMaskHsl: f,
			uMaskHasCurve: $(m, 16),
			uMaskCurves: {
				data: p,
				width: 256,
				height: 16,
				format: "rgba8",
				version: ++Dt
			},
			...e === 1 ? {} : { uMaskHasDisplay: $(n.map((e) => +!!l(e.adj)), 16) },
			...e >= 3 ? { uPathPts: $(u.points, St * 4) } : {}
		};
	}
}), kt = "core.masks", At = "safelight.masks.styles", jt = 3, Mt = [], Nt = (e, t) => e.hoveredMaskId !== t.hoveredMaskId && Object.keys(t).every((n) => n === "hoveredMaskId" || e[n] === t[n]);
function Pt(e) {
	n(e), A(), e.registerStylesheet({
		id: At,
		css: Ie(e.ui.tokens)
	}), e.registerProcessingStage(Ot(3)), e.registerPanel({
		id: kt,
		title: "Masking",
		component: tt,
		defaultDock: {
			module: "develop",
			direction: "left",
			order: 0,
			width: 240,
			height: 240
		},
		modules: ["develop"],
		onReset: () => {
			O({
				selectedMaskId: null,
				selectedComponentId: null,
				hoveredMaskId: null
			}), e.stores.useDevelopStore.getState().resetParams(["masks"], "Reset Masking");
		}
	});
	for (let e of Mt) e();
	let t = e.stores.useDevelopStore;
	e.develop.setActionClaim(Ne);
	let r = D(), i = () => {
		let t = D(), n = Nt(r, t);
		r = t;
		let i = t.activeTool === "mask";
		i === se() || i && n || (k(i), e.develop.setCanvasTool(i ? Pe : null), i && e.develop.prewarmStages?.());
	}, a = null, o = () => {
		let n = D(), { masks: r } = t.getState().params, i = Se(r, n)?.maskId ?? null, o = xe(r, n.hoveredMaskId, n.selectedMaskId, n.maskTab, i);
		o !== a && (a = o, e.develop.showMaskCoverage(o));
	};
	Mt = [
		j(i),
		j(o),
		t.subscribe(o),
		t.subscribe((e, t) => {
			e.photoId !== t.photoId && O({
				activeTool: "none",
				selectedMaskId: null,
				selectedComponentId: null,
				hoveredMaskId: null,
				maskColorPicking: !1
			});
		})
	];
}
function Ft() {
	for (let e of Mt) e();
	Mt = [], A(), t.develop.setCanvasTool(null), t.develop.showMaskCoverage(null);
}
//#endregion
export { jt as LINE, kt as PANEL_ID, At as STYLESHEET_ID, Pt as activate, Ft as deactivate };

//# sourceMappingURL=index.js.map