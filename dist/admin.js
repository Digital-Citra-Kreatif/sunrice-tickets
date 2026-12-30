function fe() {
  const t = globalThis.Sunrice;
  if (!t)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return t;
}
function Ge(t) {
  const s = fe();
  if (s.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${s.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [a, r] of Object.entries(t.pages ?? {}))
    s.registerPage(a, r);
  for (const [a, r] of Object.entries(t.lazyPages ?? {}))
    s.registerPageLoader(a, r);
}
function i(t, s = {}) {
  return fe().t(t, s);
}
const je = globalThis.Sunrice;
if (!je) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = je.modules["react/jsx-runtime"], be = globalThis.Sunrice;
if (!be) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const n = be.modules["@imajiner/admin-sdk/ui"], we = globalThis.Sunrice;
if (!we) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const w = we.modules["@inertiajs/react"], ye = globalThis.Sunrice;
if (!ye) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const y = ye.modules.react, Je = (t) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t) ? t : (t.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function Xe(t, s, a = []) {
  if (s == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: Je(t),
    size: 24,
    node: s,
    ...a.length > 0 ? { aliases: a } : {}
  };
}
const Ze = (t) => {
  let s = "", a = !1;
  for (const r of t) {
    if (r === "-" || r === "_" || r <= " ") {
      a = s.length > 0;
      continue;
    }
    s.length === 0 ? s += r.toLowerCase() : s += a ? r.toUpperCase() : r, a = !1;
  }
  return s;
}, Qe = (t) => {
  const s = Ze(t);
  return s.charAt(0).toUpperCase() + s.slice(1);
}, X = (...t) => {
  const s = /* @__PURE__ */ new Set();
  for (const a of t)
    if (typeof a == "string")
      for (const r of a.split(/\s+/))
        r && s.add(r);
  return [...s].join(" ");
}, H = {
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
function G(t) {
  return t != null;
}
function et(t, s = {}) {
  const a = s.attributeNames ?? {}, r = (l) => a[l] ?? l, o = t.size ?? t.width ?? H.width, m = t.size ?? t.height ?? H.height, x = t.aliases?.filter((l) => typeof l == "string" && l.trim() !== "").map((l) => `lucide-${l}`) ?? [], c = [...t.name ? [`lucide-${t.name}`] : [], ...x], g = s.className?.split(" ").filter(Boolean) ?? [], h = s.includeDefaultClasses === !1 ? X(...g) : X("lucide", ...c, ...g);
  let k = s.strokeWidth ?? H["stroke-width"];
  if (s.absoluteStrokeWidth) {
    const l = Number(k) * Number(t.size ?? t.width ?? H.width) / Number(s.size ?? s.width ?? H.width);
    Number.isFinite(l) && (k = l);
  }
  return [
    "svg",
    {
      ...Object.entries(H).reduce((l, [d, u]) => (l[r(d)] = u, l), {}),
      ..."color" in s && s.color && {
        [r("stroke")]: s.color
      },
      ..."size" in s && G(s.size) && {
        [r("width")]: s.size,
        [r("height")]: s.size
      },
      ..."width" in s && G(s.width) && {
        [r("width")]: s.width
      },
      ..."height" in s && G(s.height) && {
        [r("height")]: s.height
      },
      [r("stroke-width")]: k,
      ...h && {
        [r("class")]: h
      },
      [r("viewBox")]: `0 0 ${o} ${m}`,
      ...s.hasA11yProp === !1 ? {
        [r("aria-hidden")]: "true"
      } : {},
      ..."attributes" in s && s.attributes
    },
    t.node.map((l) => {
      const [d, u, p] = l, b = s.nonScalingStroke ? { [r("vector-effect")]: "non-scaling-stroke", ...u } : u;
      return p ? [d, b, p] : [d, b];
    })
  ];
}
function tt(t, s = {}) {
  return et(t, {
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
const st = (t) => {
  if (t == null || typeof t != "object")
    return !1;
  for (const s in t)
    if (Object.prototype.hasOwnProperty.call(t, s) && (s.startsWith("aria-") || s === "role" || s === "title") && t[s] != null)
      return !0;
  return !1;
}, it = y.createContext({}), nt = () => y.useContext(it), at = y.forwardRef(
  ({
    color: t,
    size: s,
    width: a,
    height: r,
    strokeWidth: o,
    absoluteStrokeWidth: m,
    nonScalingStroke: x,
    className: c = "",
    children: g,
    iconNode: h = [],
    icon: k = {
      node: h,
      aliases: [],
      size: 24
    },
    ...f
  }, l) => {
    const {
      size: d = 24,
      strokeWidth: u = 2,
      absoluteStrokeWidth: p = !1,
      nonScalingStroke: b = !1,
      color: N = "currentColor",
      className: M = ""
    } = nt() ?? {}, D = st(f), [_, U, q = []] = tt(k, {
      color: t ?? N,
      width: a ?? s ?? d,
      height: r ?? s ?? d,
      strokeWidth: o ?? u,
      absoluteStrokeWidth: m ?? p,
      nonScalingStroke: x ?? b,
      className: X(M, c),
      hasA11yProp: D,
      attributes: f
    });
    return y.createElement(
      _,
      {
        ref: l,
        ...U
      },
      [
        ...q.map(([I, E]) => y.createElement(I, E)),
        ...Array.isArray(g) ? g : [g]
      ]
    );
  }
);
function v(t, s = [], a = []) {
  const r = typeof t == "string" ? Xe(t, s, a) : t, o = y.forwardRef(
    ({ className: m, ...x }, c) => y.createElement(at, {
      ref: c,
      icon: r,
      className: m,
      ...x
    })
  );
  return r.name && (o.displayName = Qe(r.name)), o;
}
const Ne = {
  name: "arrow-right",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
  ]
};
Ne.node;
const me = v(Ne), ve = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
ve.node;
const rt = v(ve), Se = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
Se.node;
const ct = v(Se), Ce = {
  name: "circle-check",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
    ["path", { d: "m16 9-5.5 5.5L8 12", key: "xofnsj" }]
  ],
  aliases: ["check-circle-2"]
};
Ce.node;
const ae = v(Ce), Te = {
  name: "clock-3",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
    ["path", { d: "M12 6v6h4", key: "135r8i" }]
  ]
};
Te.node;
const lt = v(Te), $e = {
  name: "file-text",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
        key: "1oefj6"
      }
    ],
    ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5", key: "wfsgrz" }],
    ["path", { d: "M10 9H8", key: "b1mrlr" }],
    ["path", { d: "M16 13H8", key: "t4e002" }],
    ["path", { d: "M16 17H8", key: "z1uh3a" }]
  ]
};
$e.node;
const ze = v($e), De = {
  name: "headset",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z",
        key: "8xe7lp"
      }
    ],
    ["path", { d: "M21 16v2a4 4 0 0 1-4 4h-5", key: "1x7m43" }]
  ]
};
De.node;
const ot = v(De), He = {
  name: "lock-keyhole",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }],
    ["rect", { x: "3", y: "10", width: "18", height: "12", rx: "2", key: "6s8ecr" }],
    ["path", { d: "M7 10V7a5 5 0 0 1 10 0v3", key: "1pqi11" }]
  ]
};
He.node;
const Z = v(He), _e = {
  name: "message-square-reply",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.7.7 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z",
        key: "m0kn7k"
      }
    ],
    ["path", { d: "M16 14v-1a2 2 0 0 0-2-2H8", key: "15mecx" }],
    ["path", { d: "m11 8-3 3 3 3", key: "fe5p36" }]
  ]
};
_e.node;
const dt = v(_e), Le = {
  name: "paperclip",
  size: 24,
  node: [
    [
      "path",
      {
        d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551",
        key: "1miecu"
      }
    ]
  ]
};
Le.node;
const ut = v(Le), Pe = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
Pe.node;
const ht = v(Pe), Be = {
  name: "send",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z",
        key: "16rpl6"
      }
    ],
    ["path", { d: "M20.7 3.3 9.34 14.66", key: "zlf921" }]
  ]
};
Be.node;
const kt = v(Be), Me = {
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
Me.node;
const mt = v(Me), Ie = {
  name: "user-round",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "8", r: "5", key: "1hypcn" }],
    ["path", { d: "M20 21a8 8 0 0 0-16 0", key: "rfgkzh" }]
  ],
  aliases: ["user-2"]
};
Ie.node;
const xt = v(Ie), Ee = {
  name: "x",
  size: 24,
  node: [
    ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
    ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
  ]
};
Ee.node;
const pt = v(Ee);
function Ae({ list: t }) {
  return t.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:items-center tickets:justify-between tickets:gap-4 tickets:border-t tickets:border-border tickets:px-4 tickets:py-3 tickets:text-sm tickets:text-muted-foreground tickets:lg:px-6", children: [
    /* @__PURE__ */ e.jsx("span", { children: i(":count in total", { count: t.total }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:items-center tickets:gap-2", children: [
      /* @__PURE__ */ e.jsx("span", { children: i("Page :page of :pages", { page: t.page, pages: t.pages }) }),
      /* @__PURE__ */ e.jsx(xe, { href: t.previous, label: i("Previous page"), children: /* @__PURE__ */ e.jsx(rt, {}) }),
      /* @__PURE__ */ e.jsx(xe, { href: t.next, label: i("Next page"), children: /* @__PURE__ */ e.jsx(ct, {}) })
    ] })
  ] });
}
function xe({ href: t, label: s, children: a }) {
  return t === null ? /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", size: "icon", className: "tickets:size-8", disabled: !0, "aria-label": s, children: a }) : /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", size: "icon", className: "tickets:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(w.Link, { href: t, "aria-label": s, children: a }) });
}
const z = (t) => t.subject ?? i("Removed");
function Re({ state: t, label: s }) {
  const a = {
    open: { Icon: lt, variant: "warning", tone: "tickets:text-amber-900! tickets:dark:text-amber-300!" },
    answered: { Icon: dt, variant: "ghost", tone: "tickets:bg-blue-500/10 tickets:text-blue-800! tickets:dark:text-blue-300!" },
    closed: { Icon: ae, variant: "success", tone: "tickets:text-emerald-800! tickets:dark:text-emerald-300!" }
  }, { Icon: r, variant: o, tone: m } = a[t];
  return /* @__PURE__ */ e.jsxs(n.Badge, { variant: o, className: `tickets:gap-1.5 tickets:py-1 tickets:text-[0.8125rem] tickets:font-semibold ${m}`, children: [
    /* @__PURE__ */ e.jsx(r, { "aria-hidden": "true", className: "tickets:size-3.5!" }),
    s
  ] });
}
function Q({ state: t }) {
  return /* @__PURE__ */ e.jsx(Re, { state: t, label: { open: i("Waiting for us"), answered: i("Answered"), closed: i("Closed") }[t] });
}
const re = () => document.documentElement.lang || void 0, B = (t) => new Date(t).toLocaleDateString(re(), { dateStyle: "medium" }), gt = (t) => new Date(t).toLocaleString(re(), { dateStyle: "medium", timeStyle: "short" }), ft = [["day", 86400], ["hour", 3600], ["minute", 60]];
function ce(t) {
  const s = Math.max(60, (Date.now() - new Date(t).getTime()) / 1e3), [a, r] = ft.find(([, o]) => s >= o) ?? ["minute", 60];
  return new Intl.NumberFormat(re(), { style: "unit", unit: a, unitDisplay: "long" }).format(Math.floor(s / r));
}
function We({ items: t }) {
  return t?.length ? /* @__PURE__ */ e.jsx("dl", { className: "tickets:grid tickets:gap-2 tickets:text-sm tickets:[overflow-wrap:anywhere]", children: t.map(({ label: s, text: a }, r) => /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:gap-x-3", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "tickets:text-muted-foreground", children: s }),
    /* @__PURE__ */ e.jsx("dd", { className: "tickets:font-medium", children: a })
  ] }, r)) }) : null;
}
function jt({ url: t, tickets: s }) {
  return n.useBreadcrumbs([{ label: i("Help") }]), /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(w.Head, { title: i("Help") }),
    /* @__PURE__ */ e.jsx(
      n.PageHeader,
      {
        title: i("Help"),
        description: i("Ask us anything. You read our answers here."),
        primary: /* @__PURE__ */ e.jsx(n.Button, { className: "ticket-action", asChild: !0, children: /* @__PURE__ */ e.jsxs(w.Link, { href: `${t}/new`, children: [
          /* @__PURE__ */ e.jsx(ht, { "aria-hidden": "true" }),
          i("New ticket")
        ] }) })
      }
    ),
    /* @__PURE__ */ e.jsxs(n.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: [
      /* @__PURE__ */ e.jsxs(n.Table, { children: [
        /* @__PURE__ */ e.jsx(n.TableHeader, { className: "tickets:bg-muted/60 tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsxs(n.TableRow, { children: [
          /* @__PURE__ */ e.jsx(n.TableHead, { className: "tickets:w-24 tickets:pl-6", children: i("Number") }),
          /* @__PURE__ */ e.jsx(n.TableHead, { children: i("Subject") }),
          /* @__PURE__ */ e.jsx(n.TableHead, { children: i("State") }),
          /* @__PURE__ */ e.jsx(n.TableHead, { className: "tickets:pr-6", children: i("Since") })
        ] }) }),
        /* @__PURE__ */ e.jsxs(n.TableBody, { className: "tickets:max-lg:block", children: [
          s.rows.map((a) => /* @__PURE__ */ e.jsxs(n.TableRow, { className: "ticket-row tickets:relative tickets:max-lg:block tickets:max-lg:px-4 tickets:max-lg:py-3", children: [
            /* @__PURE__ */ e.jsxs(n.TableCell, { className: "tickets:pl-6 tickets:tabular-nums tickets:text-muted-foreground tickets:max-lg:hidden", children: [
              "#",
              a.id
            ] }),
            /* @__PURE__ */ e.jsxs(n.TableCell, { className: "tickets:whitespace-normal tickets:max-lg:block tickets:max-lg:p-0!", children: [
              /* @__PURE__ */ e.jsxs(w.Link, { href: `${t}/${a.id}`, className: "tickets:font-semibold tickets:underline-offset-4 tickets:after:absolute tickets:after:inset-0 tickets:hover:underline tickets:[overflow-wrap:anywhere] tickets:max-lg:line-clamp-2", children: [
                /* @__PURE__ */ e.jsxs("span", { className: "tickets:mr-2 tickets:font-normal tickets:text-muted-foreground tickets:lg:hidden", children: [
                  "#",
                  a.id
                ] }),
                z(a)
              ] }),
              /* @__PURE__ */ e.jsxs("div", { className: "tickets:mt-1.5 tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:text-muted-foreground tickets:lg:hidden", children: [
                /* @__PURE__ */ e.jsx(Q, { state: a.state }),
                /* @__PURE__ */ e.jsx("span", { children: B(a.turned) })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(n.TableCell, { className: "tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsx(Q, { state: a.state }) }),
            /* @__PURE__ */ e.jsx(n.TableCell, { className: "tickets:pr-6 tickets:max-lg:hidden", children: B(a.turned) })
          ] }, a.id)),
          s.rows.length === 0 && /* @__PURE__ */ e.jsx(n.TableRow, { className: "tickets:max-lg:block", children: /* @__PURE__ */ e.jsx(n.TableCell, { colSpan: 4, className: "tickets:h-24 tickets:text-center tickets:whitespace-normal tickets:text-muted-foreground tickets:max-lg:block tickets:max-lg:h-auto tickets:max-lg:py-8", children: i("No tickets yet.") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(Ae, { list: s })
    ] })
  ] });
}
const Fe = ["image/jpeg", "image/png", "image/webp", "application/pdf"], ee = (t) => Math.max(0.1, Math.round(t / 102.4) / 10).toLocaleString(document.documentElement.lang || "en"), te = (t, s, a) => t && s.length > 1 ? `${t.name}: ${a}` : a;
function V(t, s) {
  if (t.length === 0) return;
  if (s === null) return i("You can't send files now. Send your message without them.");
  if (t.length > s.count) return i("Send :count files at most.", { count: s.count });
  const a = t.find(({ type: o }) => o !== "" && !Fe.includes(o));
  if (a) return te(a, t, i("Choose a JPG, PNG, WebP or PDF."));
  const r = t.find(({ size: o }) => o / 1024 > s.kilobytes);
  if (r) return te(r, t, i("This file is too large. It can have :size MB at most.", { size: ee(s.kilobytes) }));
  if (s.total !== null && t.reduce((o, { size: m }) => o + m / 1024, 100) > s.total) return i("These files are too large together. Send them in more than one message.");
}
function le({ form: t, limits: s }) {
  const a = y.useRef(null), r = y.useRef(null), { files: o } = t.data;
  if (s === null && o.length === 0) return null;
  const m = Object.entries(t.errors).filter(([h]) => h.startsWith("files")), x = V(o, s), c = x !== void 0 || m.length > 0, g = (h) => {
    m.length > 0 && t.clearErrors(...m.map(([k]) => k)), t.setData("files", h);
  };
  return /* @__PURE__ */ e.jsxs("div", { ref: r, tabIndex: -1, className: "tickets:grid tickets:min-w-0 tickets:gap-2 tickets:outline-none", children: [
    o.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "tickets:grid tickets:gap-2", children: o.map((h, k) => /* @__PURE__ */ e.jsxs("li", { className: "tickets:flex tickets:min-w-0 tickets:items-center tickets:gap-3 tickets:rounded-md tickets:border tickets:border-border tickets:p-2 tickets:text-sm", children: [
      /* @__PURE__ */ e.jsx(bt, { file: h }),
      /* @__PURE__ */ e.jsx("span", { className: "tickets:min-w-0 tickets:flex-1 tickets:truncate", children: h.name }),
      /* @__PURE__ */ e.jsx("span", { className: "tickets:shrink-0 tickets:text-muted-foreground", children: i(":size MB", { size: ee(h.size / 1024) }) }),
      /* @__PURE__ */ e.jsx(n.Button, { type: "button", variant: "ghost", size: "icon", className: "tickets:size-8 tickets:shrink-0", disabled: t.processing, "aria-label": i("Take out :name", { name: h.name }), onClick: () => {
        g(o.filter((f, l) => l !== k)), r.current?.focus();
      }, children: /* @__PURE__ */ e.jsx(pt, { "aria-hidden": "true" }) })
    ] }, `${h.name}-${h.lastModified}-${k}`)) }),
    c && /* @__PURE__ */ e.jsx("div", { id: "files-error", role: "alert", className: "tickets:text-sm tickets:text-destructive tickets:[overflow-wrap:anywhere]", children: x ?? m.map(([h, k]) => /* @__PURE__ */ e.jsx("p", { children: te(o[Number(h.split(".")[1])], o, k) }, h)) }),
    s !== null && /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-x-3 tickets:gap-y-2 tickets:text-sm tickets:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("input", { ref: a, type: "file", multiple: !0, accept: Fe.join(","), hidden: !0, onChange: ({ target: h }) => {
        g([...o, ...h.files ?? []]), h.value = "";
      } }),
      /* @__PURE__ */ e.jsxs(n.Button, { type: "button", variant: "outline", size: "sm", disabled: t.processing || o.length >= s.count, "aria-describedby": c ? "files-help files-error" : "files-help", onClick: () => a.current?.click(), children: [
        /* @__PURE__ */ e.jsx(ut, { "aria-hidden": "true" }),
        i("Attach files")
      ] }),
      /* @__PURE__ */ e.jsx("span", { id: "files-help", children: t.processing && o.length > 0 ? i("Sending: :percent%", { percent: Math.round(t.progress?.percentage ?? 0) }) : i("JPG, PNG, WebP or PDF, :size MB at most.", { size: ee(s.kilobytes) }) })
    ] })
  ] });
}
function bt({ file: t }) {
  const [s, a] = y.useState(null);
  return y.useEffect(() => {
    const r = t.type.startsWith("image/") ? URL.createObjectURL(t) : null;
    return a(r), () => {
      r && URL.revokeObjectURL(r);
    };
  }, [t]), s ? /* @__PURE__ */ e.jsx("img", { src: s, alt: "", onError: () => a(null), className: "tickets:size-10 tickets:shrink-0 tickets:rounded-sm tickets:object-cover" }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:grid tickets:size-10 tickets:shrink-0 tickets:place-items-center", children: /* @__PURE__ */ e.jsx(ze, { "aria-hidden": "true", className: "tickets:size-5 tickets:text-muted-foreground" }) });
}
function T({ id: t, label: s, required: a = !1, help: r, error: o, children: m }) {
  const x = [r && `${t}-help`, o && `${t}-error`].filter(Boolean).join(" ");
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:content-start tickets:scroll-my-20 tickets:gap-2", children: [
    /* @__PURE__ */ e.jsx(n.Label, { htmlFor: t, children: /* @__PURE__ */ e.jsxs("span", { className: "tickets:inline-flex tickets:items-center tickets:gap-1", children: [
      s,
      a && /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", className: "tickets:text-destructive", children: "*" })
    ] }) }),
    m({ id: t, "aria-required": a || void 0, "aria-invalid": !!o, "aria-describedby": x || void 0 }),
    r && /* @__PURE__ */ e.jsx("p", { id: `${t}-help`, className: "tickets:text-sm tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: r }),
    o && /* @__PURE__ */ e.jsx("p", { id: `${t}-error`, role: "alert", className: "tickets:text-sm tickets:text-destructive", children: o })
  ] });
}
const O = () => window.setTimeout(() => {
  const t = document.querySelector('form [aria-invalid="true"]');
  t?.focus({ preventScroll: !0 }), t?.parentElement?.scrollIntoView({ block: "nearest" });
});
function F({ alert: t = !1, children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { role: t ? "alert" : "status", className: "tickets:flex tickets:items-start tickets:gap-2 tickets:rounded-md tickets:bg-amber-500/10 tickets:p-3 tickets:text-sm tickets:text-amber-800 tickets:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(mt, { "aria-hidden": "true", className: "tickets:mt-0.5 tickets:size-4 tickets:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: s })
  ] });
}
function oe() {
  return /* @__PURE__ */ e.jsx(F, { children: i("You are using the panel as someone else, so you can only look.") });
}
const R = "account";
function wt({ url: t, workspaces: s, fields: a, categories: r, intro: o, limits: m, impersonating: x }) {
  n.useBreadcrumbs([{ label: i("Help"), href: t }, { label: i("New ticket") }]);
  const c = w.useForm({ workspace_id: s.length === 0 ? null : void 0, fields: {}, category: "", subject: "", body: "", files: [] });
  n.useUnsavedChanges(c.isDirty);
  const g = c.data.workspace_id, h = s.find(({ id: d }) => String(d) === g), k = g === void 0 ? [] : a?.[g ?? R] ?? [], f = (d) => {
    d.preventDefault(), c.transform(({ workspace_id: u, ...p }) => u === void 0 ? p : { ...p, workspace_id: u }), c.post(t, {
      preserveScroll: "errors",
      onError(u) {
        const p = { ...c.data.fields };
        for (const b in p)
          u[`fields.${b}`] && delete p[b];
        c.setData("fields", p), O();
      }
    });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:max-w-3xl tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(w.Head, { title: i("New ticket") }),
    /* @__PURE__ */ e.jsx(n.PageHeader, { title: i("New ticket") }),
    x && /* @__PURE__ */ e.jsx(oe, {}),
    o !== "" && /* @__PURE__ */ e.jsx("p", { className: "tickets:text-sm tickets:whitespace-pre-line tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: o }),
    /* @__PURE__ */ e.jsx("form", { noValidate: !0, onSubmit: f, children: /* @__PURE__ */ e.jsxs(n.Card, { children: [
      /* @__PURE__ */ e.jsxs(n.CardContent, { className: "tickets:grid tickets:gap-5", children: [
        s.length > 0 && /* @__PURE__ */ e.jsx(T, { id: "workspace", label: i("What is it about?"), required: !0, error: c.errors.workspace_id, help: l(), children: (d) => /* @__PURE__ */ e.jsxs(n.Select, { value: g === null ? R : g ?? "", onValueChange: (u) => {
          c.setData({ ...c.data, workspace_id: u === R ? null : u, fields: {} }), c.clearErrors("workspace_id", "fields", ...Object.keys(c.data.fields).map((p) => `fields.${p}`));
        }, children: [
          /* @__PURE__ */ e.jsx(n.SelectTrigger, { ...d, className: "tickets:w-full", children: /* @__PURE__ */ e.jsx(n.SelectValue, { placeholder: i("Choose…") }) }),
          /* @__PURE__ */ e.jsxs(n.SelectContent, { children: [
            s.map(({ id: u, name: p }) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: String(u), children: p }, u)),
            /* @__PURE__ */ e.jsx(n.SelectItem, { value: R, children: i("My account") })
          ] })
        ] }) }),
        Object.entries(c.errors).map(([d, u]) => d.startsWith("fields.") && !k.some((p) => d === `fields.${p.name}`) && /* @__PURE__ */ e.jsx("p", { role: "alert", className: "tickets:text-sm tickets:text-destructive", children: u }, d)),
        k.map(({ name: d, label: u, options: p }) => /* @__PURE__ */ e.jsx(T, { id: `field-${d}`, label: u, error: c.errors[`fields.${d}`], children: (b) => /* @__PURE__ */ e.jsxs(n.Select, { value: c.data.fields[d] ? `key-${c.data.fields[d]}` : "none", onValueChange: (N) => {
          c.setData("fields", { ...c.data.fields, [d]: N === "none" ? "" : N.slice(4) }), c.clearErrors(`fields.${d}`);
        }, children: [
          /* @__PURE__ */ e.jsx(n.SelectTrigger, { ...b, className: "tickets:w-full", children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
          /* @__PURE__ */ e.jsxs(n.SelectContent, { children: [
            /* @__PURE__ */ e.jsx(n.SelectItem, { value: "none", children: i("No selection") }),
            p.map((N) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: `key-${N.value}`, children: N.label }, N.value))
          ] })
        ] }) }, d)),
        r.length > 0 && /* @__PURE__ */ e.jsx(T, { id: "category", label: i("Category"), required: !0, error: c.errors.category, children: (d) => /* @__PURE__ */ e.jsxs(n.Select, { value: c.data.category, onValueChange: (u) => c.setData("category", u), children: [
          /* @__PURE__ */ e.jsx(n.SelectTrigger, { ...d, className: "tickets:w-full", children: /* @__PURE__ */ e.jsx(n.SelectValue, { placeholder: i("Choose…") }) }),
          /* @__PURE__ */ e.jsx(n.SelectContent, { children: r.map((u) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: u, children: u }, u)) })
        ] }) }),
        /* @__PURE__ */ e.jsx(T, { id: "subject", label: i("Subject"), required: !0, error: c.errors.subject, children: (d) => /* @__PURE__ */ e.jsx(n.Input, { ...d, maxLength: m.subject, autoComplete: "off", value: c.data.subject, onChange: (u) => c.setData("subject", u.target.value) }) }),
        /* @__PURE__ */ e.jsx(T, { id: "body", label: i("Your message"), required: !0, error: c.errors.body, help: i("Tell us what you did, and what you expected to happen."), children: (d) => /* @__PURE__ */ e.jsx(n.Textarea, { ...d, rows: 8, maxLength: m.body, value: c.data.body, onChange: (u) => c.setData("body", u.target.value) }) }),
        /* @__PURE__ */ e.jsx(le, { form: c, limits: m.files })
      ] }),
      /* @__PURE__ */ e.jsx(n.CardFooter, { children: /* @__PURE__ */ e.jsx(n.Button, { type: "submit", className: "ticket-action tickets:max-sm:w-full", disabled: c.processing || x || V(c.data.files, m.files) !== void 0, children: i("Send ticket") }) })
    ] }) })
  ] });
  function l() {
    if (g !== void 0)
      return h?.reader ? i(":name, the owner of :workspace, can read this too.", { name: h.reader, workspace: h.name }) : i("Nobody else in your workspaces can read this.");
  }
}
const yt = { customer: "", staff: "tickets:bg-muted/60", note: "tickets:bg-amber-500/10" };
function Oe({ messages: t, older: s, files: a, isNew: r = () => !1 }) {
  const [o, m] = y.useState(!1), x = () => w.router.reload({ data: { messages: s }, only: ["messages", "older"], replace: !0, onStart: () => m(!0), onFinish: () => m(!1) });
  return /* @__PURE__ */ e.jsxs(n.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: [
    s !== null && /* @__PURE__ */ e.jsx("div", { className: "tickets:border-b tickets:border-border tickets:p-2 tickets:text-center", children: /* @__PURE__ */ e.jsx(n.Button, { variant: "ghost", size: "sm", disabled: o, onClick: x, children: i("Show older messages") }) }),
    /* @__PURE__ */ e.jsx("ol", { className: "tickets:divide-y tickets:divide-border", children: t.map((c, g) => /* @__PURE__ */ e.jsxs("li", { className: `tickets:px-4 tickets:py-4 tickets:sm:px-6 ${yt[c.side]}`, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-baseline tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:min-w-0 tickets:flex-wrap tickets:items-center tickets:gap-x-2 tickets:gap-y-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium tickets:[overflow-wrap:anywhere]", children: c.name }),
          c.side === "staff" && /* @__PURE__ */ e.jsxs(n.Badge, { variant: "outline", children: [
            /* @__PURE__ */ e.jsx(ot, { "aria-hidden": "true" }),
            i("Our team")
          ] }),
          c.side === "note" && /* @__PURE__ */ e.jsxs(n.Badge, { variant: "warning", className: "tickets:text-amber-800 tickets:dark:text-amber-300", children: [
            /* @__PURE__ */ e.jsx(Z, { "aria-hidden": "true" }),
            i("Internal note")
          ] }),
          r(c) && /* @__PURE__ */ e.jsx(n.Badge, { children: i("New") })
        ] }),
        /* @__PURE__ */ e.jsx("time", { dateTime: c.at, className: "tickets:text-[0.8125rem] tickets:text-muted-foreground", children: gt(c.at) })
      ] }),
      c.body === null ? /* @__PURE__ */ e.jsx("p", { className: "tickets:mt-1.5 tickets:text-sm tickets:text-muted-foreground tickets:italic", children: i("Removed") }) : /* @__PURE__ */ e.jsx("p", { dir: "auto", className: "tickets:mt-1.5 tickets:text-sm tickets:leading-relaxed tickets:whitespace-pre-wrap tickets:[overflow-wrap:anywhere]", children: c.body }),
      c.files.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "tickets:mt-3 tickets:flex tickets:flex-wrap tickets:gap-2", children: c.files.map(({ id: h, kind: k }, f) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx("a", { href: `${a}/${h}`, target: "_blank", rel: "noopener", className: "tickets:flex tickets:h-20 tickets:items-center tickets:gap-2 tickets:overflow-hidden tickets:rounded-md tickets:border tickets:border-border tickets:bg-card tickets:text-sm tickets:hover:border-foreground/40", children: k === "jpg" ? /* @__PURE__ */ e.jsx("img", { src: `${a}/${h}`, alt: i("Attachment :number", { number: f + 1 }), loading: "lazy", className: "tickets:h-full tickets:max-w-40 tickets:min-w-20 tickets:object-cover" }) : /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:items-center tickets:gap-2 tickets:px-4", children: [
        /* @__PURE__ */ e.jsx(ze, { "aria-hidden": "true", className: "tickets:size-5 tickets:shrink-0 tickets:text-muted-foreground" }),
        i("Attachment :number", { number: f + 1 }),
        " (PDF)"
      ] }) }) }, h)) })
    ] }, c.id ?? g)) })
  ] });
}
function Nt({ url: t, ticket: s, details: a, messages: r, older: o, limits: m, impersonating: x }) {
  n.useBreadcrumbs([{ label: i("Help"), href: t }, { label: `#${s.id}` }]);
  const c = w.useForm({}), g = w.useForm({ body: "", files: [] }), [h, k] = n.useConfirm(), f = () => c.post(`${t}/${s.id}/close`, { preserveScroll: !0 }), l = () => g.isDirty ? h(i("Your reply isn't sent yet. Mark this ticket as done without sending it?"), f, { label: i("Mark as done") }) : f();
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:max-w-3xl tickets:flex-col tickets:gap-6", children: [
    k,
    /* @__PURE__ */ e.jsx(w.Head, { title: `#${s.id} ${z(s)}` }),
    /* @__PURE__ */ e.jsx(
      n.PageHeader,
      {
        title: /* @__PURE__ */ e.jsx("span", { className: "tickets:block tickets:whitespace-normal tickets:[overflow-wrap:anywhere]", children: z(s) }),
        description: /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2", children: [
          "#",
          s.id,
          " ",
          /* @__PURE__ */ e.jsx(Q, { state: s.state })
        ] }),
        actions: s.state !== "closed" && /* @__PURE__ */ e.jsxs(n.Button, { variant: "outline", className: "ticket-complete", disabled: c.processing || x, onClick: l, children: [
          /* @__PURE__ */ e.jsx(ae, { "aria-hidden": "true" }),
          i("Mark as done")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(We, { items: a }),
    x && /* @__PURE__ */ e.jsx(oe, {}),
    /* @__PURE__ */ e.jsx(Oe, { messages: r, older: o, files: `${t}/${s.id}/files` }),
    s.takesReplies ? /* @__PURE__ */ e.jsx(vt, { form: g, url: `${t}/${s.id}/reply`, closed: s.state === "closed", limits: m, disabled: x }) : /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-3 tickets:text-sm tickets:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("p", { children: i("This ticket is closed. Do you still need help?") }),
      /* @__PURE__ */ e.jsx(n.Button, { className: "ticket-action", asChild: !0, children: /* @__PURE__ */ e.jsx(w.Link, { href: `${t}/new`, children: i("Open a new ticket") }) })
    ] })
  ] });
}
function vt({ form: t, url: s, closed: a, limits: r, disabled: o }) {
  n.useUnsavedChanges(t.isDirty);
  const m = (x) => {
    x.preventDefault(), t.post(s, { preserveScroll: !0, onError: O, onSuccess: () => t.reset() });
  };
  return /* @__PURE__ */ e.jsx("form", { noValidate: !0, onSubmit: m, children: /* @__PURE__ */ e.jsxs(n.Card, { children: [
    /* @__PURE__ */ e.jsxs(n.CardContent, { className: "tickets:grid tickets:gap-5", children: [
      /* @__PURE__ */ e.jsx(T, { id: "body", label: i("Your reply"), required: !0, error: t.errors.body, help: a && i("This ticket is closed. Your reply opens it again."), children: (x) => /* @__PURE__ */ e.jsx(n.Textarea, { ...x, rows: 5, maxLength: r.body, value: t.data.body, onChange: (c) => t.setData("body", c.target.value) }) }),
      /* @__PURE__ */ e.jsx(le, { form: t, limits: r.files })
    ] }),
    /* @__PURE__ */ e.jsx(n.CardFooter, { children: /* @__PURE__ */ e.jsxs(n.Button, { type: "submit", className: "ticket-action tickets:max-sm:w-full", disabled: t.processing || o || V(t.data.files, r.files) !== void 0, children: [
      /* @__PURE__ */ e.jsx(kt, { "aria-hidden": "true" }),
      i("Send reply")
    ] }) })
  ] }) });
}
function P(t, s) {
  const a = new URLSearchParams(Object.entries(s).filter(([, r]) => r != null && r !== "").map(([r, o]) => [r, String(o)])).toString();
  return a === "" ? t : `${t}?${a}`;
}
const se = (t) => t.workspace ?? i("Own account");
function ie({ state: t }) {
  return /* @__PURE__ */ e.jsx(Re, { state: t, label: { open: i("To answer"), answered: i("Waiting for the customer"), closed: i("Closed") }[t] });
}
function Ve({ of: t }) {
  return t === 0 ? null : /* @__PURE__ */ e.jsx(n.Badge, { variant: t > 0 ? "destructive" : "outline", children: t > 0 ? i("High priority") : i("Low priority") });
}
const St = (t) => i("Waits for :time", { time: ce(t.turned) });
function Ct({ url: t, query: s, tickets: a, waiting: r, categories: o }) {
  n.useBreadcrumbs([{ label: i("Tickets") }]);
  const { search: m, state: x, ...c } = s, g = (l) => {
    const d = { ...s, ...l }, u = d.search === "" ? "open" : "all";
    w.router.get(P(t, { ...d, state: d.state === u ? null : d.state }), {}, { preserveState: !0, replace: !0 });
  }, h = " any", k = [
    { label: i("State"), name: "state", all: null, options: [["open", i("To answer")], ["answered", i("Waiting for the customer")], ["closed", i("Closed")], ["all", i("All tickets")]] },
    { label: i("Handled by"), name: "who", all: i("Any colleague"), options: [["me", i("My tickets")], ["nobody", i("Not taken yet")]] },
    ...o.length > 0 || s.category ? [{ label: i("Category"), name: "category", all: i("All categories"), options: [.../* @__PURE__ */ new Set([...o, ...s.category ? [s.category] : []])].map((l) => [l, l]) }] : [],
    { label: i("Priority"), name: "priority", all: i("Any priority"), options: [["1", i("High priority")], ["0", i("Normal priority")], ["-1", i("Low priority")]] }
  ], f = m !== "" || Object.values(c).some((l) => l !== null);
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(w.Head, { title: i("Tickets") }),
    /* @__PURE__ */ e.jsx(n.PageHeader, { title: i("Tickets"), description: r.since === null ? i("Nobody waits for an answer.") : i("To answer: :count. The longest waits for :time.", { count: r.count, time: ce(r.since) }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:max-sm:grid tickets:max-sm:grid-cols-2", children: [
      /* @__PURE__ */ e.jsx("div", { className: "tickets:max-sm:col-span-2 tickets:sm:w-72", children: /* @__PURE__ */ e.jsx(n.SearchInput, { value: m, onSearch: (l) => g({ search: l, state: l === "" ? "open" : "all" }), placeholder: i("Number, subject or customer…") }) }),
      k.map(({ label: l, name: d, all: u, options: p }) => /* @__PURE__ */ e.jsxs(n.Select, { value: s[d] ?? h, onValueChange: (b) => g({ [d]: b === h ? null : b }), children: [
        /* @__PURE__ */ e.jsx(n.SelectTrigger, { className: "tickets:min-w-0 tickets:max-sm:text-sm tickets:sm:w-auto", "aria-label": l, children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(n.SelectContent, { children: [
          u !== null && /* @__PURE__ */ e.jsx(n.SelectItem, { value: h, children: u }),
          p.map(([b, N]) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: b, children: N }, b))
        ] })
      ] }, d))
    ] }),
    /* @__PURE__ */ e.jsxs(n.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: [
      /* @__PURE__ */ e.jsxs(n.Table, { children: [
        /* @__PURE__ */ e.jsx(n.TableHeader, { className: "tickets:bg-muted/60 tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsxs(n.TableRow, { children: [
          /* @__PURE__ */ e.jsx(n.TableHead, { className: "tickets:pl-6", children: i("Subject") }),
          /* @__PURE__ */ e.jsx(n.TableHead, { children: i("Customer") }),
          /* @__PURE__ */ e.jsx(n.TableHead, { children: i("Handled by") }),
          /* @__PURE__ */ e.jsx(n.TableHead, { className: "tickets:pr-6", children: i(x === "open" ? "Waiting time" : "State") })
        ] }) }),
        /* @__PURE__ */ e.jsxs(n.TableBody, { className: "tickets:max-lg:block", children: [
          a.rows.map((l) => /* @__PURE__ */ e.jsxs(n.TableRow, { className: "ticket-row tickets:relative tickets:max-lg:block tickets:max-lg:px-4 tickets:max-lg:py-3", children: [
            /* @__PURE__ */ e.jsxs(n.TableCell, { className: "tickets:pl-6 tickets:whitespace-normal tickets:max-lg:block tickets:max-lg:p-0!", children: [
              /* @__PURE__ */ e.jsx(w.Link, { href: P(`${t}/${l.id}`, c), className: "tickets:line-clamp-2 tickets:font-semibold tickets:underline-offset-4 tickets:after:absolute tickets:after:inset-0 tickets:hover:underline tickets:[overflow-wrap:anywhere]", children: z(l) }),
              /* @__PURE__ */ e.jsxs("div", { className: "tickets:mt-1 tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-x-2 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: [
                /* @__PURE__ */ e.jsxs("span", { children: [
                  "#",
                  l.id,
                  /* @__PURE__ */ e.jsxs("span", { className: "tickets:lg:hidden", children: [
                    " · ",
                    l.customer,
                    " · ",
                    se(l)
                  ] }),
                  l.category && ` · ${l.category}`
                ] }),
                /* @__PURE__ */ e.jsx(Ve, { of: l.priority }),
                /* @__PURE__ */ e.jsxs("span", { className: "tickets:inline-flex tickets:items-center tickets:gap-1 tickets:lg:hidden", children: [
                  /* @__PURE__ */ e.jsx(xt, { "aria-hidden": "true", className: "tickets:size-3.5 tickets:shrink-0" }),
                  /* @__PURE__ */ e.jsxs("span", { className: "tickets:sr-only", children: [
                    i("Handled by"),
                    " "
                  ] }),
                  l.assignee ?? i("Not taken yet")
                ] })
              ] }),
              /* @__PURE__ */ e.jsx("div", { className: "tickets:mt-1.5 tickets:text-[0.8125rem] tickets:lg:hidden", children: /* @__PURE__ */ e.jsx(pe, { ticket: l }) })
            ] }),
            /* @__PURE__ */ e.jsxs(n.TableCell, { className: "tickets:whitespace-normal tickets:max-lg:hidden tickets:[overflow-wrap:anywhere]", children: [
              l.customer,
              /* @__PURE__ */ e.jsx("div", { className: "tickets:text-[0.8125rem] tickets:text-muted-foreground", children: se(l) })
            ] }),
            /* @__PURE__ */ e.jsx(n.TableCell, { className: "tickets:min-w-36 tickets:whitespace-normal tickets:max-lg:hidden", children: l.assignee ?? /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: i("Not taken yet") }) }),
            /* @__PURE__ */ e.jsx(n.TableCell, { className: "tickets:pr-6 tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsx(pe, { ticket: l }) })
          ] }, l.id)),
          a.rows.length === 0 && /* @__PURE__ */ e.jsx(n.TableRow, { className: "tickets:max-lg:block", children: /* @__PURE__ */ e.jsx(n.TableCell, { colSpan: 4, className: "tickets:h-24 tickets:text-center tickets:whitespace-normal tickets:text-muted-foreground tickets:max-lg:block tickets:max-lg:h-auto tickets:max-lg:py-8", children: i(f ? "No ticket matches this." : x === "open" ? "Nobody waits for an answer." : "No tickets yet.") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(Ae, { list: a })
    ] })
  ] });
}
function pe({ ticket: t }) {
  return /* @__PURE__ */ e.jsxs("span", { className: "tickets:inline-flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:max-lg:w-full tickets:max-lg:justify-between", children: [
    /* @__PURE__ */ e.jsx(ie, { state: t.state }),
    t.state === "open" ? /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium", children: ce(t.turned) }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: B(t.turned) })
  ] });
}
const J = (t) => t.at(-1)?.id ?? 0;
function Tt(t) {
  return /* @__PURE__ */ e.jsx($t, { ...t }, t.ticket.id);
}
function $t({ url: t, filters: s, ticket: a, details: r, messages: o, older: m, customer: x, workspace: c, owner: g, plan: h, readers: k, others: f, next: l, colleagues: d, categories: u, limits: p, removed: b, may: N, impersonating: M }) {
  n.useBreadcrumbs([{ label: i("Tickets"), href: P(t, s) }, { label: `#${a.id}` }]);
  const D = (j) => P(`${t}/${a.id}${j}`, s), [_, U] = y.useState(J(o)), [q, I] = y.useState(!1), E = q ? J(o) : _, [Ue, Y] = y.useState(!1), S = w.useForm({ body: "", files: [] }), $ = w.useForm({ note: "" }), L = w.useForm({}), de = { ...S.errors, ...L.errors }, A = !N.answer || M, ue = S.processing || A || V(S.data.files, p.files) !== void 0;
  n.useUnsavedChanges(S.data.body.trim() !== "" || S.data.files.length > 0 || $.data.note.trim() !== "");
  const he = (j) => {
    I(j.seen !== void 0), O();
  }, K = (j) => {
    const { messages: C } = j.props;
    C !== void 0 && (U(J(C)), I(!1));
  }, ke = (j) => {
    if ($.data.note.trim() !== "")
      return Y(!0);
    L.clearErrors(), S.transform((C) => ({ ...C, seen: E, next: j })), S.post(D("/answer"), { preserveScroll: !j, onError: he, onSuccess: (C) => {
      S.reset(), K(C);
    } });
  }, qe = (j) => {
    j.preventDefault(), S.clearErrors("body"), $.post(D("/note"), {
      preserveScroll: !0,
      onError: O,
      onSuccess: (C) => {
        $.reset(), Y(!1), C.props.messages.filter((Ke) => Ke.id > _).length === 1 && K(C);
      }
    });
  }, Ye = () => {
    S.clearErrors(), L.transform(() => ({ seen: E })), L.post(D("/close"), { preserveScroll: !0, onError: he, onSuccess: K });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(w.Head, { title: `#${a.id} ${z(a)}` }),
    /* @__PURE__ */ e.jsx(
      n.PageHeader,
      {
        title: /* @__PURE__ */ e.jsx("span", { className: "tickets:block tickets:whitespace-normal tickets:[overflow-wrap:anywhere]", children: z(a) }),
        description: /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2", children: [
          "#",
          a.id,
          " ",
          /* @__PURE__ */ e.jsx(ie, { state: a.state }),
          /* @__PURE__ */ e.jsx(Ve, { of: a.priority }),
          a.state === "open" && St(a)
        ] }),
        actions: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          N.answer && a.state !== "closed" && /* @__PURE__ */ e.jsxs(n.Button, { variant: "outline", className: "ticket-complete", disabled: L.processing || A, onClick: Ye, children: [
            /* @__PURE__ */ e.jsx(ae, { "aria-hidden": "true" }),
            i("Mark as done")
          ] }),
          l !== null && /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsxs(w.Link, { href: P(`${t}/${l}`, s), children: [
            i("Next ticket"),
            /* @__PURE__ */ e.jsx(me, { "aria-hidden": "true" })
          ] }) })
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(We, { items: r }),
    M && /* @__PURE__ */ e.jsx(oe, {}),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:grid-cols-1 tickets:items-start tickets:gap-6 tickets:xl:grid-cols-[minmax(0,1fr)_20rem]", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:min-w-0 tickets:flex-col tickets:gap-6", children: [
        /* @__PURE__ */ e.jsx(Oe, { messages: o, older: m, files: `${t}/${a.id}/files`, isNew: ({ id: j = 0 }) => j > _ }),
        de.seen && /* @__PURE__ */ e.jsx(F, { alert: !0, children: de.seen }),
        b && /* @__PURE__ */ e.jsx(F, { children: i("What was in this ticket is removed, so nothing can be added.") }),
        !b && k.length === 0 && /* @__PURE__ */ e.jsx(F, { children: i("Nobody of the customer's side can read this ticket any more, so it can't be answered.") }),
        N.answer && !b && k.length > 0 && /* @__PURE__ */ e.jsx("form", { noValidate: !0, onSubmit: (j) => {
          j.preventDefault(), ke(l !== null);
        }, children: /* @__PURE__ */ e.jsxs(n.Card, { children: [
          /* @__PURE__ */ e.jsxs(n.CardContent, { className: "tickets:grid tickets:gap-5", children: [
            /* @__PURE__ */ e.jsx(T, { id: "body", label: i("Answer to the customer"), required: !0, error: S.errors.body, help: i("Can be read by: :names", { names: k.join(", ") }), children: (j) => /* @__PURE__ */ e.jsx(n.Textarea, { ...j, rows: 6, maxLength: p.body, value: S.data.body, onChange: (C) => S.setData("body", C.target.value) }) }),
            /* @__PURE__ */ e.jsx(le, { form: S, limits: p.files })
          ] }),
          /* @__PURE__ */ e.jsxs(n.CardFooter, { className: "tickets:flex-wrap tickets:gap-2", children: [
            l !== null && /* @__PURE__ */ e.jsxs(n.Button, { type: "submit", className: "ticket-action tickets:max-sm:w-full", disabled: ue, children: [
              i("Send, then the next one"),
              /* @__PURE__ */ e.jsx(me, { "aria-hidden": "true" })
            ] }),
            /* @__PURE__ */ e.jsx(n.Button, { type: l === null ? "submit" : "button", variant: l === null ? "default" : "outline", className: `tickets:max-sm:w-full ${l === null ? "ticket-action" : ""}`, disabled: ue, onClick: l === null ? void 0 : () => ke(!1), children: i("Send answer") })
          ] })
        ] }) }),
        N.answer && !b && /* @__PURE__ */ e.jsx("form", { noValidate: !0, onSubmit: qe, children: /* @__PURE__ */ e.jsxs(n.Card, { className: "tickets:border-amber-500/40 tickets:bg-amber-500/10", children: [
          /* @__PURE__ */ e.jsx(n.CardContent, { children: /* @__PURE__ */ e.jsx(T, { id: "note", label: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(Z, { "aria-hidden": "true", className: "tickets:size-3.5" }),
            i("Internal note")
          ] }), required: !0, error: $.errors.note ?? (Ue ? i("This note isn't saved yet. Save or empty it, and then send your answer.") : void 0), help: i("Only for your colleagues. Customers never see it."), children: (j) => /* @__PURE__ */ e.jsx(n.Textarea, { ...j, rows: 2, maxLength: p.body, className: "tickets:bg-card", value: $.data.note, onChange: (C) => {
            $.setData("note", C.target.value), Y(!1);
          } }) }) }),
          /* @__PURE__ */ e.jsx(n.CardFooter, { children: /* @__PURE__ */ e.jsxs(n.Button, { type: "submit", variant: "outline", className: "tickets:max-sm:w-full", disabled: $.processing || A, children: [
            /* @__PURE__ */ e.jsx(Z, { "aria-hidden": "true" }),
            i("Save note")
          ] }) })
        ] }) })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:items-start tickets:gap-6 tickets:md:grid-cols-2 tickets:xl:grid-cols-1", children: [
        /* @__PURE__ */ e.jsx(zt, { ticket: a, colleagues: d, categories: u, disabled: A, url: D("") }),
        /* @__PURE__ */ e.jsxs(n.Card, { children: [
          /* @__PURE__ */ e.jsx(n.CardHeader, { children: /* @__PURE__ */ e.jsx(n.CardTitle, { children: i("Customer") }) }),
          /* @__PURE__ */ e.jsx(n.CardContent, { children: /* @__PURE__ */ e.jsxs("dl", { className: "tickets:grid tickets:gap-4 tickets:text-sm tickets:[overflow-wrap:anywhere]", children: [
            /* @__PURE__ */ e.jsxs(W, { label: i("Opened by"), children: [
              x === null ? a.customer : /* @__PURE__ */ e.jsx(ge, { ...x }),
              x?.since && /* @__PURE__ */ e.jsx("div", { className: "tickets:text-muted-foreground", children: i("Account since :day", { day: B(x.since) }) })
            ] }),
            /* @__PURE__ */ e.jsx(W, { label: i("Is about"), children: c?.url ? /* @__PURE__ */ e.jsx(ne, { href: c.url, children: c.name }) : se(a) }),
            g !== null && /* @__PURE__ */ e.jsx(W, { label: i("Owner"), children: /* @__PURE__ */ e.jsx(ge, { ...g }) }),
            /* @__PURE__ */ e.jsx(W, { label: i("Plan"), children: h ?? i("No plan") })
          ] }) })
        ] }),
        f.length > 0 && /* @__PURE__ */ e.jsxs(n.Card, { children: [
          /* @__PURE__ */ e.jsx(n.CardHeader, { children: /* @__PURE__ */ e.jsx(n.CardTitle, { children: i("Other tickets") }) }),
          /* @__PURE__ */ e.jsx(n.CardContent, { children: /* @__PURE__ */ e.jsx("ul", { className: "tickets:grid tickets:gap-4 tickets:text-sm", children: f.map((j) => /* @__PURE__ */ e.jsxs("li", { className: "tickets:grid tickets:justify-items-start tickets:gap-1 tickets:[overflow-wrap:anywhere]", children: [
            /* @__PURE__ */ e.jsx(ne, { href: `${t}/${j.id}`, children: z(j) }),
            /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:text-[0.8125rem] tickets:text-muted-foreground", children: [
              /* @__PURE__ */ e.jsx(ie, { state: j.state }),
              B(j.turned)
            ] })
          ] }, j.id)) }) })
        ] })
      ] })
    ] })
  ] });
}
function zt({ url: t, ticket: s, colleagues: a, categories: r, disabled: o }) {
  const [m, x] = y.useState(!1), c = " none", g = (k, f) => w.router.patch(t, { [k]: f }, { preserveScroll: !0, preserveState: !0, onStart: () => x(!0), onFinish: () => x(!1) }), h = [
    { id: "assignee_id", label: i("Handled by"), value: s.assigneeId?.toString() ?? c, options: [[c, i("Not taken yet")], ...[...a].sort((k, f) => Number(f.you) - Number(k.you)).map(({ id: k, name: f, you: l }) => [k.toString(), l ? `${f} (${i("you")})` : f])] },
    { id: "priority", label: i("Priority"), value: s.priority.toString(), options: [["1", i("High priority")], ["0", i("Normal priority")], ["-1", i("Low priority")]] },
    ...r.length > 0 ? [{ id: "category", label: i("Category"), value: s.category ?? c, options: [[c, i("Without a category")], ...r.map((k) => [k, k])] }] : []
  ];
  return /* @__PURE__ */ e.jsx(n.Card, { children: /* @__PURE__ */ e.jsx(n.CardContent, { className: "tickets:grid tickets:gap-5", children: h.map(({ id: k, label: f, value: l, options: d }) => /* @__PURE__ */ e.jsx(T, { id: k, label: f, children: (u) => /* @__PURE__ */ e.jsxs(n.Select, { value: l, disabled: o || m, onValueChange: (p) => g(k, p === c ? null : p), children: [
    /* @__PURE__ */ e.jsx(n.SelectTrigger, { ...u, className: "tickets:w-full", children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
    /* @__PURE__ */ e.jsx(n.SelectContent, { children: d.map(([p, b]) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: p, children: b }, p)) })
  ] }) }, k)) }) });
}
function W({ label: t, children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:min-w-0", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "tickets:text-muted-foreground", children: t }),
    /* @__PURE__ */ e.jsx("dd", { className: "tickets:mt-0.5", children: s })
  ] });
}
function ge({ name: t, email: s, url: a }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a ? /* @__PURE__ */ e.jsx(ne, { href: a, children: t }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium", children: t }),
    /* @__PURE__ */ e.jsx("div", { className: "tickets:text-muted-foreground", children: s })
  ] });
}
function ne({ href: t, children: s }) {
  return /* @__PURE__ */ e.jsx(w.Link, { href: t, className: "tickets:font-medium tickets:underline-offset-4 tickets:hover:underline", children: s });
}
Ge({
  pages: {
    // Customers
    "Tickets/Help/Index": jt,
    "Tickets/Help/New": wt,
    "Tickets/Help/Show": Nt,
    // Staff
    "Tickets/Staff/Index": Ct,
    "Tickets/Staff/Show": Tt
  }
});
