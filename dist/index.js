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
function re(e) {
	N().length >= 16 || (P([...N(), e]), w({
		selectedMaskId: e.id,
		selectedComponentId: e.components[e.components.length - 1]?.id ?? null,
		maskTab: "coverage"
	}));
}
function L(e, t) {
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
	let t = e === "lumRange" ? { lumRange: o() } : { colorRange: s() }, n = N().find((e) => e.id === S.selectedMaskId) ?? null;
	if (n) {
		let r = n.components.length > 0 ? "intersect" : "add";
		L(n.id, {
			id: M("comp"),
			kind: e,
			mode: r,
			invert: !1,
			...t
		});
	} else re({
		id: M("mask"),
		name: e === "lumRange" ? "Luminance" : "Colour",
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
			...t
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
	if (e !== "new") return L(e, o), {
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
	return re(s), {
		maskId: s.id,
		compId: o.id
	};
}
function ue(e, t, n) {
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
var de = (e, n) => t.stores.useDevelopStore.getState().updateMask(e, { name: n });
function fe(e) {
	P(N().filter((t) => t.id !== e)), w({
		selectedMaskId: S.selectedMaskId === e ? null : S.selectedMaskId,
		selectedComponentId: S.selectedMaskId === e ? null : S.selectedComponentId,
		hoveredMaskId: S.hoveredMaskId === e ? null : S.hoveredMaskId
	});
}
//#endregion
//#region src/viz.ts
function pe(e, t, n, r, i = null) {
	return t && e.some((e) => e.id === t) ? t : i && n === i ? null : n && r === "coverage" && e.some((e) => e.id === n) ? n : null;
}
function me(e, t) {
	if (t.activeTool !== "mask" || t.maskToolType !== "brush") return null;
	let n = e.find((e) => e.id === t.selectedMaskId), r = n?.components.find((e) => e.id === t.selectedComponentId);
	return !n || !r?.brush || r.mode !== "add" || r.invert || n.invert ? null : {
		maskId: n.id,
		dabs: r.brush.dabs
	};
}
//#endregion
//#region src/MaskCanvas.tsx
function he(e, t, n, r, i) {
	let a = d(n, r, i), o = (a.x - t.x) / t.width, s = (a.y - t.y) / t.height;
	return {
		x: e.x + o * e.w,
		y: e.y + s * e.h
	};
}
var U = 13, ge = .06, _e = Math.PI / 12, W = {
	add: "#4aa3ff",
	addDim: "rgba(255,255,255,0.5)",
	sub: "#ff7a4a",
	subDim: "rgba(255,150,90,0.5)"
};
function ve(e, t, n, r) {
	let i = (r, i) => he(e, t, n, r, i), a = (e, t, n, i) => ({
		x: n + e / r,
		y: i + t
	});
	return {
		toScreen: i,
		radialHandle: (e, t) => {
			if (t === "center") return i(e.cx, e.cy);
			let n = Math.cos(e.angle), o = Math.sin(e.angle), s = 0, c = 0;
			t === "e" ? s = e.rx * r : t === "w" ? s = -e.rx * r : c = t === "n" ? -e.ry : t === "s" ? e.ry : -(e.ry + ge);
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
function ye() {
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
function be(e, t, n) {
	let r = (t.x - e.x) * n, i = t.y - e.y, a = Math.hypot(r, i);
	if (a < 1e-6) return t;
	let o = Math.round(Math.atan2(i, r) / (Math.PI / 4)) * (Math.PI / 4);
	return {
		x: e.x + Math.cos(o) * a / n,
		y: e.y + Math.sin(o) * a
	};
}
function xe({ rect: n }) {
	let r = t.stores.useDevelopStore, o = r((e) => e.params.masks), c = r((e) => e.params.straighten), l = r((e) => e.params.transform), u = r((e) => e.params.crop), { region: f, imageAspect: p, rect: m } = t.develop.useDevelopOverlay(), h = ne(), g = se(), { activeTool: y, maskToolType: b, selectedMaskId: x, selectedComponentId: S, maskColorPicking: ee } = h, [T] = e.useState(ye), [E, te] = e.useState(null), D = e.useRef(null), O = e.useRef(null), k = e.useMemo(() => n, [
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
	]), { toScreen: P, radialHandle: F } = ve(k, A, j, p), ae = (e, t) => {
		let n = (e - k.x) / k.w, r = (t - k.y) / k.h;
		return d(N, A.x + n * A.width, A.y + r * A.height);
	}, oe = (e) => t.develop.framePoint(e.currentTarget, e.clientX, e.clientY), B = r.getState, V = o.find((e) => e.id === x) ?? null, H = V?.components.find((e) => e.id === S) ?? null;
	function ce(e, t) {
		let n = H;
		if (!n) return null;
		if (n.kind === "radial" && n.radial) {
			let r = F(n.radial, "rotate");
			if (Math.hypot(e - r.x, t - r.y) <= U) return "radial-rotate";
			for (let [r, i] of [
				["e", "radial-e"],
				["w", "radial-w"],
				["n", "radial-n"],
				["s", "radial-s"]
			]) {
				let a = F(n.radial, r);
				if (Math.hypot(e - a.x, t - a.y) <= U) return i;
			}
			let i = F(n.radial, "center");
			if (Math.hypot(e - i.x, t - i.y) <= U) return "radial-move";
		} else if (n.kind === "linear" && n.linear) {
			let r = P(n.linear.x0, n.linear.y0), i = P(n.linear.x1, n.linear.y1);
			if (Math.hypot(e - r.x, t - r.y) <= U) return "linear-p0";
			if (Math.hypot(e - i.x, t - i.y) <= U) return "linear-p1";
		}
		return null;
	}
	function ue(e) {
		let t = M("mask");
		return re({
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
	function de(e) {
		return e.maskAddTarget === "new" ? "new" : e.selectedMaskId && o.some((t) => t.id === e.selectedMaskId) ? e.selectedMaskId : "new";
	}
	async function fe(e, n, r, i) {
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
	function pe(e, t, n, r) {
		if (t.x < 0 || t.x > 1 || t.y < 0 || t.y > 1) return;
		let i = {
			u: t.x,
			v: t.y,
			alt: n.altKey,
			shift: n.shiftKey
		}, a = e.commitLabel ?? e.label, o = de(r);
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
	let he = (e) => {
		let t = C();
		if (e.button !== 0 || t.activeTool !== "mask") return;
		let { x: n, y: r } = oe(e);
		e.currentTarget.setPointerCapture(e.pointerId);
		let i = ae(n, r);
		if (t.maskColorPicking && V && H?.kind === "colorRange") {
			w({
				maskColorPicking: !1,
				activeTool: "none"
			}), fe(V.id, H.id, n, r);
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
			n && pe(n, i, e, t);
			return;
		}
		let s = t.maskCompMode;
		if (b === "brush") {
			let n = de(t), r, a, c = n === "new" ? null : o.find((e) => e.id === n), l = c?.components.find((e) => e.id === t.selectedComponentId) ?? null, u = l && l.kind === "brush" && l.mode === s ? l : null;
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
				n === "new" ? r = ue(e) : (r = n, L(r, e)), w({ maskAddTarget: "current" });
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
		let c = de(t), l = M("comp"), u = b === "radial" ? {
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
		c === "new" ? d = ue(u) : (d = c, L(d, u)), w({ maskAddTarget: "current" }), D.current = {
			kind: b === "radial" ? "create-radial" : "create-linear",
			maskId: d,
			compId: l,
			downSrc: i,
			fromCenter: e.altKey
		};
	}, ge = (e) => {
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
				let e = a ? be(r.downSrc, i, p) : i;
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
				a && (n = Math.round(n / _e) * _e), R(r.maskId, r.compId, { radial: {
					...o.radial,
					angle: n
				} });
				break;
			}
			case "linear-p0": {
				if (!o?.linear) break;
				let e = a ? be({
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
				let e = a ? be({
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
	}, W = () => {
		let e = D.current;
		if (D.current = null, !e) return;
		let t = I(e.maskId, e.compId);
		e.kind === "create-radial" && t?.radial && (t.radial.rx < .01 || t.radial.ry < .01) || e.kind === "create-linear" && t?.linear && Math.hypot(t.linear.x1 - t.linear.x0, t.linear.y1 - t.linear.y0) < .01 ? (ie(e.maskId, e.compId), w({
			selectedMaskId: null,
			selectedComponentId: null
		})) : B().commitEdit(e.commitLabel ?? "Mask");
	}, xe = Ce(), G = me(o, h), { BrushMaskTint: Se } = t.develop;
	return /* @__PURE__ */ e.createElement("div", {
		"data-mask-canvas": "",
		style: {
			position: "absolute",
			inset: 0,
			cursor: t.cursors.resolve(y === "mask" ? ee ? "pick" : "crosshair" : "default"),
			touchAction: "none"
		},
		onPointerDown: he,
		onPointerMove: ge,
		onPointerUp: W,
		onPointerLeave: () => T.set({ at: null })
	}, G && /* @__PURE__ */ e.createElement(Se, { dabs: G.dabs }), /* @__PURE__ */ e.createElement("svg", { style: {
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
function G({ masks: t, selectedMaskId: n, selectedComponentId: r, hovered: i, rect: a, crop: o, forward: s, imageAspect: c, kinds: l }) {
	let { toScreen: u, radialHandle: d, rotatedEllipsePath: f } = ve(a, o, s, c);
	return /* @__PURE__ */ e.createElement(e.Fragment, null, t.flatMap((t) => t.components.map((a) => {
		let o = a.id === r && t.id === n, s = a.mode === "subtract", c = o ? s ? W.sub : W.add : s ? W.subDim : W.addDim, p = s ? W.sub : W.add, m = t.id + ":" + a.id;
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
					stroke: t.subtract ? W.sub : W.add,
					strokeWidth: 1.8
				});
			}));
		}
		return null;
	})));
}
var Se = null, Ce = () => Se ??= e.memo(G);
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
function Te(e, n) {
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
var Ee = {
	wants: (e) => Te(e, !1),
	onAction: (e) => Te(e, !0)
}, De = {
	overlay: xe,
	zoomable: !0,
	onEscape: A,
	onAction: (e) => Te(e, !0),
	wants: (e) => Te(e, !1)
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
	invert: `${K}-invert`,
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
}, Oe = (e, t) => `color-mix(in srgb, ${e} ${t}%, transparent)`;
function ke(e) {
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
:where(.${q.invert}) { border-radius: 0.25rem; padding: 0 0.25rem; color: ${e.textMuted}; }
:where(.${q.invert}:hover) { color: ${e.textPrimary}; }
:where(.${q.invert}.${q.on}) { color: ${e.accent}; }
:where(.${q.remove}) { border-radius: 0.25rem; padding: 0 0.25rem; color: ${e.textMuted}; }
:where(.${q.remove}:hover) { color: ${e.labelRed}; }
:where(.${q.editor}) { border-top: 1px solid ${e.borderSubtle}; padding-top: 0.5rem; }
:where(.${q.editor} > :not(:last-child)) { margin-block: 0 0.5rem; }
:where(.${q.section} > :not(:last-child)) { margin-block: 0 0.375rem; }
:where(.${q.mode}) { width: 1rem; flex-shrink: 0; border-radius: 0.25rem; text-align: center; font-weight: 700; }
:where(.${q.mode}.${q.add}) { color: ${e.accent}; }
:where(.${q.mode}.${q.subtract}) { color: ${e.labelYellow}; }
:where(.${q.mode}.${q.intersect}) { color: ${e.labelBlue}; }
:where(.${q.icon}) { width: 0.75rem; flex-shrink: 0; text-align: center; color: ${e.textMuted}; }
:where(.${q.note}) { display: flex; align-items: center; justify-content: space-between; }
:where(.${q.noteText}) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; color: ${e.textMuted}; }
:where(.${q.dim}) { opacity: 0.7; }
:where(.${q.panels}) { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem; }
:where(.${q.controls}) { border-radius: 0.25rem; background-color: ${Oe(e.surface2, 40)}; padding: 0.375rem; }
:where(.${q.ranges}) { border-radius: 0.25rem; background-color: ${Oe(e.surface2, 40)}; padding: 0.375rem; }
:where(.${q.fields}) { display: flex; flex-wrap: wrap; column-gap: 0.5rem; row-gap: 0.25rem; }
:where(.${q.swatch}) { height: 0.625rem; width: 0.625rem; border-radius: 0.125rem; }
html.sl-larger-text .${q.hint}, html.sl-larger-text .${q.noteText} { font-size: 12px !important; }
html.sl-larger-text .${q.row} { font-size: 13px !important; line-height: 1.45 !important; }
`;
}
//#endregion
//#region src/MasksPanel.tsx
var Ae = [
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
], je = [{
	kind: "lumRange",
	label: "Luminance Range"
}, {
	kind: "colorRange",
	label: "Colour Range"
}], Me = {
	radial: "◯",
	linear: "▤",
	brush: "✎",
	lumRange: "◐",
	colorRange: "⬤"
}, Ne = {
	radial: "Radial",
	linear: "Linear",
	brush: "Brush",
	lumRange: "Luminance",
	colorRange: "Colour"
}, Pe = "✧", Fe = "(not installed)", Ie = (e) => e.kind === "extension" ? e.extension?.type ?? e.kind : e.kind, Le = (e) => e in Me, J = (e, t) => e.find((e) => e.type === t), Re = (e, t) => Le(e) ? Me[e] : J(t, e)?.icon ?? Pe, ze = (e, t, n) => Le(e) ? Ne[e] : J(t, e)?.label ?? (n ? Fe : e.slice(e.lastIndexOf(".") + 1)), Be = {
	add: "+",
	subtract: "−",
	intersect: "∩"
}, Ve = {
	add: q.add,
	subtract: q.subtract,
	intersect: q.intersect
}, He = {
	add: "Add (union) — click to cycle",
	subtract: "Subtract (carve) — click to cycle",
	intersect: "Intersect (confine) — click to cycle"
}, Ue = (e) => e ? ` ${q.on}` : "", We = [{
	value: "coverage",
	label: "Coverage"
}, {
	value: "adjust",
	label: "Adjust"
}];
function Ge({ def: n, onRemove: r }) {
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
function Ke() {
	let { Panel: n, Slider: r, MaskScope: i, ContextMenu: o } = t.components, { Button: s, Card: c, List: l, ListRow: u, SegmentedControl: d, Section: f } = t.ui, p = t.develop.labels.updateProcessing, { BrushControls: m } = t.develop, h = t.stores.useDevelopStore, g = h((e) => e.params.masks), _ = h((e) => e.commitEdit), v = h((e) => e.updateMask), y = h((e) => e.updateMaskAdj), b = h((e) => e.seedMaskPanelValues), x = h((e) => e.clearMaskPanelValues), S = t.develop.useOlderProcessing(), ee = h((e) => (e.params.processVersion ?? 1) < 2), C = se(), T = H(), E = t.develop.useMaskPanels(), te = t.develop.useCanvasToolHeld(), O = ne(), { activeTool: k, maskToolType: j, maskCompMode: M, selectedMaskId: N, selectedComponentId: P, maskTab: F } = O, I = k === "mask";
	e.useEffect(() => {
		te || (I && w({ activeTool: "none" }), D());
	}, [I, te]);
	let re = g.length >= 16, L = g.find((e) => e.id === N) ?? null, z = L?.components.find((e) => e.id === P) ?? null, [V, ue] = e.useState(null), pe = (e, t) => w({
		maskToolType: e,
		maskCompMode: t,
		maskAddTarget: L ? "current" : "new",
		activeTool: "mask",
		maskColorPicking: !1
	}), me = (e) => w({
		selectedMaskId: null,
		maskToolType: e,
		maskCompMode: "add",
		maskAddTarget: "new",
		activeTool: "mask",
		maskColorPicking: !1
	}), he = () => w({
		activeTool: "none",
		maskColorPicking: !1
	}), U = (e, t, n) => {
		he(), le(t, {
			type: e.type,
			values: e.create()
		}, e.label, "add") && _(n);
	}, ge = (e) => {
		w({ maskTab: "coverage" });
		let t = J(C, e);
		e === "lumRange" || e === "colorRange" ? (w({ selectedMaskId: null }), he(), oe(e), _("New Mask")) : t && B(t) ? (w({ selectedMaskId: null }), U(t, "new", "New Mask")) : me(e);
	}, _e = (e) => {
		let t = J(C, e);
		e === "lumRange" || e === "colorRange" ? (he(), oe(e), _("Add Component")) : t && B(t) ? U(t, L?.id ?? "new", "Add Component") : (w({ selectedComponentId: null }), pe(e, "add"));
	}, W = (e) => (t) => {
		let n = t.currentTarget.getBoundingClientRect();
		ue({
			pick: e,
			x: n.left,
			y: n.bottom
		});
	}, ve = ee ? `Needs the current processing: use ${p} on this photo first` : ce(g) >= 4 ? "A photo holds at most 4 of these" : void 0, ye = I ? J(C, j) : void 0, be = M === "subtract" ? "subtract" : "add", xe = j === "brush" ? `Paint to ${be}` : j === "colorRange" ? "Click the photo to pick the target colour" : ye ? "Click the photo to place a point" : `Drag on the photo to ${be} a ${ze(j, C, T).toLowerCase()}`, G = (e) => S && e.extensionParams, Se = L ? E.filter((e) => L.panels.includes(e.id)) : [], Ce = L ? L.panels.filter((e) => !E.some((t) => t.id === e)) : [], we = () => {
		if (L) {
			y(L.id, a());
			for (let e of Se) b(L.id, e.owns);
			_("Mask Reset");
		}
	}, Te = (e) => {
		L && (b(L.id, e.owns), v(L.id, { panels: [...L.panels, e.id] }), _("Add Mask Panel"));
	}, Ee = (e) => {
		if (!L) return;
		let t = E.find((t) => t.id === e);
		t && x(L.id, t.owns), v(L.id, { panels: L.panels.filter((t) => t !== e) }), _("Remove Mask Panel");
	}, De = L ? E.filter((e) => !L.panels.includes(e.id)) : [], K = (e, t) => {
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
	}, Oe = (e) => {
		let t = [];
		for (let n of e.components) t.includes(Ie(n)) || t.push(Ie(n));
		return t;
	}, ke = () => w({
		selectedMaskId: null,
		selectedComponentId: null,
		hoveredMaskId: null
	});
	return /* @__PURE__ */ e.createElement(n, {
		title: "Masking",
		defaultOpen: !0
	}, /* @__PURE__ */ e.createElement("div", {
		className: q.panel,
		onClick: (e) => {
			e.target === e.currentTarget && ke();
		}
	}, /* @__PURE__ */ e.createElement(s, {
		full: !0,
		onClick: W(ge),
		disabled: re,
		title: re ? "Mask limit reached (16)" : void 0
	}, "+ Create Mask ▾"), V && /* @__PURE__ */ e.createElement(o, {
		x: V.x,
		y: V.y,
		items: qe(V.pick, C, ve),
		onClose: () => ue(null)
	}), /* @__PURE__ */ e.createElement("div", { className: q.head }, /* @__PURE__ */ e.createElement("span", { className: q.hint }, ye ? ye.label : `${g.length}/16 masks`), I && /* @__PURE__ */ e.createElement(s, {
		size: "sm",
		onClick: A,
		title: xe
	}, "Done")), I && j === "brush" && /* @__PURE__ */ e.createElement(m, {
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
		ariaLabel: "Masks",
		onBackgroundClick: ke
	}, g.map((t) => {
		let n = t.visible !== !1;
		return /* @__PURE__ */ e.createElement(u, {
			key: t.id,
			label: t.name,
			leading: /* @__PURE__ */ e.createElement("span", { className: q.kinds }, Oe(t).map((t) => /* @__PURE__ */ e.createElement("span", {
				key: t,
				className: q.glyph
			}, Re(t, C)))),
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
				de(t.id, e), _("Rename Mask");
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
				fe(t.id), _("Delete Mask");
			},
			removeLabel: `Delete ${t.name}`
		});
	})), L && /* @__PURE__ */ e.createElement("div", { className: q.editor }, /* @__PURE__ */ e.createElement(d, {
		size: "sm",
		value: F,
		onChange: (e) => w({ maskTab: e === "adjust" ? "adjust" : "coverage" }),
		options: We
	}), F === "coverage" ? /* @__PURE__ */ e.createElement("div", { className: q.section }, /* @__PURE__ */ e.createElement("div", { className: q.list }, L.components.map((t) => /* @__PURE__ */ e.createElement("div", {
		key: t.id,
		onClick: () => K(L, t),
		className: q.row + Ue(t.id === P)
	}, /* @__PURE__ */ e.createElement("button", {
		type: "button",
		onClick: (e) => {
			e.stopPropagation(), ae(L.id, t.id), _("Component Mode");
		},
		title: He[t.mode],
		className: `${q.mode} ${Ve[t.mode]}`
	}, Be[t.mode]), /* @__PURE__ */ e.createElement("span", { className: q.icon }, Re(Ie(t), C)), /* @__PURE__ */ e.createElement("span", {
		className: q.name,
		title: t.kind === "extension" && !J(C, Ie(t)) ? Ie(t) : void 0
	}, ze(Ie(t), C, T)), /* @__PURE__ */ e.createElement("button", {
		type: "button",
		onClick: (e) => {
			e.stopPropagation(), R(L.id, t.id, { invert: !t.invert }), _("Component Invert");
		},
		title: "Invert this component",
		"aria-label": "Invert this component",
		"aria-pressed": t.invert,
		className: q.invert + Ue(t.invert)
	}, "⊘"), /* @__PURE__ */ e.createElement("button", {
		type: "button",
		onClick: (e) => {
			e.stopPropagation(), ie(L.id, t.id), _("Delete Component");
		},
		title: "Delete component",
		"aria-label": "Delete component",
		className: q.remove
	}, "×")))), /* @__PURE__ */ e.createElement(s, {
		size: "sm",
		full: !0,
		onClick: W(_e)
	}, "+ Add Component ▾"), z && /* @__PURE__ */ e.createElement(Ze, {
		key: z.id,
		maskId: L.id,
		comp: z
	})) : /* @__PURE__ */ e.createElement("div", { className: q.section }, /* @__PURE__ */ e.createElement(f, {
		title: "Amount",
		right: /* @__PURE__ */ e.createElement(s, {
			variant: "ghost",
			size: "sm",
			onClick: we,
			title: "Reset this mask's adjustments"
		}, "Reset")
	}, /* @__PURE__ */ e.createElement(r, {
		label: "Opacity",
		value: L.opacity,
		min: 0,
		max: 100,
		step: 1,
		defaultValue: 100,
		onChange: (e) => v(L.id, { opacity: e }),
		onCommit: () => void _("Mask Amount")
	})), /* @__PURE__ */ e.createElement(i, {
		key: L.id,
		maskId: L.id
	}, Se.filter((e) => !G(e)).map((t) => /* @__PURE__ */ e.createElement(Ge, {
		key: t.id,
		def: t,
		onRemove: () => Ee(t.id)
	}))), Se.filter(G).map((t) => /* @__PURE__ */ e.createElement(c, { key: t.id }, /* @__PURE__ */ e.createElement("div", { className: q.note }, /* @__PURE__ */ e.createElement("span", { className: q.noteText }, t.title, " ", /* @__PURE__ */ e.createElement("span", { className: q.dim }, "(needs ", p, ")")), /* @__PURE__ */ e.createElement("button", {
		type: "button",
		onClick: () => Ee(t.id),
		title: `Remove ${t.title} (resets its values)`,
		className: q.remove
	}, "×")))), Ce.map((t) => /* @__PURE__ */ e.createElement(c, { key: t }, /* @__PURE__ */ e.createElement("div", { className: q.note }, /* @__PURE__ */ e.createElement("span", { className: q.noteText }, t, " ", /* @__PURE__ */ e.createElement("span", { className: q.dim }, "(not installed)")), /* @__PURE__ */ e.createElement("button", {
		type: "button",
		onClick: () => Ee(t),
		title: `Remove ${t}`,
		className: q.remove
	}, "×")))), De.length > 0 && /* @__PURE__ */ e.createElement("div", { className: q.panels }, /* @__PURE__ */ e.createElement("span", { className: q.hint }, "Adjust:"), De.map((t) => /* @__PURE__ */ e.createElement(s, {
		key: t.id,
		size: "sm",
		onClick: () => Te(t),
		disabled: G(t),
		title: G(t) ? `${t.title} in a mask needs the current processing: use ${p} on this photo first` : void 0
	}, "+ ", t.title)))))));
}
function qe(e, t, n) {
	return [
		...Ae.map((t) => ({
			label: t.label,
			icon: Me[t.type],
			onClick: () => e(t.type)
		})),
		"separator",
		...je.map((t) => ({
			label: t.label,
			icon: Me[t.kind],
			onClick: () => e(t.kind)
		})),
		...t.length === 0 ? [] : ["separator", ...t.map((t) => ({
			label: t.label,
			icon: t.icon ?? Pe,
			onClick: () => e(t.type),
			disabled: n !== void 0,
			title: n
		}))]
	];
}
var Je = null;
function Ye() {
	if (Je) return Je;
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
	return Je = t, t;
}
function Xe({ maskId: n, comp: r, kind: i }) {
	let a = t.stores.useDevelopStore((e) => e.commitEdit), o = i.Controls;
	if (!o || !r.extension) return null;
	let s = Ye(), { Stack: c } = t.ui;
	return /* @__PURE__ */ e.createElement("div", { className: q.controls }, /* @__PURE__ */ e.createElement(c, { gap: 4 }, /* @__PURE__ */ e.createElement(s, { label: i.label }, /* @__PURE__ */ e.createElement(o, {
		values: r.extension.values,
		setValues: (e) => ue(n, r.id, e),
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
function Ze({ maskId: n, comp: r }) {
	let { Slider: i, PickerIcon: a } = t.components, { Button: o, Row: s, Section: c, Stack: l } = t.ui, u = t.stores.useDevelopStore((e) => e.commitEdit), { maskColorPicking: d } = ne(), f = se(), p = t.accessibility.useKeyboardCanvasEditing(), m = () => void u("Mask Geometry");
	if (r.kind === "extension" && r.extension) {
		let t = J(f, r.extension.type);
		return t ? /* @__PURE__ */ e.createElement(Xe, {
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
		return /* @__PURE__ */ e.createElement("div", { className: q.controls }, /* @__PURE__ */ e.createElement(l, { gap: 8 }, p && /* @__PURE__ */ e.createElement(c, { title: "Geometry" }, /* @__PURE__ */ e.createElement("div", { className: q.fields }, /* @__PURE__ */ e.createElement(X, {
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
		let t = r.linear, i = (e) => R(n, r.id, { linear: {
			...t,
			...e
		} });
		return /* @__PURE__ */ e.createElement("div", { className: q.controls }, /* @__PURE__ */ e.createElement(c, { title: "Geometry" }, /* @__PURE__ */ e.createElement("div", { className: q.fields }, /* @__PURE__ */ e.createElement(X, {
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
		let t = r.lumRange, a = (e) => R(n, r.id, { lumRange: {
			...t,
			...e
		} }), o = () => void u("Lum Range");
		return /* @__PURE__ */ e.createElement("div", { className: q.ranges }, /* @__PURE__ */ e.createElement(c, { title: "Luminance range" }, /* @__PURE__ */ e.createElement(l, { gap: 2 }, /* @__PURE__ */ e.createElement(i, {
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
		let t = r.colorRange, f = (e) => R(n, r.id, { colorRange: {
			...t,
			...e
		} }), p = () => void u("Colour Range"), m = (e) => Math.round((e <= .0031308 ? e * 12.92 : 1.055 * e ** (1 / 2.4) - .055) * 255), h = `rgb(${m(t.r)}, ${m(t.g)}, ${m(t.b)})`;
		return /* @__PURE__ */ e.createElement("div", { className: q.ranges }, /* @__PURE__ */ e.createElement(c, {
			title: "Colour range",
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
				title: "Pick a target colour from the image"
			}, /* @__PURE__ */ e.createElement(s, {
				gap: 4,
				align: "center"
			}, /* @__PURE__ */ e.createElement(a, { size: 12 }), /* @__PURE__ */ e.createElement("span", {
				className: q.swatch,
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
//#endregion
//#region src/curve.ts
function Qe(e) {
	let t = [...e].sort((e, t) => e.x - t.x), n = t.length;
	if (n === 0) return (e) => e;
	if (n === 1) return () => tt(t[0].y);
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
		if (e <= r[0]) return tt(i[0]);
		if (e >= r[n - 1]) return tt(i[n - 1]);
		let t = 0;
		for (; t < n - 1 && e > r[t + 1];) t++;
		let a = r[t + 1] - r[t], s = (e - r[t]) / a, c = s * s, l = c * s, u = 2 * l - 3 * c + 1, d = l - 2 * c + s, f = -2 * l + 3 * c, p = l - c;
		return tt(u * i[t] + d * a * o[t] + f * i[t + 1] + p * a * o[t + 1]);
	};
}
function $e(e, t, n = 0) {
	let r = Qe(e.rgb), i = Qe(e.red), a = Qe(e.green), o = Qe(e.blue);
	for (let e = 0; e < 256; e++) {
		let s = r(e / 255), c = n + e * 4;
		t[c] = Math.round(i(s) * 255), t[c + 1] = Math.round(a(s) * 255), t[c + 2] = Math.round(o(s) * 255), t[c + 3] = 255;
	}
	return t;
}
function et(e) {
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
function tt(e) {
	return e < 0 ? 0 : e > 1 ? 1 : e;
}
//#endregion
//#region src/stages.ts
var nt = "safelight.masks.coverage", rt = "// Coverage of one component (0..1), before add/subtract combine. px is the\n// current pixel's working (scene-linear) colour and pxL its luma — used by the\n// parametric range masks (luminance / colour).\nfloat compCoverage(int i, vec2 uv, vec3 px, float pxL) {\n  int type = uCompType[i];\n  vec4 gA = uCompGeoA[i];\n  vec4 gB = uCompGeoB[i];\n  float m = 0.0;\n  if (type == 0) {\n    // Linear gradient: ramp 0->1 projected onto the drag direction.\n    vec2 p0 = gA.xy;\n    vec2 p1 = gA.zw;\n    vec2 dir = p1 - p0;\n    float len2 = max(dot(dir, dir), 1e-6);\n    m = clamp(dot(uv - p0, dir) / len2, 0.0, 1.0);\n  } else if (type == 1) {\n    // Radial: 1 inside, feathered to 0 at the edge, in screen-proportional space.\n    vec2 ctr = gA.xy;\n    vec2 rad = max(gA.zw, vec2(1e-4));\n    float feather = gB.x;\n    float ang = gB.y;\n    vec2 q = vec2((uv.x - ctr.x) * uImageAspect, uv.y - ctr.y);\n    float ca = cos(ang);\n    float sa = sin(ang);\n    vec2 qr = vec2(ca * q.x + sa * q.y, -sa * q.x + ca * q.y);\n    vec2 radS = vec2(rad.x * uImageAspect, rad.y);\n    float d = length(qr / radS);\n    m = 1.0 - smoothstep(1.0 - feather, 1.0, d);\n  } else if (type == 3) {\n    // Luminance range: 1 inside [lo,hi], soft ramps of width loF/hiF at the ends.\n    float lo = gA.x;\n    float hi = gA.y;\n    float loF = max(gA.z, 1e-4);\n    float hiF = max(gA.w, 1e-4);\n    float lower = smoothstep(lo - loF, lo, pxL);\n    float upper = 1.0 - smoothstep(hi, hi + hiF, pxL);\n    m = lower * upper;\n  } else if (type == 4) {\n    // Colour range: closeness to a target colour, measured in hue + chroma.\n    vec3 tgt = gA.xyz;\n    float hueRange = max(gA.w, 1e-3);\n    float satRange = max(gB.x, 1e-3);\n    float smth = gB.y;\n    // Compare in a tone-normalized chroma space so exposure differences along\n    // the same hue don't break the match. Direction of the colour vector ~ hue,\n    // its length relative to luma ~ saturation.\n    float tL = max(luma(tgt), 1e-4);\n    vec3 pd = px - vec3(pxL);\n    vec3 td = tgt - vec3(tL);\n    float pLen = length(pd);\n    float tLen = length(td);\n    float hueDist = 1.0 - (dot(pd, td) / max(pLen * tLen, 1e-4)); // 0 = same hue\n    float satDist = abs(pLen / max(pxL, 1e-3) - tLen / tL);       // chroma mismatch\n    float hueM = 1.0 - smoothstep(hueRange, hueRange + smth + 1e-3, hueDist);\n    float satM = 1.0 - smoothstep(satRange, satRange + smth + 1e-3, satDist);\n    // Near-neutral target/pixel have no meaningful hue — fall back to chroma only.\n    float chromaW = smoothstep(0.01, 0.05, tLen);\n    m = mix(satM, hueM * satM, chromaW);\n  }", it = " else if (type == 5) {\n    int ch = uCompBrushCh[i];\n    vec4 r = textureLod(uMaskRasters, uv, 0.0);\n    m = ch < 0 || textureSize(uMaskRasters, 0).x < 2 ? 0.0 : (ch == 0 ? r.r : (ch == 1 ? r.g : (ch == 2 ? r.b : r.a)));\n  }", at = " else {\n    // Brush: prebaked coverage from the atlas channel. ch < 0 marks a brush with\n    // no atlas slot (beyond the 4 the RGBA atlas holds) — it contributes nothing\n    // rather than borrowing channel 0's coverage.\n    vec4 cov = texture(uMaskTex, uv);\n    int ch = uCompBrushCh[i];\n    m = ch < 0 ? 0.0 : (ch == 0 ? cov.r : (ch == 1 ? cov.g : (ch == 2 ? cov.b : cov.a)));\n  }\n  if (uCompInvert[i] == 1) m = 1.0 - m;\n  return clamp(m, 0.0, 1.0);\n}", ot = (e) => rt + (e >= 3 ? it : "") + at, st = 4;
function ct(e) {
	let t = {}, n = 0;
	for (let r of e) for (let e of r.components) e.kind === "extension" && e.extension && (t[e.id] = n < st ? n : -1, n++);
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
function lt(e) {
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
function ut(e, t) {
	return e >= 3 ? {
		type: 5,
		ch: t ?? -1
	} : {
		type: 2,
		ch: -1
	};
}
var dt = 0, ft = (e) => ({
	id: nt,
	name: "Masking",
	phase: "scene-linear",
	anchor: "masks",
	glsl: "",
	helpers: ot(e),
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
		let o = ct(t), s = a.map(({ c: t }) => t.kind === "extension" ? ut(e, o[t.id]) : null), u = a.map(({ c: e }, t) => {
			let n = lt(e), r = s[t];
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
		let p = n.map((e, t) => !e.toneCurve || et(e.toneCurve) ? 0 : ($e(e.toneCurve, f, t * 256 * 4), 1)), m = (e) => $(n.flatMap((t) => e(t.adj)), 64);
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
				version: ++dt
			},
			...e === 1 ? {} : { uMaskHasDisplay: $(n.map((e) => +!!l(e.adj)), 16) }
		};
	}
}), pt = "core.masks", mt = "safelight.masks.styles", ht = 3, gt = [], _t = (e, t) => e.hoveredMaskId !== t.hoveredMaskId && Object.keys(t).every((n) => n === "hoveredMaskId" || e[n] === t[n]);
function vt(e) {
	n(e), O(), e.registerStylesheet({
		id: mt,
		css: ke(e.ui.tokens)
	}), e.registerProcessingStage(ft(3)), e.registerPanel({
		id: pt,
		title: "Masking",
		component: Ke,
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
	for (let e of gt) e();
	let t = e.stores.useDevelopStore;
	e.develop.setActionClaim(Ee);
	let r = C(), i = () => {
		let t = C(), n = _t(r, t);
		r = t;
		let i = t.activeTool === "mask";
		i === E() || i && n || (te(i), e.develop.setCanvasTool(i ? De : null), i && e.develop.prewarmStages?.());
	}, a = null, o = () => {
		let n = C(), { masks: r } = t.getState().params, i = me(r, n)?.maskId ?? null, o = pe(r, n.hoveredMaskId, n.selectedMaskId, n.maskTab, i);
		o !== a && (a = o, e.develop.showMaskCoverage(o));
	};
	gt = [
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
function yt() {
	for (let e of gt) e();
	gt = [], O(), t.develop.setCanvasTool(null), t.develop.showMaskCoverage(null);
}
//#endregion
export { ht as LINE, pt as PANEL_ID, mt as STYLESHEET_ID, vt as activate, yt as deactivate };

//# sourceMappingURL=index.js.map