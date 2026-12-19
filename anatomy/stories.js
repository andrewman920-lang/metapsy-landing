// src/story-state.ts
var e = "meta:stories:v1:", t = (e) => {
	let t = e;
	return !!t && Number.isSafeInteger(t.parts) && t.parts > 0 && t.parts <= 1e3 && Number.isSafeInteger(t.part) && t.part >= 1 && t.part <= t.parts && typeof t.finished == "boolean" && (t.continuous === void 0 || typeof t.continuous == "boolean");
};
function n(n) {
	try {
		let r = JSON.parse(localStorage.getItem(e + n) || "null");
		return t(r) ? r : null;
	} catch {
		return null;
	}
}
function r(r, i) {
	if (!t(i)) return;
	let a = n(r);
	if (!(a?.finished || a?.part === i.part && a.parts === i.parts && !i.finished)) try {
		localStorage.setItem(e + r, JSON.stringify(i));
	} catch {}
}
var i = new Intl.PluralRules("ru");
function a(e, t) {
	return e ? e + (i.select(e) === "one" ? " новая" : " новых") : t ? "Можно дочитать" : "Все прочитаны";
}
function o(e = document) {
	let t = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
	for (let i of e.querySelectorAll("a[data-story-id]")) {
		let e = i.dataset.storyId, a = n(e), o = a ? a.finished ? "read" : "reading" : "new", s = a ? a.finished ? "Прочитано" : a.continuous ? "Продолжить" : "Продолжить · " + a.part + " из " + a.parts : "Новая", c = !a || a.finished || a.part === 1 ? "" : (a.continuous ? "#p" : "#s") + a.part;
		i.dataset.state = o, i.setAttribute("href", i.getAttribute("href").split("#")[0] + c), i.setAttribute("aria-label", i.querySelector(".story-title").textContent + ". " + s);
		let l = i.querySelector(".story-status");
		l && (l.textContent = s);
		let u = a && !a.finished ? (a.part - .5) / a.parts : 1;
		i.style.setProperty("--story-turn", u + "turn"), o === "new" && t.add(e), o === "reading" && r.add(e);
	}
	let i = e.querySelector("[data-story-count]");
	i && (i.textContent = a(t.size, r.size));
}
function s() {
	let t = () => o();
	t(), window.addEventListener("pageshow", t), window.addEventListener("storage", (n) => {
		(n.key === null || n.key.startsWith(e)) && t();
	}), document.addEventListener("visibilitychange", () => {
		document.hidden || t();
	});
}
// src/story-reader.ts
function c(e) {
	let t = e.dataset.edition, n = document.querySelector("article"), i = Array.from(n.querySelectorAll(":scope > section[id^=\"s\"]")), a = !i.length, o = a ? Array.from(n.children) : i, s = o.at(-1), c = s instanceof HTMLDetailsElement ? s : null, l = c?.lastElementChild ?? s, u = document.querySelector(".story-meter"), d = e.dataset.previous, f = document.querySelector(".related a"), p = () => a || location.hash === "#text", m = () => Math.max(0, o.findIndex((e) => !e.hidden)), h = !a && i.some((e) => "#" + e.id === location.hash), g = () => !!document.querySelector("dialog[open]"), _ = "input,select,textarea,button,a,audio,video,canvas,summary,[contenteditable],dialog", v = -1, y = !1, b = 0;
	function x(e) {
		location.hash === "#" + o[e].id ? window.scrollTo(0, 0) : location.hash = o[e].id;
	}
	function S(e) {
		let t = m() + e;
		!p() && o[t] ? x(t) : location.assign(e > 0 ? f.href : d);
	}
	let C = i.map((e, t) => {
		let n = document.createElement("button");
		return n.type = "button", n.setAttribute("aria-label", "Перейти к части " + (t + 1) + " из " + i.length), n.onclick = () => x(t), u.append(n), n;
	});
	if (a) {
		u.setAttribute("role", "progressbar"), u.setAttribute("aria-label", "Прочитано"), u.setAttribute("aria-valuemax", String(o.length));
		let e = Number(location.hash.match(/^#p(\d+)$/)?.[1]) - 1;
		if (o[e]) {
			c && o[e] === c && (c.open = !0);
			let t = () => o[e].scrollIntoView({
				block: "start",
				behavior: "instant"
			});
			t(), document.fonts.ready.then(t);
		}
	}
	function w() {
		if (b = 0, h || document.hidden || g()) return;
		let e = m();
		if (p()) {
			let t = Math.min(175, innerHeight * .35);
			for (; e < o.length - 1 && o[e].getBoundingClientRect().bottom < t;) e++;
		}
		let n = l.getBoundingClientRect(), i = (!c || c.open) && n.height > 0 && n.bottom <= innerHeight + 1;
		if (e !== v || i !== y) {
			if (v = e, y = i, a) {
				let t = y ? o.length : e + 1;
				u.style.setProperty("--fraction", t / o.length * 100 + "%"), u.setAttribute("aria-valuenow", String(t));
			}
			C.forEach((t, n) => {
				t.classList.toggle("passed", n < e || y), n === e ? t.setAttribute("aria-current", "step") : t.removeAttribute("aria-current");
			}), r(t, {
				part: e + 1,
				parts: o.length,
				continuous: a,
				finished: y
			});
		}
	}
	function T() {
		b ||= requestAnimationFrame(w);
	}
	new MutationObserver(w).observe(n, {
		subtree: !0,
		attributes: !0,
		attributeFilter: ["hidden"]
	}), new ResizeObserver(T).observe(n), window.addEventListener("scroll", T, { passive: !0 }), window.addEventListener("resize", T), window.addEventListener("pageshow", () => {
		h ? requestAnimationFrame(() => {
			h = !1, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), w();
		}) : T();
	}), document.addEventListener("visibilitychange", T), document.addEventListener("close", T, !0), document.fonts.ready.then(T), w(), window.addEventListener("keydown", (t) => {
		t.defaultPrevented || t.repeat || g() || t.ctrlKey || t.metaKey || t.altKey || t.shiftKey || (t.key === "Escape" ? location.assign(e.href) : t.key !== "ArrowLeft" && t.key !== "ArrowRight" || t.target instanceof Element && t.target.closest(_) || window.getSelection()?.isCollapsed && (t.preventDefault(), S(t.key === "ArrowRight" ? 1 : -1)));
	});
	let E = null;
	document.addEventListener("touchstart", (e) => {
		if (E = null, e.touches.length !== 1 || g() || e.target instanceof Element && e.target.closest(_)) return;
		let t = e.touches[0];
		t.clientX < 26 || t.clientX > innerWidth - 26 || (E = {
			x: t.clientX,
			y: t.clientY,
			time: e.timeStamp
		});
	}, { passive: !0 }), document.addEventListener("touchcancel", () => {
		E = null;
	}, { passive: !0 }), document.addEventListener("touchend", (e) => {
		let t = E;
		if (E = null, !t || e.touches.length || e.timeStamp - t.time > 800 || g()) return;
		let n = e.changedTouches[0], r = n.clientX - t.x, i = n.clientY - t.y;
		Math.abs(r) >= 55 && Math.abs(r) > Math.abs(i) * 2 && window.getSelection()?.isCollapsed && S(r < 0 ? 1 : -1);
	}, { passive: !0 });
}
var l = document.querySelector(".reader-home[data-edition]");
l && c(l), s();
