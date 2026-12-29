function fe() {
  const t = globalThis.Sunrice;
  if (!t)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return t;
}
function Ke(t) {
  const s = fe();
  if (s.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${s.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [n, r] of Object.entries(t.pages ?? {}))
    s.registerPage(n, r);
  for (const [n, r] of Object.entries(t.lazyPages ?? {}))
    s.registerPageLoader(n, r);
}
function i(t, s = {}) {
  return fe().t(t, s);
}
const je = globalThis.Sunrice;
if (!je) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = je.modules["react/jsx-runtime"], be = globalThis.Sunrice;
if (!be) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const a = be.modules["@imajiner/admin-sdk/ui"], we = globalThis.Sunrice;
if (!we) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const w = we.modules["@inertiajs/react"], ye = globalThis.Sunrice;
if (!ye) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const y = ye.modules.react, Ge = (t) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t) ? t : (t.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function Je(t, s, n = []) {
  if (s == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: Ge(t),
    size: 24,
    node: s,
    ...n.length > 0 ? { aliases: n } : {}
  };
}
const Xe = (t) => {
  let s = "", n = !1;
  for (const r of t) {
    if (r === "-" || r === "_" || r <= " ") {
      n = s.length > 0;
      continue;
    }
    s.length === 0 ? s += r.toLowerCase() : s += n ? r.toUpperCase() : r, n = !1;
  }
  return s;
}, Ze = (t) => {
  const s = Xe(t);
  return s.charAt(0).toUpperCase() + s.slice(1);
}, J = (...t) => {
  const s = /* @__PURE__ */ new Set();
  for (const n of t)
    if (typeof n == "string")
      for (const r of n.split(/\s+/))
        r && s.add(r);
  return [...s].join(" ");
}, D = {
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
function K(t) {
  return t != null;
}
function Qe(t, s = {}) {
  const n = s.attributeNames ?? {}, r = (l) => n[l] ?? l, o = t.size ?? t.width ?? D.width, m = t.size ?? t.height ?? D.height, h = t.aliases?.filter((l) => typeof l == "string" && l.trim() !== "").map((l) => `lucide-${l}`) ?? [], c = [...t.name ? [`lucide-${t.name}`] : [], ...h], u = s.className?.split(" ").filter(Boolean) ?? [], p = s.includeDefaultClasses === !1 ? J(...u) : J("lucide", ...c, ...u);
  let x = s.strokeWidth ?? D["stroke-width"];
  if (s.absoluteStrokeWidth) {
    const l = Number(x) * Number(t.size ?? t.width ?? D.width) / Number(s.size ?? s.width ?? D.width);
    Number.isFinite(l) && (x = l);
  }
  return [
    "svg",
    {
      ...Object.entries(D).reduce((l, [d, k]) => (l[r(d)] = k, l), {}),
      ..."color" in s && s.color && {
        [r("stroke")]: s.color
      },
      ..."size" in s && K(s.size) && {
        [r("width")]: s.size,
        [r("height")]: s.size
      },
      ..."width" in s && K(s.width) && {
        [r("width")]: s.width
      },
      ..."height" in s && K(s.height) && {
        [r("height")]: s.height
      },
      [r("stroke-width")]: x,
      ...p && {
        [r("class")]: p
      },
      [r("viewBox")]: `0 0 ${o} ${m}`,
      ...s.hasA11yProp === !1 ? {
        [r("aria-hidden")]: "true"
      } : {},
      ..."attributes" in s && s.attributes
    },
    t.node.map((l) => {
      const [d, k, j] = l, g = s.nonScalingStroke ? { [r("vector-effect")]: "non-scaling-stroke", ...k } : k;
      return j ? [d, g, j] : [d, g];
    })
  ];
}
function et(t, s = {}) {
  return Qe(t, {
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
const tt = (t) => {
  if (t == null || typeof t != "object")
    return !1;
  for (const s in t)
    if (Object.prototype.hasOwnProperty.call(t, s) && (s.startsWith("aria-") || s === "role" || s === "title") && t[s] != null)
      return !0;
  return !1;
}, st = y.createContext({}), it = () => y.useContext(st), at = y.forwardRef(
  ({
    color: t,
    size: s,
    width: n,
    height: r,
    strokeWidth: o,
    absoluteStrokeWidth: m,
    nonScalingStroke: h,
    className: c = "",
    children: u,
    iconNode: p = [],
    icon: x = {
      node: p,
      aliases: [],
      size: 24
    },
    ...f
  }, l) => {
    const {
      size: d = 24,
      strokeWidth: k = 2,
      absoluteStrokeWidth: j = !1,
      nonScalingStroke: g = !1,
      color: $ = "currentColor",
      className: I = ""
    } = it() ?? {}, H = tt(f), [_, V, U = []] = et(x, {
      color: t ?? $,
      width: n ?? s ?? d,
      height: r ?? s ?? d,
      strokeWidth: o ?? k,
      absoluteStrokeWidth: m ?? j,
      nonScalingStroke: h ?? g,
      className: J(I, c),
      hasA11yProp: H,
      attributes: f
    });
    return y.createElement(
      _,
      {
        ref: l,
        ...V
      },
      [
        ...U.map(([M, A]) => y.createElement(M, A)),
        ...Array.isArray(u) ? u : [u]
      ]
    );
  }
);
function v(t, s = [], n = []) {
  const r = typeof t == "string" ? Je(t, s, n) : t, o = y.forwardRef(
    ({ className: m, ...h }, c) => y.createElement(at, {
      ref: c,
      icon: r,
      className: m,
      ...h
    })
  );
  return r.name && (o.displayName = Ze(r.name)), o;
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
const nt = v(ve), Se = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
Se.node;
const rt = v(Se), Ce = {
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
const ct = v(Te), $e = {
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
const ze = v($e), He = {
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
He.node;
const lt = v(He), De = {
  name: "lock-keyhole",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }],
    ["rect", { x: "3", y: "10", width: "18", height: "12", rx: "2", key: "6s8ecr" }],
    ["path", { d: "M7 10V7a5 5 0 0 1 10 0v3", key: "1pqi11" }]
  ]
};
De.node;
const X = v(De), _e = {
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
const ot = v(_e), Le = {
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
const dt = v(Le), Pe = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
Pe.node;
const ut = v(Pe), Be = {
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
const ht = v(Be), Ie = {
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
Ie.node;
const kt = v(Ie), Me = {
  name: "user-round",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "8", r: "5", key: "1hypcn" }],
    ["path", { d: "M20 21a8 8 0 0 0-16 0", key: "rfgkzh" }]
  ],
  aliases: ["user-2"]
};
Me.node;
const mt = v(Me), Ae = {
  name: "x",
  size: 24,
  node: [
    ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
    ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
  ]
};
Ae.node;
const xt = v(Ae);
function Re({ list: t }) {
  return t.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:items-center tickets:justify-between tickets:gap-4 tickets:border-t tickets:border-border tickets:px-4 tickets:py-3 tickets:text-sm tickets:text-muted-foreground tickets:lg:px-6", children: [
    /* @__PURE__ */ e.jsx("span", { children: i(":count in total", { count: t.total }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:items-center tickets:gap-2", children: [
      /* @__PURE__ */ e.jsx("span", { children: i("Page :page of :pages", { page: t.page, pages: t.pages }) }),
      /* @__PURE__ */ e.jsx(xe, { href: t.previous, label: i("Previous page"), children: /* @__PURE__ */ e.jsx(nt, {}) }),
      /* @__PURE__ */ e.jsx(xe, { href: t.next, label: i("Next page"), children: /* @__PURE__ */ e.jsx(rt, {}) })
    ] })
  ] });
}
function xe({ href: t, label: s, children: n }) {
  return t === null ? /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "icon", className: "tickets:size-8", disabled: !0, "aria-label": s, children: n }) : /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", size: "icon", className: "tickets:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(w.Link, { href: t, "aria-label": s, children: n }) });
}
const z = (t) => t.subject ?? i("Removed");
function We({ state: t, label: s }) {
  const n = {
    open: { Icon: ct, variant: "warning", tone: "tickets:text-amber-900! tickets:dark:text-amber-300!" },
    answered: { Icon: ot, variant: "ghost", tone: "tickets:bg-blue-500/10 tickets:text-blue-800! tickets:dark:text-blue-300!" },
    closed: { Icon: ae, variant: "success", tone: "tickets:text-emerald-800! tickets:dark:text-emerald-300!" }
  }, { Icon: r, variant: o, tone: m } = n[t];
  return /* @__PURE__ */ e.jsxs(a.Badge, { variant: o, className: `tickets:gap-1.5 tickets:py-1 tickets:text-[0.8125rem] tickets:font-semibold ${m}`, children: [
    /* @__PURE__ */ e.jsx(r, { "aria-hidden": "true", className: "tickets:size-3.5!" }),
    s
  ] });
}
function Z({ state: t }) {
  return /* @__PURE__ */ e.jsx(We, { state: t, label: { open: i("Waiting for us"), answered: i("Answered"), closed: i("Closed") }[t] });
}
const ne = () => document.documentElement.lang || void 0, B = (t) => new Date(t).toLocaleDateString(ne(), { dateStyle: "medium" }), pt = (t) => new Date(t).toLocaleString(ne(), { dateStyle: "medium", timeStyle: "short" }), gt = [["day", 86400], ["hour", 3600], ["minute", 60]];
function re(t) {
  const s = Math.max(60, (Date.now() - new Date(t).getTime()) / 1e3), [n, r] = gt.find(([, o]) => s >= o) ?? ["minute", 60];
  return new Intl.NumberFormat(ne(), { style: "unit", unit: n, unitDisplay: "long" }).format(Math.floor(s / r));
}
function Ee({ items: t }) {
  return t?.length ? /* @__PURE__ */ e.jsx("dl", { className: "tickets:grid tickets:gap-2 tickets:text-sm tickets:[overflow-wrap:anywhere]", children: t.map(({ label: s, text: n }, r) => /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:gap-x-3", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "tickets:text-muted-foreground", children: s }),
    /* @__PURE__ */ e.jsx("dd", { className: "tickets:font-medium", children: n })
  ] }, r)) }) : null;
}
function ft({ url: t, tickets: s }) {
  return a.useBreadcrumbs([{ label: i("Help") }]), /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(w.Head, { title: i("Help") }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: i("Help"),
        description: i("Ask us anything. You read our answers here."),
        primary: /* @__PURE__ */ e.jsx(a.Button, { className: "ticket-action", asChild: !0, children: /* @__PURE__ */ e.jsxs(w.Link, { href: `${t}/new`, children: [
          /* @__PURE__ */ e.jsx(ut, { "aria-hidden": "true" }),
          i("New ticket")
        ] }) })
      }
    ),
    /* @__PURE__ */ e.jsxs(a.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: [
      /* @__PURE__ */ e.jsxs(a.Table, { children: [
        /* @__PURE__ */ e.jsx(a.TableHeader, { className: "tickets:bg-muted/60 tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsxs(a.TableRow, { children: [
          /* @__PURE__ */ e.jsx(a.TableHead, { className: "tickets:w-24 tickets:pl-6", children: i("Number") }),
          /* @__PURE__ */ e.jsx(a.TableHead, { children: i("Subject") }),
          /* @__PURE__ */ e.jsx(a.TableHead, { children: i("State") }),
          /* @__PURE__ */ e.jsx(a.TableHead, { className: "tickets:pr-6", children: i("Since") })
        ] }) }),
        /* @__PURE__ */ e.jsxs(a.TableBody, { className: "tickets:max-lg:block", children: [
          s.rows.map((n) => /* @__PURE__ */ e.jsxs(a.TableRow, { className: "ticket-row tickets:relative tickets:max-lg:block tickets:max-lg:px-4 tickets:max-lg:py-3", children: [
            /* @__PURE__ */ e.jsxs(a.TableCell, { className: "tickets:pl-6 tickets:tabular-nums tickets:text-muted-foreground tickets:max-lg:hidden", children: [
              "#",
              n.id
            ] }),
            /* @__PURE__ */ e.jsxs(a.TableCell, { className: "tickets:whitespace-normal tickets:max-lg:block tickets:max-lg:p-0!", children: [
              /* @__PURE__ */ e.jsxs(w.Link, { href: `${t}/${n.id}`, className: "tickets:font-semibold tickets:underline-offset-4 tickets:after:absolute tickets:after:inset-0 tickets:hover:underline tickets:[overflow-wrap:anywhere] tickets:max-lg:line-clamp-2", children: [
                /* @__PURE__ */ e.jsxs("span", { className: "tickets:mr-2 tickets:font-normal tickets:text-muted-foreground tickets:lg:hidden", children: [
                  "#",
                  n.id
                ] }),
                z(n)
              ] }),
              /* @__PURE__ */ e.jsxs("div", { className: "tickets:mt-1.5 tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:text-muted-foreground tickets:lg:hidden", children: [
                /* @__PURE__ */ e.jsx(Z, { state: n.state }),
                /* @__PURE__ */ e.jsx("span", { children: B(n.turned) })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(a.TableCell, { className: "tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsx(Z, { state: n.state }) }),
            /* @__PURE__ */ e.jsx(a.TableCell, { className: "tickets:pr-6 tickets:max-lg:hidden", children: B(n.turned) })
          ] }, n.id)),
          s.rows.length === 0 && /* @__PURE__ */ e.jsx(a.TableRow, { className: "tickets:max-lg:block", children: /* @__PURE__ */ e.jsx(a.TableCell, { colSpan: 4, className: "tickets:h-24 tickets:text-center tickets:whitespace-normal tickets:text-muted-foreground tickets:max-lg:block tickets:max-lg:h-auto tickets:max-lg:py-8", children: i("No tickets yet.") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(Re, { list: s })
    ] })
  ] });
}
const Fe = ["image/jpeg", "image/png", "image/webp", "application/pdf"], Q = (t) => Math.max(0.1, Math.round(t / 102.4) / 10).toLocaleString(document.documentElement.lang || "en"), ee = (t, s, n) => t && s.length > 1 ? `${t.name}: ${n}` : n;
function O(t, s) {
  if (t.length === 0) return;
  if (s === null) return i("You can't send files now. Send your message without them.");
  if (t.length > s.count) return i("Send :count files at most.", { count: s.count });
  const n = t.find(({ type: o }) => o !== "" && !Fe.includes(o));
  if (n) return ee(n, t, i("Choose a JPG, PNG, WebP or PDF."));
  const r = t.find(({ size: o }) => o / 1024 > s.kilobytes);
  if (r) return ee(r, t, i("This file is too large. It can have :size MB at most.", { size: Q(s.kilobytes) }));
  if (s.total !== null && t.reduce((o, { size: m }) => o + m / 1024, 100) > s.total) return i("These files are too large together. Send them in more than one message.");
}
function ce({ form: t, limits: s }) {
  const n = y.useRef(null), r = y.useRef(null), { files: o } = t.data;
  if (s === null && o.length === 0) return null;
  const m = Object.entries(t.errors).filter(([u]) => u.startsWith("files")), h = O(o, s), c = (u) => {
    t.clearErrors(), t.setData("files", u);
  };
  return /* @__PURE__ */ e.jsxs("div", { ref: r, tabIndex: -1, className: "tickets:grid tickets:min-w-0 tickets:gap-2 tickets:outline-none", children: [
    o.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "tickets:grid tickets:gap-2", children: o.map((u, p) => /* @__PURE__ */ e.jsxs("li", { className: "tickets:flex tickets:min-w-0 tickets:items-center tickets:gap-3 tickets:rounded-md tickets:border tickets:border-border tickets:p-2 tickets:text-sm", children: [
      /* @__PURE__ */ e.jsx(jt, { file: u }),
      /* @__PURE__ */ e.jsx("span", { className: "tickets:min-w-0 tickets:flex-1 tickets:truncate", children: u.name }),
      /* @__PURE__ */ e.jsx("span", { className: "tickets:shrink-0 tickets:text-muted-foreground", children: i(":size MB", { size: Q(u.size / 1024) }) }),
      /* @__PURE__ */ e.jsx(a.Button, { type: "button", variant: "ghost", size: "icon", className: "tickets:size-8 tickets:shrink-0", disabled: t.processing, "aria-label": i("Take out :name", { name: u.name }), onClick: () => {
        c(o.filter((x, f) => f !== p)), r.current?.focus();
      }, children: /* @__PURE__ */ e.jsx(xt, { "aria-hidden": "true" }) })
    ] }, `${u.name}-${u.lastModified}-${p}`)) }),
    (h !== void 0 || m.length > 0) && /* @__PURE__ */ e.jsx("div", { role: "alert", className: "tickets:text-sm tickets:text-destructive tickets:[overflow-wrap:anywhere]", children: h ?? m.map(([u, p]) => /* @__PURE__ */ e.jsx("p", { children: ee(o[Number(u.split(".")[1])], o, p) }, u)) }),
    s !== null && /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-x-3 tickets:gap-y-2 tickets:text-sm tickets:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("input", { ref: n, type: "file", multiple: !0, accept: Fe.join(","), hidden: !0, onChange: ({ target: u }) => {
        c([...o, ...u.files ?? []]), u.value = "";
      } }),
      /* @__PURE__ */ e.jsxs(a.Button, { type: "button", variant: "outline", size: "sm", disabled: t.processing || o.length >= s.count, "aria-describedby": "files-help", onClick: () => n.current?.click(), children: [
        /* @__PURE__ */ e.jsx(dt, { "aria-hidden": "true" }),
        i("Attach files")
      ] }),
      /* @__PURE__ */ e.jsx("span", { id: "files-help", children: t.processing && o.length > 0 ? i("Sending: :percent%", { percent: Math.round(t.progress?.percentage ?? 0) }) : i("JPG, PNG, WebP or PDF, :size MB at most.", { size: Q(s.kilobytes) }) })
    ] })
  ] });
}
function jt({ file: t }) {
  const [s, n] = y.useState(null);
  return y.useEffect(() => {
    const r = t.type.startsWith("image/") ? URL.createObjectURL(t) : null;
    return n(r), () => {
      r && URL.revokeObjectURL(r);
    };
  }, [t]), s ? /* @__PURE__ */ e.jsx("img", { src: s, alt: "", onError: () => n(null), className: "tickets:size-10 tickets:shrink-0 tickets:rounded-sm tickets:object-cover" }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:grid tickets:size-10 tickets:shrink-0 tickets:place-items-center", children: /* @__PURE__ */ e.jsx(ze, { "aria-hidden": "true", className: "tickets:size-5 tickets:text-muted-foreground" }) });
}
function T({ id: t, label: s, help: n, error: r, children: o }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:content-start tickets:gap-2", children: [
    /* @__PURE__ */ e.jsx(a.Label, { htmlFor: t, children: s }),
    o,
    n && /* @__PURE__ */ e.jsx("p", { className: "tickets:text-sm tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: n }),
    r && /* @__PURE__ */ e.jsx("p", { role: "alert", className: "tickets:text-sm tickets:text-destructive", children: r })
  ] });
}
function F({ alert: t = !1, children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { role: t ? "alert" : "status", className: "tickets:flex tickets:items-start tickets:gap-2 tickets:rounded-md tickets:bg-amber-500/10 tickets:p-3 tickets:text-sm tickets:text-amber-800 tickets:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(kt, { "aria-hidden": "true", className: "tickets:mt-0.5 tickets:size-4 tickets:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: s })
  ] });
}
function le() {
  return /* @__PURE__ */ e.jsx(F, { children: i("You are using the panel as someone else, so you can only look.") });
}
const W = "account";
function bt({ url: t, workspaces: s, fields: n, categories: r, intro: o, limits: m, impersonating: h }) {
  a.useBreadcrumbs([{ label: i("Help"), href: t }, { label: i("New ticket") }]);
  const c = w.useForm({ workspace_id: s.length === 0 ? null : void 0, fields: {}, category: "", subject: "", body: "", files: [] }), u = c.data.workspace_id, p = s.find(({ id: d }) => String(d) === u), x = u === void 0 ? [] : n?.[u ?? W] ?? [], f = (d) => {
    d.preventDefault(), c.transform(({ workspace_id: k, ...j }) => k === void 0 ? j : { ...j, workspace_id: k }), c.post(t, {
      preserveScroll: "errors",
      onError(k) {
        const j = { ...c.data.fields };
        for (const g in j)
          k[`fields.${g}`] && delete j[g];
        c.setData("fields", j);
      }
    });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:max-w-3xl tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(w.Head, { title: i("New ticket") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: i("New ticket") }),
    h && /* @__PURE__ */ e.jsx(le, {}),
    o !== "" && /* @__PURE__ */ e.jsx("p", { className: "tickets:text-sm tickets:whitespace-pre-line tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: o }),
    /* @__PURE__ */ e.jsx("form", { onSubmit: f, children: /* @__PURE__ */ e.jsxs(a.Card, { children: [
      /* @__PURE__ */ e.jsxs(a.CardContent, { className: "tickets:grid tickets:gap-5", children: [
        s.length > 0 && /* @__PURE__ */ e.jsx(T, { id: "workspace", label: i("What is it about?"), error: c.errors.workspace_id, help: l(), children: /* @__PURE__ */ e.jsxs(a.Select, { value: u === null ? W : u ?? "", onValueChange: (d) => {
          c.setData({ ...c.data, workspace_id: d === W ? null : d, fields: {} }), c.clearErrors("workspace_id", "fields", ...Object.keys(c.data.fields).map((k) => `fields.${k}`));
        }, children: [
          /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: "workspace", className: "tickets:w-full", "aria-invalid": c.errors.workspace_id !== void 0, children: /* @__PURE__ */ e.jsx(a.SelectValue, { placeholder: i("Choose…") }) }),
          /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
            s.map(({ id: d, name: k }) => /* @__PURE__ */ e.jsx(a.SelectItem, { value: String(d), children: k }, d)),
            /* @__PURE__ */ e.jsx(a.SelectItem, { value: W, children: i("My account") })
          ] })
        ] }) }),
        Object.entries(c.errors).map(([d, k]) => d.startsWith("fields.") && !x.some((j) => d === `fields.${j.name}`) && /* @__PURE__ */ e.jsx("p", { role: "alert", className: "tickets:text-sm tickets:text-destructive", children: k }, d)),
        x.map(({ name: d, label: k, options: j }) => /* @__PURE__ */ e.jsx(T, { id: `field-${d}`, label: k, error: c.errors[`fields.${d}`], children: /* @__PURE__ */ e.jsxs(a.Select, { value: c.data.fields[d] ? `key-${c.data.fields[d]}` : "none", onValueChange: (g) => {
          c.setData("fields", { ...c.data.fields, [d]: g === "none" ? "" : g.slice(4) }), c.clearErrors(`fields.${d}`);
        }, children: [
          /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: `field-${d}`, className: "tickets:w-full", "aria-invalid": !!c.errors[`fields.${d}`], children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
          /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
            /* @__PURE__ */ e.jsx(a.SelectItem, { value: "none", children: i("No selection") }),
            j.map((g) => /* @__PURE__ */ e.jsx(a.SelectItem, { value: `key-${g.value}`, children: g.label }, g.value))
          ] })
        ] }) }, d)),
        r.length > 0 && /* @__PURE__ */ e.jsx(T, { id: "category", label: i("Category"), error: c.errors.category, children: /* @__PURE__ */ e.jsxs(a.Select, { value: c.data.category, onValueChange: (d) => c.setData("category", d), children: [
          /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: "category", className: "tickets:w-full", "aria-invalid": c.errors.category !== void 0, children: /* @__PURE__ */ e.jsx(a.SelectValue, { placeholder: i("Choose…") }) }),
          /* @__PURE__ */ e.jsx(a.SelectContent, { children: r.map((d) => /* @__PURE__ */ e.jsx(a.SelectItem, { value: d, children: d }, d)) })
        ] }) }),
        /* @__PURE__ */ e.jsx(T, { id: "subject", label: i("Subject"), error: c.errors.subject, children: /* @__PURE__ */ e.jsx(a.Input, { id: "subject", required: !0, maxLength: m.subject, autoComplete: "off", value: c.data.subject, "aria-invalid": c.errors.subject !== void 0, onChange: (d) => c.setData("subject", d.target.value) }) }),
        /* @__PURE__ */ e.jsx(T, { id: "body", label: i("Your message"), error: c.errors.body, help: i("Tell us what you did, and what you expected to happen."), children: /* @__PURE__ */ e.jsx(a.Textarea, { id: "body", required: !0, rows: 8, maxLength: m.body, value: c.data.body, "aria-invalid": c.errors.body !== void 0, onChange: (d) => c.setData("body", d.target.value) }) }),
        /* @__PURE__ */ e.jsx(ce, { form: c, limits: m.files })
      ] }),
      /* @__PURE__ */ e.jsx(a.CardFooter, { children: /* @__PURE__ */ e.jsx(a.Button, { type: "submit", className: "ticket-action tickets:max-sm:w-full", disabled: c.processing || h || O(c.data.files, m.files) !== void 0, children: i("Send ticket") }) })
    ] }) })
  ] });
  function l() {
    if (u !== void 0)
      return p?.reader ? i(":name, the owner of :workspace, can read this too.", { name: p.reader, workspace: p.name }) : i("Nobody else in your workspaces can read this.");
  }
}
const wt = { customer: "", staff: "tickets:bg-muted/60", note: "tickets:bg-amber-500/10" };
function Oe({ messages: t, older: s, files: n, isNew: r = () => !1 }) {
  const [o, m] = y.useState(!1), h = () => w.router.reload({ data: { messages: s }, only: ["messages", "older"], replace: !0, onStart: () => m(!0), onFinish: () => m(!1) });
  return /* @__PURE__ */ e.jsxs(a.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: [
    s !== null && /* @__PURE__ */ e.jsx("div", { className: "tickets:border-b tickets:border-border tickets:p-2 tickets:text-center", children: /* @__PURE__ */ e.jsx(a.Button, { variant: "ghost", size: "sm", disabled: o, onClick: h, children: i("Show older messages") }) }),
    /* @__PURE__ */ e.jsx("ol", { className: "tickets:divide-y tickets:divide-border", children: t.map((c, u) => /* @__PURE__ */ e.jsxs("li", { className: `tickets:px-4 tickets:py-4 tickets:sm:px-6 ${wt[c.side]}`, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-baseline tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:min-w-0 tickets:flex-wrap tickets:items-center tickets:gap-x-2 tickets:gap-y-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium tickets:[overflow-wrap:anywhere]", children: c.name }),
          c.side === "staff" && /* @__PURE__ */ e.jsxs(a.Badge, { variant: "outline", children: [
            /* @__PURE__ */ e.jsx(lt, { "aria-hidden": "true" }),
            i("Our team")
          ] }),
          c.side === "note" && /* @__PURE__ */ e.jsxs(a.Badge, { variant: "warning", className: "tickets:text-amber-800 tickets:dark:text-amber-300", children: [
            /* @__PURE__ */ e.jsx(X, { "aria-hidden": "true" }),
            i("Internal note")
          ] }),
          r(c) && /* @__PURE__ */ e.jsx(a.Badge, { children: i("New") })
        ] }),
        /* @__PURE__ */ e.jsx("time", { dateTime: c.at, className: "tickets:text-[0.8125rem] tickets:text-muted-foreground", children: pt(c.at) })
      ] }),
      c.body === null ? /* @__PURE__ */ e.jsx("p", { className: "tickets:mt-1.5 tickets:text-sm tickets:text-muted-foreground tickets:italic", children: i("Removed") }) : /* @__PURE__ */ e.jsx("p", { dir: "auto", className: "tickets:mt-1.5 tickets:text-sm tickets:leading-relaxed tickets:whitespace-pre-wrap tickets:[overflow-wrap:anywhere]", children: c.body }),
      c.files.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "tickets:mt-3 tickets:flex tickets:flex-wrap tickets:gap-2", children: c.files.map(({ id: p, kind: x }, f) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx("a", { href: `${n}/${p}`, target: "_blank", rel: "noopener", className: "tickets:flex tickets:h-20 tickets:items-center tickets:gap-2 tickets:overflow-hidden tickets:rounded-md tickets:border tickets:border-border tickets:bg-card tickets:text-sm tickets:hover:border-foreground/40", children: x === "jpg" ? /* @__PURE__ */ e.jsx("img", { src: `${n}/${p}`, alt: i("Attachment :number", { number: f + 1 }), loading: "lazy", className: "tickets:h-full tickets:max-w-40 tickets:min-w-20 tickets:object-cover" }) : /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:items-center tickets:gap-2 tickets:px-4", children: [
        /* @__PURE__ */ e.jsx(ze, { "aria-hidden": "true", className: "tickets:size-5 tickets:shrink-0 tickets:text-muted-foreground" }),
        i("Attachment :number", { number: f + 1 }),
        " (PDF)"
      ] }) }) }, p)) })
    ] }, c.id ?? u)) })
  ] });
}
function yt({ url: t, ticket: s, details: n, messages: r, older: o, limits: m, impersonating: h }) {
  a.useBreadcrumbs([{ label: i("Help"), href: t }, { label: `#${s.id}` }]);
  const c = w.useForm({});
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:max-w-3xl tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(w.Head, { title: `#${s.id} ${z(s)}` }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: /* @__PURE__ */ e.jsx("span", { className: "tickets:block tickets:whitespace-normal tickets:[overflow-wrap:anywhere]", children: z(s) }),
        description: /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2", children: [
          "#",
          s.id,
          " ",
          /* @__PURE__ */ e.jsx(Z, { state: s.state })
        ] }),
        actions: s.state !== "closed" && /* @__PURE__ */ e.jsxs(a.Button, { variant: "outline", className: "ticket-complete", disabled: c.processing || h, onClick: () => c.post(`${t}/${s.id}/close`, { preserveScroll: !0 }), children: [
          /* @__PURE__ */ e.jsx(ae, { "aria-hidden": "true" }),
          i("Mark as done")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(Ee, { items: n }),
    h && /* @__PURE__ */ e.jsx(le, {}),
    /* @__PURE__ */ e.jsx(Oe, { messages: r, older: o, files: `${t}/${s.id}/files` }),
    s.takesReplies ? /* @__PURE__ */ e.jsx(Nt, { url: `${t}/${s.id}/reply`, closed: s.state === "closed", limits: m, disabled: h }) : /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-3 tickets:text-sm tickets:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("p", { children: i("This ticket is closed. Do you still need help?") }),
      /* @__PURE__ */ e.jsx(a.Button, { className: "ticket-action", asChild: !0, children: /* @__PURE__ */ e.jsx(w.Link, { href: `${t}/new`, children: i("Open a new ticket") }) })
    ] })
  ] });
}
function Nt({ url: t, closed: s, limits: n, disabled: r }) {
  const o = w.useForm({ body: "", files: [] }), m = (h) => {
    h.preventDefault(), o.post(t, { preserveScroll: !0, onSuccess: () => o.reset() });
  };
  return /* @__PURE__ */ e.jsx("form", { onSubmit: m, children: /* @__PURE__ */ e.jsxs(a.Card, { children: [
    /* @__PURE__ */ e.jsxs(a.CardContent, { className: "tickets:grid tickets:gap-5", children: [
      /* @__PURE__ */ e.jsx(T, { id: "body", label: i("Your reply"), error: o.errors.body, help: s && i("This ticket is closed. Your reply opens it again."), children: /* @__PURE__ */ e.jsx(a.Textarea, { id: "body", required: !0, rows: 5, maxLength: n.body, value: o.data.body, "aria-invalid": o.errors.body !== void 0, onChange: (h) => o.setData("body", h.target.value) }) }),
      /* @__PURE__ */ e.jsx(ce, { form: o, limits: n.files })
    ] }),
    /* @__PURE__ */ e.jsx(a.CardFooter, { children: /* @__PURE__ */ e.jsxs(a.Button, { type: "submit", className: "ticket-action tickets:max-sm:w-full", disabled: o.processing || r || O(o.data.files, n.files) !== void 0, children: [
      /* @__PURE__ */ e.jsx(ht, { "aria-hidden": "true" }),
      i("Send reply")
    ] }) })
  ] }) });
}
function P(t, s) {
  const n = new URLSearchParams(Object.entries(s).filter(([, r]) => r != null && r !== "").map(([r, o]) => [r, String(o)])).toString();
  return n === "" ? t : `${t}?${n}`;
}
const te = (t) => t.workspace ?? i("Own account");
function se({ state: t }) {
  return /* @__PURE__ */ e.jsx(We, { state: t, label: { open: i("To answer"), answered: i("Waiting for the customer"), closed: i("Closed") }[t] });
}
function Ve({ of: t }) {
  return t === 0 ? null : /* @__PURE__ */ e.jsx(a.Badge, { variant: t > 0 ? "destructive" : "outline", children: t > 0 ? i("High priority") : i("Low priority") });
}
const vt = (t) => i("Waits for :time", { time: re(t.turned) });
function St({ url: t, query: s, tickets: n, waiting: r, categories: o }) {
  a.useBreadcrumbs([{ label: i("Tickets") }]);
  const { search: m, state: h, ...c } = s, u = (l) => {
    const d = { ...s, ...l }, k = d.search === "" ? "open" : "all";
    w.router.get(P(t, { ...d, state: d.state === k ? null : d.state }), {}, { preserveState: !0, replace: !0 });
  }, p = " any", x = [
    { label: i("State"), name: "state", all: null, options: [["open", i("To answer")], ["answered", i("Waiting for the customer")], ["closed", i("Closed")], ["all", i("All tickets")]] },
    { label: i("Handled by"), name: "who", all: i("Any colleague"), options: [["me", i("My tickets")], ["nobody", i("Not taken yet")]] },
    ...o.length > 0 || s.category ? [{ label: i("Category"), name: "category", all: i("All categories"), options: [.../* @__PURE__ */ new Set([...o, ...s.category ? [s.category] : []])].map((l) => [l, l]) }] : [],
    { label: i("Priority"), name: "priority", all: i("Any priority"), options: [["1", i("High priority")], ["0", i("Normal priority")], ["-1", i("Low priority")]] }
  ], f = m !== "" || Object.values(c).some((l) => l !== null);
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(w.Head, { title: i("Tickets") }),
    /* @__PURE__ */ e.jsx(a.PageHeader, { title: i("Tickets"), description: r.since === null ? i("Nobody waits for an answer.") : i("To answer: :count. The longest waits for :time.", { count: r.count, time: re(r.since) }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:max-sm:grid tickets:max-sm:grid-cols-2", children: [
      /* @__PURE__ */ e.jsx("div", { className: "tickets:max-sm:col-span-2 tickets:sm:w-72", children: /* @__PURE__ */ e.jsx(a.SearchInput, { value: m, onSearch: (l) => u({ search: l, state: l === "" ? "open" : "all" }), placeholder: i("Number, subject or customer…") }) }),
      x.map(({ label: l, name: d, all: k, options: j }) => /* @__PURE__ */ e.jsxs(a.Select, { value: s[d] ?? p, onValueChange: (g) => u({ [d]: g === p ? null : g }), children: [
        /* @__PURE__ */ e.jsx(a.SelectTrigger, { className: "tickets:min-w-0 tickets:max-sm:text-sm tickets:sm:w-auto", "aria-label": l, children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(a.SelectContent, { children: [
          k !== null && /* @__PURE__ */ e.jsx(a.SelectItem, { value: p, children: k }),
          j.map(([g, $]) => /* @__PURE__ */ e.jsx(a.SelectItem, { value: g, children: $ }, g))
        ] })
      ] }, d))
    ] }),
    /* @__PURE__ */ e.jsxs(a.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: [
      /* @__PURE__ */ e.jsxs(a.Table, { children: [
        /* @__PURE__ */ e.jsx(a.TableHeader, { className: "tickets:bg-muted/60 tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsxs(a.TableRow, { children: [
          /* @__PURE__ */ e.jsx(a.TableHead, { className: "tickets:pl-6", children: i("Subject") }),
          /* @__PURE__ */ e.jsx(a.TableHead, { children: i("Customer") }),
          /* @__PURE__ */ e.jsx(a.TableHead, { children: i("Handled by") }),
          /* @__PURE__ */ e.jsx(a.TableHead, { className: "tickets:pr-6", children: i(h === "open" ? "Waiting time" : "State") })
        ] }) }),
        /* @__PURE__ */ e.jsxs(a.TableBody, { className: "tickets:max-lg:block", children: [
          n.rows.map((l) => /* @__PURE__ */ e.jsxs(a.TableRow, { className: "ticket-row tickets:relative tickets:max-lg:block tickets:max-lg:px-4 tickets:max-lg:py-3", children: [
            /* @__PURE__ */ e.jsxs(a.TableCell, { className: "tickets:pl-6 tickets:whitespace-normal tickets:max-lg:block tickets:max-lg:p-0!", children: [
              /* @__PURE__ */ e.jsx(w.Link, { href: P(`${t}/${l.id}`, c), className: "tickets:line-clamp-2 tickets:font-semibold tickets:underline-offset-4 tickets:after:absolute tickets:after:inset-0 tickets:hover:underline tickets:[overflow-wrap:anywhere]", children: z(l) }),
              /* @__PURE__ */ e.jsxs("div", { className: "tickets:mt-1 tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-x-2 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: [
                /* @__PURE__ */ e.jsxs("span", { children: [
                  "#",
                  l.id,
                  /* @__PURE__ */ e.jsxs("span", { className: "tickets:lg:hidden", children: [
                    " · ",
                    l.customer,
                    " · ",
                    te(l)
                  ] }),
                  l.category && ` · ${l.category}`
                ] }),
                /* @__PURE__ */ e.jsx(Ve, { of: l.priority }),
                /* @__PURE__ */ e.jsxs("span", { className: "tickets:inline-flex tickets:items-center tickets:gap-1 tickets:lg:hidden", children: [
                  /* @__PURE__ */ e.jsx(mt, { "aria-hidden": "true", className: "tickets:size-3.5 tickets:shrink-0" }),
                  /* @__PURE__ */ e.jsxs("span", { className: "tickets:sr-only", children: [
                    i("Handled by"),
                    " "
                  ] }),
                  l.assignee ?? i("Not taken yet")
                ] })
              ] }),
              /* @__PURE__ */ e.jsx("div", { className: "tickets:mt-1.5 tickets:text-[0.8125rem] tickets:lg:hidden", children: /* @__PURE__ */ e.jsx(pe, { ticket: l }) })
            ] }),
            /* @__PURE__ */ e.jsxs(a.TableCell, { className: "tickets:whitespace-normal tickets:max-lg:hidden tickets:[overflow-wrap:anywhere]", children: [
              l.customer,
              /* @__PURE__ */ e.jsx("div", { className: "tickets:text-[0.8125rem] tickets:text-muted-foreground", children: te(l) })
            ] }),
            /* @__PURE__ */ e.jsx(a.TableCell, { className: "tickets:min-w-36 tickets:whitespace-normal tickets:max-lg:hidden", children: l.assignee ?? /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: i("Not taken yet") }) }),
            /* @__PURE__ */ e.jsx(a.TableCell, { className: "tickets:pr-6 tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsx(pe, { ticket: l }) })
          ] }, l.id)),
          n.rows.length === 0 && /* @__PURE__ */ e.jsx(a.TableRow, { className: "tickets:max-lg:block", children: /* @__PURE__ */ e.jsx(a.TableCell, { colSpan: 4, className: "tickets:h-24 tickets:text-center tickets:whitespace-normal tickets:text-muted-foreground tickets:max-lg:block tickets:max-lg:h-auto tickets:max-lg:py-8", children: i(f ? "No ticket matches this." : h === "open" ? "Nobody waits for an answer." : "No tickets yet.") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(Re, { list: n })
    ] })
  ] });
}
function pe({ ticket: t }) {
  return /* @__PURE__ */ e.jsxs("span", { className: "tickets:inline-flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:max-lg:w-full tickets:max-lg:justify-between", children: [
    /* @__PURE__ */ e.jsx(se, { state: t.state }),
    t.state === "open" ? /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium", children: re(t.turned) }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: B(t.turned) })
  ] });
}
const G = (t) => t.at(-1)?.id ?? 0;
function Ct(t) {
  return /* @__PURE__ */ e.jsx(Tt, { ...t }, t.ticket.id);
}
function Tt({ url: t, filters: s, ticket: n, details: r, messages: o, older: m, customer: h, workspace: c, owner: u, plan: p, readers: x, others: f, next: l, colleagues: d, categories: k, limits: j, removed: g, may: $, impersonating: I }) {
  a.useBreadcrumbs([{ label: i("Tickets"), href: P(t, s) }, { label: `#${n.id}` }]);
  const H = (b) => P(`${t}/${n.id}${b}`, s), [_, V] = y.useState(G(o)), [U, M] = y.useState(!1), A = U ? G(o) : _, [oe, q] = y.useState(!1), N = w.useForm({ body: "", files: [] }), S = w.useForm({ note: "" }), L = w.useForm({}), de = { ...N.errors, ...L.errors }, R = !$.answer || I, ue = N.processing || R || N.data.body.trim() === "" || O(N.data.files, j.files) !== void 0;
  a.useUnsavedChanges(N.data.body.trim() !== "" || N.data.files.length > 0 || S.data.note.trim() !== "");
  const he = (b) => M(b.seen !== void 0), Y = (b) => {
    const { messages: C } = b.props;
    C !== void 0 && (V(G(C)), M(!1));
  }, ke = (b) => {
    if (S.data.note.trim() !== "")
      return q(!0);
    L.clearErrors(), N.transform((C) => ({ ...C, seen: A, next: b })), N.post(H("/answer"), { preserveScroll: !b, onError: he, onSuccess: (C) => {
      N.reset(), Y(C);
    } });
  }, Ue = (b) => {
    b.preventDefault(), S.post(H("/note"), {
      preserveScroll: !0,
      onSuccess: (C) => {
        S.reset(), q(!1), C.props.messages.filter((Ye) => Ye.id > _).length === 1 && Y(C);
      }
    });
  }, qe = () => {
    N.clearErrors(), L.transform(() => ({ seen: A })), L.post(H("/close"), { preserveScroll: !0, onError: he, onSuccess: Y });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(w.Head, { title: `#${n.id} ${z(n)}` }),
    /* @__PURE__ */ e.jsx(
      a.PageHeader,
      {
        title: /* @__PURE__ */ e.jsx("span", { className: "tickets:block tickets:whitespace-normal tickets:[overflow-wrap:anywhere]", children: z(n) }),
        description: /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2", children: [
          "#",
          n.id,
          " ",
          /* @__PURE__ */ e.jsx(se, { state: n.state }),
          /* @__PURE__ */ e.jsx(Ve, { of: n.priority }),
          n.state === "open" && vt(n)
        ] }),
        actions: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          $.answer && n.state !== "closed" && /* @__PURE__ */ e.jsxs(a.Button, { variant: "outline", className: "ticket-complete", disabled: L.processing || R, onClick: qe, children: [
            /* @__PURE__ */ e.jsx(ae, { "aria-hidden": "true" }),
            i("Mark as done")
          ] }),
          l !== null && /* @__PURE__ */ e.jsx(a.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsxs(w.Link, { href: P(`${t}/${l}`, s), children: [
            i("Next ticket"),
            /* @__PURE__ */ e.jsx(me, { "aria-hidden": "true" })
          ] }) })
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(Ee, { items: r }),
    I && /* @__PURE__ */ e.jsx(le, {}),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:grid-cols-1 tickets:items-start tickets:gap-6 tickets:xl:grid-cols-[minmax(0,1fr)_20rem]", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:min-w-0 tickets:flex-col tickets:gap-6", children: [
        /* @__PURE__ */ e.jsx(Oe, { messages: o, older: m, files: `${t}/${n.id}/files`, isNew: ({ id: b = 0 }) => b > _ }),
        de.seen && /* @__PURE__ */ e.jsx(F, { alert: !0, children: de.seen }),
        g && /* @__PURE__ */ e.jsx(F, { children: i("What was in this ticket is removed, so nothing can be added.") }),
        !g && x.length === 0 && /* @__PURE__ */ e.jsx(F, { children: i("Nobody of the customer's side can read this ticket any more, so it can't be answered.") }),
        $.answer && !g && x.length > 0 && /* @__PURE__ */ e.jsx("form", { onSubmit: (b) => {
          b.preventDefault(), ke(l !== null);
        }, children: /* @__PURE__ */ e.jsxs(a.Card, { children: [
          /* @__PURE__ */ e.jsxs(a.CardContent, { className: "tickets:grid tickets:gap-5", children: [
            /* @__PURE__ */ e.jsx(T, { id: "body", label: i("Answer to the customer"), error: N.errors.body, help: i("Can be read by: :names", { names: x.join(", ") }), children: /* @__PURE__ */ e.jsx(a.Textarea, { id: "body", required: !0, rows: 6, maxLength: j.body, value: N.data.body, "aria-invalid": N.errors.body !== void 0, onChange: (b) => N.setData("body", b.target.value) }) }),
            /* @__PURE__ */ e.jsx(ce, { form: N, limits: j.files })
          ] }),
          /* @__PURE__ */ e.jsxs(a.CardFooter, { className: "tickets:flex-wrap tickets:gap-2", children: [
            l !== null && /* @__PURE__ */ e.jsxs(a.Button, { type: "submit", className: "ticket-action tickets:max-sm:w-full", disabled: ue, children: [
              i("Send, then the next one"),
              /* @__PURE__ */ e.jsx(me, { "aria-hidden": "true" })
            ] }),
            /* @__PURE__ */ e.jsx(a.Button, { type: l === null ? "submit" : "button", variant: l === null ? "default" : "outline", className: `tickets:max-sm:w-full ${l === null ? "ticket-action" : ""}`, disabled: ue, onClick: l === null ? void 0 : () => ke(!1), children: i("Send answer") })
          ] })
        ] }) }),
        $.answer && !g && /* @__PURE__ */ e.jsx("form", { onSubmit: Ue, children: /* @__PURE__ */ e.jsxs(a.Card, { className: "tickets:border-amber-500/40 tickets:bg-amber-500/10", children: [
          /* @__PURE__ */ e.jsx(a.CardContent, { children: /* @__PURE__ */ e.jsx(T, { id: "note", label: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(X, { "aria-hidden": "true", className: "tickets:size-3.5" }),
            i("Internal note")
          ] }), error: S.errors.note ?? (oe ? i("This note isn't saved yet. Save or empty it, and then send your answer.") : void 0), help: i("Only for your colleagues. Customers never see it."), children: /* @__PURE__ */ e.jsx(a.Textarea, { id: "note", required: !0, rows: 2, maxLength: j.body, className: "tickets:bg-card", value: S.data.note, "aria-invalid": S.errors.note !== void 0 || oe, onChange: (b) => {
            S.setData("note", b.target.value), q(!1);
          } }) }) }),
          /* @__PURE__ */ e.jsx(a.CardFooter, { children: /* @__PURE__ */ e.jsxs(a.Button, { type: "submit", variant: "outline", className: "tickets:max-sm:w-full", disabled: S.processing || R, children: [
            /* @__PURE__ */ e.jsx(X, { "aria-hidden": "true" }),
            i("Save note")
          ] }) })
        ] }) })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:items-start tickets:gap-6 tickets:md:grid-cols-2 tickets:xl:grid-cols-1", children: [
        /* @__PURE__ */ e.jsx($t, { ticket: n, colleagues: d, categories: k, disabled: R, url: H("") }),
        /* @__PURE__ */ e.jsxs(a.Card, { children: [
          /* @__PURE__ */ e.jsx(a.CardHeader, { children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: i("Customer") }) }),
          /* @__PURE__ */ e.jsx(a.CardContent, { children: /* @__PURE__ */ e.jsxs("dl", { className: "tickets:grid tickets:gap-4 tickets:text-sm tickets:[overflow-wrap:anywhere]", children: [
            /* @__PURE__ */ e.jsxs(E, { label: i("Opened by"), children: [
              h === null ? n.customer : /* @__PURE__ */ e.jsx(ge, { ...h }),
              h?.since && /* @__PURE__ */ e.jsx("div", { className: "tickets:text-muted-foreground", children: i("Account since :day", { day: B(h.since) }) })
            ] }),
            /* @__PURE__ */ e.jsx(E, { label: i("Is about"), children: c?.url ? /* @__PURE__ */ e.jsx(ie, { href: c.url, children: c.name }) : te(n) }),
            u !== null && /* @__PURE__ */ e.jsx(E, { label: i("Owner"), children: /* @__PURE__ */ e.jsx(ge, { ...u }) }),
            /* @__PURE__ */ e.jsx(E, { label: i("Plan"), children: p ?? i("No plan") })
          ] }) })
        ] }),
        f.length > 0 && /* @__PURE__ */ e.jsxs(a.Card, { children: [
          /* @__PURE__ */ e.jsx(a.CardHeader, { children: /* @__PURE__ */ e.jsx(a.CardTitle, { children: i("Other tickets") }) }),
          /* @__PURE__ */ e.jsx(a.CardContent, { children: /* @__PURE__ */ e.jsx("ul", { className: "tickets:grid tickets:gap-4 tickets:text-sm", children: f.map((b) => /* @__PURE__ */ e.jsxs("li", { className: "tickets:grid tickets:justify-items-start tickets:gap-1 tickets:[overflow-wrap:anywhere]", children: [
            /* @__PURE__ */ e.jsx(ie, { href: `${t}/${b.id}`, children: z(b) }),
            /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:text-[0.8125rem] tickets:text-muted-foreground", children: [
              /* @__PURE__ */ e.jsx(se, { state: b.state }),
              B(b.turned)
            ] })
          ] }, b.id)) }) })
        ] })
      ] })
    ] })
  ] });
}
function $t({ url: t, ticket: s, colleagues: n, categories: r, disabled: o }) {
  const [m, h] = y.useState(!1), c = " none", u = (x, f) => w.router.patch(t, { [x]: f }, { preserveScroll: !0, preserveState: !0, onStart: () => h(!0), onFinish: () => h(!1) }), p = [
    { id: "assignee_id", label: i("Handled by"), value: s.assigneeId?.toString() ?? c, options: [[c, i("Not taken yet")], ...[...n].sort((x, f) => Number(f.you) - Number(x.you)).map(({ id: x, name: f, you: l }) => [x.toString(), l ? `${f} (${i("you")})` : f])] },
    { id: "priority", label: i("Priority"), value: s.priority.toString(), options: [["1", i("High priority")], ["0", i("Normal priority")], ["-1", i("Low priority")]] },
    ...r.length > 0 ? [{ id: "category", label: i("Category"), value: s.category ?? c, options: [[c, i("Without a category")], ...r.map((x) => [x, x])] }] : []
  ];
  return /* @__PURE__ */ e.jsx(a.Card, { children: /* @__PURE__ */ e.jsx(a.CardContent, { className: "tickets:grid tickets:gap-5", children: p.map(({ id: x, label: f, value: l, options: d }) => /* @__PURE__ */ e.jsx(T, { id: x, label: f, children: /* @__PURE__ */ e.jsxs(a.Select, { value: l, disabled: o || m, onValueChange: (k) => u(x, k === c ? null : k), children: [
    /* @__PURE__ */ e.jsx(a.SelectTrigger, { id: x, className: "tickets:w-full", children: /* @__PURE__ */ e.jsx(a.SelectValue, {}) }),
    /* @__PURE__ */ e.jsx(a.SelectContent, { children: d.map(([k, j]) => /* @__PURE__ */ e.jsx(a.SelectItem, { value: k, children: j }, k)) })
  ] }) }, x)) }) });
}
function E({ label: t, children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:min-w-0", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "tickets:text-muted-foreground", children: t }),
    /* @__PURE__ */ e.jsx("dd", { className: "tickets:mt-0.5", children: s })
  ] });
}
function ge({ name: t, email: s, url: n }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n ? /* @__PURE__ */ e.jsx(ie, { href: n, children: t }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium", children: t }),
    /* @__PURE__ */ e.jsx("div", { className: "tickets:text-muted-foreground", children: s })
  ] });
}
function ie({ href: t, children: s }) {
  return /* @__PURE__ */ e.jsx(w.Link, { href: t, className: "tickets:font-medium tickets:underline-offset-4 tickets:hover:underline", children: s });
}
Ke({
  pages: {
    // Customers
    "Tickets/Help/Index": ft,
    "Tickets/Help/New": bt,
    "Tickets/Help/Show": yt,
    // Staff
    "Tickets/Staff/Index": St,
    "Tickets/Staff/Show": Ct
  }
});
