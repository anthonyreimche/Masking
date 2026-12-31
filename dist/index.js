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
//#region src/state.ts
var u = {
	size: "brushSize",
	feather: "brushFeather",
	opacity: "brushOpacity",
	flow: "brushFlow"
}, d = {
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
function f() {
	let e = t.develop.brush.defaults, n = t.develop.brush.edgeDefaults;
	return {
		...d,
		brushSize: e.size,
		brushFeather: e.feather,
		brushOpacity: e.opacity,
		brushFlow: e.flow,
		brushEdge: n.on,
		brushEdgeSensitivity: n.sensitivity
	};
}
var p, m = /* @__PURE__ */ new Set(), h = () => p;
function g(e) {
	p = {
		...p,
		...e
	};
	for (let e of m) e();
}
var _ = !1, v = () => _, y = (e) => {
	_ = e;
}, ee = () => y(!1), b = () => {
	_ = !1, g(f());
}, x = (e) => (m.add(e), () => void m.delete(e)), te = () => e.useSyncExternalStore(x, h), ne = () => g({
	activeTool: "none",
	selectedMaskId: null,
	selectedComponentId: null,
	hoveredMaskId: null
}), re = "brushMaskLook";
function ie() {
	t.registerSettings({
		title: "Masking",
		fields: [{
			key: re,
			label: "Show brush masks as",
			hint: "How a brush mask's painted area shows on the photo. An outline leaves the photo's colours clear and stays while you adjust. A mask that also holds other kinds keeps the tint.",
			type: "select",
			default: "tint",
			options: [{
				value: "tint",
				label: "Red tint"
			}, {
				value: "outline",
				label: "Outline"
			}]
		}]
	});
}
var ae = () => t.settings.get("brushMaskLook", "tint") === "outline" ? "outline" : "tint", S = (e) => t.settings.onChange((t) => {
	t === "brushMaskLook" && e();
}), oe = () => e.useSyncExternalStore(S, ae), C = 0, w = (e) => `${e}-${Date.now().toString(36)}-${C++}`, T = () => t.stores.useDevelopStore.getState().params.masks, E = (e) => t.stores.useDevelopStore.getState().setParam("masks", e), D = (e, t) => E(T().map((n) => n.id === e ? {
	...n,
	components: t(n.components)
} : n));
function se(e, t) {
	return T().find((t) => t.id === e)?.components.find((e) => e.id === t);
}
function ce(e) {
	T().length >= 16 || (E([...T(), e]), g({
		selectedMaskId: e.id,
		selectedComponentId: e.components[e.components.length - 1]?.id ?? null,
		maskTab: "coverage"
	}));
}
function le(e) {
	let t = p.activeTool === "mask" && p.maskToolType === "brush" && e.id !== p.selectedMaskId;
	g({
		selectedMaskId: e.id,
		selectedComponentId: e.components[0]?.id ?? null,
		maskTab: "coverage",
		...t ? { activeTool: "none" } : {}
	});
}
function O(e, t) {
	D(e, (e) => [...e, t]), g({
		selectedMaskId: e,
		selectedComponentId: t.id
	});
}
function k(e, t, n) {
	D(e, (e) => e.map((e) => e.id === t ? {
		...e,
		...n
	} : e));
}
function ue(e, t) {
	let n = [];
	for (let r of T()) {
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
	E(n);
	let r = !n.some((t) => t.id === e);
	g({
		selectedMaskId: r ? null : p.selectedMaskId,
		selectedComponentId: p.selectedComponentId === t ? null : p.selectedComponentId,
		hoveredMaskId: r && p.hoveredMaskId === e ? null : p.hoveredMaskId
	});
}
function de(e, t) {
	D(e, (e) => e.map((e) => {
		if (e.id !== t) return e;
		let n = e.mode === "add" ? "subtract" : e.mode === "subtract" ? "intersect" : "add";
		return {
			...e,
			mode: n
		};
	}));
}
function fe(e) {
	let n = e === "lumRange" ? { lumRange: o() } : { colorRange: s() }, r = T().find((e) => e.id === p.selectedMaskId) ?? null;
	if (r) {
		let t = r.components.length > 0 ? "intersect" : "add";
		O(r.id, {
			id: w("comp"),
			kind: e,
			mode: t,
			invert: !1,
			...n
		});
	} else ce({
		id: w("mask"),
		name: t.i18n.t(e === "lumRange" ? "Luminance" : "Colour"),
		visible: !0,
		invert: !1,
		opacity: 100,
		adj: a(),
		panels: [...i],
		components: [{
			id: w("comp"),
			kind: e,
			mode: "add",
			invert: !1,
			...n
		}]
	});
}
function pe(e, t, n) {
	D(e, (e) => e.map((e) => e.id === t && e.brush ? {
		...e,
		brush: {
			...e.brush,
			dabs: [...e.brush.dabs, n]
		}
	} : e));
}
var A = (e) => typeof e.onPoint != "function", j = [], me = () => t.develop.useMaskComponentKinds?.() ?? j, he = () => t.extensions?.useSettled() ?? !0, ge = (e) => e.reduce((e, t) => e + t.components.filter((e) => e.kind === "extension").length, 0);
function _e(e, t, n, r) {
	if (ge(T()) >= 4) return null;
	let o = {
		id: w("comp"),
		kind: "extension",
		mode: r,
		invert: !1,
		extension: t
	};
	if (e !== "new") return O(e, o), {
		maskId: e,
		compId: o.id
	};
	if (T().length >= 16) return null;
	let s = {
		id: w("mask"),
		name: n,
		visible: !0,
		invert: !1,
		opacity: 100,
		adj: a(),
		panels: [...i],
		components: [o]
	};
	return ce(s), {
		maskId: s.id,
		compId: o.id
	};
}
function M(e, t, n) {
	D(e, (e) => e.map((e) => e.id === t && e.extension ? {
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
var ve = (e, n) => t.stores.useDevelopStore.getState().updateMask(e, { name: n });
function ye(e) {
	E(T().filter((t) => t.id !== e)), g({
		selectedMaskId: p.selectedMaskId === e ? null : p.selectedMaskId,
		selectedComponentId: p.selectedMaskId === e ? null : p.selectedComponentId,
		hoveredMaskId: p.hoveredMaskId === e ? null : p.hoveredMaskId
	});
}
//#endregion
//#region src/viz.ts
function be(e, t, n, r, i = null) {
	return t && e.some((e) => e.id === t) ? t : i && n === i ? null : n && r === "coverage" && e.some((e) => e.id === n) ? n : null;
}
var N = (e) => e.components.every((e) => e.kind === "brush");
function P(e, t) {
	let n = e.find((e) => e.id === t.hoveredMaskId) ?? e.find((e) => e.id === t.selectedMaskId);
	return !n || !N(n) ? [] : n.components.flatMap((e) => e.brush ? [{
		id: e.id,
		dabs: e.brush.dabs,
		selected: n.id === t.selectedMaskId && e.id === t.selectedComponentId
	}] : []);
}
function xe(e, t) {
	if (t.activeTool !== "mask" || t.maskToolType !== "brush") return null;
	let n = e.find((e) => e.id === t.selectedMaskId), r = n?.components.find((e) => e.id === t.selectedComponentId);
	return !n || !r?.brush || r.mode !== "add" || r.invert || n.invert ? null : {
		maskId: n.id,
		dabs: r.brush.dabs
	};
}
//#endregion
//#region src/BrushOutline.tsx
var F = "safelight.masks.brush-outline", I = 64, L = -4, R = .85;
function Se({ id: n, selected: r }) {
	let { textPrimary: i, surface0: a } = t.ui.tokens;
	return /* @__PURE__ */ e.createElement("filter", {
		id: n,
		x: "0",
		y: "0",
		width: "100%",
		height: "100%",
		colorInterpolationFilters: "sRGB"
	}, /* @__PURE__ */ e.createElement("feComponentTransfer", {
		in: "SourceAlpha",
		result: "area"
	}, /* @__PURE__ */ e.createElement("feFuncA", {
		type: "linear",
		slope: I,
		intercept: L
	})), /* @__PURE__ */ e.createElement("feMorphology", {
		in: "area",
		operator: "dilate",
		radius: "1",
		result: "line-outer"
	}), /* @__PURE__ */ e.createElement("feMorphology", {
		in: "area",
		operator: "dilate",
		radius: "2",
		result: "halo-outer"
	}), /* @__PURE__ */ e.createElement("feMorphology", {
		in: "area",
		operator: "erode",
		radius: "1",
		result: "halo-inner"
	}), /* @__PURE__ */ e.createElement("feComposite", {
		in: "halo-outer",
		in2: "halo-inner",
		operator: "out",
		result: "halo-shape"
	}), /* @__PURE__ */ e.createElement("feComposite", {
		in: "line-outer",
		in2: "area",
		operator: "out",
		result: "line-shape"
	}), /* @__PURE__ */ e.createElement("feFlood", { style: { floodColor: a } }), /* @__PURE__ */ e.createElement("feComposite", {
		in2: "halo-shape",
		operator: "in",
		result: "halo"
	}), /* @__PURE__ */ e.createElement("feFlood", { style: {
		floodColor: i,
		floodOpacity: r ? 1 : R
	} }), /* @__PURE__ */ e.createElement("feComposite", {
		in2: "line-shape",
		operator: "in",
		result: "line"
	}), /* @__PURE__ */ e.createElement("feMerge", null, /* @__PURE__ */ e.createElement("feMergeNode", { in: "halo" }), /* @__PURE__ */ e.createElement("feMergeNode", { in: "line" })));
}
function Ce() {
	let { rect: n } = t.develop.useDevelopOverlay(), r = t.stores.useDevelopStore((e) => e.params.masks), i = te();
	if (oe() !== "outline" || !n) return null;
	let { BrushMaskTint: a } = t.develop;
	return /* @__PURE__ */ e.createElement(e.Fragment, null, P(r, i).map(({ id: t, dabs: r, selected: i }) => {
		let o = `${F}.${t}`;
		return /* @__PURE__ */ e.createElement("div", {
			key: t,
			"data-brush-outline": t,
			style: {
				position: "absolute",
				left: n.x,
				top: n.y,
				width: n.w,
				height: n.h,
				overflow: "hidden",
				pointerEvents: "none"
			}
		}, /* @__PURE__ */ e.createElement("svg", {
			width: "0",
			height: "0",
			style: { position: "absolute" },
			"aria-hidden": !0
		}, /* @__PURE__ */ e.createElement(Se, {
			id: o,
			selected: i
		})), /* @__PURE__ */ e.createElement("div", { style: {
			position: "absolute",
			left: -n.x,
			top: -n.y,
			width: n.x + n.w,
			height: n.y + n.h,
			filter: `url("#${o}")`
		} }, /* @__PURE__ */ e.createElement(a, {
			dabs: r,
			opacity: 1
		})));
	}));
}
//#endregion
//#region src/edge.ts
var z = 1024, B = null, V = null;
async function we() {
	try {
		return await t.develop.maskInputKey();
	} catch {
		return null;
	}
}
async function Te() {
	let { photoId: e, params: n } = t.stores.useDevelopStore.getState();
	if (!e) return null;
	let r = await we();
	if (B?.photoId === e && B.frame.inputKey === r && B.frame.finalSource !== !1) return B.frame;
	if (V?.photoId === e && V.key === r) return V.promise;
	let i = t.develop.captureFloatFrame(n, {
		point: "mask",
		maxEdge: z
	}).catch(() => null).then((t) => (V?.promise === i && (V = null, t && (B = {
		photoId: e,
		frame: t
	})), t));
	return V = {
		photoId: e,
		key: r,
		promise: i
	}, i;
}
function Ee() {
	B = null, V = null;
}
var De = class {
	frame = null;
	waiting = [];
	finish = null;
	lay;
	sensitivity;
	constructor(e, t) {
		this.lay = e, this.sensitivity = t, Te().then((e) => {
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
}, Oe = .1, ke = (e) => e.reduce((e, t) => e + t.components.reduce((e, t) => e + (t.kind === "path" ? t.path?.points.length ?? 0 : 0), 0), 0), Ae = (e) => ke(e) < 128, je = (e, t) => !e.closed && t === 0 && e.points.length >= 3, Me = (e, t, n) => ({
	...e,
	points: [
		...e.points.slice(0, t),
		n,
		...e.points.slice(t)
	]
}), Ne = (e, t, n) => ({
	...e,
	points: e.points.map((e, r) => r === t ? n : e)
});
function Pe(e, t) {
	let n = e.points.filter((e, n) => n !== t);
	return {
		...e,
		points: n,
		closed: e.closed && n.length >= 3
	};
}
function Fe(e, t, n, r) {
	let i = -1, a = r;
	return e.forEach((e, r) => {
		let o = Math.hypot(e.x - t, e.y - n);
		o <= a && (i = r, a = o);
	}), i;
}
function Ie(e, t, n, r) {
	let i = -1, a = r;
	return e.forEach((r, o) => {
		let s = e[(o + e.length - 1) % e.length], c = r.x - s.x, l = r.y - s.y, u = Math.max(0, Math.min(1, ((t - s.x) * c + (n - s.y) * l) / Math.max(c * c + l * l, 1e-12))), d = Math.hypot(s.x + c * u - t, s.y + l * u - n);
		d <= a && (i = o, a = d);
	}), i;
}
//#endregion
//#region src/transform.ts
function H(e, t) {
	let n = Array(9);
	for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) n[r * 3 + i] = e[r * 3 + 0] * t[0 + i] + e[r * 3 + 1] * t[3 + i] + e[r * 3 + 2] * t[6 + i];
	return n;
}
function Le(e, t, n) {
	let r = e[0] * t + e[1] * n + e[2], i = e[3] * t + e[4] * n + e[5], a = e[6] * t + e[7] * n + e[8], o = a === 0 ? 1e-6 : a;
	return {
		x: r / o,
		y: i / o
	};
}
function Re(e) {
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
function U(e, t) {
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
function ze(e, t) {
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
function Be(e) {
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
function Ve(e, t, n) {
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
function He(e, t, n) {
	let { theta: r, gh: i, gv: a, as: o, s, tx: c, ty: l, fh: u, fv: d } = Ve(e, t, n), [f, p] = Be(n), m = U(u, d), h = [
		1,
		0,
		0,
		0,
		1,
		0,
		-i,
		-a,
		1
	], g = U(1 / o, o), _ = U(1 / s, 1 / s), v = ze(-c, -l), y = H(Re(r), m);
	return y = H(y, h), y = H(y, g), y = H(y, _), y = H(y, v), H(p, H(y, f));
}
function Ue(e, t, n) {
	let { theta: r, gh: i, gv: a, as: o, s, tx: c, ty: l, fh: u, fv: d } = Ve(e, t, n), [f, p] = Be(n), m = [
		1,
		0,
		0,
		0,
		1,
		0,
		i,
		a,
		1
	], h = U(u, d), g = H(ze(c, l), U(s, s));
	return g = H(g, U(o, 1 / o)), g = H(g, m), g = H(g, h), g = H(g, Re(-r)), H(p, H(g, f));
}
//#endregion
//#region src/MaskCanvas.tsx
function We(e, t, n, r, i) {
	let a = Le(n, r, i), o = (a.x - t.x) / t.width, s = (a.y - t.y) / t.height;
	return {
		x: e.x + o * e.w,
		y: e.y + s * e.h
	};
}
var W = 13, Ge = .06, Ke = Math.PI / 12;
function qe(e, t, n, r) {
	let i = (r, i) => We(e, t, n, r, i), a = (e, t, n, i) => ({
		x: n + e / r,
		y: i + t
	});
	return {
		toScreen: i,
		radialHandle: (e, t) => {
			if (t === "center") return i(e.cx, e.cy);
			let n = Math.cos(e.angle), o = Math.sin(e.angle), s = 0, c = 0;
			t === "e" ? s = e.rx * r : t === "w" ? s = -e.rx * r : c = t === "n" ? -e.ry : t === "s" ? e.ry : -(e.ry + Ge);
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
function Je() {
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
function Ye(e, t, n) {
	let r = (t.x - e.x) * n, i = t.y - e.y, a = Math.hypot(r, i);
	if (a < 1e-6) return t;
	let o = Math.round(Math.atan2(i, r) / (Math.PI / 4)) * (Math.PI / 4);
	return {
		x: e.x + Math.cos(o) * a / n,
		y: e.y + Math.sin(o) * a
	};
}
function Xe(e, t) {
	e.edge ? e.edge.add(t) : pe(e.maskId, e.compId, t);
}
function Ze({ rect: n }) {
	let r = t.stores.useDevelopStore, o = r((e) => e.params.masks), c = r((e) => e.params.straighten), l = r((e) => e.params.transform), u = r((e) => e.params.crop), { region: d, imageAspect: f, rect: p } = t.develop.useDevelopOverlay(), m = te(), _ = me(), { activeTool: v, maskToolType: y, selectedMaskId: ee, selectedComponentId: b, maskColorPicking: x } = m, [ne] = e.useState(Je), [re, ie] = e.useState(null), [ae, S] = e.useState(null), C = e.useRef(null), [T, E] = e.useState(!1), D = oe(), le = e.useRef(null), de = r((e) => e.photoId), fe = v === "mask" && y === "brush" && m.brushEdge;
	e.useEffect(() => {
		fe ? Te() : m.brushEdge || Ee();
	}, [
		fe,
		m.brushEdge,
		de
	]);
	let A = e.useMemo(() => n, [
		n.x,
		n.y,
		n.w,
		n.h
	]), j = d ?? u, he = e.useMemo(() => Ue(c, l, f), [
		c,
		l,
		f
	]), ge = e.useMemo(() => He(c, l, f), [
		c,
		l,
		f
	]), { toScreen: M, radialHandle: ve } = qe(A, j, he, f), ye = (e, t) => {
		let n = (e - A.x) / A.w, r = (t - A.y) / A.h;
		return Le(ge, j.x + n * j.width, j.y + r * j.height);
	}, be = (e) => t.develop.framePoint(e.currentTarget, e.clientX, e.clientY), P = r.getState, F = o.find((e) => e.id === ee) ?? null, I = F?.components.find((e) => e.id === b) ?? null, L = I?.kind === "path" ? I.path ?? null : null, R = () => L?.points.map((e) => M(e.x, e.y)) ?? [];
	function Se(e, t) {
		let n = I;
		if (!n) return null;
		if (n.kind === "radial" && n.radial) {
			let r = ve(n.radial, "rotate");
			if (Math.hypot(e - r.x, t - r.y) <= W) return "radial-rotate";
			for (let [r, i] of [
				["e", "radial-e"],
				["w", "radial-w"],
				["n", "radial-n"],
				["s", "radial-s"]
			]) {
				let a = ve(n.radial, r);
				if (Math.hypot(e - a.x, t - a.y) <= W) return i;
			}
			let i = ve(n.radial, "center");
			if (Math.hypot(e - i.x, t - i.y) <= W) return "radial-move";
		} else if (n.kind === "linear" && n.linear) {
			let r = M(n.linear.x0, n.linear.y0), i = M(n.linear.x1, n.linear.y1);
			if (Math.hypot(e - r.x, t - r.y) <= W) return "linear-p0";
			if (Math.hypot(e - i.x, t - i.y) <= W) return "linear-p1";
		}
		return null;
	}
	function Ce(e) {
		let n = w("mask");
		return ce({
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
	function z(e) {
		return e.maskAddTarget === "new" ? "new" : e.selectedMaskId && o.some((t) => t.id === e.selectedMaskId) ? e.selectedMaskId : "new";
	}
	async function B(e, n, r, i) {
		if (!p) return;
		let a = (r - p.x) / p.w, o = (i - p.y) / p.h;
		if (a < 0 || a > 1 || o < 0 || o > 1) return;
		let c = P().photoId, l = await t.develop.probeMaskColour(a, o), u = P().photoId === c ? se(e, n) : void 0;
		l && u && (k(e, n, { colorRange: {
			...u.colorRange ?? s(),
			r: l[0],
			g: l[1],
			b: l[2]
		} }), P().commitEdit("Colour Range Pick"));
	}
	function V(e, t, n, r, i) {
		let a = Ae(o);
		if (F && I && L) {
			let t = {
				kind: "path-point",
				maskId: F.id,
				compId: I.id,
				downSrc: i
			}, o = R(), s = Fe(o, n, r, W);
			if (s >= 0 && e.altKey) return L.points.length > 1 ? k(t.maskId, t.compId, { path: Pe(L, s) }) : ue(t.maskId, t.compId), P().commitEdit("Delete Path Point"), !0;
			if (s >= 0 && je(L, s)) return k(t.maskId, t.compId, { path: {
				...L,
				closed: !0
			} }), P().commitEdit("Close Path"), !0;
			if (s >= 0) return C.current = {
				...t,
				point: s,
				commitLabel: "Move Path Point"
			}, !0;
			let c = L.closed ? Ie(o, n, r, W) : -1;
			if (c >= 0 || !L.closed && y === "path") {
				if (!a) return !0;
				let e = c >= 0 ? c : L.points.length;
				return k(t.maskId, t.compId, { path: Me(L, e, i) }), C.current = {
					...t,
					point: e,
					commitLabel: "Add Path Point"
				}, !0;
			}
		}
		if (y !== "path") return !1;
		if (!a) return !0;
		let s = {
			id: w("comp"),
			kind: "path",
			mode: t.maskCompMode,
			invert: !1,
			path: {
				points: [i],
				feather: Oe,
				closed: !1
			}
		}, c = z(t), l = c;
		return c === "new" ? l = Ce(s) : O(c, s), g({ maskAddTarget: "current" }), C.current = {
			kind: "path-point",
			maskId: l,
			compId: s.id,
			downSrc: i,
			point: 0,
			commitLabel: "Add Path Point"
		}, !0;
	}
	function we(e, t, n, r) {
		if (t.x < 0 || t.x > 1 || t.y < 0 || t.y > 1) return;
		let i = {
			u: t.x,
			v: t.y,
			alt: n.altKey,
			shift: n.shiftKey
		}, a = e.commitLabel ?? e.label, o = z(r);
		if (o !== "new" && F?.id === o && I?.extension?.type === e.type && F && I?.extension) {
			let n = e.onPoint?.(I.extension.values, i);
			if (!n) return;
			k(F.id, I.id, { extension: {
				type: e.type,
				values: n
			} }), C.current = {
				kind: "extension",
				maskId: F.id,
				compId: I.id,
				downSrc: t,
				commitLabel: a
			};
			return;
		}
		let s = e.onPoint?.(e.create(), i) ?? e.create(), c = _e(o, {
			type: e.type,
			values: s
		}, e.label, o === "new" ? "add" : r.maskCompMode);
		c && (g({ maskAddTarget: "current" }), C.current = {
			kind: "extension",
			maskId: c.maskId,
			compId: c.compId,
			downSrc: t,
			commitLabel: a
		});
	}
	let ke = (e) => {
		let t = h();
		if (e.button !== 0 || t.activeTool !== "mask") return;
		let { x: n, y: r } = be(e);
		e.currentTarget.setPointerCapture(e.pointerId);
		let i = ye(n, r);
		if (t.maskColorPicking && F && I?.kind === "colorRange") {
			g({
				maskColorPicking: !1,
				activeTool: "none"
			}), B(F.id, I.id, n, r);
			return;
		}
		if (V(e, t, n, r, i)) return;
		let a = Se(n, r);
		if (a && F && I) {
			C.current = {
				kind: a,
				maskId: F.id,
				compId: I.id,
				downSrc: i
			};
			return;
		}
		if (y !== "brush" && y !== "radial" && y !== "linear") {
			let n = _.find((e) => e.type === y);
			n && we(n, i, e, t);
			return;
		}
		let s = t.maskCompMode;
		if (y === "brush") {
			let n = z(t), r, a, c = n === "new" ? null : o.find((e) => e.id === n), l = c?.components.find((e) => e.id === t.selectedComponentId) ?? null, u = l && l.kind === "brush" && l.mode === s ? l : null;
			if (u && c) r = c.id, a = u.id, g({
				selectedMaskId: r,
				selectedComponentId: a
			});
			else {
				a = w("comp");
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
				n === "new" ? r = Ce(e) : (r = n, O(r, e)), g({ maskAddTarget: "current" });
			}
			let d = {
				radius: t.brushSize,
				erase: e.altKey || t.brushErase,
				feather: t.brushFeather,
				opacity: t.brushOpacity,
				flow: t.brushFlow
			}, p = {
				kind: "brush",
				maskId: r,
				compId: a,
				downSrc: i,
				lastDab: i
			};
			if (t.brushEdge && (p.edge = new De((e) => pe(r, a, e), t.brushEdgeSensitivity)), e.shiftKey && le.current) {
				let e = le.current, n = Math.hypot((i.x - e.x) * f, i.y - e.y), r = Math.max(1, Math.ceil(n / (t.brushSize * .25)));
				for (let t = 1; t <= r; t++) {
					let n = t / r;
					Xe(p, {
						x: e.x + (i.x - e.x) * n,
						y: e.y + (i.y - e.y) * n,
						...d,
						strokeStart: t === 1 || void 0
					});
				}
			} else Xe(p, {
				x: i.x,
				y: i.y,
				...d,
				strokeStart: !0
			});
			le.current = i, C.current = p, E(!0);
			return;
		}
		let c = z(t), l = w("comp"), u = y === "radial" ? {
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
		c === "new" ? d = Ce(u) : (d = c, O(d, u)), g({ maskAddTarget: "current" }), C.current = {
			kind: y === "radial" ? "create-radial" : "create-linear",
			maskId: d,
			compId: l,
			downSrc: i,
			fromCenter: e.altKey
		};
	}, H = (e) => {
		let { x: t, y: n } = be(e);
		ne.set({ at: {
			x: t,
			y: n,
			alt: e.altKey
		} });
		let r = C.current;
		if (!r) {
			if (v === "mask") {
				ie(Se(t, n));
				let e = Fe(R(), t, n, W);
				S(e >= 0 ? e : null);
			}
			return;
		}
		let i = ye(t, n), a = e.shiftKey, o = se(r.maskId, r.compId);
		switch (r.kind) {
			case "create-radial": {
				let e, t, n, o;
				if (r.fromCenter ? (e = r.downSrc.x, t = r.downSrc.y, n = Math.max(.001, Math.abs(i.x - r.downSrc.x)), o = Math.max(.001, Math.abs(i.y - r.downSrc.y))) : (e = (r.downSrc.x + i.x) / 2, t = (r.downSrc.y + i.y) / 2, n = Math.max(.001, Math.abs(i.x - r.downSrc.x) / 2), o = Math.max(.001, Math.abs(i.y - r.downSrc.y) / 2)), a) {
					let e = Math.max(n * f, o);
					n = e / f, o = e;
				}
				k(r.maskId, r.compId, { radial: {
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
				let e = a ? Ye(r.downSrc, i, f) : i;
				k(r.maskId, r.compId, { linear: {
					x0: r.downSrc.x,
					y0: r.downSrc.y,
					x1: e.x,
					y1: e.y
				} });
				break;
			}
			case "radial-move":
				o?.radial && k(r.maskId, r.compId, { radial: {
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
				let t = o.radial, n = (i.x - t.cx) * f, s = i.y - t.cy, c = Math.cos(-t.angle), l = Math.sin(-t.angle), u = c * n - l * s, d = l * n + c * s, p = t.angle, m = r.kind === "radial-e" || r.kind === "radial-w", h = m ? u : d, g = m ? t.rx * f : t.ry, _ = r.kind === "radial-e" || r.kind === "radial-s" ? 1 : -1, v, y = t.cx, ee = t.cy;
				if (e.altKey) v = Math.abs(h);
				else {
					let e = -_ * g;
					v = Math.abs(h - e) / 2;
					let n = (h + e) / 2, r = m ? Math.cos(p) * n : -Math.sin(p) * n, i = m ? Math.sin(p) * n : Math.cos(p) * n;
					y = t.cx + r / f, ee = t.cy + i;
				}
				let b = t.rx, x = t.ry;
				m ? b = Math.max(.002, v / f) : x = Math.max(.002, v), a && (m && t.rx > 1e-4 ? x = Math.max(.002, t.ry * (b / t.rx)) : !m && t.ry > 1e-4 && (b = Math.max(.002, t.rx * (x / t.ry)))), k(r.maskId, r.compId, { radial: {
					...t,
					rx: b,
					ry: x,
					cx: y,
					cy: ee
				} });
				break;
			}
			case "radial-rotate": {
				if (!o?.radial) break;
				let e = (i.x - o.radial.cx) * f, t = i.y - o.radial.cy, n = Math.atan2(t, e) + Math.PI / 2;
				a && (n = Math.round(n / Ke) * Ke), k(r.maskId, r.compId, { radial: {
					...o.radial,
					angle: n
				} });
				break;
			}
			case "linear-p0": {
				if (!o?.linear) break;
				let e = a ? Ye({
					x: o.linear.x1,
					y: o.linear.y1
				}, i, f) : i;
				k(r.maskId, r.compId, { linear: {
					...o.linear,
					x0: e.x,
					y0: e.y
				} });
				break;
			}
			case "linear-p1": {
				if (!o?.linear) break;
				let e = a ? Ye({
					x: o.linear.x0,
					y: o.linear.y0
				}, i, f) : i;
				k(r.maskId, r.compId, { linear: {
					...o.linear,
					x1: e.x,
					y1: e.y
				} });
				break;
			}
			case "path-point":
				o?.path && r.point !== void 0 && k(r.maskId, r.compId, { path: Ne(o.path, r.point, i) });
				break;
			case "brush": {
				let t = h(), n = r.lastDab ?? r.downSrc;
				Math.hypot((i.x - n.x) * f, i.y - n.y) >= t.brushSize * .25 && (Xe(r, {
					x: i.x,
					y: i.y,
					radius: t.brushSize,
					erase: e.altKey || t.brushErase,
					feather: t.brushFeather,
					opacity: t.brushOpacity,
					flow: t.brushFlow
				}), r.lastDab = i, le.current = i);
				break;
			}
		}
	}, Re = () => {
		let e = C.current;
		if (C.current = null, E(!1), !e) return;
		let t = se(e.maskId, e.compId);
		if (e.kind === "create-radial" && t?.radial && (t.radial.rx < .01 || t.radial.ry < .01) || e.kind === "create-linear" && t?.linear && Math.hypot(t.linear.x1 - t.linear.x0, t.linear.y1 - t.linear.y0) < .01) {
			ue(e.maskId, e.compId), g({
				selectedMaskId: null,
				selectedComponentId: null
			});
			return;
		}
		let n = () => void P().commitEdit(e.commitLabel ?? "Mask");
		e.edge ? e.edge.end(n) : n();
	}, U = et(), ze = !(D === "outline" && F !== null && N(F)) && (T || m.maskTab === "coverage") ? xe(o, m) : null, { BrushMaskTint: Be } = t.develop;
	return /* @__PURE__ */ e.createElement("div", {
		"data-mask-canvas": "",
		style: {
			position: "absolute",
			inset: 0,
			cursor: t.cursors.resolve(v === "mask" ? x ? "pick" : "crosshair" : "default"),
			touchAction: "none"
		},
		onPointerDown: ke,
		onPointerMove: H,
		onPointerUp: Re,
		onPointerLeave: () => ne.set({ at: null })
	}, ze && /* @__PURE__ */ e.createElement(Be, { dabs: ze.dabs }), /* @__PURE__ */ e.createElement("svg", { style: {
		position: "absolute",
		inset: 0,
		width: "100%",
		height: "100%",
		pointerEvents: "none"
	} }, v === "mask" && /* @__PURE__ */ e.createElement(U, {
		masks: o,
		selectedMaskId: ee,
		selectedComponentId: b,
		hovered: re,
		rect: A,
		crop: j,
		forward: he,
		imageAspect: f,
		kinds: _,
		hoveredPoint: ae
	})), /* @__PURE__ */ e.createElement(tt, {
		pointer: ne,
		pathEnd: v === "mask" && L && !L.closed ? R().at(-1) : void 0
	}));
}
function Qe({ masks: n, selectedMaskId: r, selectedComponentId: i, hovered: a, rect: o, crop: s, forward: c, imageAspect: l, kinds: u, hoveredPoint: d }) {
	let { toScreen: f, radialHandle: p, rotatedEllipsePoints: m } = qe(o, s, c, l), { HandleDot: h, HandleLine: g, HandleShape: _ } = t.develop;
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
var $e = null, et = () => $e ??= e.memo(Qe);
function tt({ pointer: n, pathEnd: r }) {
	let { at: i } = e.useSyncExternalStore(n.subscribe, n.get), { activeTool: a, maskToolType: o, brushErase: s, maskCompMode: c, brushSize: l, brushFeather: u, brushPreview: d } = te();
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
function nt(e, n) {
	let r = h(), i = r.activeTool === "mask";
	if (e === "mask.delete") return !r.selectedMaskId || !r.selectedComponentId ? i || !!r.selectedMaskId : (n && (ue(r.selectedMaskId, r.selectedComponentId), t.stores.useDevelopStore.getState().commitEdit("Delete Component")), !0);
	let a = t.develop.brush.step(e, {
		size: r.brushSize,
		feather: r.brushFeather,
		opacity: r.brushOpacity,
		flow: r.brushFlow
	});
	if (!a || !i || a.key === "size" && r.maskToolType !== "brush") return !1;
	if (n) {
		let e = {};
		e[u[a.key]] = a.value, g(e);
	}
	return !0;
}
var rt = {
	wants: (e) => nt(e, !1),
	onAction: (e) => nt(e, !0)
}, it = {
	overlay: Ze,
	zoomable: !0,
	onEscape: ne,
	onAction: (e) => nt(e, !0),
	wants: (e) => nt(e, !1)
}, G = "safelight-masks", K = {
	panel: `${G}-panel`,
	head: `${G}-head`,
	hint: `${G}-hint`,
	list: `${G}-list`,
	row: `${G}-row`,
	on: `${G}-on`,
	kinds: `${G}-kinds`,
	glyph: `${G}-glyph`,
	name: `${G}-name`,
	remove: `${G}-remove`,
	editor: `${G}-editor`,
	section: `${G}-section`,
	mode: `${G}-mode`,
	add: `${G}-add`,
	subtract: `${G}-subtract`,
	intersect: `${G}-intersect`,
	icon: `${G}-icon`,
	note: `${G}-note`,
	noteText: `${G}-note-text`,
	dim: `${G}-dim`,
	panels: `${G}-panels`,
	controls: `${G}-controls`,
	ranges: `${G}-ranges`,
	fields: `${G}-fields`,
	swatch: `${G}-swatch`
}, at = (e, t) => `color-mix(in srgb, ${e} ${t}%, transparent)`;
function ot(e) {
	return `
:where(.${K.panel} > :not(:last-child)) { margin-block: 0 0.5rem; }
:where(.${K.head}) { display: flex; align-items: center; justify-content: space-between; }
:where(.${K.hint}) { font-size: 10px; color: ${e.textMuted}; }
:where(.${K.list} > :not(:last-child)) { margin-block: 0 0.125rem; }
:where(.${K.row}) { display: flex; cursor: pointer; align-items: center; gap: 0.375rem; border-radius: 0.25rem; padding: 0.25rem 0.375rem; font-size: 11px; color: ${e.textSecondary}; }
:where(.${K.row}:hover) { background-color: ${e.surface2}; }
:where(.${K.row}.${K.on}) { background-color: ${e.rowSelected}; color: ${e.textPrimary}; }
:where(.${K.kinds}) { display: inline-flex; flex-shrink: 0; gap: 0.25em; color: ${e.textMuted}; }
:where(.${K.glyph}) { display: inline-block; width: 1.2em; text-align: center; }
:where(.${K.name}) { flex: 1 1 0%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.${K.remove}:hover { color: ${e.labelRed}; }
:where(.${K.editor}) { border-top: 1px solid ${e.borderSubtle}; padding-top: 0.5rem; }
:where(.${K.editor} > :not(:last-child)) { margin-block: 0 0.5rem; }
:where(.${K.section} > :not(:last-child)) { margin-block: 0 0.375rem; }
:where(.${K.mode}) { font-weight: 700; }
.${K.mode}.${K.add} { color: ${e.labelGreen}; }
.${K.mode}.${K.subtract} { color: ${e.labelYellow}; }
.${K.mode}.${K.intersect} { color: ${e.labelBlue}; }
:where(.${K.icon}) { width: 0.75rem; flex-shrink: 0; text-align: center; color: ${e.textMuted}; }
:where(.${K.note}) { display: flex; align-items: center; justify-content: space-between; }
:where(.${K.noteText}) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; color: ${e.textMuted}; }
:where(.${K.dim}) { opacity: 0.7; }
:where(.${K.panels}) { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem; }
:where(.${K.controls}) { border-radius: 0.25rem; background-color: ${at(e.surface2, 40)}; padding: 0.375rem; }
:where(.${K.ranges}) { border-radius: 0.25rem; background-color: ${at(e.surface2, 40)}; padding: 0.375rem; }
:where(.${K.fields}) { display: flex; flex-wrap: wrap; column-gap: 0.5rem; row-gap: 0.25rem; }
:where(.${K.swatch}) { height: 0.625rem; width: 0.625rem; border-radius: 0.125rem; }
html.sl-larger-text .${K.hint}, html.sl-larger-text .${K.noteText} { font-size: 12px !important; }
html.sl-larger-text .${K.row} { font-size: 13px !important; line-height: 1.45 !important; }
`;
}
//#endregion
//#region src/MasksPanel.tsx
var st = [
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
], ct = [{
	kind: "lumRange",
	label: "Luminance Range"
}, {
	kind: "colorRange",
	label: "Colour Range"
}], lt = {
	radial: "◯",
	linear: "▤",
	brush: "✎",
	path: "⬠",
	lumRange: "◐",
	colorRange: "⬤"
}, ut = {
	radial: "Radial",
	linear: "Linear",
	brush: "Brush",
	path: "Path",
	lumRange: "Luminance",
	colorRange: "Colour"
}, dt = "✧", ft = "(not installed)", q = (e) => e.kind === "extension" ? e.extension?.type ?? e.kind : e.kind, pt = (e) => e in lt, J = (e, t) => e.find((e) => e.type === t), mt = (e, t) => pt(e) ? lt[e] : J(t, e)?.icon ?? dt, ht = (e, t, n, r) => pt(e) ? r(ut[e]) : J(t, e)?.label ?? (n ? r(ft) : e.slice(e.lastIndexOf(".") + 1)), gt = {
	add: "+",
	subtract: "−",
	intersect: "∩"
}, _t = {
	add: K.add,
	subtract: K.subtract,
	intersect: K.intersect
}, vt = {
	add: "Add (union) — click to cycle",
	subtract: "Subtract (carve) — click to cycle",
	intersect: "Intersect (confine) — click to cycle"
}, yt = {
	add: {
		radial: "Drag on the photo to add a radial",
		linear: "Drag on the photo to add a linear"
	},
	subtract: {
		radial: "Drag on the photo to subtract a radial",
		linear: "Drag on the photo to subtract a linear"
	}
}, bt = {
	add: "Drag on the photo to add",
	subtract: "Drag on the photo to subtract"
}, xt = (e) => e ? ` ${K.on}` : "", St = [{
	value: "coverage",
	label: "Coverage"
}, {
	value: "adjust",
	label: "Adjust"
}];
function Ct({ def: n, onRemove: r }) {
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
function wt() {
	let { Panel: n, Slider: r, MaskScope: i, ContextMenu: o } = t.components, { Button: s, Card: c, List: l, ListRow: u, SegmentedControl: d, Section: f } = t.ui, p = t.develop.labels.updateProcessing, { BrushControls: m } = t.develop, h = t.stores.useDevelopStore, _ = h((e) => e.params.masks), v = h((e) => e.commitEdit), y = h((e) => e.updateMask), b = h((e) => e.updateMaskAdj), x = h((e) => e.seedMaskPanelValues), re = h((e) => e.clearMaskPanelValues), ie = t.develop.useOlderProcessing(), ae = h((e) => (e.params.processVersion ?? 1) < 2), S = me(), oe = he(), C = t.develop.useMaskPanels(), w = t.develop.useCanvasToolHeld(), T = te(), { activeTool: E, maskToolType: D, maskCompMode: se, selectedMaskId: ce, selectedComponentId: O, maskTab: pe } = T, j = t.i18n.useT(), M = E === "mask";
	e.useEffect(() => {
		w || (M && g({ activeTool: "none" }), ee());
	}, [M, w]);
	let be = _.length >= 16, N = _.find((e) => e.id === ce) ?? null, P = N?.components.find((e) => e.id === O) ?? null, [xe, F] = e.useState(null), I = (e, t) => g({
		maskToolType: e,
		maskCompMode: t,
		maskAddTarget: N ? "current" : "new",
		activeTool: "mask",
		maskColorPicking: !1
	}), L = (e) => g({
		selectedMaskId: null,
		maskToolType: e,
		maskCompMode: "add",
		maskAddTarget: "new",
		activeTool: "mask",
		maskColorPicking: !1
	}), R = () => g({
		activeTool: "none",
		maskColorPicking: !1
	}), Se = (e, t, n) => {
		R(), _e(t, {
			type: e.type,
			values: e.create()
		}, e.label, "add") && v(n);
	}, Ce = (e) => {
		g({ maskTab: "coverage" });
		let t = J(S, e);
		e === "lumRange" || e === "colorRange" ? (g({ selectedMaskId: null }), R(), fe(e), v("New Mask")) : t && A(t) ? (g({ selectedMaskId: null }), Se(t, "new", "New Mask")) : L(e);
	}, z = (e) => {
		let t = J(S, e);
		e === "lumRange" || e === "colorRange" ? (R(), fe(e), v("Add Component")) : t && A(t) ? Se(t, N?.id ?? "new", "Add Component") : (g({ selectedComponentId: null }), I(e, "add"));
	}, B = (e) => (t) => {
		let n = t.currentTarget.getBoundingClientRect();
		F({
			pick: e,
			x: n.left,
			y: n.bottom
		});
	}, V = ae ? j("Needs the current processing: use {label} on this photo first", { label: p }) : void 0, we = V ?? (ge(_) >= 4 ? j("A photo holds at most {max} of these", { max: 4 }) : void 0), Te = M ? J(S, D) : void 0, Ee = se === "subtract" ? "subtract" : "add", De = D === "brush" ? j(Ee === "subtract" ? "Paint to subtract" : "Paint to add") : D === "path" ? Tt(P, Ae(_), j) : j(D === "colorRange" ? "Click the photo to pick the target colour" : Te ? "Click the photo to place a point" : yt[Ee][D] ?? bt[Ee]), Oe = (e) => ie && e.extensionParams, ke = N ? C.filter((e) => N.panels.includes(e.id)) : [], je = N ? N.panels.filter((e) => !C.some((t) => t.id === e)) : [], Me = () => {
		if (N) {
			b(N.id, a());
			for (let e of ke) x(N.id, e.owns);
			v("Mask Reset", { detail: "All settings" });
		}
	}, Ne = (e) => {
		N && (x(N.id, e.owns), y(N.id, { panels: [...N.panels, e.id] }), v("Add Mask Panel"));
	}, Pe = (e) => {
		if (!N) return;
		let t = C.find((t) => t.id === e);
		t && re(N.id, t.owns), y(N.id, { panels: N.panels.filter((t) => t !== e) }), v("Remove Mask Panel");
	}, Fe = N ? C.filter((e) => !N.panels.includes(e.id)) : [], Ie = (e, t) => {
		g({
			selectedMaskId: e.id,
			selectedComponentId: t.id
		});
		let n = t.extension ? J(S, t.extension.type) : void 0, r = t.kind === "radial" || t.kind === "linear" || t.kind === "brush" || t.kind === "path" ? t.kind : n && !A(n) ? n.type : null;
		r && g({
			maskToolType: r,
			maskCompMode: t.mode === "subtract" ? "subtract" : "add",
			maskAddTarget: "current",
			activeTool: "mask"
		});
	}, H = (e) => {
		let t = [];
		for (let n of e.components) t.includes(q(n)) || t.push(q(n));
		return t;
	}, Le = () => g({
		selectedMaskId: null,
		selectedComponentId: null,
		hoveredMaskId: null
	});
	return /* @__PURE__ */ e.createElement(n, {
		id: "Masking",
		title: j("Masking"),
		defaultOpen: !0
	}, /* @__PURE__ */ e.createElement("div", {
		className: K.panel,
		onClick: (e) => {
			e.target === e.currentTarget && Le();
		}
	}, /* @__PURE__ */ e.createElement(s, {
		full: !0,
		onClick: B(Ce),
		disabled: be,
		title: be ? j("Mask limit reached ({max})", { max: 16 }) : void 0
	}, `+ ${j("Create Mask")} ▾`), xe && /* @__PURE__ */ e.createElement(o, {
		x: xe.x,
		y: xe.y,
		items: Et(xe.pick, S, {
			path: V,
			extensions: we
		}, j),
		onClose: () => F(null)
	}), /* @__PURE__ */ e.createElement("div", { className: K.head }, /* @__PURE__ */ e.createElement("span", { className: K.hint }, Te ? Te.label : j("{count}/{max} masks", {
		count: _.length,
		max: 16
	})), M && /* @__PURE__ */ e.createElement(s, {
		size: "sm",
		onClick: ne,
		title: De
	}, j("Done"))), M && D === "brush" && /* @__PURE__ */ e.createElement(m, {
		settings: {
			size: T.brushSize,
			feather: T.brushFeather,
			opacity: T.brushOpacity,
			flow: T.brushFlow
		},
		onChange: (e) => g({
			brushSize: e.size,
			brushFeather: e.feather,
			brushOpacity: e.opacity,
			brushFlow: e.flow
		}),
		onPreview: (e) => g({ brushPreview: e }),
		erase: T.brushErase,
		onEraseChange: (e) => g({ brushErase: e }),
		edge: {
			on: T.brushEdge,
			sensitivity: T.brushEdgeSensitivity
		},
		onEdgeChange: (e) => g({
			brushEdge: e.on,
			brushEdgeSensitivity: e.sensitivity
		})
	}), _.length > 0 && /* @__PURE__ */ e.createElement(l, {
		ariaLabel: j("Masks"),
		onBackgroundClick: Le
	}, _.map((t) => {
		let n = t.visible !== !1;
		return /* @__PURE__ */ e.createElement(u, {
			key: t.id,
			label: t.name,
			leading: /* @__PURE__ */ e.createElement("span", { className: K.kinds }, H(t).map((t) => /* @__PURE__ */ e.createElement("span", {
				key: t,
				className: K.glyph
			}, mt(t, S)))),
			detail: `(${t.components.length})`,
			selected: t.id === ce,
			dimmed: !n,
			visible: n,
			onToggleVisible: () => {
				y(t.id, { visible: !n }), v("Mask Visibility");
			},
			onClick: () => le(t),
			onMouseEnter: () => g({ hoveredMaskId: t.id }),
			onMouseLeave: () => g({ hoveredMaskId: null }),
			onRename: (e) => {
				ve(t.id, e), v("Rename Mask");
			},
			actions: [{
				label: j("Invert whole mask"),
				icon: "⊘",
				pressed: t.invert === !0,
				onClick: () => {
					y(t.id, { invert: !t.invert }), v("Mask Invert");
				}
			}],
			onRemove: () => {
				ye(t.id), v("Delete Mask");
			},
			removeLabel: j("Delete {name}", { name: t.name })
		});
	})), N && /* @__PURE__ */ e.createElement("div", { className: K.editor }, /* @__PURE__ */ e.createElement(d, {
		size: "sm",
		value: pe,
		onChange: (e) => g({ maskTab: e === "adjust" ? "adjust" : "coverage" }),
		options: St.map((e) => ({
			...e,
			label: j(e.label)
		}))
	}), pe === "coverage" ? /* @__PURE__ */ e.createElement("div", { className: K.section }, /* @__PURE__ */ e.createElement("div", { className: K.list }, N.components.map((t) => /* @__PURE__ */ e.createElement("div", {
		key: t.id,
		onClick: () => Ie(N, t),
		className: K.row + xt(t.id === O)
	}, /* @__PURE__ */ e.createElement(s, {
		variant: "ghost",
		size: "icon",
		onClick: (e) => {
			e.stopPropagation(), de(N.id, t.id), v("Component Mode");
		},
		title: j(vt[t.mode]),
		className: `${K.mode} ${_t[t.mode]}`
	}, gt[t.mode]), /* @__PURE__ */ e.createElement("span", { className: K.icon }, mt(q(t), S)), /* @__PURE__ */ e.createElement("span", {
		className: K.name,
		title: t.kind === "extension" && !J(S, q(t)) ? q(t) : void 0
	}, ht(q(t), S, oe, j)), /* @__PURE__ */ e.createElement(s, {
		variant: "ghost",
		size: "icon",
		active: t.invert,
		onClick: (e) => {
			e.stopPropagation(), k(N.id, t.id, { invert: !t.invert }), v("Component Invert");
		},
		title: j("Invert this component"),
		"aria-label": j("Invert this component")
	}, "⊘"), /* @__PURE__ */ e.createElement(s, {
		variant: "ghost",
		size: "icon",
		onClick: (e) => {
			e.stopPropagation(), ue(N.id, t.id), v("Delete Component");
		},
		title: j("Delete component"),
		"aria-label": j("Delete component"),
		className: K.remove
	}, "×")))), /* @__PURE__ */ e.createElement(s, {
		size: "sm",
		full: !0,
		onClick: B(z)
	}, `+ ${j("Add Component")} ▾`), P && /* @__PURE__ */ e.createElement(At, {
		key: P.id,
		maskId: N.id,
		comp: P
	})) : /* @__PURE__ */ e.createElement("div", { className: K.section }, /* @__PURE__ */ e.createElement(f, {
		title: j("Amount"),
		right: /* @__PURE__ */ e.createElement(s, {
			variant: "ghost",
			size: "sm",
			onClick: Me,
			title: j("Reset this mask's adjustments")
		}, j("Reset"))
	}, /* @__PURE__ */ e.createElement(r, {
		label: j("Opacity"),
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
	}, ke.filter((e) => !Oe(e)).map((t) => /* @__PURE__ */ e.createElement(Ct, {
		key: t.id,
		def: t,
		onRemove: () => Pe(t.id)
	}))), ke.filter(Oe).map((t) => /* @__PURE__ */ e.createElement(c, { key: t.id }, /* @__PURE__ */ e.createElement("div", { className: K.note }, /* @__PURE__ */ e.createElement("span", { className: K.noteText }, t.title, " ", /* @__PURE__ */ e.createElement("span", { className: K.dim }, j("(needs {label})", { label: p }))), /* @__PURE__ */ e.createElement(s, {
		variant: "ghost",
		size: "icon",
		onClick: () => Pe(t.id),
		title: j("Remove {name} (resets its values)", { name: t.title }),
		"aria-label": j("Remove {name}", { name: t.title }),
		className: K.remove
	}, "×")))), je.map((t) => /* @__PURE__ */ e.createElement(c, { key: t }, /* @__PURE__ */ e.createElement("div", { className: K.note }, /* @__PURE__ */ e.createElement("span", { className: K.noteText }, t, " ", /* @__PURE__ */ e.createElement("span", { className: K.dim }, j(ft))), /* @__PURE__ */ e.createElement(s, {
		variant: "ghost",
		size: "icon",
		onClick: () => Pe(t),
		title: j("Remove {name}", { name: t }),
		"aria-label": j("Remove {name}", { name: t }),
		className: K.remove
	}, "×")))), Fe.length > 0 && /* @__PURE__ */ e.createElement("div", { className: K.panels }, /* @__PURE__ */ e.createElement("span", { className: K.hint }, j("Adjust:")), Fe.map((t) => /* @__PURE__ */ e.createElement(s, {
		key: t.id,
		size: "sm",
		onClick: () => Ne(t),
		disabled: Oe(t),
		title: Oe(t) ? j("{name} in a mask needs the current processing: use {label} on this photo first", {
			name: t.title,
			label: p
		}) : void 0
	}, "+ ", t.title)))))));
}
function Tt(e, t, n) {
	return t ? e?.kind === "path" && e.path?.closed ? n("Drag a point to move it, Alt-click to delete it, click the outline to add one") : n("Click the photo to place points, then the first point to close") : n("A photo holds at most {max} path points", { max: 128 });
}
function Et(e, t, n, r) {
	return [
		...st.map((t) => ({
			label: r(t.label),
			icon: lt[t.type],
			onClick: () => e(t.type),
			...t.type === "path" && n.path ? {
				disabled: !0,
				title: n.path
			} : {}
		})),
		"separator",
		...ct.map((t) => ({
			label: r(t.label),
			icon: lt[t.kind],
			onClick: () => e(t.kind)
		})),
		...t.length === 0 ? [] : ["separator", ...t.map((t) => ({
			label: t.label,
			icon: t.icon ?? dt,
			onClick: () => e(t.type),
			disabled: n.extensions !== void 0,
			title: n.extensions
		}))]
	];
}
var Dt = null;
function Ot() {
	if (Dt) return Dt;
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
	return Dt = t, t;
}
function kt({ maskId: n, comp: r, kind: i }) {
	let a = t.stores.useDevelopStore((e) => e.commitEdit), o = i.Controls;
	if (!o || !r.extension) return null;
	let s = Ot(), { Stack: c } = t.ui;
	return /* @__PURE__ */ e.createElement("div", { className: K.controls }, /* @__PURE__ */ e.createElement(c, { gap: 4 }, /* @__PURE__ */ e.createElement(s, { label: i.label }, /* @__PURE__ */ e.createElement(o, {
		values: r.extension.values,
		setValues: (e) => M(n, r.id, e),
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
function At({ maskId: n, comp: r }) {
	let { Slider: i, PickerIcon: a } = t.components, { Button: o, Row: s, Section: c, Stack: l } = t.ui, u = t.stores.useDevelopStore((e) => e.commitEdit), { maskColorPicking: d } = te(), f = me(), p = t.accessibility.useKeyboardCanvasEditing(), m = () => void u("Mask Geometry"), h = t.i18n.useT();
	if (r.kind === "extension" && r.extension) {
		let t = J(f, r.extension.type);
		return t ? /* @__PURE__ */ e.createElement(kt, {
			maskId: n,
			comp: r,
			kind: t
		}) : null;
	}
	if (r.kind === "radial" && r.radial) {
		let t = r.radial, a = (e) => k(n, r.id, { radial: {
			...t,
			...e
		} });
		return /* @__PURE__ */ e.createElement("div", { className: K.controls }, /* @__PURE__ */ e.createElement(l, { gap: 8 }, p && /* @__PURE__ */ e.createElement(c, { title: h("Geometry") }, /* @__PURE__ */ e.createElement("div", { className: K.fields }, /* @__PURE__ */ e.createElement(X, {
			label: "X",
			title: h("Centre X (%)"),
			value: Y(t.cx),
			onChange: (e) => a({ cx: e / 100 }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(X, {
			label: "Y",
			title: h("Centre Y (%)"),
			value: Y(t.cy),
			onChange: (e) => a({ cy: e / 100 }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(X, {
			label: "W",
			title: h("Radius X (%)"),
			value: Y(t.rx),
			onChange: (e) => a({ rx: Math.max(0, e / 100) }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(X, {
			label: "H",
			title: h("Radius Y (%)"),
			value: Y(t.ry),
			onChange: (e) => a({ ry: Math.max(0, e / 100) }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(X, {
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
		return /* @__PURE__ */ e.createElement("div", { className: K.controls }, /* @__PURE__ */ e.createElement(l, { gap: 2 }, /* @__PURE__ */ e.createElement(i, {
			label: h("Feather"),
			value: Math.round(t.feather * 100),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 10,
			onChange: (e) => k(n, r.id, { path: {
				...t,
				feather: e / 100
			} }),
			onCommit: () => void u("Mask Feather")
		})));
	}
	if (r.kind === "linear" && r.linear) {
		if (!p) return null;
		let t = r.linear, i = (e) => k(n, r.id, { linear: {
			...t,
			...e
		} });
		return /* @__PURE__ */ e.createElement("div", { className: K.controls }, /* @__PURE__ */ e.createElement(c, { title: h("Geometry") }, /* @__PURE__ */ e.createElement("div", { className: K.fields }, /* @__PURE__ */ e.createElement(X, {
			label: "X1",
			title: h("Start X (%)"),
			value: Y(t.x0),
			onChange: (e) => i({ x0: e / 100 }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(X, {
			label: "Y1",
			title: h("Start Y (%)"),
			value: Y(t.y0),
			onChange: (e) => i({ y0: e / 100 }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(X, {
			label: "X2",
			title: h("End X (%)"),
			value: Y(t.x1),
			onChange: (e) => i({ x1: e / 100 }),
			onCommit: m
		}), /* @__PURE__ */ e.createElement(X, {
			label: "Y2",
			title: h("End Y (%)"),
			value: Y(t.y1),
			onChange: (e) => i({ y1: e / 100 }),
			onCommit: m
		}))));
	}
	if (r.kind === "lumRange" && r.lumRange) {
		let t = r.lumRange, a = (e) => k(n, r.id, { lumRange: {
			...t,
			...e
		} }), o = () => void u("Lum Range");
		return /* @__PURE__ */ e.createElement("div", { className: K.ranges }, /* @__PURE__ */ e.createElement(c, { title: h("Luminance range") }, /* @__PURE__ */ e.createElement(l, { gap: 2 }, /* @__PURE__ */ e.createElement(i, {
			label: h("Low"),
			value: Y(t.lo),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 0,
			onChange: (e) => a({ lo: Math.min(e / 100, t.hi) }),
			onCommit: o
		}), /* @__PURE__ */ e.createElement(i, {
			label: h("High"),
			value: Y(t.hi),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 100,
			onChange: (e) => a({ hi: Math.max(e / 100, t.lo) }),
			onCommit: o
		}), /* @__PURE__ */ e.createElement(i, {
			label: h("Low Falloff"),
			value: Y(t.loFeather),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 10,
			onChange: (e) => a({ loFeather: e / 100 }),
			onCommit: o
		}), /* @__PURE__ */ e.createElement(i, {
			label: h("High Falloff"),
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
		let t = r.colorRange, f = (e) => k(n, r.id, { colorRange: {
			...t,
			...e
		} }), p = () => void u("Colour Range"), m = (e) => Math.round((e <= .0031308 ? e * 12.92 : 1.055 * e ** (1 / 2.4) - .055) * 255), _ = `rgb(${m(t.r)}, ${m(t.g)}, ${m(t.b)})`;
		return /* @__PURE__ */ e.createElement("div", { className: K.ranges }, /* @__PURE__ */ e.createElement(c, {
			title: h("Colour range"),
			right: /* @__PURE__ */ e.createElement(o, {
				size: "sm",
				active: d,
				"aria-pressed": d,
				onClick: () => g(d ? {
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
				className: K.swatch,
				style: { backgroundColor: _ }
			}), h("Pick")))
		}, /* @__PURE__ */ e.createElement(l, { gap: 2 }, /* @__PURE__ */ e.createElement(i, {
			label: h("Hue Range"),
			value: Y(t.hueRange),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 15,
			onChange: (e) => f({ hueRange: e / 100 }),
			onCommit: p
		}), /* @__PURE__ */ e.createElement(i, {
			label: h("Sat Range"),
			value: Y(t.satRange),
			min: 0,
			max: 100,
			step: 1,
			defaultValue: 30,
			onChange: (e) => f({ satRange: e / 100 }),
			onCommit: p
		}), /* @__PURE__ */ e.createElement(i, {
			label: h("Smoothness"),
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
//#endregion
//#region src/curve.ts
function jt(e) {
	let t = [...e].sort((e, t) => e.x - t.x), n = t.length;
	if (n === 0) return (e) => e;
	if (n === 1) return () => Pt(t[0].y);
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
		if (e <= r[0]) return Pt(i[0]);
		if (e >= r[n - 1]) return Pt(i[n - 1]);
		let t = 0;
		for (; t < n - 1 && e > r[t + 1];) t++;
		let a = r[t + 1] - r[t], s = (e - r[t]) / a, c = s * s, l = c * s, u = 2 * l - 3 * c + 1, d = l - 2 * c + s, f = -2 * l + 3 * c, p = l - c;
		return Pt(u * i[t] + d * a * o[t] + f * i[t + 1] + p * a * o[t + 1]);
	};
}
function Mt(e, t, n = 0) {
	let r = jt(e.rgb), i = jt(e.red), a = jt(e.green), o = jt(e.blue);
	for (let e = 0; e < 256; e++) {
		let s = r(e / 255), c = n + e * 4;
		t[c] = Math.round(i(s) * 255), t[c + 1] = Math.round(a(s) * 255), t[c + 2] = Math.round(o(s) * 255), t[c + 3] = 255;
	}
	return t;
}
function Nt(e) {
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
function Pt(e) {
	return e < 0 ? 0 : e > 1 ? 1 : e;
}
//#endregion
//#region src/stages.ts
var Ft = "safelight.masks.coverage", It = "// Coverage of one component (0..1), before add/subtract combine. px is the\n// current pixel's working (scene-linear) colour and pxL its luma — used by the\n// parametric range masks (luminance / colour).\nfloat compCoverage(int i, vec2 uv, vec3 px, float pxL) {\n  int type = uCompType[i];\n  vec4 gA = uCompGeoA[i];\n  vec4 gB = uCompGeoB[i];\n  float m = 0.0;\n  if (type == 0) {\n    // Linear gradient: ramp 0->1 projected onto the drag direction.\n    vec2 p0 = gA.xy;\n    vec2 p1 = gA.zw;\n    vec2 dir = p1 - p0;\n    float len2 = max(dot(dir, dir), 1e-6);\n    m = clamp(dot(uv - p0, dir) / len2, 0.0, 1.0);\n  } else if (type == 1) {\n    // Radial: 1 inside, feathered to 0 at the edge, in screen-proportional space.\n    vec2 ctr = gA.xy;\n    vec2 rad = max(gA.zw, vec2(1e-4));\n    float feather = gB.x;\n    float ang = gB.y;\n    vec2 q = vec2((uv.x - ctr.x) * uImageAspect, uv.y - ctr.y);\n    float ca = cos(ang);\n    float sa = sin(ang);\n    vec2 qr = vec2(ca * q.x + sa * q.y, -sa * q.x + ca * q.y);\n    vec2 radS = vec2(rad.x * uImageAspect, rad.y);\n    float d = length(qr / radS);\n    m = 1.0 - smoothstep(1.0 - feather, 1.0, d);\n  } else if (type == 3) {\n    // Luminance range: 1 inside [lo,hi], soft ramps of width loF/hiF at the ends.\n    float lo = gA.x;\n    float hi = gA.y;\n    float loF = max(gA.z, 1e-4);\n    float hiF = max(gA.w, 1e-4);\n    float lower = smoothstep(lo - loF, lo, pxL);\n    float upper = 1.0 - smoothstep(hi, hi + hiF, pxL);\n    m = lower * upper;\n  } else if (type == 4) {\n    // Colour range: closeness to a target colour, measured in hue + chroma.\n    vec3 tgt = gA.xyz;\n    float hueRange = max(gA.w, 1e-3);\n    float satRange = max(gB.x, 1e-3);\n    float smth = gB.y;\n    // Compare in a tone-normalized chroma space so exposure differences along\n    // the same hue don't break the match. Direction of the colour vector ~ hue,\n    // its length relative to luma ~ saturation.\n    float tL = max(luma(tgt), 1e-4);\n    vec3 pd = px - vec3(pxL);\n    vec3 td = tgt - vec3(tL);\n    float pLen = length(pd);\n    float tLen = length(td);\n    float hueDist = 1.0 - (dot(pd, td) / max(pLen * tLen, 1e-4)); // 0 = same hue\n    float satDist = abs(pLen / max(pxL, 1e-3) - tLen / tL);       // chroma mismatch\n    float hueM = 1.0 - smoothstep(hueRange, hueRange + smth + 1e-3, hueDist);\n    float satM = 1.0 - smoothstep(satRange, satRange + smth + 1e-3, satDist);\n    // Near-neutral target/pixel have no meaningful hue — fall back to chroma only.\n    float chromaW = smoothstep(0.01, 0.05, tLen);\n    m = mix(satM, hueM * satM, chromaW);\n  }", Lt = (e) => ` else if (type == 5) {
    int ch = uCompBrushCh[i];
    vec4 r = textureLod(uMaskRasters, ${e ? "uv - slPlaceShift" : "uv"}, 0.0);
    m = ch < 0 || textureSize(uMaskRasters, 0).x < 2 ? 0.0 : (ch == 0 ? r.r : (ch == 1 ? r.g : (ch == 2 ? r.b : r.a)));
  }`, Rt = (e) => ` else {
    // Brush: prebaked coverage from the atlas channel. ch < 0 marks a brush with
    // no atlas slot (beyond the 4 the RGBA atlas holds) — it contributes nothing
    // rather than borrowing channel 0's coverage.
    vec4 cov = ${e ? "slBrushCoverage(uv)" : "texture(uMaskTex, uv)"};
    int ch = uCompBrushCh[i];
    m = ch < 0 ? 0.0 : (ch == 0 ? cov.r : (ch == 1 ? cov.g : (ch == 2 ? cov.b : cov.a)));
  }
  if (uCompInvert[i] == 1) m = 1.0 - m;
  return clamp(m, 0.0, 1.0);
}`, zt = "vec2 pathPoint(int j) {\n  vec4 pair = uPathPts[j / 2];\n  return j % 2 == 0 ? pair.xy : pair.zw;\n}\n\n", Bt = " else if (type == 6) {\n    int first = int(gA.x + 0.5);\n    int count = int(gA.y + 0.5);\n    vec2 aspect = vec2(uImageAspect, 1.0);\n    vec2 q = uv * aspect;\n    float dist = 1e6;\n    bool inside = false;\n    vec2 prev = pathPoint(first + count - 1) * aspect;\n    for (int k = 0; k < count; k++) {\n      vec2 cur = pathPoint(first + k) * aspect;\n      vec2 edge = cur - prev;\n      vec2 off = q - prev;\n      dist = min(dist, length(off - edge * clamp(dot(off, edge) / max(dot(edge, edge), 1e-12), 0.0, 1.0)));\n      if ((cur.y > q.y) != (prev.y > q.y) && q.x < prev.x + off.y * edge.x / edge.y) inside = !inside;\n      prev = cur;\n    }\n    float reach = max(gB.x, 1e-4);\n    m = count < 3 ? 0.0 : 1.0 - smoothstep(-reach, reach, inside ? -dist : dist);\n  }", Vt = (e, t) => e >= 3 ? zt + It + Lt(t) + Bt + Rt(t) : It + Rt(t), Ht = 4;
function Ut(e) {
	let t = {}, n = 0;
	for (let r of e) for (let e of r.components) e.kind === "extension" && e.extension && (t[e.id] = n < Ht ? n : -1, n++);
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
}), Wt = 64, Gt = .125;
function Kt(e) {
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
function qt(e) {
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
function Jt(e, t) {
	return e >= 3 ? {
		type: 5,
		ch: t ?? -1
	} : {
		type: 2,
		ch: -1
	};
}
var Yt = 0, Xt = (e, t = !1) => ({
	id: Ft,
	name: "Masking",
	phase: "scene-linear",
	anchor: "masks",
	glsl: "",
	helpers: Vt(e, t),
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
		...e === 1 ? [] : [Z("uMaskHasDisplay", "MAX_MASKS", 16)],
		...e >= 3 ? [{
			key: "uPathPts",
			glslType: "vec4",
			length: Wt,
			default: Array(Wt * 4).fill(0)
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
		let o = Ut(t), s = a.map(({ c: t }) => t.kind === "extension" ? Jt(e, o[t.id]) : null), u = Kt(a.map(({ c: e }) => e)), d = a.map(({ c: t }, n) => {
			let r = qt(t), i = s[n];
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
					t.path.feather * t.path.feather * Gt,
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
		let m = n.map((e, t) => !e.toneCurve || Nt(e.toneCurve) ? 0 : (Mt(e.toneCurve, p, t * 256 * 4), 1)), h = (e) => $(n.flatMap((t) => e(t.adj)), 64);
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
				version: ++Yt
			},
			...e === 1 ? {} : { uMaskHasDisplay: $(n.map((e) => +!!l(e.adj)), 16) },
			...e >= 3 ? { uPathPts: $(u.points, Wt * 4) } : {}
		};
	}
}), Zt = "core.masks", Qt = "safelight.masks.styles", $t = 3, en = (e) => "registerLibraryGrouping" in e, tn = [], nn = (e, t) => e.hoveredMaskId !== t.hoveredMaskId && Object.keys(t).every((n) => n === "hoveredMaskId" || e[n] === t[n]);
function rn(e) {
	n(e), b(), ie(), e.registerStylesheet({
		id: Qt,
		css: ot(e.ui.tokens)
	}), e.registerProcessingStage(Xt(3, en(e))), e.registerSlot({
		id: F,
		slot: "develop-canvas-overlay",
		component: Ce
	}), e.registerPanel({
		id: Zt,
		title: "Masking",
		component: wt,
		defaultDock: {
			module: "develop",
			direction: "left",
			order: 0,
			width: 240,
			height: 240
		},
		modules: ["develop"],
		onReset: () => {
			g({
				selectedMaskId: null,
				selectedComponentId: null,
				hoveredMaskId: null
			}), e.stores.useDevelopStore.getState().resetParams(["masks"], "Reset Masking");
		}
	});
	for (let e of tn) e();
	let t = e.stores.useDevelopStore;
	e.develop.setActionClaim(rt);
	let r = h(), i = () => {
		let t = h(), n = nn(r, t);
		r = t;
		let i = t.activeTool === "mask";
		i === v() || i && n || (y(i), e.develop.setCanvasTool(i ? it : null), i && e.develop.prewarmStages?.());
	}, a = null, o = () => {
		let n = h(), { masks: r } = t.getState().params, i = xe(r, n)?.maskId ?? null, o = be(r, n.hoveredMaskId, n.selectedMaskId, n.maskTab, i), s = ae() === "outline" && r.some((e) => e.id === o && N(e)) ? null : o;
		s !== a && (a = s, e.develop.showMaskCoverage(s));
	};
	tn = [
		x(i),
		x(o),
		t.subscribe(o),
		S(o),
		t.subscribe((e, t) => {
			e.photoId !== t.photoId && g({
				activeTool: "none",
				selectedMaskId: null,
				selectedComponentId: null,
				hoveredMaskId: null,
				maskColorPicking: !1
			});
		})
	];
}
function an() {
	for (let e of tn) e();
	tn = [], b(), Ee(), t.develop.setCanvasTool(null), t.develop.showMaskCoverage(null);
}
//#endregion
export { $t as LINE, Zt as PANEL_ID, Qt as STYLESHEET_ID, rn as activate, an as deactivate };

//# sourceMappingURL=index.js.map