function D() {
  const s = globalThis.Sunrice;
  if (!s)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return s;
}
function J(s) {
  const t = D();
  if (t.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${t.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [n, c] of Object.entries(s.pages ?? {}))
    t.registerPage(n, c);
  for (const [n, c] of Object.entries(s.lazyPages ?? {}))
    t.registerPageLoader(n, c);
}
function r(s, t = {}) {
  return D().t(s, t);
}
const _ = globalThis.Sunrice;
if (!_) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = _.modules["react/jsx-runtime"], B = globalThis.Sunrice;
if (!B) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const i = B.modules["@imajiner/admin-sdk/ui"], A = globalThis.Sunrice;
if (!A) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const x = A.modules["@inertiajs/react"], P = globalThis.Sunrice;
if (!P) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const p = P.modules.react, Q = (s) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) ? s : (s.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function ee(s, t, n = []) {
  if (t == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: Q(s),
    size: 24,
    node: t,
    ...n.length > 0 ? { aliases: n } : {}
  };
}
const te = (s) => {
  let t = "", n = !1;
  for (const c of s) {
    if (c === "-" || c === "_" || c <= " ") {
      n = t.length > 0;
      continue;
    }
    t.length === 0 ? t += c.toLowerCase() : t += n ? c.toUpperCase() : c, n = !1;
  }
  return t;
}, se = (s) => {
  const t = te(s);
  return t.charAt(0).toUpperCase() + t.slice(1);
}, T = (...s) => {
  const t = /* @__PURE__ */ new Set();
  for (const n of s)
    if (typeof n == "string")
      for (const c of n.split(/\s+/))
        c && t.add(c);
  return [...t].join(" ");
}, w = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": 2,
  "stroke-linecap": "round",
  "stroke-linejoin": "round"
};
function S(s) {
  return s != null;
}
function ie(s, t = {}) {
  const n = t.attributeNames ?? {}, c = (d) => n[d] ?? d, o = s.size ?? s.width ?? w.width, u = s.size ?? s.height ?? w.height, a = s.aliases?.filter((d) => typeof d == "string" && d.trim() !== "").map((d) => `lucide-${d}`) ?? [], h = [...s.name ? [`lucide-${s.name}`] : [], ...a], m = t.className?.split(" ").filter(Boolean) ?? [], f = t.includeDefaultClasses === !1 ? T(...m) : T("lucide", ...h, ...m);
  let k = t.strokeWidth ?? w["stroke-width"];
  if (t.absoluteStrokeWidth) {
    const d = Number(k) * Number(s.size ?? s.width ?? w.width) / Number(t.size ?? t.width ?? w.width);
    Number.isFinite(d) && (k = d);
  }
  return [
    "svg",
    {
      ...Object.entries(w).reduce((d, [g, b]) => (d[c(g)] = b, d), {}),
      ..."color" in t && t.color && {
        [c("stroke")]: t.color
      },
      ..."size" in t && S(t.size) && {
        [c("width")]: t.size,
        [c("height")]: t.size
      },
      ..."width" in t && S(t.width) && {
        [c("width")]: t.width
      },
      ..."height" in t && S(t.height) && {
        [c("height")]: t.height
      },
      [c("stroke-width")]: k,
      ...f && {
        [c("class")]: f
      },
      [c("viewBox")]: `0 0 ${o} ${u}`,
      ...t.hasA11yProp === !1 ? {
        [c("aria-hidden")]: "true"
      } : {},
      ..."attributes" in t && t.attributes
    },
    s.node.map((d) => {
      const [g, b, v] = d, N = t.nonScalingStroke ? { [c("vector-effect")]: "non-scaling-stroke", ...b } : b;
      return v ? [g, N, v] : [g, N];
    })
  ];
}
function ne(s, t = {}) {
  return ie(s, {
    ...t,
    attributeNames: {
      ...t.attributeNames,
      class: "className",
      "stroke-width": "strokeWidth",
      "stroke-linecap": "strokeLinecap",
      "stroke-linejoin": "strokeLinejoin",
      "vector-effect": "vectorEffect"
    }
  });
}
const re = (s) => {
  if (s == null || typeof s != "object")
    return !1;
  for (const t in s)
    if (Object.prototype.hasOwnProperty.call(s, t) && (t.startsWith("aria-") || t === "role" || t === "title") && s[t] != null)
      return !0;
  return !1;
}, ce = p.createContext({}), ae = () => p.useContext(ce), oe = p.forwardRef(
  ({
    color: s,
    size: t,
    width: n,
    height: c,
    strokeWidth: o,
    absoluteStrokeWidth: u,
    nonScalingStroke: a,
    className: h = "",
    children: m,
    iconNode: f = [],
    icon: k = {
      node: f,
      aliases: [],
      size: 24
    },
    ...l
  }, d) => {
    const {
      size: g = 24,
      strokeWidth: b = 2,
      absoluteStrokeWidth: v = !1,
      nonScalingStroke: N = !1,
      color: V = "currentColor",
      className: q = ""
    } = ae() ?? {}, Y = re(l), [K, U, Z = []] = ne(k, {
      color: s ?? V,
      width: n ?? t ?? g,
      height: c ?? t ?? g,
      strokeWidth: o ?? b,
      absoluteStrokeWidth: u ?? v,
      nonScalingStroke: a ?? N,
      className: T(q, h),
      hasA11yProp: Y,
      attributes: l
    });
    return p.createElement(
      K,
      {
        ref: d,
        ...U
      },
      [
        ...Z.map(([X, G]) => p.createElement(X, G)),
        ...Array.isArray(m) ? m : [m]
      ]
    );
  }
);
function y(s, t = [], n = []) {
  const c = typeof s == "string" ? ee(s, t, n) : s, o = p.forwardRef(
    ({ className: u, ...a }, h) => p.createElement(oe, {
      ref: h,
      icon: c,
      className: u,
      ...a
    })
  );
  return c.name && (o.displayName = se(c.name)), o;
}
const E = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
};
E.node;
const le = y(E), R = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
R.node;
const de = y(R), I = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
I.node;
const ue = y(I), W = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
W.node;
const he = y(W), F = {
  name: "triangle-exclamation-point",
  size: 24,
  node: [
    [
      "path",
      {
        d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
        key: "wmoenq"
      }
    ],
    ["path", { d: "M12 9v4", key: "juzpu7" }],
    ["path", { d: "M12 17h.01", key: "p32p05" }]
  ],
  aliases: ["alert-triangle", "triangle-alert"]
};
F.node;
const me = y(F), z = (s) => s.subject ?? r("Removed");
function $({ state: s }) {
  switch (s) {
    case "open":
      return /* @__PURE__ */ e.jsx(i.Badge, { variant: "secondary", children: r("Waiting for us") });
    case "answered":
      return /* @__PURE__ */ e.jsx(i.Badge, { variant: "success", children: r("Answered") });
    case "closed":
      return /* @__PURE__ */ e.jsx(i.Badge, { variant: "outline", children: r("Closed") });
  }
}
const O = () => document.documentElement.lang || void 0, H = (s) => new Date(s).toLocaleDateString(O(), { dateStyle: "medium" }), xe = (s) => new Date(s).toLocaleString(O(), { dateStyle: "medium", timeStyle: "short" });
function ke({ url: s, tickets: t }) {
  return i.useBreadcrumbs([{ label: r("Help") }]), /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(x.Head, { title: r("Help") }),
    /* @__PURE__ */ e.jsx(
      i.PageHeader,
      {
        title: r("Help"),
        description: r("Ask us anything. You read our answers here."),
        primary: /* @__PURE__ */ e.jsx(i.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(x.Link, { href: `${s}/new`, children: [
          /* @__PURE__ */ e.jsx(he, { "aria-hidden": "true" }),
          r("New ticket")
        ] }) })
      }
    ),
    /* @__PURE__ */ e.jsxs(i.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: [
      /* @__PURE__ */ e.jsxs(i.Table, { children: [
        /* @__PURE__ */ e.jsx(i.TableHeader, { className: "tickets:bg-muted/60 tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsxs(i.TableRow, { children: [
          /* @__PURE__ */ e.jsx(i.TableHead, { className: "tickets:w-24 tickets:pl-6", children: r("Number") }),
          /* @__PURE__ */ e.jsx(i.TableHead, { children: r("Subject") }),
          /* @__PURE__ */ e.jsx(i.TableHead, { children: r("State") }),
          /* @__PURE__ */ e.jsx(i.TableHead, { className: "tickets:pr-6", children: r("Since") })
        ] }) }),
        /* @__PURE__ */ e.jsxs(i.TableBody, { className: "tickets:max-lg:block", children: [
          t.rows.map((n) => /* @__PURE__ */ e.jsxs(i.TableRow, { className: "tickets:relative tickets:max-lg:block tickets:max-lg:px-4 tickets:max-lg:py-3", children: [
            /* @__PURE__ */ e.jsxs(i.TableCell, { className: "tickets:pl-6 tickets:tabular-nums tickets:text-muted-foreground tickets:max-lg:hidden", children: [
              "#",
              n.id
            ] }),
            /* @__PURE__ */ e.jsxs(i.TableCell, { className: "tickets:whitespace-normal tickets:max-lg:block tickets:max-lg:p-0!", children: [
              /* @__PURE__ */ e.jsx(x.Link, { href: `${s}/${n.id}`, className: "tickets:font-medium tickets:underline-offset-4 tickets:after:absolute tickets:after:inset-0 tickets:hover:underline tickets:[overflow-wrap:anywhere] tickets:max-lg:line-clamp-2", children: z(n) }),
              /* @__PURE__ */ e.jsxs("div", { className: "tickets:mt-1.5 tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:text-muted-foreground tickets:lg:hidden", children: [
                /* @__PURE__ */ e.jsxs("span", { children: [
                  "#",
                  n.id,
                  " · ",
                  H(n.turned)
                ] }),
                /* @__PURE__ */ e.jsx($, { state: n.state })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(i.TableCell, { className: "tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsx($, { state: n.state }) }),
            /* @__PURE__ */ e.jsx(i.TableCell, { className: "tickets:pr-6 tickets:max-lg:hidden", children: H(n.turned) })
          ] }, n.id)),
          t.rows.length === 0 && /* @__PURE__ */ e.jsx(i.TableRow, { className: "tickets:max-lg:block", children: /* @__PURE__ */ e.jsx(i.TableCell, { colSpan: 4, className: "tickets:h-24 tickets:text-center tickets:whitespace-normal tickets:text-muted-foreground tickets:max-lg:block tickets:max-lg:h-auto tickets:max-lg:py-8", children: r("No tickets yet.") }) })
        ] })
      ] }),
      t.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:items-center tickets:justify-between tickets:gap-4 tickets:border-t tickets:border-border tickets:px-4 tickets:py-3 tickets:text-sm tickets:text-muted-foreground tickets:lg:px-6", children: [
        /* @__PURE__ */ e.jsx("span", { children: r(":count in total", { count: t.total }) }),
        /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:items-center tickets:gap-2", children: [
          /* @__PURE__ */ e.jsx("span", { children: r("Page :page of :pages", { page: t.page, pages: t.pages }) }),
          /* @__PURE__ */ e.jsx(L, { href: t.previous, label: r("Previous page"), children: /* @__PURE__ */ e.jsx(de, {}) }),
          /* @__PURE__ */ e.jsx(L, { href: t.next, label: r("Next page"), children: /* @__PURE__ */ e.jsx(ue, {}) })
        ] })
      ] })
    ] })
  ] });
}
function L({ href: s, label: t, children: n }) {
  return s === null ? /* @__PURE__ */ e.jsx(i.Button, { variant: "outline", size: "icon", className: "tickets:size-8", disabled: !0, "aria-label": t, children: n }) : /* @__PURE__ */ e.jsx(i.Button, { variant: "outline", size: "icon", className: "tickets:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(x.Link, { href: s, "aria-label": t, children: n }) });
}
function j({ id: s, label: t, help: n, error: c, children: o }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:content-start tickets:gap-2", children: [
    /* @__PURE__ */ e.jsx(i.Label, { htmlFor: s, children: t }),
    o,
    n && /* @__PURE__ */ e.jsx("p", { className: "tickets:text-sm tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: n }),
    c && /* @__PURE__ */ e.jsx("p", { role: "alert", className: "tickets:text-sm tickets:text-destructive", children: c })
  ] });
}
function M() {
  return /* @__PURE__ */ e.jsxs("div", { role: "status", className: "tickets:flex tickets:items-start tickets:gap-2 tickets:rounded-md tickets:bg-amber-500/10 tickets:p-3 tickets:text-sm tickets:text-amber-800 tickets:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(me, { "aria-hidden": "true", className: "tickets:mt-0.5 tickets:size-4 tickets:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: r("You are using the panel as someone else, so you can only look.") })
  ] });
}
const C = "account";
function ge({ url: s, workspaces: t, categories: n, intro: c, limits: o, impersonating: u }) {
  i.useBreadcrumbs([{ label: r("Help"), href: s }, { label: r("New ticket") }]);
  const a = x.useForm({ workspace_id: t.length === 0 ? null : void 0, category: "", subject: "", body: "" }), h = a.data.workspace_id, m = t.find(({ id: l }) => String(l) === h), f = (l) => {
    l.preventDefault(), a.post(s, { preserveScroll: "errors" });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:max-w-3xl tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(x.Head, { title: r("New ticket") }),
    /* @__PURE__ */ e.jsx(i.PageHeader, { title: r("New ticket") }),
    u && /* @__PURE__ */ e.jsx(M, {}),
    c !== "" && /* @__PURE__ */ e.jsx("p", { className: "tickets:text-sm tickets:whitespace-pre-line tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: c }),
    /* @__PURE__ */ e.jsx("form", { onSubmit: f, children: /* @__PURE__ */ e.jsxs(i.Card, { children: [
      /* @__PURE__ */ e.jsxs(i.CardContent, { className: "tickets:grid tickets:gap-5", children: [
        t.length > 0 && /* @__PURE__ */ e.jsx(j, { id: "workspace", label: r("What is it about?"), error: a.errors.workspace_id, help: k(), children: /* @__PURE__ */ e.jsxs(i.Select, { value: h === null ? C : h ?? "", onValueChange: (l) => a.setData("workspace_id", l === C ? null : l), children: [
          /* @__PURE__ */ e.jsx(i.SelectTrigger, { id: "workspace", className: "tickets:w-full", "aria-invalid": a.errors.workspace_id !== void 0, children: /* @__PURE__ */ e.jsx(i.SelectValue, { placeholder: r("Choose…") }) }),
          /* @__PURE__ */ e.jsxs(i.SelectContent, { children: [
            t.map(({ id: l, name: d }) => /* @__PURE__ */ e.jsx(i.SelectItem, { value: String(l), children: d }, l)),
            /* @__PURE__ */ e.jsx(i.SelectItem, { value: C, children: r("My account") })
          ] })
        ] }) }),
        n.length > 0 && /* @__PURE__ */ e.jsx(j, { id: "category", label: r("Category"), error: a.errors.category, children: /* @__PURE__ */ e.jsxs(i.Select, { value: a.data.category, onValueChange: (l) => a.setData("category", l), children: [
          /* @__PURE__ */ e.jsx(i.SelectTrigger, { id: "category", className: "tickets:w-full", "aria-invalid": a.errors.category !== void 0, children: /* @__PURE__ */ e.jsx(i.SelectValue, { placeholder: r("Choose…") }) }),
          /* @__PURE__ */ e.jsx(i.SelectContent, { children: n.map((l) => /* @__PURE__ */ e.jsx(i.SelectItem, { value: l, children: l }, l)) })
        ] }) }),
        /* @__PURE__ */ e.jsx(j, { id: "subject", label: r("Subject"), error: a.errors.subject, children: /* @__PURE__ */ e.jsx(i.Input, { id: "subject", required: !0, maxLength: o.subject, autoComplete: "off", value: a.data.subject, "aria-invalid": a.errors.subject !== void 0, onChange: (l) => a.setData("subject", l.target.value) }) }),
        /* @__PURE__ */ e.jsx(j, { id: "body", label: r("Your message"), error: a.errors.body, help: r("Tell us what you did, and what you expected to happen."), children: /* @__PURE__ */ e.jsx(i.Textarea, { id: "body", required: !0, rows: 8, maxLength: o.body, value: a.data.body, "aria-invalid": a.errors.body !== void 0, onChange: (l) => a.setData("body", l.target.value) }) })
      ] }),
      /* @__PURE__ */ e.jsx(i.CardFooter, { children: /* @__PURE__ */ e.jsx(i.Button, { type: "submit", className: "tickets:max-sm:w-full", disabled: a.processing || u, children: r("Send ticket") }) })
    ] }) })
  ] });
  function k() {
    if (h !== void 0)
      return m?.reader ? r(":name, the owner of :workspace, can read this too.", { name: m.reader, workspace: m.name }) : r("Nobody else in your workspaces can read this.");
  }
}
function pe({ url: s, ticket: t, messages: n, limits: c, impersonating: o }) {
  i.useBreadcrumbs([{ label: r("Help"), href: s }, { label: `#${t.id}` }]);
  const u = x.useForm({});
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:max-w-3xl tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(x.Head, { title: `#${t.id} ${z(t)}` }),
    /* @__PURE__ */ e.jsx(
      i.PageHeader,
      {
        title: /* @__PURE__ */ e.jsx("span", { className: "tickets:block tickets:whitespace-normal tickets:[overflow-wrap:anywhere]", children: z(t) }),
        description: /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:items-center tickets:gap-2", children: [
          "#",
          t.id,
          " ",
          /* @__PURE__ */ e.jsx($, { state: t.state })
        ] }),
        actions: t.state !== "closed" && /* @__PURE__ */ e.jsxs(i.Button, { variant: "outline", disabled: u.processing || o, onClick: () => u.post(`${s}/${t.id}/close`, { preserveScroll: !0 }), children: [
          /* @__PURE__ */ e.jsx(le, { "aria-hidden": "true" }),
          r("Mark as done")
        ] })
      }
    ),
    o && /* @__PURE__ */ e.jsx(M, {}),
    /* @__PURE__ */ e.jsx(i.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: /* @__PURE__ */ e.jsx("ol", { className: "tickets:divide-y tickets:divide-border", children: n.map((a, h) => /* @__PURE__ */ e.jsxs("li", { className: `tickets:px-4 tickets:py-4 tickets:sm:px-6 ${a.side === "staff" ? "tickets:bg-muted/60" : ""}`, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-baseline tickets:justify-between tickets:gap-x-3 tickets:text-sm", children: [
        /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium tickets:[overflow-wrap:anywhere]", children: a.name }),
        /* @__PURE__ */ e.jsx("time", { dateTime: a.at, className: "tickets:text-[0.8125rem] tickets:text-muted-foreground", children: xe(a.at) })
      ] }),
      a.body === null ? /* @__PURE__ */ e.jsx("p", { className: "tickets:mt-1.5 tickets:text-sm tickets:text-muted-foreground tickets:italic", children: r("Removed") }) : /* @__PURE__ */ e.jsx("p", { dir: "auto", className: "tickets:mt-1.5 tickets:text-sm tickets:leading-relaxed tickets:whitespace-pre-wrap tickets:[overflow-wrap:anywhere]", children: a.body })
    ] }, h)) }) }),
    t.takesReplies ? /* @__PURE__ */ e.jsx(fe, { url: `${s}/${t.id}/reply`, closed: t.state === "closed", most: c.body, disabled: o }) : /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-3 tickets:text-sm tickets:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("p", { children: r("This ticket was closed a while ago. Do you still need help?") }),
      /* @__PURE__ */ e.jsx(i.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(x.Link, { href: `${s}/new`, children: r("Open a new ticket") }) })
    ] })
  ] });
}
function fe({ url: s, closed: t, most: n, disabled: c }) {
  const o = x.useForm({ body: "" }), u = (a) => {
    a.preventDefault(), o.post(s, { preserveScroll: !0, onSuccess: () => o.reset() });
  };
  return /* @__PURE__ */ e.jsx("form", { onSubmit: u, children: /* @__PURE__ */ e.jsxs(i.Card, { children: [
    /* @__PURE__ */ e.jsx(i.CardContent, { children: /* @__PURE__ */ e.jsx(j, { id: "body", label: r("Your reply"), error: o.errors.body, help: t && r("This ticket is closed. Your reply opens it again."), children: /* @__PURE__ */ e.jsx(i.Textarea, { id: "body", required: !0, rows: 5, maxLength: n, value: o.data.body, "aria-invalid": o.errors.body !== void 0, onChange: (a) => o.setData("body", a.target.value) }) }) }),
    /* @__PURE__ */ e.jsx(i.CardFooter, { children: /* @__PURE__ */ e.jsx(i.Button, { type: "submit", className: "tickets:max-sm:w-full", disabled: o.processing || c, children: r("Send reply") }) })
  ] }) });
}
J({
  pages: {
    // Customers
    "Tickets/Help/Index": ke,
    "Tickets/Help/New": ge,
    "Tickets/Help/Show": pe
  }
});
