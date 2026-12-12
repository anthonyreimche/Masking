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
	], S = p(1 / o, o), ee = p(1 / s, 1 / s), C = m(-c, -l), w = u(f(r), b);
	return w = u(w, x), w = u(w, S), w = u(w, ee), w = u(w, C), u(y, u(w, v));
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
var S, ee = /* @__PURE__ */ new Set(), C = () => S;
function w(e) {
	S = {
		...S,
		...e
	};
	for (let e of ee) e();
}
var T = !1, E = () => T, te = (e) => {
	T = e;
}, D = () => te(!1), O = () => {
	T = !1, w(x());
}, k = (e) => (ee.add(e), () => void ee.delete(e)), ne = () => e.useSyncExternalStore(k, C), A = () => w({
	activeTool: "none",
	selectedMaskId: null,
	selectedComponentId: null,
	hoveredMaskId: null
}), j = 0, M = (e) => `${e}-${Date.now().toString(36)}-${j++}`, N = () => t.stores.useDevelopStore.getState().params.masks, P = (e) => t.stores.useDevelopStore.getState().setParam("masks", e), F = (e, t) => P(N().map((n) => n.id === e ? {
	...n,
	components: t(n.components)
} : n));
function I(e, t) {
	return N().find((t) => t.id === e)?.components.find((e) => e.id === t);
}
function L(e) {
	N().length >= 16 || (P([...N(), e]), w({
		selectedMaskId: e.id,
		selectedComponentId: e.components[e.components.length - 1]?.id ?? null,
		maskTab: "coverage"
	}));
}
function re(e, t) {
	F(e, (e) => [...e, t]), w({
		selectedMaskId: e,
		selectedComponentId: t.id
	});
}
function R(e, t, n) {
	F(e, (e) => e.map((e) => e.id === t ? {
		...e,
		...n
	} : e));
}
function ie(e, t) {
	let n = [];
	for (let r of N()) {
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
	P(n);
	let r = !n.some((t) => t.id === e);
	w({
		selectedMaskId: r ? null : S.selectedMaskId,
		selectedComponentId: S.selectedComponentId === t ? null : S.selectedComponentId,
		hoveredMaskId: r && S.hoveredMaskId === e ? null : S.hoveredMaskId
	});
}
function ae(e, t) {
	F(e, (e) => e.map((e) => {
		if (e.id !== t) return e;
		let n = e.mode === "add" ? "subtract" : e.mode === "subtract" ? "intersect" : "add";
		return {
			...e,
			mode: n
		};
	}));
}
function oe(e) {
	let n = e === "lumRange" ? { lumRange: o() } : { colorRange: s() }, r = N().find((e) => e.id === S.selectedMaskId) ?? null;
	if (r) {
		let t = r.components.length > 0 ? "intersect" : "add";
		re(r.id, {
			id: M("comp"),
			kind: e,
			mode: t,
			invert: !1,
			...n
		});
	} else L({
		id: M("mask"),
		name: t.i18n.t(e === "lumRange" ? "Luminance" : "Colour"),
		visible: !0,
		invert: !1,
		opacity: 100,
		adj: a(),
		panels: [...i],
		components: [{
			id: M("comp"),
			kind: e,
			mode: "add",
			invert: !1,
			...n
		}]
	});
}
function z(e, t, n) {
	F(e, (e) => e.map((e) => e.id === t && e.brush ? {
		...e,
		brush: {
			...e.brush,
			dabs: [...e.brush.dabs, n]
		}
	} : e));
}
var B = (e) => typeof e.onPoint != "function", V = [], se = () => t.develop.useMaskComponentKinds?.() ?? V, H = () => t.extensions?.useSettled() ?? !0, ce = (e) => e.reduce((e, t) => e + t.components.filter((e) => e.kind === "extension").length, 0);
function le(e, t, n, r) {
	if (ce(N()) >= 4) return null;
	let o = {
		id: M("comp"),
		kind: "extension",
		mode: r,
		invert: !1,
		extension: t
	};
	if (e !== "new") return re(e, o), {
		maskId: e,
		compId: o.id
	};
	if (N().length >= 16) return null;
	let s = {
		id: M("mask"),
		name: n,
		visible: !0,
		invert: !1,
		opacity: 100,
		adj: a(),
		panels: [...i],
		components: [o]
	};
	return L(s), {
		maskId: s.id,
		compId: o.id
	};
}
function U(e, t, n) {
	F(e, (e) => e.map((e) => e.id === t && e.extension ? {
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
var ue = (e, n) => t.stores.useDevelopStore.getState().updateMask(e, { name: n });
function de(e) {
	P(N().filter((t) => t.id !== e)), w({
		selectedMaskId: S.selectedMaskId === e ? null : S.selectedMaskId,
		selectedComponentId: S.selectedMaskId === e ? null : S.selectedComponentId,
		hoveredMaskId: S.hoveredMaskId === e ? null : S.hoveredMaskId
	});
}
//#endregion
//#region src/viz.ts
function fe(e, t, n, r, i = null) {
	return t && e.some((e) => e.id === t) ? t : i && n === i ? null : n && r === "coverage" && e.some((e) => e.id === n) ? n : null;
}
function pe(e, t) {
	if (t.activeTool !== "mask" || t.maskToolType !== "brush") return null;
	let n = e.find((e) => e.id === t.selectedMaskId), r = n?.components.find((e) => e.id === t.selectedComponentId);
	return !n || !r?.brush || r.mode !== "add" || r.invert || n.invert ? null : {
		maskId: n.id,
		dabs: r.brush.dabs
	};
}
//#endregion
//#region src/MaskCanvas.tsx
function me(e, t, n, r, i) {
	let a = d(n, r, i), o = (a.x - t.x) / t.width, s = (a.y - t.y) / t.height;
	return {
		x: e.x + o * e.w,
		y: e.y + s * e.h
	};
}
var W = 13, he = .06, ge = Math.PI / 12;
function _e(e, t, n, r) {
	let i = (r, i) => me(e, t, n, r, i), a = (e, t, n, i) => ({
		x: n + e / r,
		y: i + t
	});
	return {
		toScreen: i,
		radialHandle: (e, t) => {
			if (t === "center") return i(e.cx, e.cy);
			let n = Math.cos(e.angle), o = Math.sin(e.angle), s = 0, c = 0;
			t === "e" ? s = e.rx * r : t === "w" ? s = -e.rx * r : c = t === "n" ? -e.ry : t === "s" ? e.ry : -(e.ry + he);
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
function ve() {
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
function ye(e, t, n) {
	let r = (t.x - e.x) * n, i = t.y - e.y, a = Math.hypot(r, i);
	if (a < 1e-6) return t;
	let o = Math.round(Math.atan2(i, r) / (Math.PI / 4)) * (Math.PI / 4);
	return {
		x: e.x + Math.cos(o) * a / n,
		y: e.y + Math.sin(o) * a
	};
}
function be({ rect: n }) {
	let r = t.stores.useDevelopStore, o = r((e) => e.params.masks), c = r((e) => e.params.straighten), l = r((e) => e.params.transform), u = r((e) => e.params.crop), { region: f, imageAspect: p, rect: m } = t.develop.useDevelopOverlay(), h = ne(), g = se(), { activeTool: y, maskToolType: b, selectedMaskId: x, selectedComponentId: S, maskColorPicking: ee } = h, [T] = e.useState(ve), [E, te] = e.useState(null), D = e.useRef(null), O = e.useRef(null), k = e.useMemo(() => n, [
		n.x,
		n.y,
		n.w,
		n.h
	]), A = f ?? u, j = e.useMemo(() => v(c, l, p), [
		c,
		l,
		p
	]), N = e.useMemo(() => _(c, l, p), [
		c,
		l,
		p
	]), { toScreen: P, radialHandle: F } = _e(k, A, j, p), ae = (e, t) => {
		let n = (e - k.x) / k.w, r = (t - k.y) / k.h;
		return d(N, A.x + n * A.width, A.y + r * A.height);
	}, oe = (e) => t.develop.framePoint(e.currentTarget, e.clientX, e.clientY), B = r.getState, V = o.find((e) => e.id === x) ?? null, H = V?.components.find((e) => e.id === S) ?? null;
	function ce(e, t) {
		let n = H;
		if (!n) return null;
		if (n.kind === "radial" && n.radial) {
			let r = F(n.radial, "rotate");
			if (Math.hypot(e - r.x, t - r.y) <= W) return "radial-rotate";
			for (let [r, i] of [
				["e", "radial-e"],
				["w", "radial-w"],
				["n", "radial-n"],
				["s", "radial-s"]
			]) {
				let a = F(n.radial, r);
				if (Math.hypot(e - a.x, t - a.y) <= W) return i;
			}
			let i = F(n.radial, "center");
			if (Math.hypot(e - i.x, t - i.y) <= W) return "radial-move";
		} else if (n.kind === "linear" && n.linear) {
			let r = P(n.linear.x0, n.linear.y0), i = P(n.linear.x1, n.linear.y1);
			if (Math.hypot(e - r.x, t - r.y) <= W) return "linear-p0";
			if (Math.hypot(e - i.x, t - i.y) <= W) return "linear-p1";
		}
		return null;
	}
	function U(e) {
		let n = M("mask");
		return L({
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
	function ue(e) {
		return e.maskAddTarget === "new" ? "new" : e.selectedMaskId && o.some((t) => t.id === e.selectedMaskId) ? e.selectedMaskId : "new";
	}
	async function de(e, n, r, i) {
		if (!m) return;
		let a = (r - m.x) / m.w, o = (i - m.y) / m.h;
		if (a < 0 || a > 1 || o < 0 || o > 1) return;
		let c = B().photoId, l = await t.develop.probeMaskColour(a, o), u = B().photoId === c ? I(e, n) : void 0;
		l && u && (R(e, n, { colorRange: {
			...u.colorRange ?? s(),
			r: l[0],
			g: l[1],
			b: l[2]
		} }), B().commitEdit("Colour Range Pick"));
	}
	function fe(e, t, n, r) {
		if (t.x < 0 || t.x > 1 || t.y < 0 || t.y > 1) return;
		let i = {
			u: t.x,
			v: t.y,
			alt: n.altKey,
			shift: n.shiftKey
		}, a = e.commitLabel ?? e.label, o = ue(r);
		if (o !== "new" && V?.id === o && H?.extension?.type === e.type && V && H?.extension) {
			let n = e.onPoint?.(H.extension.values, i);
			if (!n) return;
			R(V.id, H.id, { extension: {
				type: e.type,
				values: n
			} }), D.current = {
				kind: "extension",
				maskId: V.id,
				compId: H.id,
				downSrc: t,
				commitLabel: a
			};
			return;
		}
		let s = e.onPoint?.(e.create(), i) ?? e.create(), c = le(o, {
			type: e.type,
			values: s
		}, e.label, o === "new" ? "add" : r.maskCompMode);
		c && (w({ maskAddTarget: "current" }), D.current = {
			kind: "extension",
			maskId: c.maskId,
			compId: c.compId,
			downSrc: t,
			commitLabel: a
		});
	}
	let me = (e) => {
		let t = C();
		if (e.button !== 0 || t.activeTool !== "mask") return;
		let { x: n, y: r } = oe(e);
		e.currentTarget.setPointerCapture(e.pointerId);
		let i = ae(n, r);
		if (t.maskColorPicking && V && H?.kind === "colorRange") {
			w({
				maskColorPicking: !1,
				activeTool: "none"
			}), de(V.id, H.id, n, r);
			return;
		}
		let a = ce(n, r);
		if (a && V && H) {
			D.current = {
				kind: a,
				maskId: V.id,
				compId: H.id,
				downSrc: i
			};
			return;
		}
		if (b !== "brush" && b !== "radial" && b !== "linear") {
			let n = g.find((e) => e.type === b);
			n && fe(n, i, e, t);
			return;
		}
		let s = t.maskCompMode;
		if (b === "brush") {
			let n = ue(t), r, a, c = n === "new" ? null : o.find((e) => e.id === n), l = c?.components.find((e) => e.id === t.selectedComponentId) ?? null, u = l && l.kind === "brush" && l.mode === s ? l : null;
			if (u && c) r = c.id, a = u.id, w({
				selectedMaskId: r,
				selectedComponentId: a
			});
			else {
				a = M("comp");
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
				n === "new" ? r = U(e) : (r = n, re(r, e)), w({ maskAddTarget: "current" });
			}
			let d = {
				radius: t.brushSize,
				erase: e.altKey || t.brushErase,
				feather: t.brushFeather,
				opacity: t.brushOpacity,
				flow: t.brushFlow
			};
			if (e.shiftKey && O.current) {
				let e = O.current, n = Math.hypot((i.x - e.x) * p, i.y - e.y), o = Math.max(1, Math.ceil(n / (t.brushSize * .25)));
				for (let t = 1; t <= o; t++) {
					let n = t / o;
					z(r, a, {
						x: e.x + (i.x - e.x) * n,
						y: e.y + (i.y - e.y) * n,
						...d,
						strokeStart: t === 1 || void 0
					});
				}
			} else z(r, a, {
				x: i.x,
				y: i.y,
				...d,
				strokeStart: !0
			});
			O.current = i, D.current = {
				kind: "brush",
				maskId: r,
				compId: a,
				downSrc: i,
				lastDab: i
			};
			return;
		}
		let c = ue(t), l = M("comp"), u = b === "radial" ? {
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
		c === "new" ? d = U(u) : (d = c, re(d, u)), w({ maskAddTarget: "current" }), D.current = {
			kind: b === "radial" ? "create-radial" : "create-linear",
			maskId: d,
			compId: l,
			downSrc: i,
			fromCenter: e.altKey
		};
	}, he = (e) => {
		let { x: t, y: n } = oe(e);
		T.set({ at: {
			x: t,
			y: n,
			alt: e.altKey
		} });
		let r = D.current;
		if (!r) {
			y === "mask" && te(ce(t, n));
			return;
		}
		let i = ae(t, n), a = e.shiftKey, o = I(r.maskId, r.compId);
		switch (r.kind) {
			case "create-radial": {
				let e, t, n, o;
				if (r.fromCenter ? (e = r.downSrc.x, t = r.downSrc.y, n = Math.max(.001, Math.abs(i.x - r.downSrc.x)), o = Math.max(.001, Math.abs(i.y - r.downSrc.y))) : (e = (r.downSrc.x + i.x) / 2, t = (r.downSrc.y + i.y) / 2, n = Math.max(.001, Math.abs(i.x - r.downSrc.x) / 2), o = Math.max(.001, Math.abs(i.y - r.downSrc.y) / 2)), a) {
					let e = Math.max(n * p, o);
					n = e / p, o = e;
				}
				R(r.maskId, r.compId, { radial: {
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
				let e = a ? ye(r.downSrc, i, p) : i;
				R(r.maskId, r.compId, { linear: {
					x0: r.downSrc.x,
					y0: r.downSrc.y,
					x1: e.x,
					y1: e.y
				} });
				break;
			}
			case "radial-move":
				o?.radial && R(r.maskId, r.compId, { radial: {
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
				m ? x = Math.max(.002, v / p) : S = Math.max(.002, v), a && (m && t.rx > 1e-4 ? S = Math.max(.002, t.ry * (x / t.rx)) : !m && t.ry > 1e-4 && (x = Math.max(.002, t.rx * (S / t.ry)))), R(r.maskId, r.compId, { radial: {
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
				a && (n = Math.round(n / ge) * ge), R(r.maskId, r.compId, { radial: {
					...o.radial,
					angle: n
				} });
				break;
			}
			case "linear-p0": {
				if (!o?.linear) break;
				let e = a ? ye({
					x: o.linear.x1,
					y: o.linear.y1
				}, i, p) : i;
				R(r.maskId, r.compId, { linear: {
					...o.linear,
					x0: e.x,
					y0: e.y
				} });
				break;
			}
			case "linear-p1": {
				if (!o?.linear) break;
				let e = a ? ye({
					x: o.linear.x0,
					y: o.linear.y0
				}, i, p) : i;
				R(r.maskId, r.compId, { linear: {
					...o.linear,
					x1: e.x,
					y1: e.y
				} });
				break;
			}
			case "brush": {
				let t = C(), n = r.lastDab ?? r.downSrc;
				Math.hypot((i.x - n.x) * p, i.y - n.y) >= t.brushSize * .25 && (z(r.maskId, r.compId, {
					x: i.x,
					y: i.y,
					radius: t.brushSize,
					erase: e.altKey || t.brushErase,
					feather: t.brushFeather,
					opacity: t.brushOpacity,
					flow: t.brushFlow
				}), r.lastDab = i, O.current = i);
				break;
			}
		}
	}, be = () => {
		let e = D.current;
		if (D.current = null, !e) return;
		let t = I(e.maskId, e.compId);
		e.kind === "create-radial" && t?.radial && (t.radial.rx < .01 || t.radial.ry < .01) || e.kind === "create-linear" && t?.linear && Math.hypot(t.linear.x1 - t.linear.x0, t.linear.y1 - t.linear.y0) < .01 ? (ie(e.maskId, e.compId), w({
			selectedMaskId: null,
			selectedComponentId: null
		})) : B().commitEdit(e.commitLabel ?? "Mask");
	}, xe = Ce(), Se = pe(o, h), { BrushMaskTint: G } = t.develop;
	return /* @__PURE__ */ e.createElement("div", {
		"data-mask-canvas": "",
		style: {
			position: "absolute",
			inset: 0,
			cursor: t.cursors.resolve(y === "mask" ? ee ? "pick" : "crosshair" : "default"),
			touchAction: "none"
		},
		onPointerDown: me,
		onPointerMove: he,
		onPointerUp: be,
		onPointerLeave: () => T.set({ at: null })
	}, Se && /* @__PURE__ */ e.createElement(G, { dabs: Se.dabs }), /* @__PURE__ */ e.createElement("svg", { style: {
		position: "absolute",
		inset: 0,
		width: "100%",
		height: "100%",
		pointerEvents: "none"
	} }, y === "mask" && /* @__PURE__ */ e.createElement(xe, {
		masks: o,
		selectedMaskId: x,
		selectedComponentId: S,
		hovered: E,
		rect: k,
		crop: A,
		forward: j,
		imageAspect: p,
		kinds: g
	})), /* @__PURE__ */ e.createElement(we, { pointer: T }));
}
function xe({ masks: n, selectedMaskId: r, selectedComponentId: i, hovered: a, rect: o, crop: s, forward: c, imageAspect: l, kinds: u }) {
	let { toScreen: d, radialHandle: f, rotatedEllipsePoints: p } = _e(o, s, c, l), { HandleDot: m, HandleLine: h, HandleShape: g } = t.develop;
	return /* @__PURE__ */ e.createElement(e.Fragment, null, n.flatMap((t) => t.components.map((n) => {
		let o = n.id === i && t.id === r, s = n.mode === "subtract", c = t.id + ":" + n.id;
		if (n.kind === "radial" && n.radial) {
			let t = n.radial, r = f(t, "center"), i = f(t, "rotate"), l = (e) => a === e && o;
			return /* @__PURE__ */ e.createElement("g", { key: c }, /* @__PURE__ */ e.createElement(g, {
				points: p(t),
				closed: !0,
				dashed: s,
				selected: o
			}), o && /* @__PURE__ */ e.createElement(h, {
				from: r,
				to: i
			}), o && /* @__PURE__ */ e.createElement(m, {
				at: r,
				hot: l("radial-move"),
				selected: !0
			}), o && [
				["radial-e", "e"],
				["radial-w", "w"],
				["radial-n", "n"],
				["radial-s", "s"]
			].map(([n, r]) => /* @__PURE__ */ e.createElement(m, {
				key: n,
				at: f(t, r),
				hot: l(n),
				selected: !0
			})), o && /* @__PURE__ */ e.createElement(m, {
				at: i,
				hot: l("radial-rotate"),
				selected: !0
			}));
		}
		if (n.kind === "linear" && n.linear) {
			let t = d(n.linear.x0, n.linear.y0), r = d(n.linear.x1, n.linear.y1), i = r.x - t.x, l = r.y - t.y, u = Math.hypot(i, l) || 1, f = -l / u * 400, p = i / u * 400;
			return /* @__PURE__ */ e.createElement("g", { key: c }, /* @__PURE__ */ e.createElement(h, {
				from: t,
				to: r,
				dashed: s,
				selected: o
			}), /* @__PURE__ */ e.createElement(h, {
				from: {
					x: t.x - f,
					y: t.y - p
				},
				to: {
					x: t.x + f,
					y: t.y + p
				},
				dashed: !0,
				selected: o
			}), /* @__PURE__ */ e.createElement(h, {
				from: {
					x: r.x - f,
					y: r.y - p
				},
				to: {
					x: r.x + f,
					y: r.y + p
				},
				dashed: s,
				selected: o
			}), o && /* @__PURE__ */ e.createElement(m, {
				at: t,
				hot: a === "linear-p0",
				selected: !0
			}), o && /* @__PURE__ */ e.createElement(m, {
				at: r,
				hot: a === "linear-p1",
				selected: !0
			}));
		}
		if (n.kind === "extension" && n.extension && o) {
			let { type: t, values: r } = n.extension, i = u.find((e) => e.type === t)?.markers?.(r) ?? [];
			return /* @__PURE__ */ e.createElement("g", { key: c }, i.map((t, n) => {
				let r = d(t.u, t.v);
				return /* @__PURE__ */ e.createElement(m, {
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
var Se = null, Ce = () => Se ??= e.memo(xe);
function we({ pointer: n }) {
	let { at: r } = e.useSyncExternalStore(n.subscribe, n.get), { activeTool: i, maskToolType: a, brushErase: o, maskCompMode: s, brushSize: c, brushFeather: l, brushPreview: u } = ne();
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
function G(e, n) {
	let r = C(), i = r.activeTool === "mask";
	if (e === "mask.delete") return !r.selectedMaskId || !r.selectedComponentId ? i || !!r.selectedMaskId : (n && (ie(r.selectedMaskId, r.selectedComponentId), t.stores.useDevelopStore.getState().commitEdit("Delete Component")), !0);
	let a = t.develop.brush.step(e, {
		size: r.brushSize,
		feather: r.brushFeather,
		opacity: r.brushOpacity,
		flow: r.brushFlow
	});
	if (!a || !i || a.key === "size" && r.maskToolType !== "brush") return !1;
	if (n) {
		let e = {};
		e[y[a.key]] = a.value, w(e);
	}
	return !0;
}
var Te = {
	wants: (e) => G(e, !1),
	onAction: (e) => G(e, !0)
}, Ee = {
	overlay: be,
	zoomable: !0,
	onEscape: A,
	onAction: (e) => G(e, !0),
	wants: (e) => G(e, !1)
}, K = "safelight-masks", q = {
	panel: `${K}-panel`,
	head: `${K}-head`,
	hint: `${K}-hint`,
	list: `${K}-list`,
	row: `${K}-row`,
	on: `${K}-on`,
	kinds: `${K}-kinds`,
	glyph: `${K}-glyph`,
	name: `${K}-name`,
	remove: `${K}-remove`,
	editor: `${K}-editor`,
	section: `${K}-section`,
	mode: `${K}-mode`,
	add: `${K}-add`,
	subtract: `${K}-subtract`,
	intersect: `${K}-intersect`,
	icon: `${K}-icon`,
	note: `${K}-note`,
	noteText: `${K}-note-text`,
	dim: `${K}-dim`,
	panels: `${K}-panels`,
	controls: `${K}-controls`,
	ranges: `${K}-ranges`,
	fields: `${K}-fields`,
	swatch: `${K}-swatch`
}, De = (e, t) => `color-mix(in srgb, ${e} ${t}%, transparent)`;
function Oe(e) {
	return `
:where(.${q.panel} > :not(:last-child)) { margin-block: 0 0.5rem; }
:where(.${q.head}) { display: flex; align-items: center; justify-content: space-between; }
:where(.${q.hint}) { font-size: 10px; color: ${e.textMuted}; }
:where(.${q.list} > :not(:last-child)) { margin-block: 0 0.125rem; }
:where(.${q.row}) { display: flex; cursor: pointer; align-items: center; gap: 0.375rem; border-radius: 0.25rem; padding: 0.25rem 0.375rem; font-size: 11px; color: ${e.textSecondary}; }
:where(.${q.row}:hover) { background-color: ${e.surface2}; }
:where(.${q.row}.${q.on}) { background-color: ${e.rowSelected}; color: ${e.textPrimary}; }
:where(.${q.kinds}) { display: inline-flex; flex-shrink: 0; gap: 0.25em; color: ${e.textMuted}; }
:where(.${q.glyph}) { display: inline-block; width: 1.2em; text-align: center; }
:where(.${q.name}) { flex: 1 1 0%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.${q.remove}:hover { color: ${e.labelRed}; }
:where(.${q.editor}) { border-top: 1px solid ${e.borderSubtle}; padding-top: 0.5rem; }
:where(.${q.editor} > :not(:last-child)) { margin-block: 0 0.5rem; }
:where(.${q.section} > :not(:last-child)) { margin-block: 0 0.375rem; }
:where(.${q.mode}) { font-weight: 700; }
.${q.mode}.${q.add} { color: ${e.labelGreen}; }
.${q.mode}.${q.subtract} { color: ${e.labelYellow}; }
.${q.mode}.${q.intersect} { color: ${e.labelBlue}; }
:where(.${q.icon}) { width: 0.75rem; flex-shrink: 0; text-align: center; color: ${e.textMuted}; }
:where(.${q.note}) { display: flex; align-items: center; justify-content: space-between; }
:where(.${q.noteText}) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; color: ${e.textMuted}; }
:where(.${q.dim}) { opacity: 0.7; }
:where(.${q.panels}) { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem; }
:where(.${q.controls}) { border-radius: 0.25rem; background-color: ${De(e.surface2, 40)}; padding: 0.375rem; }
:where(.${q.ranges}) { border-radius: 0.25rem; background-color: ${De(e.surface2, 40)}; padding: 0.375rem; }
:where(.${q.fields}) { display: flex; flex-wrap: wrap; column-gap: 0.5rem; row-gap: 0.25rem; }
:where(.${q.swatch}) { height: 0.625rem; width: 0.625rem; border-radius: 0.125rem; }
html.sl-larger-text .${q.hint}, html.sl-larger-text .${q.noteText} { font-size: 12px !important; }
html.sl-larger-text .${q.row} { font-size: 13px !important; line-height: 1.45 !important; }
`;
}
//#endregion
//#region src/MasksPanel.tsx
var ke = [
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
], Ae = [{
	kind: "lumRange",
	label: "Luminance Range"
}, {
	kind: "colorRange",
	label: "Colour Range"
}], je = {
	radial: "◯",
	linear: "▤",
	brush: "✎",
	lumRange: "◐",
	colorRange: "⬤"
}, Me = {
	radial: "Radial",
	linear: "Linear",
	brush: "Brush",
	lumRange: "Luminance",
	colorRange: "Colour"
}, Ne = "✧", Pe = "(not installed)", Fe = (e) => e.kind === "extension" ? e.extension?.type ?? e.kind : e.kind, Ie = (e) => e in je, J = (e, t) => e.find((e) => e.type === t), Le = (e, t) => Ie(e) ? je[e] : J(t, e)?.icon ?? Ne, Re = (e, t, n, r) => Ie(e) ? r(Me[e]) : J(t, e)?.label ?? (n ? r(Pe) : e.slice(e.lastIndexOf(".") + 1)), ze = {
	add: "+",
	subtract: "−",
	intersect: "∩"
}, Be = {
	add: q.add,
	subtract: q.subtract,
	intersect: q.intersect
}, Ve = {
	add: "Add (union) — click to cycle",
	subtract: "Subtract (carve) — click to cycle",
	intersect: "Intersect (confine) — click to cycle"
}, He = {
	add: {
		radial: "Drag on the photo to add a radial",
		linear: "Drag on the photo to add a linear"
	},
	subtract: {
		radial: "Drag on the photo to subtract a radial",
		linear: "Drag on the photo to subtract a linear"
	}
}, Ue = {
	add: "Drag on the photo to add",
	subtract: "Drag on the photo to subtract"
}, We = (e) => e ? ` ${q.on}` : "", Ge = [{
	value: "coverage",
	label: "Coverage"
}, {
	value: "adjust",
	label: "Adjust"
}];
function Ke({ def: n, onRemove: r }) {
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
function qe() {
	let { Panel: n, Slider: r, MaskScope: i, ContextMenu: o } = t.components, { Button: s, Card: c, List: l, ListRow: u, SegmentedControl: d, Section: f } = t.ui, p = t.develop.labels.updateProcessing, { BrushControls: m } = t.develop, h = t.stores.useDevelopStore, g = h((e) => e.params.masks), _ = h((e) => e.commitEdit), v = h((e) => e.updateMask), y = h((e) => e.updateMaskAdj), b = h((e) => e.seedMaskPanelValues), x = h((e) => e.clearMaskPanelValues), S = t.develop.useOlderProcessing(), ee = h((e) => (e.params.processVersion ?? 1) < 2), C = se(), T = H(), E = t.develop.useMaskPanels(), te = t.develop.useCanvasToolHeld(), O = ne(), { activeTool: k, maskToolType: j, maskCompMode: M, selectedMaskId: N, selectedComponentId: P, maskTab: F } = O, I = t.i18n.useT(), L = k === "mask";
	e.useEffect(() => {
		te || (L && w({ activeTool: "none" }), D());
	}, [L, te]);
	let re = g.length >= 16, z = g.find((e) => e.id === N) ?? null, V = z?.components.find((e) => e.id === P) ?? null, [U, fe] = e.useState(null), pe = (e, t) => w({
		maskToolType: e,
		maskCompMode: t,
		maskAddTarget: z ? "current" : "new",
		activeTool: "mask",
		maskColorPicking: !1
	}), me = (e) => w({
		selectedMaskId: null,
		maskToolType: e,
		maskCompMode: "add",
		maskAddTarget: "new",
		activeTool: "mask",
		maskColorPicking: !1
	}), W = () => w({
		activeTool: "none",
		maskColorPicking: !1
	}), he = (e, t, n) => {
		W(), le(t, {
			type: e.type,
			values: e.create()
		}, e.label, "add") && _(n);
	}, ge = (e) => {
		w({ maskTab: "coverage" });
		let t = J(C, e);
		e === "lumRange" || e === "colorRange" ? (w({ selectedMaskId: null }), W(), oe(e), _("New Mask")) : t && B(t) ? (w({ selectedMaskId: null }), he(t, "new", "New Mask")) : me(e);
	}, _e = (e) => {
		let t = J(C, e);
		e === "lumRange" || e === "colorRange" ? (W(), oe(e), _("Add Component")) : t && B(t) ? he(t, z?.id ?? "new", "Add Component") : (w({ selectedComponentId: null }), pe(e, "add"));
	}, ve = (e) => (t) => {
		let n = t.currentTarget.getBoundingClientRect();
		fe({
			pick: e,
			x: n.left,
			y: n.bottom
		});
	}, ye = ee ? I("Needs the current processing: use {label} on this photo first", { label: p }) : ce(g) >= 4 ? I("A photo holds at most {max} of these", { max: 4 }) : void 0, be = L ? J(C, j) : void 0, xe = M === "subtract" ? "subtract" : "add", Se = I(j === "brush" ? xe === "subtract" ? "Paint to subtract" : "Paint to add" : j === "colorRange" ? "Click the photo to pick the target colour" : be ? "Click the photo to place a point" : He[xe][j] ?? Ue[xe]), Ce = (e) => S && e.extensionParams, we = z ? E.filter((e) => z.panels.includes(e.id)) : [], G = z ? z.panels.filter((e) => !E.some((t) => t.id === e)) : [], Te = () => {
		if (z) {
			y(z.id, a());
			for (let e of we) b(z.id, e.owns);
			_("Mask Reset", { detail: "All settings" });
		}
	}, Ee = (e) => {
		z && (b(z.id, e.owns), v(z.id, { panels: [...z.panels, e.id] }), _("Add Mask Panel"));
	}, K = (e) => {
		if (!z) return;
		let t = E.find((t) => t.id === e);
		t && x(z.id, t.owns), v(z.id, { panels: z.panels.filter((t) => t !== e) }), _("Remove Mask Panel");
	}, De = z ? E.filter((e) => !z.panels.includes(e.id)) : [], Oe = (e, t) => {
		w({
			selectedMaskId: e.id,
			selectedComponentId: t.id
		});
		let n = t.extension ? J(C, t.extension.type) : void 0, r = t.kind === "radial" || t.kind === "linear" || t.kind === "brush" ? t.kind : n && !B(n) ? n.type : null;
		r && w({
			maskToolType: r,
			maskCompMode: t.mode === "subtract" ? "subtract" : "add",
			maskAddTarget: "current",
			activeTool: "mask"
		});
	}, ke = (e) => {
		let t = [];
		for (let n of e.components) t.includes(Fe(n)) || t.push(Fe(n));
		return t;
	}, Ae = () => w({
		selectedMaskId: null,
		selectedComponentId: null,
		hoveredMaskId: null
	});
	return /* @__PURE__ */ e.createElement(n, {
		id: "Masking",
		title: I("Masking"),
		defaultOpen: !0
	}, /* @__PURE__ */ e.createElement("div", {
		className: q.panel,
		onClick: (e) => {
			e.target === e.currentTarget && Ae();
		}
	}, /* @__PURE__ */ e.createElement(s, {
		full: !0,
		onClick: ve(ge),
		disabled: re,
		title: re ? I("Mask limit reached ({max})", { max: 16 }) : void 0
	}, `+ ${I("Create Mask")} ▾`), U && /* @__PURE__ */ e.createElement(o, {
		x: U.x,
		y: U.y,
		items: Je(U.pick, C, ye, I),
		onClose: () => fe(null)
	}), /* @__PURE__ */ e.createElement("div", { className: q.head }, /* @__PURE__ */ e.createElement("span", { className: q.hint }, be ? be.label : I("{count}/{max} masks", {
		count: g.length,
		max: 16
	})), L && /* @__PURE__ */ e.createElement(s, {
		size: "sm",
		onClick: A,
		title: Se
	}, I("Done"))), L && j === "brush" && /* @__PURE__ */ e.createElement(m, {
		settings: {
			size: O.brushSize,
			feather: O.brushFeather,
			opacity: O.brushOpacity,
			flow: O.brushFlow
		},
		onChange: (e) => w({
			brushSize: e.size,
			brushFeather: e.feather,
			brushOpacity: e.opacity,
			brushFlow: e.flow
		}),
		onPreview: (e) => w({ brushPreview: e }),
		erase: O.brushErase,
		onEraseChange: (e) => w({ brushErase: e })
	}), g.length > 0 && /* @__PURE__ */ e.createElement(l, {
		ariaLabel: I("Masks"),
		onBackgroundClick: Ae
	}, g.map((t) => {
		let n = t.visible !== !1;
		return /* @__PURE__ */ e.createElement(u, {
			key: t.id,
			label: t.name,
			leading: /* @__PURE__ */ e.createElement("span", { className: q.kinds }, ke(t).map((t) => /* @__PURE__ */ e.createElement("span", {
				key: t,
				className: q.glyph
			}, Le(t, C)))),
			detail: `(${t.components.length})`,
			selected: t.id === N,
			dimmed: !n,
			visible: n,
			onToggleVisible: () => {
				v(t.id, { visible: !n }), _("Mask Visibility");
			},
			onClick: () => w({
				selectedMaskId: t.id,
				selectedComponentId: t.components[0]?.id ?? null,
				maskTab: "coverage"
			}),
			onMouseEnter: () => w({ hoveredMaskId: t.id }),
			onMouseLeave: () => w({ hoveredMaskId: null }),
			onRename: (e) => {
				ue(t.id, e), _("Rename Mask");
			},
			actions: [{
				label: I("Invert whole mask"),
				icon: "⊘",
				pressed: t.invert === !0,
				onClick: () => {
					v(t.id, { invert: !t.invert }), _("Mask Invert");
				}
			}],
			onRemove: () => {
				de(t.id), _("Delete Mask");
			},
			removeLabel: I("Delete {name}", { name: t.name })
		});
	})), z && /* @__PURE__ */ e.createElement("div", { className: q.editor }, /* @__PURE__ */ e.createElement(d, {
		size: "sm",
		value: F,
		onChange: (e) => w({ maskTab: e === "adjust" ? "adjust" : "coverage" }),
		options: Ge.map((e) => ({
			...e,
			label: I(e.label)
		}))
	}), F === "coverage" ? /* @__PURE__ */ e.createElement("div", { className: q.section }, /* @__PURE__ */ e.createElement("div", { className: q.list }, z.components.map((t) => /* @__PURE__ */ e.createElement("div", {
		key: t.id,
		onClick: () => Oe(z, t),
		className: q.row + We(t.id === P)
	}, /* @__PURE__ */ e.createElement(s, {
		variant: "ghost",
		size: "icon",
		onClick: (e) => {
			e.stopPropagation(), ae(z.id, t.id), _("Component Mode");
		},
		title: I(Ve[t.mode]),
		className: `${q.mode} ${Be[t.mode]}`
	}, ze[t.mode]), /* @__PURE__ */ e.createElement("span", { className: q.icon }, Le(Fe(t), C)), /* @__PURE__ */ e.createElement("span", {
		className: q.name,
		title: t.kind === "extension" && !J(C, Fe(t)) ? Fe(t) : void 0
	}, Re(Fe(t), C, T, I)), /* @__PURE__ */ e.createElement(s, {
		variant: "ghost",
		size: "icon",
		active: t.invert,
		onClick: (e) => {
			e.stopPropagation(), R(z.id, t.id, { invert: !t.invert }), _("Component Invert");
		},
		title: I("Invert this component"),
		"aria-label": I("Invert this component")
	}, "⊘"), /* @__PURE__ */ e.createElement(s, {
		variant: "ghost",
		size: "icon",
		onClick: (e) => {
			e.stopPropagation(), ie(z.id, t.id), _("Delete Component");
		},
		title: I("Delete component"),
		"aria-label": I("Delete component"),
		className: q.remove
	}, "×")))), /* @__PURE__ */ e.createElement(s, {
		size: "sm",
		full: !0,
		onClick: ve(_e)
	}, `+ ${I("Add Component")} ▾`), V && /* @__PURE__ */ e.createElement(Qe, {
		key: V.id,
		maskId: z.id,
		comp: V
	})) : /* @__PURE__ */ e.createElement("div", { className: q.section }, /* @__PURE__ */ e.createElement(f, {
		title: I("Amount"),
		right: /* @__PURE__ */ e.createElement(s, {
			variant: "ghost",
			size: "sm",
			onClick: Te,
			title: I("Reset this mask's adjustments")
		}, I("Reset"))
	}, /* @__PURE__ */ e.createElement(r, {
		label: I("Opacity"),
		value: z.opacity,
		min: 0,
		max: 100,
		step: 1,
		defaultValue: 100,
		onChange: (e) => v(z.id, { opacity: e }),
		onCommit: () => void _("Mask Amount")
	})), /* @__PURE__ */ e.createElement(i, {
		key: z.id,
		maskId: z.id
	}, we.filter((e) => !Ce(e)).map((t) => /* @__PURE__ */ e.createElement(Ke, {
		key: t.id,
		def: t,
		onRemove: () => K(t.id)
	}))), we.filter(Ce).map((t) => /* @__PURE__ */ e.createElement(c, { key: t.id }, /* @__PURE__ */ e.createElement("div", { className: q.note }, /* @__PURE__ */ e.createElement("span", { className: q.noteText }, t.title, " ", /* @__PURE__ */ e.createElement("span", { className: q.dim }, I("(needs {label})", { label: p }))), /* @__PURE__ */ e.createElement(s, {
		variant: "ghost",
		size: "icon",
		onClick: () => K(t.id),
		title: I("Remove {name} (resets its values)", { name: t.title }),
		"aria-label": I("Remove {name}", { name: t.title }),
		className: q.remove
	}, "×")))), G.map((t) => /* @__PURE__ */ e.createElement(c, { key: t }, /* @__PURE__ */ e.createElement("div", { className: q.note }, /* @__PURE__ */ e.createElement("span", { className: q.noteText }, t, " ", /* @__PURE__ */ e.createElement("span", { className: q.dim }, I(Pe))), /* @__PURE__ */ e.createElement(s, {
		variant: "ghost",
		size: "icon",
		onClick: () => K(t),
		title: I("Remove {name}", { name: t }),
		"aria-label": I("Remove {name}", { name: t }),
		className: q.remove
	}, "×")))), De.length > 0 && /* @__PURE__ */ e.createElement("div", { className: q.panels }, /* @__PURE__ */ e.createElement("span", { className: q.hint }, I("Adjust:")), De.map((t) => /* @__PURE__ */ e.createElement(s, {
		key: t.id,
		size: "sm",
		onClick: () => Ee(t),
		disabled: Ce(t),
		title: Ce(t) ? I("{name} in a mask needs the current processing: use {label} on this photo first", {
			name: t.title,
			label: p
		}) : void 0
	}, "+ ", t.title)))))));
}
function Je(e, t, n, r) {
	return [
		...ke.map((t) => ({
			label: r(t.label),
			icon: je[t.type],
			onClick: () => e(t.type)
		})),
		"separator",
		...Ae.map((t) => ({
			label: r(t.label),
			icon: je[t.kind],
			onClick: () => e(t.kind)
		})),
		...t.length === 0 ? [] : ["separator", ...t.map((t) => ({
			label: t.label,
			icon: t.icon ?? Ne,
			onClick: () => e(t.type),
			disabled: n !== void 0,
			title: n
		}))]
	];
}
var Ye = null;
function Xe() {
	if (Ye) return Ye;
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
	return Ye = t, t;
}
function Ze({ maskId: n, comp: r, kind: i }) {
	let a = t.stores.useDevelopStore((e) => e.commitEdit), o = i.Controls;
	if (!o || !r.extension) return null;
	let s = Xe(), { Stack: c } = t.ui;
	return /* @__PURE__ */ e.createElement("div", { className: q.controls }, /* @__PURE__ */ e.createElement(c, { gap: 4 }, /* @__PURE__ */ e.createElement(s, { label: i.label }, /* @__PURE__ */ e.createElement(o, {
		values: r.extension.values,
		setValues: (e) => U(n, r.id, e),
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
function Qe({ maskId: n, comp: r }) {
	let { Slider: i, PickerIcon: a } = t.components, { Button: o, Row: s, Section: c, Stack: l } = t.ui, u = t.stores.useDevelopStore((e) => e.commitEdit), { maskColorPicking: d } = ne(), f = se(), p = t.accessibility.useKeyboardCanvasEditing(), m = () => void u("Mask Geometry"), h = t.i18n.useT();
	if (r.kind === "extension" && r.extension) {
		let t = J(f, r.extension.type);
		return t ? /* @__PURE__ */ e.createElement(Ze, {
			maskId: n,
			comp: r,
			kind: t
		}) : null;
	}
	if (r.kind === "radial" && r.radial) {
		let t = r.radial, a = (e) => R(n, r.id, { radial: {
			...t,
			...e
		} });
		return /* @__PURE__ */ e.createElement("div", { className: q.controls }, /* @__PURE__ */ e.createElement(l, { gap: 8 }, p && /* @__PURE__ */ e.createElement(c, { title: h("Geometry") }, /* @__PURE__ */ e.createElement("div", { className: q.fields }, /* @__PURE__ */ e.createElement(X, {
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
	if (r.kind === "linear" && r.linear) {
		if (!p) return null;
		let t = r.linear, i = (e) => R(n, r.id, { linear: {
			...t,
			...e
		} });
		return /* @__PURE__ */ e.createElement("div", { className: q.controls }, /* @__PURE__ */ e.createElement(c, { title: h("Geometry") }, /* @__PURE__ */ e.createElement("div", { className: q.fields }, /* @__PURE__ */ e.createElement(X, {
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
		let t = r.lumRange, a = (e) => R(n, r.id, { lumRange: {
			...t,
			...e
		} }), o = () => void u("Lum Range");
		return /* @__PURE__ */ e.createElement("div", { className: q.ranges }, /* @__PURE__ */ e.createElement(c, { title: h("Luminance range") }, /* @__PURE__ */ e.createElement(l, { gap: 2 }, /* @__PURE__ */ e.createElement(i, {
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
		let t = r.colorRange, f = (e) => R(n, r.id, { colorRange: {
			...t,
			...e
		} }), p = () => void u("Colour Range"), m = (e) => Math.round((e <= .0031308 ? e * 12.92 : 1.055 * e ** (1 / 2.4) - .055) * 255), g = `rgb(${m(t.r)}, ${m(t.g)}, ${m(t.b)})`;
		return /* @__PURE__ */ e.createElement("div", { className: q.ranges }, /* @__PURE__ */ e.createElement(c, {
			title: h("Colour range"),
			right: /* @__PURE__ */ e.createElement(o, {
				size: "sm",
				active: d,
				"aria-pressed": d,
				onClick: () => w(d ? {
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
				className: q.swatch,
				style: { backgroundColor: g }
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
function $e(e) {
	let t = [...e].sort((e, t) => e.x - t.x), n = t.length;
	if (n === 0) return (e) => e;
	if (n === 1) return () => nt(t[0].y);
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
		if (e <= r[0]) return nt(i[0]);
		if (e >= r[n - 1]) return nt(i[n - 1]);
		let t = 0;
		for (; t < n - 1 && e > r[t + 1];) t++;
		let a = r[t + 1] - r[t], s = (e - r[t]) / a, c = s * s, l = c * s, u = 2 * l - 3 * c + 1, d = l - 2 * c + s, f = -2 * l + 3 * c, p = l - c;
		return nt(u * i[t] + d * a * o[t] + f * i[t + 1] + p * a * o[t + 1]);
	};
}
function et(e, t, n = 0) {
	let r = $e(e.rgb), i = $e(e.red), a = $e(e.green), o = $e(e.blue);
	for (let e = 0; e < 256; e++) {
		let s = r(e / 255), c = n + e * 4;
		t[c] = Math.round(i(s) * 255), t[c + 1] = Math.round(a(s) * 255), t[c + 2] = Math.round(o(s) * 255), t[c + 3] = 255;
	}
	return t;
}
function tt(e) {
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
function nt(e) {
	return e < 0 ? 0 : e > 1 ? 1 : e;
}
//#endregion
//#region src/stages.ts
var rt = "safelight.masks.coverage", it = "// Coverage of one component (0..1), before add/subtract combine. px is the\n// current pixel's working (scene-linear) colour and pxL its luma — used by the\n// parametric range masks (luminance / colour).\nfloat compCoverage(int i, vec2 uv, vec3 px, float pxL) {\n  int type = uCompType[i];\n  vec4 gA = uCompGeoA[i];\n  vec4 gB = uCompGeoB[i];\n  float m = 0.0;\n  if (type == 0) {\n    // Linear gradient: ramp 0->1 projected onto the drag direction.\n    vec2 p0 = gA.xy;\n    vec2 p1 = gA.zw;\n    vec2 dir = p1 - p0;\n    float len2 = max(dot(dir, dir), 1e-6);\n    m = clamp(dot(uv - p0, dir) / len2, 0.0, 1.0);\n  } else if (type == 1) {\n    // Radial: 1 inside, feathered to 0 at the edge, in screen-proportional space.\n    vec2 ctr = gA.xy;\n    vec2 rad = max(gA.zw, vec2(1e-4));\n    float feather = gB.x;\n    float ang = gB.y;\n    vec2 q = vec2((uv.x - ctr.x) * uImageAspect, uv.y - ctr.y);\n    float ca = cos(ang);\n    float sa = sin(ang);\n    vec2 qr = vec2(ca * q.x + sa * q.y, -sa * q.x + ca * q.y);\n    vec2 radS = vec2(rad.x * uImageAspect, rad.y);\n    float d = length(qr / radS);\n    m = 1.0 - smoothstep(1.0 - feather, 1.0, d);\n  } else if (type == 3) {\n    // Luminance range: 1 inside [lo,hi], soft ramps of width loF/hiF at the ends.\n    float lo = gA.x;\n    float hi = gA.y;\n    float loF = max(gA.z, 1e-4);\n    float hiF = max(gA.w, 1e-4);\n    float lower = smoothstep(lo - loF, lo, pxL);\n    float upper = 1.0 - smoothstep(hi, hi + hiF, pxL);\n    m = lower * upper;\n  } else if (type == 4) {\n    // Colour range: closeness to a target colour, measured in hue + chroma.\n    vec3 tgt = gA.xyz;\n    float hueRange = max(gA.w, 1e-3);\n    float satRange = max(gB.x, 1e-3);\n    float smth = gB.y;\n    // Compare in a tone-normalized chroma space so exposure differences along\n    // the same hue don't break the match. Direction of the colour vector ~ hue,\n    // its length relative to luma ~ saturation.\n    float tL = max(luma(tgt), 1e-4);\n    vec3 pd = px - vec3(pxL);\n    vec3 td = tgt - vec3(tL);\n    float pLen = length(pd);\n    float tLen = length(td);\n    float hueDist = 1.0 - (dot(pd, td) / max(pLen * tLen, 1e-4)); // 0 = same hue\n    float satDist = abs(pLen / max(pxL, 1e-3) - tLen / tL);       // chroma mismatch\n    float hueM = 1.0 - smoothstep(hueRange, hueRange + smth + 1e-3, hueDist);\n    float satM = 1.0 - smoothstep(satRange, satRange + smth + 1e-3, satDist);\n    // Near-neutral target/pixel have no meaningful hue — fall back to chroma only.\n    float chromaW = smoothstep(0.01, 0.05, tLen);\n    m = mix(satM, hueM * satM, chromaW);\n  }", at = " else if (type == 5) {\n    int ch = uCompBrushCh[i];\n    vec4 r = textureLod(uMaskRasters, uv, 0.0);\n    m = ch < 0 || textureSize(uMaskRasters, 0).x < 2 ? 0.0 : (ch == 0 ? r.r : (ch == 1 ? r.g : (ch == 2 ? r.b : r.a)));\n  }", ot = " else {\n    // Brush: prebaked coverage from the atlas channel. ch < 0 marks a brush with\n    // no atlas slot (beyond the 4 the RGBA atlas holds) — it contributes nothing\n    // rather than borrowing channel 0's coverage.\n    vec4 cov = texture(uMaskTex, uv);\n    int ch = uCompBrushCh[i];\n    m = ch < 0 ? 0.0 : (ch == 0 ? cov.r : (ch == 1 ? cov.g : (ch == 2 ? cov.b : cov.a)));\n  }\n  if (uCompInvert[i] == 1) m = 1.0 - m;\n  return clamp(m, 0.0, 1.0);\n}", st = (e) => it + (e >= 3 ? at : "") + ot, ct = 4;
function lt(e) {
	let t = {}, n = 0;
	for (let r of e) for (let e of r.components) e.kind === "extension" && e.extension && (t[e.id] = n < ct ? n : -1, n++);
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
function ut(e) {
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
function dt(e, t) {
	return e >= 3 ? {
		type: 5,
		ch: t ?? -1
	} : {
		type: 2,
		ch: -1
	};
}
var ft = 0, pt = (e) => ({
	id: rt,
	name: "Masking",
	phase: "scene-linear",
	anchor: "masks",
	glsl: "",
	helpers: st(e),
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
		let o = lt(t), s = a.map(({ c: t }) => t.kind === "extension" ? dt(e, o[t.id]) : null), u = a.map(({ c: e }, t) => {
			let n = ut(e), r = s[t];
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
		let p = n.map((e, t) => !e.toneCurve || tt(e.toneCurve) ? 0 : (et(e.toneCurve, f, t * 256 * 4), 1)), m = (e) => $(n.flatMap((t) => e(t.adj)), 64);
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
				version: ++ft
			},
			...e === 1 ? {} : { uMaskHasDisplay: $(n.map((e) => +!!l(e.adj)), 16) }
		};
	}
}), mt = "core.masks", ht = "safelight.masks.styles", gt = 3, _t = [], vt = (e, t) => e.hoveredMaskId !== t.hoveredMaskId && Object.keys(t).every((n) => n === "hoveredMaskId" || e[n] === t[n]);
function yt(e) {
	n(e), O(), e.registerStylesheet({
		id: ht,
		css: Oe(e.ui.tokens)
	}), e.registerProcessingStage(pt(3)), e.registerPanel({
		id: mt,
		title: "Masking",
		component: qe,
		defaultDock: {
			module: "develop",
			direction: "left",
			order: 0,
			width: 240,
			height: 240
		},
		modules: ["develop"],
		onReset: () => {
			w({
				selectedMaskId: null,
				selectedComponentId: null,
				hoveredMaskId: null
			}), e.stores.useDevelopStore.getState().resetParams(["masks"], "Reset Masking");
		}
	});
	for (let e of _t) e();
	let t = e.stores.useDevelopStore;
	e.develop.setActionClaim(Te);
	let r = C(), i = () => {
		let t = C(), n = vt(r, t);
		r = t;
		let i = t.activeTool === "mask";
		i === E() || i && n || (te(i), e.develop.setCanvasTool(i ? Ee : null), i && e.develop.prewarmStages?.());
	}, a = null, o = () => {
		let n = C(), { masks: r } = t.getState().params, i = pe(r, n)?.maskId ?? null, o = fe(r, n.hoveredMaskId, n.selectedMaskId, n.maskTab, i);
		o !== a && (a = o, e.develop.showMaskCoverage(o));
	};
	_t = [
		k(i),
		k(o),
		t.subscribe(o),
		t.subscribe((e, t) => {
			e.photoId !== t.photoId && w({
				activeTool: "none",
				selectedMaskId: null,
				selectedComponentId: null,
				hoveredMaskId: null,
				maskColorPicking: !1
			});
		})
	];
}
function bt() {
	for (let e of _t) e();
	_t = [], O(), t.develop.setCanvasTool(null), t.develop.showMaskCoverage(null);
}
//#endregion
export { gt as LINE, mt as PANEL_ID, ht as STYLESHEET_ID, yt as activate, bt as deactivate };

//# sourceMappingURL=index.js.map