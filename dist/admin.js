function le() {
  const t = globalThis.Sunrice;
  if (!t)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return t;
}
function $e(t) {
  const s = le();
  if (s.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${s.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [r, a] of Object.entries(t.pages ?? {}))
    s.registerPage(r, a);
  for (const [r, a] of Object.entries(t.lazyPages ?? {}))
    s.registerPageLoader(r, a);
}
function n(t, s = {}) {
  return le().t(t, s);
}
const oe = globalThis.Sunrice;
if (!oe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = oe.modules["react/jsx-runtime"], de = globalThis.Sunrice;
if (!de) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const i = de.modules["@imajiner/admin-sdk/ui"], ue = globalThis.Sunrice;
if (!ue) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const g = ue.modules["@inertiajs/react"], he = globalThis.Sunrice;
if (!he) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const N = he.modules.react, He = (t) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t) ? t : (t.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function Be(t, s, r = []) {
  if (s == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: He(t),
    size: 24,
    node: s,
    ...r.length > 0 ? { aliases: r } : {}
  };
}
const Le = (t) => {
  let s = "", r = !1;
  for (const a of t) {
    if (a === "-" || a === "_" || a <= " ") {
      r = s.length > 0;
      continue;
    }
    s.length === 0 ? s += a.toLowerCase() : s += r ? a.toUpperCase() : a, r = !1;
  }
  return s;
}, ze = (t) => {
  const s = Le(t);
  return s.charAt(0).toUpperCase() + s.slice(1);
}, q = (...t) => {
  const s = /* @__PURE__ */ new Set();
  for (const r of t)
    if (typeof r == "string")
      for (const a of r.split(/\s+/))
        a && s.add(a);
  return [...s].join(" ");
}, B = {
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
function M(t) {
  return t != null;
}
function De(t, s = {}) {
  const r = s.attributeNames ?? {}, a = (c) => r[c] ?? c, o = t.size ?? t.width ?? B.width, x = t.size ?? t.height ?? B.height, l = t.aliases?.filter((c) => typeof c == "string" && c.trim() !== "").map((c) => `lucide-${c}`) ?? [], k = [...t.name ? [`lucide-${t.name}`] : [], ...l], j = s.className?.split(" ").filter(Boolean) ?? [], f = s.includeDefaultClasses === !1 ? q(...j) : q("lucide", ...k, ...j);
  let u = s.strokeWidth ?? B["stroke-width"];
  if (s.absoluteStrokeWidth) {
    const c = Number(u) * Number(t.size ?? t.width ?? B.width) / Number(s.size ?? s.width ?? B.width);
    Number.isFinite(c) && (u = c);
  }
  return [
    "svg",
    {
      ...Object.entries(B).reduce((c, [p, m]) => (c[a(p)] = m, c), {}),
      ..."color" in s && s.color && {
        [a("stroke")]: s.color
      },
      ..."size" in s && M(s.size) && {
        [a("width")]: s.size,
        [a("height")]: s.size
      },
      ..."width" in s && M(s.width) && {
        [a("width")]: s.width
      },
      ..."height" in s && M(s.height) && {
        [a("height")]: s.height
      },
      [a("stroke-width")]: u,
      ...f && {
        [a("class")]: f
      },
      [a("viewBox")]: `0 0 ${o} ${x}`,
      ...s.hasA11yProp === !1 ? {
        [a("aria-hidden")]: "true"
      } : {},
      ..."attributes" in s && s.attributes
    },
    t.node.map((c) => {
      const [p, m, y] = c, b = s.nonScalingStroke ? { [a("vector-effect")]: "non-scaling-stroke", ...m } : m;
      return y ? [p, b, y] : [p, b];
    })
  ];
}
function _e(t, s = {}) {
  return De(t, {
    ...s,
    attributeNames: {
      ...s.attributeNames,
      class: "className",
      "stroke-width": "strokeWidth",
      "stroke-linecap": "strokeLinecap",
      "stroke-linejoin": "strokeLinejoin",
      "vector-effect": "vectorEffect"
    }
  });
}
const Ae = (t) => {
  if (t == null || typeof t != "object")
    return !1;
  for (const s in t)
    if (Object.prototype.hasOwnProperty.call(t, s) && (s.startsWith("aria-") || s === "role" || s === "title") && t[s] != null)
      return !0;
  return !1;
}, Ie = N.createContext({}), Pe = () => N.useContext(Ie), Re = N.forwardRef(
  ({
    color: t,
    size: s,
    width: r,
    height: a,
    strokeWidth: o,
    absoluteStrokeWidth: x,
    nonScalingStroke: l,
    className: k = "",
    children: j,
    iconNode: f = [],
    icon: u = {
      node: f,
      aliases: [],
      size: 24
    },
    ...d
  }, c) => {
    const {
      size: p = 24,
      strokeWidth: m = 2,
      absoluteStrokeWidth: y = !1,
      nonScalingStroke: b = !1,
      color: C = "currentColor",
      className: F = ""
    } = Pe() ?? {}, E = Ae(d), [I, P, R = []] = _e(u, {
      color: t ?? C,
      width: r ?? s ?? p,
      height: a ?? s ?? p,
      strokeWidth: o ?? m,
      absoluteStrokeWidth: x ?? y,
      nonScalingStroke: l ?? b,
      className: q(F, k),
      hasA11yProp: E,
      attributes: d
    });
    return N.createElement(
      I,
      {
        ref: c,
        ...P
      },
      [
        ...R.map(([L, w]) => N.createElement(L, w)),
        ...Array.isArray(j) ? j : [j]
      ]
    );
  }
);
function $(t, s = [], r = []) {
  const a = typeof t == "string" ? Be(t, s, r) : t, o = N.forwardRef(
    ({ className: x, ...l }, k) => N.createElement(Re, {
      ref: k,
      icon: a,
      className: x,
      ...l
    })
  );
  return a.name && (o.displayName = ze(a.name)), o;
}
const xe = {
  name: "arrow-right",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
  ]
};
xe.node;
const ne = $(xe), me = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
};
me.node;
const ke = $(me), pe = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
pe.node;
const We = $(pe), ge = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
ge.node;
const Fe = $(ge), je = {
  name: "lock-keyhole",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }],
    ["rect", { x: "3", y: "10", width: "18", height: "12", rx: "2", key: "6s8ecr" }],
    ["path", { d: "M7 10V7a5 5 0 0 1 10 0v3", key: "1pqi11" }]
  ]
};
je.node;
const fe = $(je), be = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
be.node;
const Ee = $(be), we = {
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
we.node;
const Oe = $(we);
function ye({ list: t }) {
  return t.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:items-center tickets:justify-between tickets:gap-4 tickets:border-t tickets:border-border tickets:px-4 tickets:py-3 tickets:text-sm tickets:text-muted-foreground tickets:lg:px-6", children: [
    /* @__PURE__ */ e.jsx("span", { children: n(":count in total", { count: t.total }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:items-center tickets:gap-2", children: [
      /* @__PURE__ */ e.jsx("span", { children: n("Page :page of :pages", { page: t.page, pages: t.pages }) }),
      /* @__PURE__ */ e.jsx(re, { href: t.previous, label: n("Previous page"), children: /* @__PURE__ */ e.jsx(We, {}) }),
      /* @__PURE__ */ e.jsx(re, { href: t.next, label: n("Next page"), children: /* @__PURE__ */ e.jsx(Fe, {}) })
    ] })
  ] });
}
function re({ href: t, label: s, children: r }) {
  return t === null ? /* @__PURE__ */ e.jsx(i.Button, { variant: "outline", size: "icon", className: "tickets:size-8", disabled: !0, "aria-label": s, children: r }) : /* @__PURE__ */ e.jsx(i.Button, { variant: "outline", size: "icon", className: "tickets:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(g.Link, { href: t, "aria-label": s, children: r }) });
}
const T = (t) => t.subject ?? n("Removed");
function K({ state: t }) {
  switch (t) {
    case "open":
      return /* @__PURE__ */ e.jsx(i.Badge, { variant: "secondary", children: n("Waiting for us") });
    case "answered":
      return /* @__PURE__ */ e.jsx(i.Badge, { variant: "success", children: n("Answered") });
    case "closed":
      return /* @__PURE__ */ e.jsx(i.Badge, { variant: "outline", children: n("Closed") });
  }
}
const J = () => document.documentElement.lang || void 0, A = (t) => new Date(t).toLocaleDateString(J(), { dateStyle: "medium" }), Me = (t) => new Date(t).toLocaleString(J(), { dateStyle: "medium", timeStyle: "short" }), Ve = [["day", 86400], ["hour", 3600], ["minute", 60]];
function Q(t) {
  const s = Math.max(60, (Date.now() - new Date(t).getTime()) / 1e3), [r, a] = Ve.find(([, o]) => s >= o) ?? ["minute", 60];
  return new Intl.NumberFormat(J(), { style: "unit", unit: r, unitDisplay: "long" }).format(Math.floor(s / a));
}
function Ue({ url: t, tickets: s }) {
  return i.useBreadcrumbs([{ label: n("Help") }]), /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: n("Help") }),
    /* @__PURE__ */ e.jsx(
      i.PageHeader,
      {
        title: n("Help"),
        description: n("Ask us anything. You read our answers here."),
        primary: /* @__PURE__ */ e.jsx(i.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(g.Link, { href: `${t}/new`, children: [
          /* @__PURE__ */ e.jsx(Ee, { "aria-hidden": "true" }),
          n("New ticket")
        ] }) })
      }
    ),
    /* @__PURE__ */ e.jsxs(i.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: [
      /* @__PURE__ */ e.jsxs(i.Table, { children: [
        /* @__PURE__ */ e.jsx(i.TableHeader, { className: "tickets:bg-muted/60 tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsxs(i.TableRow, { children: [
          /* @__PURE__ */ e.jsx(i.TableHead, { className: "tickets:w-24 tickets:pl-6", children: n("Number") }),
          /* @__PURE__ */ e.jsx(i.TableHead, { children: n("Subject") }),
          /* @__PURE__ */ e.jsx(i.TableHead, { children: n("State") }),
          /* @__PURE__ */ e.jsx(i.TableHead, { className: "tickets:pr-6", children: n("Since") })
        ] }) }),
        /* @__PURE__ */ e.jsxs(i.TableBody, { className: "tickets:max-lg:block", children: [
          s.rows.map((r) => /* @__PURE__ */ e.jsxs(i.TableRow, { className: "tickets:relative tickets:max-lg:block tickets:max-lg:px-4 tickets:max-lg:py-3", children: [
            /* @__PURE__ */ e.jsxs(i.TableCell, { className: "tickets:pl-6 tickets:tabular-nums tickets:text-muted-foreground tickets:max-lg:hidden", children: [
              "#",
              r.id
            ] }),
            /* @__PURE__ */ e.jsxs(i.TableCell, { className: "tickets:whitespace-normal tickets:max-lg:block tickets:max-lg:p-0!", children: [
              /* @__PURE__ */ e.jsx(g.Link, { href: `${t}/${r.id}`, className: "tickets:font-medium tickets:underline-offset-4 tickets:after:absolute tickets:after:inset-0 tickets:hover:underline tickets:[overflow-wrap:anywhere] tickets:max-lg:line-clamp-2", children: T(r) }),
              /* @__PURE__ */ e.jsxs("div", { className: "tickets:mt-1.5 tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:text-muted-foreground tickets:lg:hidden", children: [
                /* @__PURE__ */ e.jsxs("span", { children: [
                  "#",
                  r.id,
                  " · ",
                  A(r.turned)
                ] }),
                /* @__PURE__ */ e.jsx(K, { state: r.state })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(i.TableCell, { className: "tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsx(K, { state: r.state }) }),
            /* @__PURE__ */ e.jsx(i.TableCell, { className: "tickets:pr-6 tickets:max-lg:hidden", children: A(r.turned) })
          ] }, r.id)),
          s.rows.length === 0 && /* @__PURE__ */ e.jsx(i.TableRow, { className: "tickets:max-lg:block", children: /* @__PURE__ */ e.jsx(i.TableCell, { colSpan: 4, className: "tickets:h-24 tickets:text-center tickets:whitespace-normal tickets:text-muted-foreground tickets:max-lg:block tickets:max-lg:h-auto tickets:max-lg:py-8", children: n("No tickets yet.") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(ye, { list: s })
    ] })
  ] });
}
function S({ id: t, label: s, help: r, error: a, children: o }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:content-start tickets:gap-2", children: [
    /* @__PURE__ */ e.jsx(i.Label, { htmlFor: t, children: s }),
    o,
    r && /* @__PURE__ */ e.jsx("p", { className: "tickets:text-sm tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: r }),
    a && /* @__PURE__ */ e.jsx("p", { role: "alert", className: "tickets:text-sm tickets:text-destructive", children: a })
  ] });
}
function Y({ alert: t = !1, children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { role: t ? "alert" : "status", className: "tickets:flex tickets:items-start tickets:gap-2 tickets:rounded-md tickets:bg-amber-500/10 tickets:p-3 tickets:text-sm tickets:text-amber-800 tickets:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(Oe, { "aria-hidden": "true", className: "tickets:mt-0.5 tickets:size-4 tickets:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: s })
  ] });
}
function ee() {
  return /* @__PURE__ */ e.jsx(Y, { children: n("You are using the panel as someone else, so you can only look.") });
}
const V = "account";
function qe({ url: t, workspaces: s, categories: r, intro: a, limits: o, impersonating: x }) {
  i.useBreadcrumbs([{ label: n("Help"), href: t }, { label: n("New ticket") }]);
  const l = g.useForm({ workspace_id: s.length === 0 ? null : void 0, category: "", subject: "", body: "" }), k = l.data.workspace_id, j = s.find(({ id: d }) => String(d) === k), f = (d) => {
    d.preventDefault(), l.post(t, { preserveScroll: "errors" });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:max-w-3xl tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: n("New ticket") }),
    /* @__PURE__ */ e.jsx(i.PageHeader, { title: n("New ticket") }),
    x && /* @__PURE__ */ e.jsx(ee, {}),
    a !== "" && /* @__PURE__ */ e.jsx("p", { className: "tickets:text-sm tickets:whitespace-pre-line tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: a }),
    /* @__PURE__ */ e.jsx("form", { onSubmit: f, children: /* @__PURE__ */ e.jsxs(i.Card, { children: [
      /* @__PURE__ */ e.jsxs(i.CardContent, { className: "tickets:grid tickets:gap-5", children: [
        s.length > 0 && /* @__PURE__ */ e.jsx(S, { id: "workspace", label: n("What is it about?"), error: l.errors.workspace_id, help: u(), children: /* @__PURE__ */ e.jsxs(i.Select, { value: k === null ? V : k ?? "", onValueChange: (d) => l.setData("workspace_id", d === V ? null : d), children: [
          /* @__PURE__ */ e.jsx(i.SelectTrigger, { id: "workspace", className: "tickets:w-full", "aria-invalid": l.errors.workspace_id !== void 0, children: /* @__PURE__ */ e.jsx(i.SelectValue, { placeholder: n("Choose…") }) }),
          /* @__PURE__ */ e.jsxs(i.SelectContent, { children: [
            s.map(({ id: d, name: c }) => /* @__PURE__ */ e.jsx(i.SelectItem, { value: String(d), children: c }, d)),
            /* @__PURE__ */ e.jsx(i.SelectItem, { value: V, children: n("My account") })
          ] })
        ] }) }),
        r.length > 0 && /* @__PURE__ */ e.jsx(S, { id: "category", label: n("Category"), error: l.errors.category, children: /* @__PURE__ */ e.jsxs(i.Select, { value: l.data.category, onValueChange: (d) => l.setData("category", d), children: [
          /* @__PURE__ */ e.jsx(i.SelectTrigger, { id: "category", className: "tickets:w-full", "aria-invalid": l.errors.category !== void 0, children: /* @__PURE__ */ e.jsx(i.SelectValue, { placeholder: n("Choose…") }) }),
          /* @__PURE__ */ e.jsx(i.SelectContent, { children: r.map((d) => /* @__PURE__ */ e.jsx(i.SelectItem, { value: d, children: d }, d)) })
        ] }) }),
        /* @__PURE__ */ e.jsx(S, { id: "subject", label: n("Subject"), error: l.errors.subject, children: /* @__PURE__ */ e.jsx(i.Input, { id: "subject", required: !0, maxLength: o.subject, autoComplete: "off", value: l.data.subject, "aria-invalid": l.errors.subject !== void 0, onChange: (d) => l.setData("subject", d.target.value) }) }),
        /* @__PURE__ */ e.jsx(S, { id: "body", label: n("Your message"), error: l.errors.body, help: n("Tell us what you did, and what you expected to happen."), children: /* @__PURE__ */ e.jsx(i.Textarea, { id: "body", required: !0, rows: 8, maxLength: o.body, value: l.data.body, "aria-invalid": l.errors.body !== void 0, onChange: (d) => l.setData("body", d.target.value) }) })
      ] }),
      /* @__PURE__ */ e.jsx(i.CardFooter, { children: /* @__PURE__ */ e.jsx(i.Button, { type: "submit", className: "tickets:max-sm:w-full", disabled: l.processing || x, children: n("Send ticket") }) })
    ] }) })
  ] });
  function u() {
    if (k !== void 0)
      return j?.reader ? n(":name, the owner of :workspace, can read this too.", { name: j.reader, workspace: j.name }) : n("Nobody else in your workspaces can read this.");
  }
}
const Ke = { customer: "", staff: "tickets:bg-muted/60", note: "tickets:bg-amber-500/10" };
function Ne({ messages: t, isNew: s = () => !1 }) {
  return /* @__PURE__ */ e.jsx(i.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: /* @__PURE__ */ e.jsx("ol", { className: "tickets:divide-y tickets:divide-border", children: t.map((r, a) => /* @__PURE__ */ e.jsxs("li", { className: `tickets:px-4 tickets:py-4 tickets:sm:px-6 ${Ke[r.side]}`, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-baseline tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-sm", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:min-w-0 tickets:flex-wrap tickets:items-center tickets:gap-x-2 tickets:gap-y-1", children: [
        /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium tickets:[overflow-wrap:anywhere]", children: r.name }),
        r.side === "note" && /* @__PURE__ */ e.jsxs(i.Badge, { variant: "warning", children: [
          /* @__PURE__ */ e.jsx(fe, { "aria-hidden": "true" }),
          n("Internal note")
        ] }),
        s(r) && /* @__PURE__ */ e.jsx(i.Badge, { children: n("New") })
      ] }),
      /* @__PURE__ */ e.jsx("time", { dateTime: r.at, className: "tickets:text-[0.8125rem] tickets:text-muted-foreground", children: Me(r.at) })
    ] }),
    r.body === null ? /* @__PURE__ */ e.jsx("p", { className: "tickets:mt-1.5 tickets:text-sm tickets:text-muted-foreground tickets:italic", children: n("Removed") }) : /* @__PURE__ */ e.jsx("p", { dir: "auto", className: "tickets:mt-1.5 tickets:text-sm tickets:leading-relaxed tickets:whitespace-pre-wrap tickets:[overflow-wrap:anywhere]", children: r.body })
  ] }, r.id ?? a)) }) });
}
function Ye({ url: t, ticket: s, messages: r, limits: a, impersonating: o }) {
  i.useBreadcrumbs([{ label: n("Help"), href: t }, { label: `#${s.id}` }]);
  const x = g.useForm({});
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:max-w-3xl tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: `#${s.id} ${T(s)}` }),
    /* @__PURE__ */ e.jsx(
      i.PageHeader,
      {
        title: /* @__PURE__ */ e.jsx("span", { className: "tickets:block tickets:whitespace-normal tickets:[overflow-wrap:anywhere]", children: T(s) }),
        description: /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:items-center tickets:gap-2", children: [
          "#",
          s.id,
          " ",
          /* @__PURE__ */ e.jsx(K, { state: s.state })
        ] }),
        actions: s.state !== "closed" && /* @__PURE__ */ e.jsxs(i.Button, { variant: "outline", disabled: x.processing || o, onClick: () => x.post(`${t}/${s.id}/close`, { preserveScroll: !0 }), children: [
          /* @__PURE__ */ e.jsx(ke, { "aria-hidden": "true" }),
          n("Mark as done")
        ] })
      }
    ),
    o && /* @__PURE__ */ e.jsx(ee, {}),
    /* @__PURE__ */ e.jsx(Ne, { messages: r }),
    s.takesReplies ? /* @__PURE__ */ e.jsx(Ze, { url: `${t}/${s.id}/reply`, closed: s.state === "closed", most: a.body, disabled: o }) : /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-3 tickets:text-sm tickets:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("p", { children: n("This ticket was closed a while ago. Do you still need help?") }),
      /* @__PURE__ */ e.jsx(i.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(g.Link, { href: `${t}/new`, children: n("Open a new ticket") }) })
    ] })
  ] });
}
function Ze({ url: t, closed: s, most: r, disabled: a }) {
  const o = g.useForm({ body: "" }), x = (l) => {
    l.preventDefault(), o.post(t, { preserveScroll: !0, onSuccess: () => o.reset() });
  };
  return /* @__PURE__ */ e.jsx("form", { onSubmit: x, children: /* @__PURE__ */ e.jsxs(i.Card, { children: [
    /* @__PURE__ */ e.jsx(i.CardContent, { children: /* @__PURE__ */ e.jsx(S, { id: "body", label: n("Your reply"), error: o.errors.body, help: s && n("This ticket is closed. Your reply opens it again."), children: /* @__PURE__ */ e.jsx(i.Textarea, { id: "body", required: !0, rows: 5, maxLength: r, value: o.data.body, "aria-invalid": o.errors.body !== void 0, onChange: (l) => o.setData("body", l.target.value) }) }) }),
    /* @__PURE__ */ e.jsx(i.CardFooter, { children: /* @__PURE__ */ e.jsx(i.Button, { type: "submit", className: "tickets:max-sm:w-full", disabled: o.processing || a, children: n("Send reply") }) })
  ] }) });
}
function _(t, s) {
  const r = new URLSearchParams(Object.entries(s).filter(([, a]) => a != null && a !== "").map(([a, o]) => [a, String(o)])).toString();
  return r === "" ? t : `${t}?${r}`;
}
const Z = (t) => t.workspace ?? n("Own account");
function X({ state: t }) {
  switch (t) {
    case "open":
      return /* @__PURE__ */ e.jsx(i.Badge, { children: n("To answer") });
    case "answered":
      return /* @__PURE__ */ e.jsx(i.Badge, { variant: "secondary", children: n("Waiting for the customer") });
    case "closed":
      return /* @__PURE__ */ e.jsx(i.Badge, { variant: "outline", children: n("Closed") });
  }
}
function ve({ of: t }) {
  return t === 0 ? null : /* @__PURE__ */ e.jsx(i.Badge, { variant: t > 0 ? "destructive" : "outline", children: t > 0 ? n("High priority") : n("Low priority") });
}
const Xe = (t) => n("Waits for :time", { time: Q(t.turned) });
function Ge({ url: t, query: s, tickets: r, waiting: a, categories: o }) {
  i.useBreadcrumbs([{ label: n("Tickets") }]);
  const { search: x, state: l, ...k } = s, j = (c) => {
    const p = { ...s, ...c }, m = p.search === "" ? "open" : "all";
    g.router.get(_(t, { ...p, state: p.state === m ? null : p.state }), {}, { preserveState: !0, replace: !0 });
  }, f = "any", u = [
    { label: n("State"), name: "state", all: null, options: [["open", n("To answer")], ["answered", n("Waiting for the customer")], ["closed", n("Closed")], ["all", n("All tickets")]] },
    { label: n("Handled by"), name: "who", all: n("Any colleague"), options: [["me", n("My tickets")], ["nobody", n("Not taken yet")]] },
    ...o.length > 0 || s.category ? [{ label: n("Category"), name: "category", all: n("All categories"), options: [.../* @__PURE__ */ new Set([...o, ...s.category ? [s.category] : []])].map((c) => [c, c]) }] : [],
    { label: n("Priority"), name: "priority", all: n("Any priority"), options: [["1", n("High priority")], ["0", n("Normal priority")], ["-1", n("Low priority")]] }
  ], d = x !== "" || Object.values(k).some((c) => c !== null);
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: n("Tickets") }),
    /* @__PURE__ */ e.jsx(i.PageHeader, { title: n("Tickets"), description: a.since === null ? n("Nobody waits for an answer.") : n("To answer: :count. The longest waits for :time.", { count: a.count, time: Q(a.since) }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:max-sm:grid tickets:max-sm:grid-cols-2", children: [
      /* @__PURE__ */ e.jsx("div", { className: "tickets:max-sm:col-span-2 tickets:sm:w-72", children: /* @__PURE__ */ e.jsx(i.SearchInput, { value: x, onSearch: (c) => j({ search: c, state: c === "" ? "open" : "all" }), placeholder: n("Number, subject or customer…") }) }),
      u.map(({ label: c, name: p, all: m, options: y }) => /* @__PURE__ */ e.jsxs(i.Select, { value: s[p] ?? f, onValueChange: (b) => j({ [p]: b === f ? null : b }), children: [
        /* @__PURE__ */ e.jsx(i.SelectTrigger, { className: "tickets:min-w-0 tickets:max-sm:text-sm tickets:sm:w-auto", "aria-label": c, children: /* @__PURE__ */ e.jsx(i.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(i.SelectContent, { children: [
          m !== null && /* @__PURE__ */ e.jsx(i.SelectItem, { value: f, children: m }),
          y.map(([b, C]) => /* @__PURE__ */ e.jsx(i.SelectItem, { value: b, children: C }, b))
        ] })
      ] }, p))
    ] }),
    /* @__PURE__ */ e.jsxs(i.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: [
      /* @__PURE__ */ e.jsxs(i.Table, { children: [
        /* @__PURE__ */ e.jsx(i.TableHeader, { className: "tickets:bg-muted/60 tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsxs(i.TableRow, { children: [
          /* @__PURE__ */ e.jsx(i.TableHead, { className: "tickets:pl-6", children: n("Subject") }),
          /* @__PURE__ */ e.jsx(i.TableHead, { children: n("Customer") }),
          /* @__PURE__ */ e.jsx(i.TableHead, { children: n("Handled by") }),
          /* @__PURE__ */ e.jsx(i.TableHead, { className: "tickets:pr-6", children: n(l === "open" ? "Waiting time" : "State") })
        ] }) }),
        /* @__PURE__ */ e.jsxs(i.TableBody, { className: "tickets:max-lg:block", children: [
          r.rows.map((c) => /* @__PURE__ */ e.jsxs(i.TableRow, { className: "tickets:relative tickets:max-lg:block tickets:max-lg:px-4 tickets:max-lg:py-3", children: [
            /* @__PURE__ */ e.jsxs(i.TableCell, { className: "tickets:pl-6 tickets:whitespace-normal tickets:max-lg:block tickets:max-lg:p-0!", children: [
              /* @__PURE__ */ e.jsx(g.Link, { href: _(`${t}/${c.id}`, k), className: "tickets:line-clamp-2 tickets:font-medium tickets:underline-offset-4 tickets:after:absolute tickets:after:inset-0 tickets:hover:underline tickets:[overflow-wrap:anywhere]", children: T(c) }),
              /* @__PURE__ */ e.jsxs("div", { className: "tickets:mt-1 tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-x-2 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: [
                /* @__PURE__ */ e.jsxs("span", { children: [
                  "#",
                  c.id,
                  /* @__PURE__ */ e.jsxs("span", { className: "tickets:lg:hidden", children: [
                    " · ",
                    c.customer,
                    " · ",
                    Z(c)
                  ] }),
                  c.category && ` · ${c.category}`
                ] }),
                /* @__PURE__ */ e.jsx(ve, { of: c.priority })
              ] }),
              /* @__PURE__ */ e.jsxs("div", { className: "tickets:mt-1.5 tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:lg:hidden", children: [
                /* @__PURE__ */ e.jsx(ae, { ticket: c, state: l }),
                /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: c.assignee ?? n("Not taken yet") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsxs(i.TableCell, { className: "tickets:whitespace-normal tickets:max-lg:hidden tickets:[overflow-wrap:anywhere]", children: [
              c.customer,
              /* @__PURE__ */ e.jsx("div", { className: "tickets:text-[0.8125rem] tickets:text-muted-foreground", children: Z(c) })
            ] }),
            /* @__PURE__ */ e.jsx(i.TableCell, { className: "tickets:min-w-36 tickets:whitespace-normal tickets:max-lg:hidden", children: c.assignee ?? /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: n("Not taken yet") }) }),
            /* @__PURE__ */ e.jsx(i.TableCell, { className: "tickets:pr-6 tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsx(ae, { ticket: c, state: l }) })
          ] }, c.id)),
          r.rows.length === 0 && /* @__PURE__ */ e.jsx(i.TableRow, { className: "tickets:max-lg:block", children: /* @__PURE__ */ e.jsx(i.TableCell, { colSpan: 4, className: "tickets:h-24 tickets:text-center tickets:whitespace-normal tickets:text-muted-foreground tickets:max-lg:block tickets:max-lg:h-auto tickets:max-lg:py-8", children: n(d ? "No ticket matches this." : l === "open" ? "Nobody waits for an answer." : "No tickets yet.") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(ye, { list: r })
    ] })
  ] });
}
function ae({ ticket: t, state: s }) {
  return /* @__PURE__ */ e.jsxs("span", { className: "tickets:inline-flex tickets:flex-wrap tickets:items-center tickets:gap-2", children: [
    s !== "open" && /* @__PURE__ */ e.jsx(X, { state: t.state }),
    t.state === "open" ? /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium", children: Q(t.turned) }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: A(t.turned) })
  ] });
}
const U = (t) => t.at(-1)?.id ?? 0;
function Je(t) {
  return /* @__PURE__ */ e.jsx(Qe, { ...t }, t.ticket.id);
}
function Qe({ url: t, filters: s, ticket: r, messages: a, customer: o, workspace: x, owner: l, plan: k, readers: j, others: f, next: u, colleagues: d, categories: c, limits: p, may: m, impersonating: y }) {
  i.useBreadcrumbs([{ label: n("Tickets"), href: _(t, s) }, { label: `#${r.id}` }]);
  const b = (h) => _(`${t}/${r.id}${h}`, s), [C, F] = N.useState(U(a)), [E, I] = N.useState(!1), P = E ? U(a) : C, [R, L] = N.useState(!1), w = g.useForm({ body: "" }), v = g.useForm({ note: "" }), z = g.useForm({}), te = { ...w.errors, ...z.errors }, D = !m.answer || y;
  i.useUnsavedChanges(w.data.body.trim() !== "" || v.data.note.trim() !== "");
  const se = (h) => I(h.seen !== void 0), O = (h) => {
    F(U(h.props.messages)), I(!1);
  }, ie = (h) => {
    if (v.data.note.trim() !== "")
      return L(!0);
    z.clearErrors(), w.transform((H) => ({ ...H, seen: P, next: h })), w.post(b("/answer"), { preserveScroll: !h, onError: se, onSuccess: (H) => {
      w.reset(), O(H);
    } });
  }, Se = (h) => {
    h.preventDefault(), v.post(b("/note"), {
      preserveScroll: !0,
      onSuccess: (H) => {
        v.reset(), L(!1), H.props.messages.filter((Te) => Te.id > C).length === 1 && O(H);
      }
    });
  }, Ce = () => {
    w.clearErrors(), z.transform(() => ({ seen: P })), z.post(b("/close"), { preserveScroll: !0, onError: se, onSuccess: O });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(g.Head, { title: `#${r.id} ${T(r)}` }),
    /* @__PURE__ */ e.jsx(
      i.PageHeader,
      {
        title: /* @__PURE__ */ e.jsx("span", { className: "tickets:block tickets:whitespace-normal tickets:[overflow-wrap:anywhere]", children: T(r) }),
        description: /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2", children: [
          "#",
          r.id,
          " ",
          /* @__PURE__ */ e.jsx(X, { state: r.state }),
          /* @__PURE__ */ e.jsx(ve, { of: r.priority }),
          r.state === "open" && Xe(r)
        ] }),
        actions: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          m.answer && r.state !== "closed" && /* @__PURE__ */ e.jsxs(i.Button, { variant: "outline", disabled: z.processing || D, onClick: Ce, children: [
            /* @__PURE__ */ e.jsx(ke, { "aria-hidden": "true" }),
            n("Mark as done")
          ] }),
          u !== null && /* @__PURE__ */ e.jsx(i.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsxs(g.Link, { href: _(`${t}/${u}`, s), children: [
            n("Next ticket"),
            /* @__PURE__ */ e.jsx(ne, { "aria-hidden": "true" })
          ] }) })
        ] })
      }
    ),
    y && /* @__PURE__ */ e.jsx(ee, {}),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:grid-cols-1 tickets:items-start tickets:gap-6 tickets:xl:grid-cols-[minmax(0,1fr)_20rem]", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:min-w-0 tickets:flex-col tickets:gap-6", children: [
        /* @__PURE__ */ e.jsx(Ne, { messages: a, isNew: ({ id: h = 0 }) => h > C }),
        te.seen && /* @__PURE__ */ e.jsx(Y, { alert: !0, children: te.seen }),
        j.length === 0 && /* @__PURE__ */ e.jsx(Y, { children: n("Nobody of the customer's side can read this ticket any more, so it can't be answered.") }),
        m.answer && j.length > 0 && /* @__PURE__ */ e.jsx("form", { onSubmit: (h) => {
          h.preventDefault(), ie(u !== null);
        }, children: /* @__PURE__ */ e.jsxs(i.Card, { children: [
          /* @__PURE__ */ e.jsx(i.CardContent, { children: /* @__PURE__ */ e.jsx(S, { id: "body", label: n("Answer to the customer"), error: w.errors.body, help: n("Read by: :names", { names: j.join(", ") }), children: /* @__PURE__ */ e.jsx(i.Textarea, { id: "body", required: !0, rows: 6, maxLength: p.body, value: w.data.body, "aria-invalid": w.errors.body !== void 0, onChange: (h) => w.setData("body", h.target.value) }) }) }),
          /* @__PURE__ */ e.jsxs(i.CardFooter, { className: "tickets:flex-wrap tickets:gap-2", children: [
            u !== null && /* @__PURE__ */ e.jsxs(i.Button, { type: "submit", className: "tickets:max-sm:w-full", disabled: w.processing || D, children: [
              n("Send, then the next one"),
              /* @__PURE__ */ e.jsx(ne, { "aria-hidden": "true" })
            ] }),
            /* @__PURE__ */ e.jsx(i.Button, { type: u === null ? "submit" : "button", variant: u === null ? "default" : "outline", className: "tickets:max-sm:w-full", disabled: w.processing || D || u !== null && w.data.body.trim() === "", onClick: u === null ? void 0 : () => ie(!1), children: n("Send answer") })
          ] })
        ] }) }),
        m.answer && /* @__PURE__ */ e.jsx("form", { onSubmit: Se, children: /* @__PURE__ */ e.jsxs(i.Card, { className: "tickets:border-amber-500/40 tickets:bg-amber-500/10", children: [
          /* @__PURE__ */ e.jsx(i.CardContent, { children: /* @__PURE__ */ e.jsx(S, { id: "note", label: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(fe, { "aria-hidden": "true", className: "tickets:size-3.5" }),
            n("Internal note")
          ] }), error: v.errors.note ?? (R ? n("This note isn't saved yet. Save or empty it, and then send your answer.") : void 0), help: n("Only for your colleagues. Customers never see it."), children: /* @__PURE__ */ e.jsx(i.Textarea, { id: "note", required: !0, rows: 2, maxLength: p.body, className: "tickets:bg-card", value: v.data.note, "aria-invalid": v.errors.note !== void 0 || R, onChange: (h) => {
            v.setData("note", h.target.value), L(!1);
          } }) }) }),
          /* @__PURE__ */ e.jsx(i.CardFooter, { children: /* @__PURE__ */ e.jsx(i.Button, { type: "submit", variant: "outline", className: "tickets:max-sm:w-full", disabled: v.processing || D, children: n("Save note") }) })
        ] }) })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:items-start tickets:gap-6 tickets:md:grid-cols-2 tickets:xl:grid-cols-1", children: [
        /* @__PURE__ */ e.jsx(et, { ticket: r, colleagues: d, categories: c, disabled: D, url: b("") }),
        /* @__PURE__ */ e.jsxs(i.Card, { children: [
          /* @__PURE__ */ e.jsx(i.CardHeader, { children: /* @__PURE__ */ e.jsx(i.CardTitle, { children: n("Customer") }) }),
          /* @__PURE__ */ e.jsx(i.CardContent, { children: /* @__PURE__ */ e.jsxs("dl", { className: "tickets:grid tickets:gap-4 tickets:text-sm tickets:[overflow-wrap:anywhere]", children: [
            /* @__PURE__ */ e.jsxs(W, { label: n("Opened by"), children: [
              o === null ? r.customer : /* @__PURE__ */ e.jsx(ce, { ...o }),
              o?.since && /* @__PURE__ */ e.jsx("div", { className: "tickets:text-muted-foreground", children: n("Account since :day", { day: A(o.since) }) })
            ] }),
            /* @__PURE__ */ e.jsx(W, { label: n("Is about"), children: x?.url ? /* @__PURE__ */ e.jsx(G, { href: x.url, children: x.name }) : Z(r) }),
            l !== null && /* @__PURE__ */ e.jsx(W, { label: n("Owner"), children: /* @__PURE__ */ e.jsx(ce, { ...l }) }),
            /* @__PURE__ */ e.jsx(W, { label: n("Plan"), children: k ?? n("No plan") })
          ] }) })
        ] }),
        f.length > 0 && /* @__PURE__ */ e.jsxs(i.Card, { children: [
          /* @__PURE__ */ e.jsx(i.CardHeader, { children: /* @__PURE__ */ e.jsx(i.CardTitle, { children: n("Other tickets") }) }),
          /* @__PURE__ */ e.jsx(i.CardContent, { children: /* @__PURE__ */ e.jsx("ul", { className: "tickets:grid tickets:gap-4 tickets:text-sm", children: f.map((h) => /* @__PURE__ */ e.jsxs("li", { className: "tickets:grid tickets:justify-items-start tickets:gap-1 tickets:[overflow-wrap:anywhere]", children: [
            /* @__PURE__ */ e.jsx(G, { href: `${t}/${h.id}`, children: T(h) }),
            /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:text-[0.8125rem] tickets:text-muted-foreground", children: [
              /* @__PURE__ */ e.jsx(X, { state: h.state }),
              A(h.turned)
            ] })
          ] }, h.id)) }) })
        ] })
      ] })
    ] })
  ] });
}
function et({ url: t, ticket: s, colleagues: r, categories: a, disabled: o }) {
  const [x, l] = N.useState(!1), k = "none", j = (u, d) => g.router.patch(t, { [u]: d }, { preserveScroll: !0, preserveState: !0, onStart: () => l(!0), onFinish: () => l(!1) }), f = [
    { id: "assignee_id", label: n("Handled by"), value: s.assigneeId?.toString() ?? k, options: [[k, n("Not taken yet")], ...[...r].sort((u, d) => Number(d.you) - Number(u.you)).map(({ id: u, name: d, you: c }) => [u.toString(), c ? `${d} (${n("you")})` : d])] },
    { id: "priority", label: n("Priority"), value: s.priority.toString(), options: [["1", n("High priority")], ["0", n("Normal priority")], ["-1", n("Low priority")]] },
    ...a.length > 0 ? [{ id: "category", label: n("Category"), value: s.category ?? k, options: [[k, n("Without a category")], ...a.map((u) => [u, u])] }] : []
  ];
  return /* @__PURE__ */ e.jsx(i.Card, { children: /* @__PURE__ */ e.jsx(i.CardContent, { className: "tickets:grid tickets:gap-5", children: f.map(({ id: u, label: d, value: c, options: p }) => /* @__PURE__ */ e.jsx(S, { id: u, label: d, children: /* @__PURE__ */ e.jsxs(i.Select, { value: c, disabled: o || x, onValueChange: (m) => j(u, m === k ? null : m), children: [
    /* @__PURE__ */ e.jsx(i.SelectTrigger, { id: u, className: "tickets:w-full", children: /* @__PURE__ */ e.jsx(i.SelectValue, {}) }),
    /* @__PURE__ */ e.jsx(i.SelectContent, { children: p.map(([m, y]) => /* @__PURE__ */ e.jsx(i.SelectItem, { value: m, children: y }, m)) })
  ] }) }, u)) }) });
}
function W({ label: t, children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:min-w-0", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "tickets:text-muted-foreground", children: t }),
    /* @__PURE__ */ e.jsx("dd", { className: "tickets:mt-0.5", children: s })
  ] });
}
function ce({ name: t, email: s, url: r }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    r ? /* @__PURE__ */ e.jsx(G, { href: r, children: t }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium", children: t }),
    /* @__PURE__ */ e.jsx("div", { className: "tickets:text-muted-foreground", children: s })
  ] });
}
function G({ href: t, children: s }) {
  return /* @__PURE__ */ e.jsx(g.Link, { href: t, className: "tickets:font-medium tickets:underline-offset-4 tickets:hover:underline", children: s });
}
$e({
  pages: {
    // Customers
    "Tickets/Help/Index": Ue,
    "Tickets/Help/New": qe,
    "Tickets/Help/Show": Ye,
    // Staff
    "Tickets/Staff/Index": Ge,
    "Tickets/Staff/Show": Je
  }
});
