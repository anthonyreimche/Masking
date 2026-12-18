//#region src/rt.ts
var e, t;
function n(n) {
	t = n, e = n.react;
}
//#endregion
//#region src/edge.ts
var r = null, i = null;
async function a() {
	try {
		return await t.develop.maskInputKey();
	} catch {
		return null;
	}
}
async function o() {
	let { photoId: e, params: n } = t.stores.useDevelopStore.getState();
	if (!e) return null;
	let o = await a();
	if (r?.photoId === e && r.frame.inputKey === o && r.frame.finalSource !== !1) return r.frame;
	if (i?.photoId === e && i.key === o) return i.promise;
	let s = t.develop.captureFloatFrame(n, {
		point: "mask",
		maxEdge: 1024
	}).catch(() => null).then((t) => (i?.promise === s && (i = null, t && (r = {
		photoId: e,
		frame: t
	})), t));
	return i = {
		photoId: e,
		key: o,
		promise: s
	}, s;
}
function s() {
	r = null, i = null;
}
var c = class {
	frame = null;
	waiting = [];
	finish = null;
	lay;
	sensitivity;
	constructor(e, t) {
		this.lay = e, this.sensitivity = t, o().then((e) => {
			this.frame = e;
			let t = this.waiting ?? [];
			this.waiting = null;
			for (let e of t) this.place(e);
			this.finish?.();
		});
	}
	add(e) {
		this.waiting ? this.waiting.push(e) : this.place(e);
	}
	end(e) {
		this.waiting ? this.finish = e : e();
	}
	place(e) {
		let n = this.frame ? t.develop.brush.edgeStencil(this.frame, e, this.sensitivity) : void 0;
		this.lay(n ? {
			...e,
			edge: n
		} : e);
	}
}, l = [
	"red",
	"orange",
	"yellow",
	"green",
	"aqua",
	"blue",
	"purple",
	"magenta"
], u = ["core.basic"];
function d() {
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
function f() {
	return {
		lo: 0,
		hi: 1,
		loFeather: .1,
		hiFeather: .1
	};
}
function p() {
	return {
		r: .18,
		g: .18,
		b: .18,
		hueRange: .15,
		satRange: .3,
		smoothness: .25
	};
}
function m(e) {
	return [
		"hue",
		"saturation",
		"luminance"
	].every((t) => l.every((n) => e[t][n] === 0));
}
function h(e) {
	return e.contrast !== 0 || e.saturation !== 0 || e.vibrance !== 0 || e.whites !== 0 || e.blacks !== 0 || e.clarity !== 0 || e.sharpness !== 0 || e.texture !== 0 || e.dehaze !== 0;
}
//#endregion
//#region src/path.ts
var g = .1, _ = (e) => e.reduce((e, t) => e + t.components.reduce((e, t) => e + (t.kind === "path" ? t.path?.points.length ?? 0 : 0), 0), 0), ee = (e) => _(e) < 128, v = (e, t) => !e.closed && t === 0 && e.points.length >= 3, te = (e, t, n) => ({
	...e,
	points: [
		...e.points.slice(0, t),
		n,
		...e.points.slice(t)
	]
}), y = (e, t, n) => ({
	...e,
	points: e.points.map((e, r) => r === t ? n : e)
});
function ne(e, t) {
	let n = e.points.filter((e, n) => n !== t);
	return {
		...e,
		points: n,
		closed: e.closed && n.length >= 3
	};
}
function re(e, t, n, r) {
	let i = -1, a = r;
	return e.forEach((e, r) => {
		let o = Math.hypot(e.x - t, e.y - n);
		o <= a && (i = r, a = o);
	}), i;
}
function ie(e, t, n, r) {
	let i = -1, a = r;
	return e.forEach((r, o) => {
		let s = e[(o + e.length - 1) % e.length], c = r.x - s.x, l = r.y - s.y, u = Math.max(0, Math.min(1, ((t - s.x) * c + (n - s.y) * l) / Math.max(c * c + l * l, 1e-12))), d = Math.hypot(s.x + c * u - t, s.y + l * u - n);
		d <= a && (i = o, a = d);
	}), i;
}
//#endregion
//#region src/transform.ts
function b(e, t) {
	let n = Array(9);
	for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) n[r * 3 + i] = e[r * 3 + 0] * t[0 + i] + e[r * 3 + 1] * t[3 + i] + e[r * 3 + 2] * t[6 + i];
	return n;
}
function ae(e, t, n) {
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
function C(e, t) {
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
function oe(e) {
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
function w(e, t, n) {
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
function se(e, t, n) {
	let { theta: r, gh: i, gv: a, as: o, s, tx: c, ty: l, fh: u, fv: d } = w(e, t, n), [f, p] = oe(n), m = S(u, d), h = [
		1,
		0,
		0,
		0,
		1,
		0,
		-i,
		-a,
		1
	], g = S(1 / o, o), _ = S(1 / s, 1 / s), ee = C(-c, -l), v = b(x(r), m);
	return v = b(v, h), v = b(v, g), v = b(v, _), v = b(v, ee), b(p, b(v, f));
}
function ce(e, t, n) {
	let { theta: r, gh: i, gv: a, as: o, s, tx: c, ty: l, fh: u, fv: d } = w(e, t, n), [f, p] = oe(n), m = [
		1,
		0,
		0,
		0,
		1,
		0,
		i,
		a,
		1
	], h = S(u, d), g = b(C(c, l), S(s, s));
	return g = b(g, S(o, 1 / o)), g = b(g, m), g = b(g, h), g = b(g, x(-r)), b(p, b(g, f));
}
//#endregion
//#region src/state.ts
var le = {
	size: "brushSize",
	feather: "brushFeather",
	opacity: "brushOpacity",
	flow: "brushFlow"
}, ue = {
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
function T() {
	let e = t.develop.brush.defaults, n = t.develop.brush.edgeDefaults;
	return {
		...ue,
		brushSize: e.size,
		brushFeather: e.feather,
		brushOpacity: e.opacity,
		brushFlow: e.flow,
		brushEdge: n.on,
		brushEdgeSensitivity: n.sensitivity
	};
}
var E, de = /* @__PURE__ */ new Set(), D = () => E;
function O(e) {
	E = {
		...E,
		...e
	};
	for (let e of de) e();
}
var k = !1, A = () => k, j = (e) => {
	k = e;
}, fe = () => j(!1), pe = () => {
	k = !1, O(T());
}, M = (e) => (de.add(e), () => void de.delete(e)), me = () => e.useSyncExternalStore(M, D), N = () => O({
	activeTool: "none",
	selectedMaskId: null,
	selectedComponentId: null,
	hoveredMaskId: null
}), he = 0, P = (e) => `${e}-${Date.now().toString(36)}-${he++}`, F = () => t.stores.useDevelopStore.getState().params.masks, I = (e) => t.stores.useDevelopStore.getState().setParam("masks", e), L = (e, t) => I(F().map((n) => n.id === e ? {
	...n,
	components: t(n.components)
} : n));
function ge(e, t) {
	return F().find((t) => t.id === e)?.components.find((e) => e.id === t);
}
function _e(e) {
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
function ve(e, t) {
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
function ye(e, t) {
	L(e, (e) => e.map((e) => {
		if (e.id !== t) return e;
		let n = e.mode === "add" ? "subtract" : e.mode === "subtract" ? "intersect" : "add";
		return {
			...e,
			mode: n
		};
	}));
}
function be(e) {
	let n = e === "lumRange" ? { lumRange: f() } : { colorRange: p() }, r = F().find((e) => e.id === E.selectedMaskId) ?? null;
	if (r) {
		let t = r.components.length > 0 ? "intersect" : "add";
		R(r.id, {
			id: P("comp"),
			kind: e,
			mode: t,
			invert: !1,
			...n
		});
	} else _e({
		id: P("mask"),
		name: t.i18n.t(e === "lumRange" ? "Luminance" : "Colour"),
		visible: !0,
		invert: !1,
		opacity: 100,
		adj: d(),
		panels: [...u],
		components: [{
			id: P("comp"),
			kind: e,
			mode: "add",
			invert: !1,
			...n
		}]
	});
}
function xe(e, t, n) {
	L(e, (e) => e.map((e) => e.id === t && e.brush ? {
		...e,
		brush: {
			...e.brush,
			dabs: [...e.brush.dabs, n]
		}
	} : e));
}
var B = (e) => typeof e.onPoint != "function", V = [], Se = () => t.develop.useMaskComponentKinds?.() ?? V, H = () => t.extensions?.useSettled() ?? !0, U = (e) => e.reduce((e, t) => e + t.components.filter((e) => e.kind === "extension").length, 0);
function Ce(e, t, n, r) {
	if (U(F()) >= 4) return null;
	let i = {
		id: P("comp"),
		kind: "extension",
		mode: r,
		invert: !1,
		extension: t
	};
	if (e !== "new") return R(e, i), {
		maskId: e,
		compId: i.id
	};
	if (F().length >= 16) return null;
	let a = {
		id: P("mask"),
		name: n,
		visible: !0,
		invert: !1,
		opacity: 100,
		adj: d(),
		panels: [...u],
		components: [i]
	};
	return _e(a), {
		maskId: a.id,
		compId: i.id
	};
}
function W(e, t, n) {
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
var we = (e, n) => t.stores.useDevelopStore.getState().updateMask(e, { name: n });
function Te(e) {
	I(F().filter((t) => t.id !== e)), O({
		selectedMaskId: E.selectedMaskId === e ? null : E.selectedMaskId,
		selectedComponentId: E.selectedMaskId === e ? null : E.selectedComponentId,
		hoveredMaskId: E.hoveredMaskId === e ? null : E.hoveredMaskId
	});
}
//#endregion
//#region src/viz.ts
function G(e, t, n, r, i = null) {
	return t && e.some((e) => e.id === t) ? t : i && n === i ? null : n && r === "coverage" && e.some((e) => e.id === n) ? n : null;
}
function Ee(e, t) {
	if (t.activeTool !== "mask" || t.maskToolType !== "brush") return null;
	let n = e.find((e) => e.id === t.selectedMaskId), r = n?.components.find((e) => e.id === t.selectedComponentId);
	return !n || !r?.brush || r.mode !== "add" || r.invert || n.invert ? null : {
		maskId: n.id,
		dabs: r.brush.dabs
	};
}
//#endregion
//#region src/MaskCanvas.tsx
function De(e, t, n, r, i) {
	let a = ae(n, r, i), o = (a.x - t.x) / t.width, s = (a.y - t.y) / t.height;
	return {
		x: e.x + o * e.w,
		y: e.y + s * e.h
	};
}
var K = 13, Oe = .06, ke = Math.PI / 12;
function Ae(e, t, n, r) {
	let i = (r, i) => De(e, t, n, r, i), a = (e, t, n, i) => ({
		x: n + e / r,
		y: i + t
	});
	return {
		toScreen: i,
		radialHandle: (e, t) => {
			if (t === "center") return i(e.cx, e.cy);
			let n = Math.cos(e.angle), o = Math.sin(e.angle), s = 0, c = 0;
			t === "e" ? s = e.rx * r : t === "w" ? s = -e.rx * r : c = t === "n" ? -e.ry : t === "s" ? e.ry : -(e.ry + Oe);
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
function je() {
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
function Me(e, t, n) {
	let r = (t.x - e.x) * n, i = t.y - e.y, a = Math.hypot(r, i);
	if (a < 1e-6) return t;
	let o = Math.round(Math.atan2(i, r) / (Math.PI / 4)) * (Math.PI / 4);
	return {
		x: e.x + Math.cos(o) * a / n,
		y: e.y + Math.sin(o) * a
	};
}
function Ne(e, t) {
	e.edge ? e.edge.add(t) : xe(e.maskId, e.compId, t);
}
function Pe({ rect: n }) {
	let r = t.stores.useDevelopStore, i = r((e) => e.params.masks), a = r((e) => e.params.straighten), l = r((e) => e.params.transform), f = r((e) => e.params.crop), { region: m, imageAspect: h, rect: _ } = t.develop.useDevelopOverlay(), b = me(), x = Se(), { activeTool: S, maskToolType: C, selectedMaskId: oe, selectedComponentId: w, maskColorPicking: le } = b, [ue] = e.useState(je), [T, E] = e.useState(null), [de, k] = e.useState(null), A = e.useRef(null), j = e.useRef(null), fe = r((e) => e.photoId), pe = S === "mask" && C === "brush" && b.brushEdge;
	e.useEffect(() => {
		pe ? o() : b.brushEdge || s();
	}, [
		pe,
		b.brushEdge,
		fe
	]);
	let M = e.useMemo(() => n, [
		n.x,
		n.y,
		n.w,
		n.h
	]), N = m ?? f, he = e.useMemo(() => ce(a, l, h), [
		a,
		l,
		h
	]), F = e.useMemo(() => se(a, l, h), [
		a,
		l,
		h
	]), { toScreen: I, radialHandle: L } = Ae(M, N, he, h), ye = (e, t) => {
		let n = (e - M.x) / M.w, r = (t - M.y) / M.h;
		return ae(F, N.x + n * N.width, N.y + r * N.height);
	}, be = (e) => t.develop.framePoint(e.currentTarget, e.clientX, e.clientY), B = r.getState, V = i.find((e) => e.id === oe) ?? null, H = V?.components.find((e) => e.id === w) ?? null, U = H?.kind === "path" ? H.path ?? null : null, W = () => U?.points.map((e) => I(e.x, e.y)) ?? [];
	function we(e, t) {
		let n = H;
		if (!n) return null;
		if (n.kind === "radial" && n.radial) {
			let r = L(n.radial, "rotate");
			if (Math.hypot(e - r.x, t - r.y) <= K) return "radial-rotate";
			for (let [r, i] of [
				["e", "radial-e"],
				["w", "radial-w"],
				["n", "radial-n"],
				["s", "radial-s"]
			]) {
				let a = L(n.radial, r);
				if (Math.hypot(e - a.x, t - a.y) <= K) return i;
			}
			let i = L(n.radial, "center");
			if (Math.hypot(e - i.x, t - i.y) <= K) return "radial-move";
		} else if (n.kind === "linear" && n.linear) {
			let r = I(n.linear.x0, n.linear.y0), i = I(n.linear.x1, n.linear.y1);
			if (Math.hypot(e - r.x, t - r.y) <= K) return "linear-p0";
			if (Math.hypot(e - i.x, t - i.y) <= K) return "linear-p1";
		}
		return null;
	}
	function Te(e) {
		let n = P("mask");
		return _e({
			id: n,
			name: t.i18n.t(e.kind[0].toUpperCase() + e.kind.slice(1)),
			visible: !0,
			invert: !1,
			opacity: 100,
			adj: d(),
			panels: [...u],
			components: [e]
		}), n;
	}
	function G(e) {
		return e.maskAddTarget === "new" ? "new" : e.selectedMaskId && i.some((t) => t.id === e.selectedMaskId) ? e.selectedMaskId : "new";
	}
	async function De(e, n, r, i) {
		if (!_) return;
		let a = (r - _.x) / _.w, o = (i - _.y) / _.h;
		if (a < 0 || a > 1 || o < 0 || o > 1) return;
		let s = B().photoId, c = await t.develop.probeMaskColour(a, o), l = B().photoId === s ? ge(e, n) : void 0;
		c && l && (z(e, n, { colorRange: {
			...l.colorRange ?? p(),
			r: c[0],
			g: c[1],
			b: c[2]
		} }), B().commitEdit("Colour Range Pick"));
	}
	function Oe(e, t, n, r, a) {
		let o = ee(i);
		if (V && H && U) {
			let t = {
				kind: "path-point",
				maskId: V.id,
				compId: H.id,
				downSrc: a
			}, i = W(), s = re(i, n, r, K);
			if (s >= 0 && e.altKey) return U.points.length > 1 ? z(t.maskId, t.compId, { path: ne(U, s) }) : ve(t.maskId, t.compId), B().commitEdit("Delete Path Point"), !0;
			if (s >= 0 && v(U, s)) return z(t.maskId, t.compId, { path: {
				...U,
				closed: !0
			} }), B().commitEdit("Close Path"), !0;
			if (s >= 0) return A.current = {
				...t,
				point: s,
				commitLabel: "Move Path Point"
			}, !0;
			let c = U.closed ? ie(i, n, r, K) : -1;
			if (c >= 0 || !U.closed && C === "path") {
				if (!o) return !0;
				let e = c >= 0 ? c : U.points.length;
				return z(t.maskId, t.compId, { path: te(U, e, a) }), A.current = {
					...t,
					point: e,
					commitLabel: "Add Path Point"
				}, !0;
			}
		}
		if (C !== "path") return !1;
		if (!o) return !0;
		let s = {
			id: P("comp"),
			kind: "path",
			mode: t.maskCompMode,
			invert: !1,
			path: {
				points: [a],
				feather: g,
				closed: !1
			}
		}, c = G(t), l = c;
		return c === "new" ? l = Te(s) : R(c, s), O({ maskAddTarget: "current" }), A.current = {
			kind: "path-point",
			maskId: l,
			compId: s.id,
			downSrc: a,
			point: 0,
			commitLabel: "Add Path Point"
		}, !0;
	}
	function Pe(e, t, n, r) {
		if (t.x < 0 || t.x > 1 || t.y < 0 || t.y > 1) return;
		let i = {
			u: t.x,
			v: t.y,
			alt: n.altKey,
			shift: n.shiftKey
		}, a = e.commitLabel ?? e.label, o = G(r);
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
		let s = e.onPoint?.(e.create(), i) ?? e.create(), c = Ce(o, {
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
	let Fe = (e) => {
		let t = D();
		if (e.button !== 0 || t.activeTool !== "mask") return;
		let { x: n, y: r } = be(e);
		e.currentTarget.setPointerCapture(e.pointerId);
		let a = ye(n, r);
		if (t.maskColorPicking && V && H?.kind === "colorRange") {
			O({
				maskColorPicking: !1,
				activeTool: "none"
			}), De(V.id, H.id, n, r);
			return;
		}
		if (Oe(e, t, n, r, a)) return;
		let o = we(n, r);
		if (o && V && H) {
			A.current = {
				kind: o,
				maskId: V.id,
				compId: H.id,
				downSrc: a
			};
			return;
		}
		if (C !== "brush" && C !== "radial" && C !== "linear") {
			let n = x.find((e) => e.type === C);
			n && Pe(n, a, e, t);
			return;
		}
		let s = t.maskCompMode;
		if (C === "brush") {
			let n = G(t), r, o, l = n === "new" ? null : i.find((e) => e.id === n), u = l?.components.find((e) => e.id === t.selectedComponentId) ?? null, d = u && u.kind === "brush" && u.mode === s ? u : null;
			if (d && l) r = l.id, o = d.id, O({
				selectedMaskId: r,
				selectedComponentId: o
			});
			else {
				o = P("comp");
				let e = {
					id: o,
					kind: "brush",
					mode: s,
					invert: !1,
					brush: {
						dabs: [],
						feather: t.brushFeather
					}
				};
				n === "new" ? r = Te(e) : (r = n, R(r, e)), O({ maskAddTarget: "current" });
			}
			let f = {
				radius: t.brushSize,
				erase: e.altKey || t.brushErase,
				feather: t.brushFeather,
				opacity: t.brushOpacity,
				flow: t.brushFlow
			}, p = {
				kind: "brush",
				maskId: r,
				compId: o,
				downSrc: a,
				lastDab: a
			};
			if (t.brushEdge && (p.edge = new c((e) => xe(r, o, e), t.brushEdgeSensitivity)), e.shiftKey && j.current) {
				let e = j.current, n = Math.hypot((a.x - e.x) * h, a.y - e.y), r = Math.max(1, Math.ceil(n / (t.brushSize * .25)));
				for (let t = 1; t <= r; t++) {
					let n = t / r;
					Ne(p, {
						x: e.x + (a.x - e.x) * n,
						y: e.y + (a.y - e.y) * n,
						...f,
						strokeStart: t === 1 || void 0
					});
				}
			} else Ne(p, {
				x: a.x,
				y: a.y,
				...f,
				strokeStart: !0
			});
			j.current = a, A.current = p;
			return;
		}
		let l = G(t), u = P("comp"), d = C === "radial" ? {
			id: u,
			kind: "radial",
			mode: s,
			invert: !1,
			radial: {
				cx: a.x,
				cy: a.y,
				rx: .001,
				ry: .001,
				feather: .5,
				angle: 0
			}
		} : {
			id: u,
			kind: "linear",
			mode: s,
			invert: !1,
			linear: {
				x0: a.x,
				y0: a.y,
				x1: a.x,
				y1: a.y
			}
		}, f;
		l === "new" ? f = Te(d) : (f = l, R(f, d)), O({ maskAddTarget: "current" }), A.current = {
			kind: C === "radial" ? "create-radial" : "create-linear",
			maskId: f,
			compId: u,
			downSrc: a,
			fromCenter: e.altKey
		};
	}, Ie = (e) => {
		let { x: t, y: n } = be(e);
		ue.set({ at: {
			x: t,
			y: n,
			alt: e.altKey
		} });
		let r = A.current;
		if (!r) {
			if (S === "mask") {
				E(we(t, n));
				let e = re(W(), t, n, K);
				k(e >= 0 ? e : null);
			}
			return;
		}
		let i = ye(t, n), a = e.shiftKey, o = ge(r.maskId, r.compId);
		switch (r.kind) {
			case "create-radial": {
				let e, t, n, o;
				if (r.fromCenter ? (e = r.downSrc.x, t = r.downSrc.y, n = Math.max(.001, Math.abs(i.x - r.downSrc.x)), o = Math.max(.001, Math.abs(i.y - r.downSrc.y))) : (e = (r.downSrc.x + i.x) / 2, t = (r.downSrc.y + i.y) / 2, n = Math.max(.001, Math.abs(i.x - r.downSrc.x) / 2), o = Math.max(.001, Math.abs(i.y - r.downSrc.y) / 2)), a) {
					let e = Math.max(n * h, o);
					n = e / h, o = e;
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
				let e = a ? Me(r.downSrc, i, h) : i;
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
				let t = o.radial, n = (i.x - t.cx) * h, s = i.y - t.cy, c = Math.cos(-t.angle), l = Math.sin(-t.angle), u = c * n - l * s, d = l * n + c * s, f = t.angle, p = r.kind === "radial-e" || r.kind === "radial-w", m = p ? u : d, g = p ? t.rx * h : t.ry, _ = r.kind === "radial-e" || r.kind === "radial-s" ? 1 : -1, ee, v = t.cx, te = t.cy;
				if (e.altKey) ee = Math.abs(m);
				else {
					let e = -_ * g;
					ee = Math.abs(m - e) / 2;
					let n = (m + e) / 2, r = p ? Math.cos(f) * n : -Math.sin(f) * n, i = p ? Math.sin(f) * n : Math.cos(f) * n;
					v = t.cx + r / h, te = t.cy + i;
				}
				let y = t.rx, ne = t.ry;
				p ? y = Math.max(.002, ee / h) : ne = Math.max(.002, ee), a && (p && t.rx > 1e-4 ? ne = Math.max(.002, t.ry * (y / t.rx)) : !p && t.ry > 1e-4 && (y = Math.max(.002, t.rx * (ne / t.ry)))), z(r.maskId, r.compId, { radial: {
					...t,
					rx: y,
					ry: ne,
					cx: v,
					cy: te
				} });
				break;
			}
			case "radial-rotate": {
				if (!o?.radial) break;
				let e = (i.x - o.radial.cx) * h, t = i.y - o.radial.cy, n = Math.atan2(t, e) + Math.PI / 2;
				a && (n = Math.round(n / ke) * ke), z(r.maskId, r.compId, { radial: {
					...o.radial,
					angle: n
				} });
				break;
			}
			case "linear-p0": {
				if (!o?.linear) break;
				let e = a ? Me({
					x: o.linear.x1,
					y: o.linear.y1
				}, i, h) : i;
				z(r.maskId, r.compId, { linear: {
					...o.linear,
					x0: e.x,
					y0: e.y
				} });
				break;
			}
			case "linear-p1": {
				if (!o?.linear) break;
				let e = a ? Me({
					x: o.linear.x0,
					y: o.linear.y0
				}, i, h) : i;
				z(r.maskId, r.compId, { linear: {
					...o.linear,
					x1: e.x,
					y1: e.y
				} });
				break;
			}
			case "path-point":
				o?.path && r.point !== void 0 && z(r.maskId, r.compId, { path: y(o.path, r.point, i) });
				break;
			case "brush": {
				let t = D(), n = r.lastDab ?? r.downSrc;
				Math.hypot((i.x - n.x) * h, i.y - n.y) >= t.brushSize * .25 && (Ne(r, {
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
	}, ze = () => {
		let e = A.current;
		if (A.current = null, !e) return;
		let t = ge(e.maskId, e.compId);
		if (e.kind === "create-radial" && t?.radial && (t.radial.rx < .01 || t.radial.ry < .01) || e.kind === "create-linear" && t?.linear && Math.hypot(t.linear.x1 - t.linear.x0, t.linear.y1 - t.linear.y0) < .01) {
			ve(e.maskId, e.compId), O({
				selectedMaskId: null,
				selectedComponentId: null
			});
			return;
		}
		let n = () => void B().commitEdit(e.commitLabel ?? "Mask");
		e.edge ? e.edge.end(n) : n();
	}, Be = Le(), Ve = Ee(i, b), { BrushMaskTint: q } = t.develop;
	return /* @__PURE__ */ e.createElement("div", {
		"data-mask-canvas": "",
		style: {
			position: "absolute",
			inset: 0,
			cursor: t.cursors.resolve(S === "mask" ? le ? "pick" : "crosshair" : "default"),
			touchAction: "none"
		},
		onPointerDown: Fe,
		onPointerMove: Ie,
		onPointerUp: ze,
		onPointerLeave: () => ue.set({ at: null })
	}, Ve && /* @__PURE__ */ e.createElement(q, { dabs: Ve.dabs }), /* @__PURE__ */ e.createElement("svg", { style: {
		position: "absolute",
		inset: 0,
		width: "100%",
		height: "100%",
		pointerEvents: "none"
	} }, S === "mask" && /* @__PURE__ */ e.createElement(Be, {
		masks: i,
		selectedMaskId: oe,
		selectedComponentId: w,
		hovered: T,
		rect: M,
		crop: N,
		forward: he,
		imageAspect: h,
		kinds: x,
		hoveredPoint: de
	})), /* @__PURE__ */ e.createElement(Re, {
		pointer: ue,
		pathEnd: S === "mask" && U && !U.closed ? W().at(-1) : void 0
	}));
}
function Fe({ masks: n, selectedMaskId: r, selectedComponentId: i, hovered: a, rect: o, crop: s, forward: c, imageAspect: l, kinds: u, hoveredPoint: d }) {
	let { toScreen: f, radialHandle: p, rotatedEllipsePoints: m } = Ae(o, s, c, l), { HandleDot: h, HandleLine: g, HandleShape: _ } = t.develop;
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
var Ie = null, Le = () => Ie ??= e.memo(Fe);
function Re({ pointer: n, pathEnd: r }) {
	let { at: i } = e.useSyncExternalStore(n.subscribe, n.get), { activeTool: a, maskToolType: o, brushErase: s, maskCompMode: c, brushSize: l, brushFeather: u, brushPreview: d } = me();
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
function ze(e, n) {
	let r = D(), i = r.activeTool === "mask";
	if (e === "mask.delete") return !r.selectedMaskId || !r.selectedComponentId ? i || !!r.selectedMaskId : (n && (ve(r.selectedMaskId, r.selectedComponentId), t.stores.useDevelopStore.getState().commitEdit("Delete Component")), !0);
	let a = t.develop.brush.step(e, {
		size: r.brushSize,
		feather: r.brushFeather,
		opacity: r.brushOpacity,
		flow: r.brushFlow
	});
	if (!a || !i || a.key === "size" && r.maskToolType !== "brush") return !1;
	if (n) {
		let e = {};
		e[le[a.key]] = a.value, O(e);
	}
	return !0;
}
var Be = {
	wants: (e) => ze(e, !1),
	onAction: (e) => ze(e, !0)
}, Ve = {
	overlay: Pe,
	zoomable: !0,
	onEscape: N,
	onAction: (e) => ze(e, !0),
	wants: (e) => ze(e, !1)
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
}, He = (e, t) => `color-mix(in srgb, ${e} ${t}%, transparent)`;
function Ue(e) {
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
:where(.${J.controls}) { border-radius: 0.25rem; background-color: ${He(e.surface2, 40)}; padding: 0.375rem; }
:where(.${J.ranges}) { border-radius: 0.25rem; background-color: ${He(e.surface2, 40)}; padding: 0.375rem; }
:where(.${J.fields}) { display: flex; flex-wrap: wrap; column-gap: 0.5rem; row-gap: 0.25rem; }
:where(.${J.swatch}) { height: 0.625rem; width: 0.625rem; border-radius: 0.125rem; }
html.sl-larger-text .${J.hint}, html.sl-larger-text .${J.noteText} { font-size: 12px !important; }
html.sl-larger-text .${J.row} { font-size: 13px !important; line-height: 1.45 !important; }
`;
}
//#endregion
//#region src/MasksPanel.tsx
var We = [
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
], Ge = [{
	kind: "lumRange",
	label: "Luminance Range"
}, {
	kind: "colorRange",
	label: "Colour Range"
}], Ke = {
	radial: "◯",
	linear: "▤",
	brush: "✎",
	path: "⬠",
	lumRange: "◐",
	colorRange: "⬤"
}, qe = {
	radial: "Radial",
	linear: "Linear",
	brush: "Brush",
	path: "Path",
	lumRange: "Luminance",
	colorRange: "Colour"
}, Je = "✧", Ye = "(not installed)", Xe = (e) => e.kind === "extension" ? e.extension?.type ?? e.kind : e.kind, Ze = (e) => e in Ke, Y = (e, t) => e.find((e) => e.type === t), Qe = (e, t) => Ze(e) ? Ke[e] : Y(t, e)?.icon ?? Je, $e = (e, t, n, r) => Ze(e) ? r(qe[e]) : Y(t, e)?.label ?? (n ? r(Ye) : e.slice(e.lastIndexOf(".") + 1)), et = {
	add: "+",
	subtract: "−",
	intersect: "∩"
}, tt = {
	add: J.add,
	subtract: J.subtract,
	intersect: J.intersect
}, nt = {
	add: "Add (union) — click to cycle",
	subtract: "Subtract (carve) — click to cycle",
	intersect: "Intersect (confine) — click to cycle"
}, rt = {
	add: {
		radial: "Drag on the photo to add a radial",
		linear: "Drag on the photo to add a linear"
	},
	subtract: {
		radial: "Drag on the photo to subtract a radial",
		linear: "Drag on the photo to subtract a linear"
	}
}, it = {
	add: "Drag on the photo to add",
	subtract: "Drag on the photo to subtract"
}, at = (e) => e ? ` ${J.on}` : "", ot = [{
	value: "coverage",
	label: "Coverage"
}, {
	value: "adjust",
	label: "Adjust"
}];
function st({ def: n, onRemove: r }) {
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
function ct() {
	let { Panel: n, Slider: r, MaskScope: i, ContextMenu: a } = t.components, { Button: o, Card: s, List: c, ListRow: l, SegmentedControl: u, Section: f } = t.ui, p = t.develop.labels.updateProcessing, { BrushControls: m } = t.develop, h = t.stores.useDevelopStore, g = h((e) => e.params.masks), _ = h((e) => e.commitEdit), v = h((e) => e.updateMask), te = h((e) => e.updateMaskAdj), y = h((e) => e.seedMaskPanelValues), ne = h((e) => e.clearMaskPanelValues), re = t.develop.useOlderProcessing(), ie = h((e) => (e.params.processVersion ?? 1) < 2), b = Se(), ae = H(), x = t.develop.useMaskPanels(), S = t.develop.useCanvasToolHeld(), C = me(), { activeTool: oe, maskToolType: w, maskCompMode: se, selectedMaskId: ce, selectedComponentId: le, maskTab: ue } = C, T = t.i18n.useT(), E = oe === "mask";
	e.useEffect(() => {
		S || (E && O({ activeTool: "none" }), fe());
	}, [E, S]);
	let de = g.length >= 16, D = g.find((e) => e.id === ce) ?? null, k = D?.components.find((e) => e.id === le) ?? null, [A, j] = e.useState(null), pe = (e, t) => O({
		maskToolType: e,
		maskCompMode: t,
		maskAddTarget: D ? "current" : "new",
		activeTool: "mask",
		maskColorPicking: !1
	}), M = (e) => O({
		selectedMaskId: null,
		maskToolType: e,
		maskCompMode: "add",
		maskAddTarget: "new",
		activeTool: "mask",
		maskColorPicking: !1
	}), he = () => O({
		activeTool: "none",
		maskColorPicking: !1
	}), P = (e, t, n) => {
		he(), Ce(t, {
			type: e.type,
			values: e.create()
		}, e.label, "add") && _(n);
	}, F = (e) => {
		O({ maskTab: "coverage" });
		let t = Y(b, e);
		e === "lumRange" || e === "colorRange" ? (O({ selectedMaskId: null }), he(), be(e), _("New Mask")) : t && B(t) ? (O({ selectedMaskId: null }), P(t, "new", "New Mask")) : M(e);
	}, I = (e) => {
		let t = Y(b, e);
		e === "lumRange" || e === "colorRange" ? (he(), be(e), _("Add Component")) : t && B(t) ? P(t, D?.id ?? "new", "Add Component") : (O({ selectedComponentId: null }), pe(e, "add"));
	}, L = (e) => (t) => {
		let n = t.currentTarget.getBoundingClientRect();
		j({
			pick: e,
			x: n.left,
			y: n.bottom
		});
	}, ge = ie ? T("Needs the current processing: use {label} on this photo first", { label: p }) : void 0, _e = ge ?? (U(g) >= 4 ? T("A photo holds at most {max} of these", { max: 4 }) : void 0), R = E ? Y(b, w) : void 0, xe = se === "subtract" ? "subtract" : "add", V = w === "brush" ? T(xe === "subtract" ? "Paint to subtract" : "Paint to add") : w === "path" ? lt(k, ee(g), T) : T(w === "colorRange" ? "Click the photo to pick the target colour" : R ? "Click the photo to place a point" : rt[xe][w] ?? it[xe]), W = (e) => re && e.extensionParams, G = D ? x.filter((e) => D.panels.includes(e.id)) : [], Ee = D ? D.panels.filter((e) => !x.some((t) => t.id === e)) : [], De = () => {
		if (D) {
			te(D.id, d());
			for (let e of G) y(D.id, e.owns);
			_("Mask Reset", { detail: "All settings" });
		}
	}, K = (e) => {
		D && (y(D.id, e.owns), v(D.id, { panels: [...D.panels, e.id] }), _("Add Mask Panel"));
	}, Oe = (e) => {
		if (!D) return;
		let t = x.find((t) => t.id === e);
		t && ne(D.id, t.owns), v(D.id, { panels: D.panels.filter((t) => t !== e) }), _("Remove Mask Panel");
	}, ke = D ? x.filter((e) => !D.panels.includes(e.id)) : [], Ae = (e, t) => {
		O({
			selectedMaskId: e.id,
			selectedComponentId: t.id
		});
		let n = t.extension ? Y(b, t.extension.type) : void 0, r = t.kind === "radial" || t.kind === "linear" || t.kind === "brush" || t.kind === "path" ? t.kind : n && !B(n) ? n.type : null;
		r && O({
			maskToolType: r,
			maskCompMode: t.mode === "subtract" ? "subtract" : "add",
			maskAddTarget: "current",
			activeTool: "mask"
		});
	}, je = (e) => {
		let t = [];
		for (let n of e.components) t.includes(Xe(n)) || t.push(Xe(n));
		return t;
	}, Me = () => O({
		selectedMaskId: null,
		selectedComponentId: null,
		hoveredMaskId: null
	});
	return /* @__PURE__ */ e.createElement(n, {
		id: "Masking",
		title: T("Masking"),
		defaultOpen: !0
	}, /* @__PURE__ */ e.createElement("div", {
		className: J.panel,
		onClick: (e) => {
			e.target === e.currentTarget && Me();
		}
	}, /* @__PURE__ */ e.createElement(o, {
		full: !0,
		onClick: L(F),
		disabled: de,
		title: de ? T("Mask limit reached ({max})", { max: 16 }) : void 0
	}, `+ ${T("Create Mask")} ▾`), A && /* @__PURE__ */ e.createElement(a, {
		x: A.x,
		y: A.y,
		items: ut(A.pick, b, {
			path: ge,
			extensions: _e
		}, T),
		onClose: () => j(null)
	}), /* @__PURE__ */ e.createElement("div", { className: J.head }, /* @__PURE__ */ e.createElement("span", { className: J.hint }, R ? R.label : T("{count}/{max} masks", {
		count: g.length,
		max: 16
	})), E && /* @__PURE__ */ e.createElement(o, {
		size: "sm",
		onClick: N,
		title: V
	}, T("Done"))), E && w === "brush" && /* @__PURE__ */ e.createElement(m, {
		settings: {
			size: C.brushSize,
			feather: C.brushFeather,
			opacity: C.brushOpacity,
			flow: C.brushFlow
		},
		onChange: (e) => O({
			brushSize: e.size,
			brushFeather: e.feather,
			brushOpacity: e.opacity,
			brushFlow: e.flow
		}),
		onPreview: (e) => O({ brushPreview: e }),
		erase: C.brushErase,
		onEraseChange: (e) => O({ brushErase: e }),
		edge: {
			on: C.brushEdge,
			sensitivity: C.brushEdgeSensitivity
		},
		onEdgeChange: (e) => O({
			brushEdge: e.on,
			brushEdgeSensitivity: e.sensitivity
		})
	}), g.length > 0 && /* @__PURE__ */ e.createElement(c, {
		ariaLabel: T("Masks"),
		onBackgroundClick: Me
	}, g.map((t) => {
		let n = t.visible !== !1;
		return /* @__PURE__ */ e.createElement(l, {
			key: t.id,
			label: t.name,
			leading: /* @__PURE__ */ e.createElement("span", { className: J.kinds }, je(t).map((t) => /* @__PURE__ */ e.createElement("span", {
				key: t,
				className: J.glyph
			}, Qe(t, b)))),
			detail: `(${t.components.length})`,
			selected: t.id === ce,
			dimmed: !n,
			visible: n,
			onToggleVisible: () => {
				v(t.id, { visible: !n }), _("Mask Visibility");
			},
			onClick: () => O({
				selectedMaskId: t.id,
				selectedComponentId: t.components[0]?.id ?? null,
				maskTab: "coverage"
			}),
			onMouseEnter: () => O({ hoveredMaskId: t.id }),
			onMouseLeave: () => O({ hoveredMaskId: null }),
			onRename: (e) => {
				we(t.id, e), _("Rename Mask");
			},
			actions: [{
				label: T("Invert whole mask"),
				icon: "⊘",
				pressed: t.invert === !0,
				onClick: () => {
					v(t.id, { invert: !t.invert }), _("Mask Invert");
				}
			}],
			onRemove: () => {
				Te(t.id), _("Delete Mask");
			},
			removeLabel: T("Delete {name}", { name: t.name })
		});
	})), D && /* @__PURE__ */ e.createElement("div", { className: J.editor }, /* @__PURE__ */ e.createElement(u, {
		size: "sm",
		value: ue,
		onChange: (e) => O({ maskTab: e === "adjust" ? "adjust" : "coverage" }),
		options: ot.map((e) => ({
			...e,
			label: T(e.label)
		}))
	}), ue === "coverage" ? /* @__PURE__ */ e.createElement("div", { className: J.section }, /* @__PURE__ */ e.createElement("div", { className: J.list }, D.components.map((t) => /* @__PURE__ */ e.createElement("div", {
		key: t.id,
		onClick: () => Ae(D, t),
		className: J.row + at(t.id === le)
	}, /* @__PURE__ */ e.createElement(o, {
		variant: "ghost",
		size: "icon",
		onClick: (e) => {
			e.stopPropagation(), ye(D.id, t.id), _("Component Mode");
		},
		title: T(nt[t.mode]),
		className: `${J.mode} ${tt[t.mode]}`
	}, et[t.mode]), /* @__PURE__ */ e.createElement("span", { className: J.icon }, Qe(Xe(t), b)), /* @__PURE__ */ e.createElement("span", {
		className: J.name,
		title: t.kind === "extension" && !Y(b, Xe(t)) ? Xe(t) : void 0
	}, $e(Xe(t), b, ae, T)), /* @__PURE__ */ e.createElement(o, {
		variant: "ghost",
		size: "icon",
		active: t.invert,
		onClick: (e) => {
			e.stopPropagation(), z(D.id, t.id, { invert: !t.invert }), _("Component Invert");
		},
		title: T("Invert this component"),
		"aria-label": T("Invert this component")
	}, "⊘"), /* @__PURE__ */ e.createElement(o, {
		variant: "ghost",
		size: "icon",
		onClick: (e) => {
			e.stopPropagation(), ve(D.id, t.id), _("Delete Component");
		},
		title: T("Delete component"),
		"aria-label": T("Delete component"),
		className: J.remove
	}, "×")))), /* @__PURE__ */ e.createElement(o, {
		size: "sm",
		full: !0,
		onClick: L(I)
	}, `+ ${T("Add Component")} ▾`), k && /* @__PURE__ */ e.createElement(mt, {
		key: k.id,
		maskId: D.id,
		comp: k
	})) : /* @__PURE__ */ e.createElement("div", { className: J.section }, /* @__PURE__ */ e.createElement(f, {
		title: T("Amount"),
		right: /* @__PURE__ */ e.createElement(o, {
			variant: "ghost",
			size: "sm",
			onClick: De,
			title: T("Reset this mask's adjustments")
		}, T("Reset"))
	}, /* @__PURE__ */ e.createElement(r, {
		label: T("Opacity"),
		value: D.opacity,
		min: 0,
		max: 100,
		step: 1,
		defaultValue: 100,
		onChange: (e) => v(D.id, { opacity: e }),
		onCommit: () => void _("Mask Amount")
	})), /* @__PURE__ */ e.createElement(i, {
		key: D.id,
		maskId: D.id
	}, G.filter((e) => !W(e)).map((t) => /* @__PURE__ */ e.createElement(st, {
		key: t.id,
		def: t,
		onRemove: () => Oe(t.id)
	}))), G.filter(W).map((t) => /* @__PURE__ */ e.createElement(s, { key: t.id }, /* @__PURE__ */ e.createElement("div", { className: J.note }, /* @__PURE__ */ e.createElement("span", { className: J.noteText }, t.title, " ", /* @__PURE__ */ e.createElement("span", { className: J.dim }, T("(needs {label})", { label: p }))), /* @__PURE__ */ e.createElement(o, {
		variant: "ghost",
		size: "icon",
		onClick: () => Oe(t.id),
		title: T("Remove {name} (resets its values)", { name: t.title }),
		"aria-label": T("Remove {name}", { name: t.title }),
		className: J.remove
	}, "×")))), Ee.map((t) => /* @__PURE__ */ e.createElement(s, { key: t }, /* @__PURE__ */ e.createElement("div", { className: J.note }, /* @__PURE__ */ e.createElement("span", { className: J.noteText }, t, " ", /* @__PURE__ */ e.createElement("span", { className: J.dim }, T(Ye))), /* @__PURE__ */ e.createElement(o, {
		variant: "ghost",
		size: "icon",
		onClick: () => Oe(t),
		title: T("Remove {name}", { name: t }),
		"aria-label": T("Remove {name}", { name: t }),
		className: J.remove
	}, "×")))), ke.length > 0 && /* @__PURE__ */ e.createElement("div", { className: J.panels }, /* @__PURE__ */ e.createElement("span", { className: J.hint }, T("Adjust:")), ke.map((t) => /* @__PURE__ */ e.createElement(o, {
		key: t.id,
		size: "sm",
		onClick: () => K(t),
		disabled: W(t),
		title: W(t) ? T("{name} in a mask needs the current processing: use {label} on this photo first", {
			name: t.title,
			label: p
		}) : void 0
	}, "+ ", t.title)))))));
}
function lt(e, t, n) {
	return t ? e?.kind === "path" && e.path?.closed ? n("Drag a point to move it, Alt-click to delete it, click the outline to add one") : n("Click the photo to place points, then the first point to close") : n("A photo holds at most {max} path points", { max: 128 });
}
function ut(e, t, n, r) {
	return [
		...We.map((t) => ({
			label: r(t.label),
			icon: Ke[t.type],
			onClick: () => e(t.type),
			...t.type === "path" && n.path ? {
				disabled: !0,
				title: n.path
			} : {}
		})),
		"separator",
		...Ge.map((t) => ({
			label: r(t.label),
			icon: Ke[t.kind],
			onClick: () => e(t.kind)
		})),
		...t.length === 0 ? [] : ["separator", ...t.map((t) => ({
			label: t.label,
			icon: t.icon ?? Je,
			onClick: () => e(t.type),
			disabled: n.extensions !== void 0,
			title: n.extensions
		}))]
	];
}
var dt = null;
function ft() {
	if (dt) return dt;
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
	return dt = t, t;
}
function pt({ maskId: n, comp: r, kind: i }) {
	let a = t.stores.useDevelopStore((e) => e.commitEdit), o = i.Controls;
	if (!o || !r.extension) return null;
	let s = ft(), { Stack: c } = t.ui;
	return /* @__PURE__ */ e.createElement("div", { className: J.controls }, /* @__PURE__ */ e.createElement(c, { gap: 4 }, /* @__PURE__ */ e.createElement(s, { label: i.label }, /* @__PURE__ */ e.createElement(o, {
		values: r.extension.values,
		setValues: (e) => W(n, r.id, e),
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
function mt({ maskId: n, comp: r }) {
	let { Slider: i, PickerIcon: a } = t.components, { Button: o, Row: s, Section: c, Stack: l } = t.ui, u = t.stores.useDevelopStore((e) => e.commitEdit), { maskColorPicking: d } = me(), f = Se(), p = t.accessibility.useKeyboardCanvasEditing(), m = () => void u("Mask Geometry"), h = t.i18n.useT();
	if (r.kind === "extension" && r.extension) {
		let t = Y(f, r.extension.type);
		return t ? /* @__PURE__ */ e.createElement(pt, {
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
function ht(e) {
	let t = [...e].sort((e, t) => e.x - t.x), n = t.length;
	if (n === 0) return (e) => e;
	if (n === 1) return () => vt(t[0].y);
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
		if (e <= r[0]) return vt(i[0]);
		if (e >= r[n - 1]) return vt(i[n - 1]);
		let t = 0;
		for (; t < n - 1 && e > r[t + 1];) t++;
		let a = r[t + 1] - r[t], s = (e - r[t]) / a, c = s * s, l = c * s, u = 2 * l - 3 * c + 1, d = l - 2 * c + s, f = -2 * l + 3 * c, p = l - c;
		return vt(u * i[t] + d * a * o[t] + f * i[t + 1] + p * a * o[t + 1]);
	};
}
function gt(e, t, n = 0) {
	let r = ht(e.rgb), i = ht(e.red), a = ht(e.green), o = ht(e.blue);
	for (let e = 0; e < 256; e++) {
		let s = r(e / 255), c = n + e * 4;
		t[c] = Math.round(i(s) * 255), t[c + 1] = Math.round(a(s) * 255), t[c + 2] = Math.round(o(s) * 255), t[c + 3] = 255;
	}
	return t;
}
function _t(e) {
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
function vt(e) {
	return e < 0 ? 0 : e > 1 ? 1 : e;
}
//#endregion
//#region src/stages.ts
var yt = "safelight.masks.coverage", bt = "// Coverage of one component (0..1), before add/subtract combine. px is the\n// current pixel's working (scene-linear) colour and pxL its luma — used by the\n// parametric range masks (luminance / colour).\nfloat compCoverage(int i, vec2 uv, vec3 px, float pxL) {\n  int type = uCompType[i];\n  vec4 gA = uCompGeoA[i];\n  vec4 gB = uCompGeoB[i];\n  float m = 0.0;\n  if (type == 0) {\n    // Linear gradient: ramp 0->1 projected onto the drag direction.\n    vec2 p0 = gA.xy;\n    vec2 p1 = gA.zw;\n    vec2 dir = p1 - p0;\n    float len2 = max(dot(dir, dir), 1e-6);\n    m = clamp(dot(uv - p0, dir) / len2, 0.0, 1.0);\n  } else if (type == 1) {\n    // Radial: 1 inside, feathered to 0 at the edge, in screen-proportional space.\n    vec2 ctr = gA.xy;\n    vec2 rad = max(gA.zw, vec2(1e-4));\n    float feather = gB.x;\n    float ang = gB.y;\n    vec2 q = vec2((uv.x - ctr.x) * uImageAspect, uv.y - ctr.y);\n    float ca = cos(ang);\n    float sa = sin(ang);\n    vec2 qr = vec2(ca * q.x + sa * q.y, -sa * q.x + ca * q.y);\n    vec2 radS = vec2(rad.x * uImageAspect, rad.y);\n    float d = length(qr / radS);\n    m = 1.0 - smoothstep(1.0 - feather, 1.0, d);\n  } else if (type == 3) {\n    // Luminance range: 1 inside [lo,hi], soft ramps of width loF/hiF at the ends.\n    float lo = gA.x;\n    float hi = gA.y;\n    float loF = max(gA.z, 1e-4);\n    float hiF = max(gA.w, 1e-4);\n    float lower = smoothstep(lo - loF, lo, pxL);\n    float upper = 1.0 - smoothstep(hi, hi + hiF, pxL);\n    m = lower * upper;\n  } else if (type == 4) {\n    // Colour range: closeness to a target colour, measured in hue + chroma.\n    vec3 tgt = gA.xyz;\n    float hueRange = max(gA.w, 1e-3);\n    float satRange = max(gB.x, 1e-3);\n    float smth = gB.y;\n    // Compare in a tone-normalized chroma space so exposure differences along\n    // the same hue don't break the match. Direction of the colour vector ~ hue,\n    // its length relative to luma ~ saturation.\n    float tL = max(luma(tgt), 1e-4);\n    vec3 pd = px - vec3(pxL);\n    vec3 td = tgt - vec3(tL);\n    float pLen = length(pd);\n    float tLen = length(td);\n    float hueDist = 1.0 - (dot(pd, td) / max(pLen * tLen, 1e-4)); // 0 = same hue\n    float satDist = abs(pLen / max(pxL, 1e-3) - tLen / tL);       // chroma mismatch\n    float hueM = 1.0 - smoothstep(hueRange, hueRange + smth + 1e-3, hueDist);\n    float satM = 1.0 - smoothstep(satRange, satRange + smth + 1e-3, satDist);\n    // Near-neutral target/pixel have no meaningful hue — fall back to chroma only.\n    float chromaW = smoothstep(0.01, 0.05, tLen);\n    m = mix(satM, hueM * satM, chromaW);\n  }", xt = " else if (type == 5) {\n    int ch = uCompBrushCh[i];\n    vec4 r = textureLod(uMaskRasters, uv, 0.0);\n    m = ch < 0 || textureSize(uMaskRasters, 0).x < 2 ? 0.0 : (ch == 0 ? r.r : (ch == 1 ? r.g : (ch == 2 ? r.b : r.a)));\n  }", St = " else {\n    // Brush: prebaked coverage from the atlas channel. ch < 0 marks a brush with\n    // no atlas slot (beyond the 4 the RGBA atlas holds) — it contributes nothing\n    // rather than borrowing channel 0's coverage.\n    vec4 cov = texture(uMaskTex, uv);\n    int ch = uCompBrushCh[i];\n    m = ch < 0 ? 0.0 : (ch == 0 ? cov.r : (ch == 1 ? cov.g : (ch == 2 ? cov.b : cov.a)));\n  }\n  if (uCompInvert[i] == 1) m = 1.0 - m;\n  return clamp(m, 0.0, 1.0);\n}", Ct = "vec2 pathPoint(int j) {\n  vec4 pair = uPathPts[j / 2];\n  return j % 2 == 0 ? pair.xy : pair.zw;\n}\n\n", wt = " else if (type == 6) {\n    int first = int(gA.x + 0.5);\n    int count = int(gA.y + 0.5);\n    vec2 aspect = vec2(uImageAspect, 1.0);\n    vec2 q = uv * aspect;\n    float dist = 1e6;\n    bool inside = false;\n    vec2 prev = pathPoint(first + count - 1) * aspect;\n    for (int k = 0; k < count; k++) {\n      vec2 cur = pathPoint(first + k) * aspect;\n      vec2 edge = cur - prev;\n      vec2 off = q - prev;\n      dist = min(dist, length(off - edge * clamp(dot(off, edge) / max(dot(edge, edge), 1e-12), 0.0, 1.0)));\n      if ((cur.y > q.y) != (prev.y > q.y) && q.x < prev.x + off.y * edge.x / edge.y) inside = !inside;\n      prev = cur;\n    }\n    float reach = max(gB.x, 1e-4);\n    m = count < 3 ? 0.0 : 1.0 - smoothstep(-reach, reach, inside ? -dist : dist);\n  }", Tt = (e) => e >= 3 ? Ct + bt + xt + wt + St : bt + St, Et = 4;
function Dt(e) {
	let t = {}, n = 0;
	for (let r of e) for (let e of r.components) e.kind === "extension" && e.extension && (t[e.id] = n < Et ? n : -1, n++);
	return t;
}
var Q = (e, t, n) => ({
	key: e,
	glslType: "int",
	length: n,
	size: t,
	default: Array(n).fill(0)
}), Ot = (e, t, n) => ({
	key: e,
	glslType: "vec4",
	length: n,
	size: t,
	default: Array(n * 4).fill(0)
}), kt = 64, At = .125;
function jt(e) {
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
function Mt(e) {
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
function Nt(e, t) {
	return e >= 3 ? {
		type: 5,
		ch: t ?? -1
	} : {
		type: 2,
		ch: -1
	};
}
var Pt = 0, Ft = (e) => ({
	id: yt,
	name: "Masking",
	phase: "scene-linear",
	anchor: "masks",
	glsl: "",
	helpers: Tt(e),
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
		Ot("uCompGeoA", "MAX_COMPONENTS", 24),
		Ot("uCompGeoB", "MAX_COMPONENTS", 24),
		Ot("uMaskAdj0", "MAX_MASKS", 16),
		Ot("uMaskAdj1", "MAX_MASKS", 16),
		Ot("uMaskAdj2", "MAX_MASKS", 16),
		Ot("uMaskAdj3", "MAX_MASKS", 16),
		Q("uMaskHasHsl", "MAX_MASKS", 16),
		Ot("uMaskHsl", "MAX_MASKS * 6", 96),
		Q("uMaskHasCurve", "MAX_MASKS", 16),
		...e === 1 ? [] : [Q("uMaskHasDisplay", "MAX_MASKS", 16)],
		...e >= 3 ? [{
			key: "uPathPts",
			glslType: "vec4",
			length: kt,
			default: Array(kt * 4).fill(0)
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
		let n = t.slice(0, 16), r = /* @__PURE__ */ new Map();
		for (let e of t) for (let t of e.components) t.kind === "brush" && t.brush && r.size < 4 && r.set(t.id, r.size);
		let i = [];
		n.forEach((e, t) => {
			for (let n of e.components) i.length < 24 && i.push({
				mi: t,
				c: n
			});
		});
		let a = Dt(t), o = i.map(({ c: t }) => t.kind === "extension" ? Nt(e, a[t.id]) : null), s = jt(i.map(({ c: e }) => e)), c = i.map(({ c: t }, n) => {
			let r = Mt(t), i = o[n];
			if (i) return {
				...r,
				type: i.type
			};
			let a = e >= 3 && t.kind === "path" && t.path ? s.at.get(t.id) : void 0;
			return !a || !t.path ? r : {
				type: 6,
				a: [
					a[0],
					a[1],
					0,
					0
				],
				b: [
					t.path.feather * t.path.feather * At,
					0,
					0,
					0
				]
			};
		}), u = Array(384).fill(0);
		n.forEach((e, t) => {
			e.hsl && !m(e.hsl) && l.forEach((n, r) => {
				u[t * 24 + r] = e.hsl.hue[n] / 100, u[t * 24 + 8 + r] = e.hsl.saturation[n] / 100, u[t * 24 + 16 + r] = e.hsl.luminance[n] / 100;
			});
		});
		let d = /* @__PURE__ */ new Uint8Array(16384);
		for (let e = 0; e < 16; e++) for (let t = 0; t < 256; t++) d.set([
			t,
			t,
			t,
			255
		], (e * 256 + t) * 4);
		let f = n.map((e, t) => !e.toneCurve || _t(e.toneCurve) ? 0 : (gt(e.toneCurve, d, t * 256 * 4), 1)), p = (e) => $(n.flatMap((t) => e(t.adj)), 64);
		return {
			uMaskCount: n.length,
			uMaskInvert: $(n.map((e) => +!!e.invert), 16),
			uMaskOpacity: $(n.map((e) => e.visible === !1 ? 0 : e.opacity / 100), 16),
			uCompCount: i.length,
			uCompMaskIdx: $(i.map(({ mi: e }) => e), 24),
			uCompMode: $(i.map(({ c: e }) => e.mode === "subtract" ? 1 : e.mode === "intersect" ? 2 : 0), 24),
			uCompType: $(c.map((e) => e.type), 24),
			uCompInvert: $(i.map(({ c: e }, t) => e.invert && !o[t] ? 1 : 0), 24),
			uCompBrushCh: $(i.map(({ c: e }, t) => o[t]?.ch ?? r.get(e.id) ?? -1), 24),
			uCompGeoA: $(c.flatMap((e) => e.a), 96),
			uCompGeoB: $(c.flatMap((e) => e.b), 96),
			uMaskAdj0: p((e) => [
				e.exposure,
				e.contrast,
				e.highlights,
				e.shadows
			]),
			uMaskAdj1: p((e) => [
				e.saturation,
				e.temperature,
				e.tint,
				e.clarity
			]),
			uMaskAdj2: p((e) => [
				e.sharpness,
				e.whites,
				e.blacks,
				e.vibrance
			]),
			uMaskAdj3: p((e) => [
				e.texture,
				e.dehaze,
				0,
				0
			]),
			uMaskHasHsl: $(n.map((e) => e.hsl && !m(e.hsl) ? 1 : 0), 16),
			uMaskHsl: u,
			uMaskHasCurve: $(f, 16),
			uMaskCurves: {
				data: d,
				width: 256,
				height: 16,
				format: "rgba8",
				version: ++Pt
			},
			...e === 1 ? {} : { uMaskHasDisplay: $(n.map((e) => +!!h(e.adj)), 16) },
			...e >= 3 ? { uPathPts: $(s.points, kt * 4) } : {}
		};
	}
}), It = "core.masks", Lt = "safelight.masks.styles", Rt = 3, zt = [], Bt = (e, t) => e.hoveredMaskId !== t.hoveredMaskId && Object.keys(t).every((n) => n === "hoveredMaskId" || e[n] === t[n]);
function Vt(e) {
	n(e), pe(), e.registerStylesheet({
		id: Lt,
		css: Ue(e.ui.tokens)
	}), e.registerProcessingStage(Ft(3)), e.registerPanel({
		id: It,
		title: "Masking",
		component: ct,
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
	for (let e of zt) e();
	let t = e.stores.useDevelopStore;
	e.develop.setActionClaim(Be);
	let r = D(), i = () => {
		let t = D(), n = Bt(r, t);
		r = t;
		let i = t.activeTool === "mask";
		i === A() || i && n || (j(i), e.develop.setCanvasTool(i ? Ve : null), i && e.develop.prewarmStages?.());
	}, a = null, o = () => {
		let n = D(), { masks: r } = t.getState().params, i = Ee(r, n)?.maskId ?? null, o = G(r, n.hoveredMaskId, n.selectedMaskId, n.maskTab, i);
		o !== a && (a = o, e.develop.showMaskCoverage(o));
	};
	zt = [
		M(i),
		M(o),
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
function Ht() {
	for (let e of zt) e();
	zt = [], pe(), s(), t.develop.setCanvasTool(null), t.develop.showMaskCoverage(null);
}
//#endregion
export { Rt as LINE, It as PANEL_ID, Lt as STYLESHEET_ID, Vt as activate, Ht as deactivate };

//# sourceMappingURL=index.js.map