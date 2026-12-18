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
	let t = e.dataset.edition, n = document.querySelector("article"), i = Array.from(n.querySelectorAll(":scope > section[id^=\"s\"]")), a = !i.length, o = a ? Array.from(n.children) : i, s = o.at(-1), c = document.querySelector(".story-meter"), l = e.dataset.previous, u = document.querySelector(".related a"), d = () => a || location.hash === "#text", f = () => Math.max(0, o.findIndex((e) => !e.hidden)), p = !a && i.some((e) => "#" + e.id === location.hash), m = () => !!document.querySelector("dialog[open]"), h = "input,select,textarea,button,a,audio,video,canvas,summary,[contenteditable],dialog", g = -1, _ = !1, v = 0;
	function y(e) {
		location.hash === "#" + o[e].id ? window.scrollTo(0, 0) : location.hash = o[e].id;
	}
	function b(e) {
		let t = f() + e;
		!d() && o[t] ? y(t) : location.assign(e > 0 ? u.href : l);
	}
	let x = i.map((e, t) => {
		let n = document.createElement("button");
		return n.type = "button", n.setAttribute("aria-label", "Перейти к части " + (t + 1) + " из " + i.length), n.onclick = () => y(t), c.append(n), n;
	});
	if (a) {
		c.setAttribute("role", "progressbar"), c.setAttribute("aria-label", "Прочитано"), c.setAttribute("aria-valuemax", String(o.length));
		let e = Number(location.hash.match(/^#p(\d+)$/)?.[1]) - 1;
		if (o[e]) {
			let t = () => o[e].scrollIntoView({
				block: "start",
				behavior: "instant"
			});
			t(), document.fonts.ready.then(t);
		}
	}
	function S() {
		if (v = 0, p || document.hidden || m()) return;
		let e = f();
		if (d()) {
			let t = Math.min(175, innerHeight * .35);
			for (; e < o.length - 1 && o[e].getBoundingClientRect().bottom < t;) e++;
		}
		let n = s.getBoundingClientRect(), i = n.height > 0 && n.bottom <= innerHeight + 1;
		if (e !== g || i !== _) {
			if (g = e, _ = i, a) {
				let t = _ ? o.length : e + 1;
				c.style.setProperty("--fraction", t / o.length * 100 + "%"), c.setAttribute("aria-valuenow", String(t));
			}
			x.forEach((t, n) => {
				t.classList.toggle("passed", n < e || _), n === e ? t.setAttribute("aria-current", "step") : t.removeAttribute("aria-current");
			}), r(t, {
				part: e + 1,
				parts: o.length,
				continuous: a,
				finished: _
			});
		}
	}
	function C() {
		v ||= requestAnimationFrame(S);
	}
	new MutationObserver(S).observe(n, {
		subtree: !0,
		attributes: !0,
		attributeFilter: ["hidden"]
	}), new ResizeObserver(C).observe(n), window.addEventListener("scroll", C, { passive: !0 }), window.addEventListener("resize", C), window.addEventListener("pageshow", () => {
		p ? requestAnimationFrame(() => {
			p = !1, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), S();
		}) : C();
	}), document.addEventListener("visibilitychange", C), document.addEventListener("close", C, !0), document.fonts.ready.then(C), S(), window.addEventListener("keydown", (t) => {
		t.defaultPrevented || t.repeat || m() || t.ctrlKey || t.metaKey || t.altKey || t.shiftKey || (t.key === "Escape" ? location.assign(e.href) : t.key !== "ArrowLeft" && t.key !== "ArrowRight" || t.target instanceof Element && t.target.closest(h) || window.getSelection()?.isCollapsed && (t.preventDefault(), b(t.key === "ArrowRight" ? 1 : -1)));
	});
	let w = null;
	document.addEventListener("touchstart", (e) => {
		if (w = null, e.touches.length !== 1 || m() || e.target instanceof Element && e.target.closest(h)) return;
		let t = e.touches[0];
		t.clientX < 26 || t.clientX > innerWidth - 26 || (w = {
			x: t.clientX,
			y: t.clientY,
			time: e.timeStamp
		});
	}, { passive: !0 }), document.addEventListener("touchcancel", () => {
		w = null;
	}, { passive: !0 }), document.addEventListener("touchend", (e) => {
		let t = w;
		if (w = null, !t || e.touches.length || e.timeStamp - t.time > 800 || m()) return;
		let n = e.changedTouches[0], r = n.clientX - t.x, i = n.clientY - t.y;
		Math.abs(r) >= 55 && Math.abs(r) > Math.abs(i) * 2 && window.getSelection()?.isCollapsed && b(r < 0 ? 1 : -1);
	}, { passive: !0 });
}
var l = document.querySelector(".reader-home[data-edition]");
l && c(l), s();
