function me() {
  const t = globalThis.Sunrice;
  if (!t)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return t;
}
function Ye(t) {
  const s = me();
  if (s.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${s.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [n, a] of Object.entries(t.pages ?? {}))
    s.registerPage(n, a);
  for (const [n, a] of Object.entries(t.lazyPages ?? {}))
    s.registerPageLoader(n, a);
}
function i(t, s = {}) {
  return me().t(t, s);
}
const xe = globalThis.Sunrice;
if (!xe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = xe.modules["react/jsx-runtime"], ke = globalThis.Sunrice;
if (!ke) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const r = ke.modules["@imajiner/admin-sdk/ui"], fe = globalThis.Sunrice;
if (!fe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const w = fe.modules["@inertiajs/react"], pe = globalThis.Sunrice;
if (!pe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const N = pe.modules.react, Ke = (t) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t) ? t : (t.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function Ge(t, s, n = []) {
  if (s == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: Ke(t),
    size: 24,
    node: s,
    ...n.length > 0 ? { aliases: n } : {}
  };
}
const Je = (t) => {
  let s = "", n = !1;
  for (const a of t) {
    if (a === "-" || a === "_" || a <= " ") {
      n = s.length > 0;
      continue;
    }
    s.length === 0 ? s += a.toLowerCase() : s += n ? a.toUpperCase() : a, n = !1;
  }
  return s;
}, Xe = (t) => {
  const s = Je(t);
  return s.charAt(0).toUpperCase() + s.slice(1);
}, J = (...t) => {
  const s = /* @__PURE__ */ new Set();
  for (const n of t)
    if (typeof n == "string")
      for (const a of n.split(/\s+/))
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
function K(t) {
  return t != null;
}
function Ze(t, s = {}) {
  const n = s.attributeNames ?? {}, a = (u) => n[u] ?? u, l = t.size ?? t.width ?? B.width, f = t.size ?? t.height ?? B.height, x = t.aliases?.filter((u) => typeof u == "string" && u.trim() !== "").map((u) => `lucide-${u}`) ?? [], c = [...t.name ? [`lucide-${t.name}`] : [], ...x], g = s.className?.split(" ").filter(Boolean) ?? [], d = s.includeDefaultClasses === !1 ? J(...g) : J("lucide", ...c, ...g);
  let m = s.strokeWidth ?? B["stroke-width"];
  if (s.absoluteStrokeWidth) {
    const u = Number(m) * Number(t.size ?? t.width ?? B.width) / Number(s.size ?? s.width ?? B.width);
    Number.isFinite(u) && (m = u);
  }
  return [
    "svg",
    {
      ...Object.entries(B).reduce((u, [k, h]) => (u[a(k)] = h, u), {}),
      ..."color" in s && s.color && {
        [a("stroke")]: s.color
      },
      ..."size" in s && K(s.size) && {
        [a("width")]: s.size,
        [a("height")]: s.size
      },
      ..."width" in s && K(s.width) && {
        [a("width")]: s.width
      },
      ..."height" in s && K(s.height) && {
        [a("height")]: s.height
      },
      [a("stroke-width")]: m,
      ...d && {
        [a("class")]: d
      },
      [a("viewBox")]: `0 0 ${l} ${f}`,
      ...s.hasA11yProp === !1 ? {
        [a("aria-hidden")]: "true"
      } : {},
      ..."attributes" in s && s.attributes
    },
    t.node.map((u) => {
      const [k, h, p] = u, y = s.nonScalingStroke ? { [a("vector-effect")]: "non-scaling-stroke", ...h } : h;
      return p ? [k, y, p] : [k, y];
    })
  ];
}
function Qe(t, s = {}) {
  return Ze(t, {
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
const et = (t) => {
  if (t == null || typeof t != "object")
    return !1;
  for (const s in t)
    if (Object.prototype.hasOwnProperty.call(t, s) && (s.startsWith("aria-") || s === "role" || s === "title") && t[s] != null)
      return !0;
  return !1;
}, tt = N.createContext({}), st = () => N.useContext(tt), it = N.forwardRef(
  ({
    color: t,
    size: s,
    width: n,
    height: a,
    strokeWidth: l,
    absoluteStrokeWidth: f,
    nonScalingStroke: x,
    className: c = "",
    children: g,
    iconNode: d = [],
    icon: m = {
      node: d,
      aliases: [],
      size: 24
    },
    ...j
  }, u) => {
    const {
      size: k = 24,
      strokeWidth: h = 2,
      absoluteStrokeWidth: p = !1,
      nonScalingStroke: y = !1,
      color: o = "currentColor",
      className: v = ""
    } = st() ?? {}, z = et(j), [T, M, U = []] = Qe(m, {
      color: t ?? o,
      width: n ?? s ?? k,
      height: a ?? s ?? k,
      strokeWidth: l ?? h,
      absoluteStrokeWidth: f ?? p,
      nonScalingStroke: x ?? y,
      className: J(v, c),
      hasA11yProp: z,
      attributes: j
    });
    return N.createElement(
      T,
      {
        ref: u,
        ...M
      },
      [
        ...U.map(([F, I]) => N.createElement(F, I)),
        ...Array.isArray(g) ? g : [g]
      ]
    );
  }
);
function $(t, s = [], n = []) {
  const a = typeof t == "string" ? Ge(t, s, n) : t, l = N.forwardRef(
    ({ className: f, ...x }, c) => N.createElement(it, {
      ref: c,
      icon: a,
      className: f,
      ...x
    })
  );
  return a.name && (l.displayName = Xe(a.name)), l;
}
const ge = {
  name: "arrow-right",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
  ]
};
ge.node;
const de = $(ge), je = {
  name: "circle-check",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
    ["path", { d: "m16 9-5.5 5.5L8 12", key: "xofnsj" }]
  ],
  aliases: ["check-circle-2"]
};
je.node;
const se = $(je), be = {
  name: "clock-3",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
    ["path", { d: "M12 6v6h4", key: "135r8i" }]
  ]
};
be.node;
const rt = $(be), we = {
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
we.node;
const ye = $(we), ve = {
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
ve.node;
const nt = $(ve), Ne = {
  name: "list-filter",
  size: 24,
  node: [
    ["path", { d: "M2 5h20", key: "1fs1ex" }],
    ["path", { d: "M6 12h12", key: "8npq4p" }],
    ["path", { d: "M9 19h6", key: "456am0" }]
  ]
};
Ne.node;
const at = $(Ne), Se = {
  name: "lock-keyhole",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }],
    ["rect", { x: "3", y: "10", width: "18", height: "12", rx: "2", key: "6s8ecr" }],
    ["path", { d: "M7 10V7a5 5 0 0 1 10 0v3", key: "1pqi11" }]
  ]
};
Se.node;
const X = $(Se), Ce = {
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
Ce.node;
const ct = $(Ce), $e = {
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
$e.node;
const lt = $($e), Te = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
Te.node;
const ot = $(Te), ze = {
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
ze.node;
const dt = $(ze), De = {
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
De.node;
const ut = $(De), Le = {
  name: "x",
  size: 24,
  node: [
    ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
    ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
  ]
};
Le.node;
const He = $(Le);
function Be({ list: t, columns: s, empty: n }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(r.Table, { className: "sunrice-resource-table", role: "table", children: [
      /* @__PURE__ */ e.jsx(r.TableHeader, { className: "tickets:bg-muted/60", role: "rowgroup", children: /* @__PURE__ */ e.jsx(r.TableRow, { className: "tickets:hover:bg-transparent", role: "row", children: s.map(({ label: a }) => /* @__PURE__ */ e.jsx(r.TableHead, { role: "columnheader", children: a }, a)) }) }),
      /* @__PURE__ */ e.jsxs(r.TableBody, { role: "rowgroup", children: [
        t.rows.map((a) => /* @__PURE__ */ e.jsx(r.TableRow, { role: "row", children: s.map(({ label: l, cell: f }, x) => /* @__PURE__ */ e.jsx(r.TableCell, { role: "cell", className: "tickets:whitespace-normal", ...x === 0 ? { "data-col": "title" } : { "data-col": "field", "data-label": l }, children: /* @__PURE__ */ e.jsx("div", { className: "tickets:min-w-0 tickets:[overflow-wrap:anywhere] tickets:lg:min-w-24", children: f(a) }) }, l)) }, a.id)),
        t.rows.length === 0 && /* @__PURE__ */ e.jsx(r.TableRow, { className: "tickets:hover:bg-transparent", role: "row", children: /* @__PURE__ */ e.jsx(r.TableCell, { role: "cell", "data-col": "empty", colSpan: s.length, className: "tickets:h-24 tickets:text-center tickets:whitespace-normal tickets:text-muted-foreground", children: n }) })
      ] })
    ] }),
    t.total > 0 && /* @__PURE__ */ e.jsx(r.ListFooter, { from: t.from, to: t.to, total: t.total, page: t.page, pages: t.pages, prevUrl: t.previous, nextUrl: t.next })
  ] });
}
const H = (t) => t.subject ?? i("Removed");
function _e({ state: t, label: s }) {
  const n = {
    open: { Icon: rt, variant: "warning" },
    answered: { Icon: ct, variant: "secondary" },
    closed: { Icon: se, variant: "secondary" }
  }, { Icon: a, variant: l } = n[t];
  return /* @__PURE__ */ e.jsxs(r.Badge, { variant: l, children: [
    /* @__PURE__ */ e.jsx(a, { "aria-hidden": "true" }),
    s
  ] });
}
function Me({ state: t }) {
  return /* @__PURE__ */ e.jsx(_e, { state: t, label: { open: i("Waiting for us"), answered: i("Answered"), closed: i("Closed") }[t] });
}
const Pe = () => document.documentElement.lang || void 0, ue = (t) => new Intl.NumberFormat(Pe()).format(t), ht = [["day", 86400], ["hour", 3600], ["minute", 60]];
function ie(t) {
  const s = Math.max(60, (Date.now() - new Date(t).getTime()) / 1e3), [n, a] = ht.find(([, l]) => s >= l) ?? ["minute", 60];
  return new Intl.NumberFormat(Pe(), { style: "unit", unit: n, unitDisplay: "long" }).format(Math.floor(s / a));
}
function Fe({ items: t }) {
  return t?.length ? /* @__PURE__ */ e.jsx("dl", { className: "tickets:grid tickets:gap-2 tickets:text-sm tickets:[overflow-wrap:anywhere]", children: t.map(({ label: s, text: n }, a) => /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:gap-x-3", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "tickets:text-muted-foreground", children: s }),
    /* @__PURE__ */ e.jsx("dd", { className: "tickets:font-medium", children: n })
  ] }, a)) }) : null;
}
function mt({ url: t, tickets: s }) {
  return r.useBreadcrumbs([{ label: i("Help") }]), /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(w.Head, { title: i("Help") }),
    /* @__PURE__ */ e.jsx(
      r.PageHeader,
      {
        title: i("Help"),
        description: i("Ask us anything. You read our answers here."),
        primary: /* @__PURE__ */ e.jsx(r.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(w.Link, { href: `${t}/new`, children: [
          /* @__PURE__ */ e.jsx(ot, { "aria-hidden": "true" }),
          i("New ticket")
        ] }) })
      }
    ),
    /* @__PURE__ */ e.jsx(r.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: /* @__PURE__ */ e.jsx(Be, { list: s, empty: i("No tickets yet."), columns: [
      {
        label: i("Subject"),
        cell: (n) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(w.Link, { href: `${t}/${n.id}`, className: "tickets:line-clamp-2 tickets:font-medium tickets:underline-offset-4 tickets:hover:underline", children: H(n) }),
          /* @__PURE__ */ e.jsxs("div", { className: "tickets:text-[0.8125rem] tickets:text-muted-foreground", children: [
            "#",
            n.id
          ] })
        ] })
      },
      { label: i("State"), cell: (n) => /* @__PURE__ */ e.jsx(Me, { state: n.state }) },
      { label: i("Since"), cell: (n) => r.formatDate(n.turned) }
    ] }) })
  ] });
}
const Ie = ["image/jpeg", "image/png", "image/webp", "application/pdf"], Z = (t) => Math.max(0.1, Math.round(t / 102.4) / 10).toLocaleString(document.documentElement.lang || "en"), Q = (t, s, n) => t && s.length > 1 ? `${t.name}: ${n}` : n;
function O(t, s) {
  if (t.length === 0) return;
  if (s === null) return i("You can't send files now. Send your message without them.");
  if (t.length > s.count) return i("Send :count files at most.", { count: s.count });
  const n = t.find(({ type: l }) => l !== "" && !Ie.includes(l));
  if (n) return Q(n, t, i("Choose a JPG, PNG, WebP or PDF."));
  const a = t.find(({ size: l }) => l / 1024 > s.kilobytes);
  if (a) return Q(a, t, i("This file is too large. It can have :size MB at most.", { size: Z(s.kilobytes) }));
  if (s.total !== null && t.reduce((l, { size: f }) => l + f / 1024, 100) > s.total) return i("These files are too large together. Send them in more than one message.");
}
function re({ form: t, limits: s }) {
  const n = N.useRef(null), a = N.useRef(null), { files: l } = t.data;
  if (s === null && l.length === 0) return null;
  const f = Object.entries(t.errors).filter(([d]) => d.startsWith("files")), x = O(l, s), c = x !== void 0 || f.length > 0, g = (d) => {
    f.length > 0 && t.clearErrors(...f.map(([m]) => m)), t.setData("files", d);
  };
  return /* @__PURE__ */ e.jsxs("div", { ref: a, tabIndex: -1, className: "tickets:grid tickets:min-w-0 tickets:gap-2 tickets:outline-none", children: [
    l.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "tickets:grid tickets:gap-2", children: l.map((d, m) => /* @__PURE__ */ e.jsxs("li", { className: "tickets:flex tickets:min-w-0 tickets:items-center tickets:gap-3 tickets:rounded-md tickets:border tickets:border-border tickets:p-2 tickets:text-sm", children: [
      /* @__PURE__ */ e.jsx(xt, { file: d }),
      /* @__PURE__ */ e.jsx("span", { className: "tickets:min-w-0 tickets:flex-1 tickets:truncate", children: d.name }),
      /* @__PURE__ */ e.jsx("span", { className: "tickets:shrink-0 tickets:text-muted-foreground", children: i(":size MB", { size: Z(d.size / 1024) }) }),
      /* @__PURE__ */ e.jsx(r.Button, { type: "button", variant: "ghost", size: "icon", className: "tickets:size-8 tickets:shrink-0", disabled: t.processing, "aria-label": i("Take out :name", { name: d.name }), onClick: () => {
        g(l.filter((j, u) => u !== m)), a.current?.focus();
      }, children: /* @__PURE__ */ e.jsx(He, { "aria-hidden": "true" }) })
    ] }, `${d.name}-${d.lastModified}-${m}`)) }),
    c && /* @__PURE__ */ e.jsx("div", { id: "files-error", role: "alert", className: "tickets:text-sm tickets:text-destructive tickets:[overflow-wrap:anywhere]", children: x ?? f.map(([d, m]) => /* @__PURE__ */ e.jsx("p", { children: Q(l[Number(d.split(".")[1])], l, m) }, d)) }),
    s !== null && /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-x-3 tickets:gap-y-2 tickets:text-sm tickets:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("input", { ref: n, type: "file", multiple: !0, accept: Ie.join(","), hidden: !0, onChange: ({ target: d }) => {
        g([...l, ...d.files ?? []]), d.value = "";
      } }),
      /* @__PURE__ */ e.jsxs(r.Button, { type: "button", variant: "outline", size: "sm", disabled: t.processing || l.length >= s.count, "aria-describedby": c ? "files-help files-error" : "files-help", onClick: () => n.current?.click(), children: [
        /* @__PURE__ */ e.jsx(lt, { "aria-hidden": "true" }),
        i("Attach files")
      ] }),
      /* @__PURE__ */ e.jsx("span", { id: "files-help", children: t.processing && l.length > 0 ? i("Sending: :percent%", { percent: Math.round(t.progress?.percentage ?? 0) }) : i("JPG, PNG, WebP or PDF, :size MB at most.", { size: Z(s.kilobytes) }) })
    ] })
  ] });
}
function xt({ file: t }) {
  const [s, n] = N.useState(null);
  return N.useEffect(() => {
    const a = t.type.startsWith("image/") ? URL.createObjectURL(t) : null;
    return n(a), () => {
      a && URL.revokeObjectURL(a);
    };
  }, [t]), s ? /* @__PURE__ */ e.jsx("img", { src: s, alt: "", onError: () => n(null), className: "tickets:size-10 tickets:shrink-0 tickets:rounded-sm tickets:object-cover" }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:grid tickets:size-10 tickets:shrink-0 tickets:place-items-center", children: /* @__PURE__ */ e.jsx(ye, { "aria-hidden": "true", className: "tickets:size-5 tickets:text-muted-foreground" }) });
}
function D({ id: t, label: s, required: n = !1, help: a, error: l, children: f }) {
  const x = [a && `${t}-help`, l && `${t}-error`].filter(Boolean).join(" ");
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:content-start tickets:scroll-my-20 tickets:gap-2", children: [
    /* @__PURE__ */ e.jsx(r.Label, { htmlFor: t, children: /* @__PURE__ */ e.jsxs("span", { className: "tickets:inline-flex tickets:items-center tickets:gap-1", children: [
      s,
      n && /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", className: "tickets:text-destructive", children: "*" })
    ] }) }),
    f({ id: t, "aria-required": n || void 0, "aria-invalid": !!l, "aria-describedby": x || void 0 }),
    a && /* @__PURE__ */ e.jsx("p", { id: `${t}-help`, className: "tickets:text-sm tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: a }),
    l && /* @__PURE__ */ e.jsx("p", { id: `${t}-error`, role: "alert", className: "tickets:text-sm tickets:text-destructive", children: l })
  ] });
}
const V = () => window.setTimeout(() => {
  const t = document.querySelector('form [aria-invalid="true"]');
  t?.focus({ preventScroll: !0 }), t?.parentElement?.scrollIntoView({ block: "nearest" });
});
function R({ alert: t = !1, children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { role: t ? "alert" : "status", className: "tickets:flex tickets:items-start tickets:gap-2 tickets:rounded-lg tickets:border tickets:border-amber-500/40 tickets:bg-amber-500/10 tickets:p-3 tickets:text-sm tickets:text-amber-900 tickets:dark:text-amber-200", children: [
    /* @__PURE__ */ e.jsx(ut, { "aria-hidden": "true", className: "tickets:mt-0.5 tickets:size-4 tickets:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: s })
  ] });
}
function ne() {
  return /* @__PURE__ */ e.jsx(R, { children: i("You are using the panel as someone else, so you can only look.") });
}
const W = "account";
function kt({ url: t, workspaces: s, fields: n, categories: a, intro: l, limits: f, impersonating: x }) {
  r.useBreadcrumbs([{ label: i("Help"), href: t }, { label: i("New ticket") }]);
  const c = w.useForm({ workspace_id: s.length === 0 ? null : void 0, fields: {}, category: "", subject: "", body: "", files: [] });
  r.useUnsavedChanges(c.isDirty);
  const g = c.data.workspace_id, d = s.find(({ id: k }) => String(k) === g), m = g === void 0 ? [] : n?.[g ?? W] ?? [], j = (k) => {
    k.preventDefault(), c.transform(({ workspace_id: h, ...p }) => h === void 0 ? p : { ...p, workspace_id: h }), c.post(t, {
      preserveScroll: "errors",
      onError(h) {
        const p = { ...c.data.fields };
        for (const y in p)
          h[`fields.${y}`] && delete p[y];
        c.setData("fields", p), V();
      }
    });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:max-w-5xl tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(w.Head, { title: i("New ticket") }),
    /* @__PURE__ */ e.jsx(r.PageHeader, { title: i("New ticket"), back: { href: t, label: i("Back to :resource", { resource: i("Help").toLowerCase() }) } }),
    x && /* @__PURE__ */ e.jsx(ne, {}),
    l !== "" && /* @__PURE__ */ e.jsx("p", { className: "tickets:text-sm tickets:whitespace-pre-line tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: l }),
    /* @__PURE__ */ e.jsx("form", { noValidate: !0, onSubmit: j, children: /* @__PURE__ */ e.jsxs(r.Card, { children: [
      /* @__PURE__ */ e.jsxs(r.CardContent, { className: "tickets:grid tickets:gap-5", children: [
        s.length > 0 && /* @__PURE__ */ e.jsx(D, { id: "workspace", label: i("What is it about?"), required: !0, error: c.errors.workspace_id, help: u(), children: (k) => /* @__PURE__ */ e.jsxs(r.Select, { value: g === null ? W : g ?? "", onValueChange: (h) => {
          c.setData({ ...c.data, workspace_id: h === W ? null : h, fields: {} }), c.clearErrors("workspace_id", "fields", ...Object.keys(c.data.fields).map((p) => `fields.${p}`));
        }, children: [
          /* @__PURE__ */ e.jsx(r.SelectTrigger, { ...k, className: "tickets:w-full", children: /* @__PURE__ */ e.jsx(r.SelectValue, { placeholder: i("Choose…") }) }),
          /* @__PURE__ */ e.jsxs(r.SelectContent, { children: [
            s.map(({ id: h, name: p }) => /* @__PURE__ */ e.jsx(r.SelectItem, { value: String(h), children: p }, h)),
            /* @__PURE__ */ e.jsx(r.SelectItem, { value: W, children: i("My account") })
          ] })
        ] }) }),
        Object.entries(c.errors).map(([k, h]) => k.startsWith("fields.") && !m.some((p) => k === `fields.${p.name}`) && /* @__PURE__ */ e.jsx("p", { role: "alert", className: "tickets:text-sm tickets:text-destructive", children: h }, k)),
        m.map(({ name: k, label: h, options: p }) => /* @__PURE__ */ e.jsx(D, { id: `field-${k}`, label: h, error: c.errors[`fields.${k}`], children: (y) => /* @__PURE__ */ e.jsxs(r.Select, { value: c.data.fields[k] ? `key-${c.data.fields[k]}` : "none", onValueChange: (o) => {
          c.setData("fields", { ...c.data.fields, [k]: o === "none" ? "" : o.slice(4) }), c.clearErrors(`fields.${k}`);
        }, children: [
          /* @__PURE__ */ e.jsx(r.SelectTrigger, { ...y, className: "tickets:w-full", children: /* @__PURE__ */ e.jsx(r.SelectValue, {}) }),
          /* @__PURE__ */ e.jsxs(r.SelectContent, { children: [
            /* @__PURE__ */ e.jsx(r.SelectItem, { value: "none", children: i("No selection") }),
            p.map((o) => /* @__PURE__ */ e.jsx(r.SelectItem, { value: `key-${o.value}`, children: o.label }, o.value))
          ] })
        ] }) }, k)),
        a.length > 0 && /* @__PURE__ */ e.jsx(D, { id: "category", label: i("Category"), required: !0, error: c.errors.category, children: (k) => /* @__PURE__ */ e.jsxs(r.Select, { value: c.data.category, onValueChange: (h) => c.setData("category", h), children: [
          /* @__PURE__ */ e.jsx(r.SelectTrigger, { ...k, className: "tickets:w-full", children: /* @__PURE__ */ e.jsx(r.SelectValue, { placeholder: i("Choose…") }) }),
          /* @__PURE__ */ e.jsx(r.SelectContent, { children: a.map((h) => /* @__PURE__ */ e.jsx(r.SelectItem, { value: h, children: h }, h)) })
        ] }) }),
        /* @__PURE__ */ e.jsx(D, { id: "subject", label: i("Subject"), required: !0, error: c.errors.subject, children: (k) => /* @__PURE__ */ e.jsx(r.Input, { ...k, maxLength: f.subject, autoComplete: "off", value: c.data.subject, onChange: (h) => c.setData("subject", h.target.value) }) }),
        /* @__PURE__ */ e.jsx(D, { id: "body", label: i("Your message"), required: !0, error: c.errors.body, help: i("Tell us what you did, and what you expected to happen."), children: (k) => /* @__PURE__ */ e.jsx(r.Textarea, { ...k, rows: 8, maxLength: f.body, value: c.data.body, onChange: (h) => c.setData("body", h.target.value) }) }),
        /* @__PURE__ */ e.jsx(re, { form: c, limits: f.files })
      ] }),
      /* @__PURE__ */ e.jsx(r.CardFooter, { children: /* @__PURE__ */ e.jsx(r.Button, { type: "submit", className: "tickets:max-sm:w-full", disabled: c.processing || x || O(c.data.files, f.files) !== void 0, children: i("Send ticket") }) })
    ] }) })
  ] });
  function u() {
    if (g !== void 0)
      return d?.reader ? i(":name, the owner of :workspace, can read this too.", { name: d.reader, workspace: d.name }) : i("Nobody else in your workspaces can read this.");
  }
}
const ft = { customer: "", staff: "tickets:bg-muted/60", note: "tickets:bg-amber-500/10" };
function Ee({ messages: t, older: s, files: n, isNew: a = () => !1 }) {
  const [l, f] = N.useState(!1), x = () => w.router.reload({ data: { messages: s }, only: ["messages", "older"], replace: !0, onStart: () => f(!0), onFinish: () => f(!1) });
  return /* @__PURE__ */ e.jsxs(r.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: [
    s !== null && /* @__PURE__ */ e.jsx("div", { className: "tickets:border-b tickets:border-border tickets:p-2 tickets:text-center", children: /* @__PURE__ */ e.jsx(r.Button, { variant: "ghost", size: "sm", disabled: l, onClick: x, children: i("Show older messages") }) }),
    /* @__PURE__ */ e.jsx("ol", { className: "tickets:divide-y tickets:divide-border", children: t.map((c, g) => /* @__PURE__ */ e.jsxs("li", { className: `tickets:px-4 tickets:py-4 tickets:sm:px-6 ${ft[c.side]}`, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-baseline tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:min-w-0 tickets:flex-wrap tickets:items-center tickets:gap-x-2 tickets:gap-y-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium tickets:[overflow-wrap:anywhere]", children: c.name }),
          c.side === "staff" && /* @__PURE__ */ e.jsxs(r.Badge, { variant: "outline", children: [
            /* @__PURE__ */ e.jsx(nt, { "aria-hidden": "true" }),
            i("Our team")
          ] }),
          c.side === "note" && /* @__PURE__ */ e.jsxs(r.Badge, { variant: "warning", className: "tickets:text-amber-900 tickets:dark:text-amber-200", children: [
            /* @__PURE__ */ e.jsx(X, { "aria-hidden": "true" }),
            i("Internal note")
          ] }),
          a(c) && /* @__PURE__ */ e.jsx(r.Badge, { children: i("New") })
        ] }),
        /* @__PURE__ */ e.jsx("time", { dateTime: c.at, className: "tickets:text-[0.8125rem] tickets:text-muted-foreground", children: r.formatDateTime(c.at) })
      ] }),
      c.body === null ? /* @__PURE__ */ e.jsx("p", { className: "tickets:mt-1.5 tickets:text-sm tickets:text-muted-foreground tickets:italic", children: i("Removed") }) : /* @__PURE__ */ e.jsx("p", { dir: "auto", className: "tickets:mt-1.5 tickets:text-sm tickets:leading-relaxed tickets:whitespace-pre-wrap tickets:[overflow-wrap:anywhere]", children: c.body }),
      c.files.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "tickets:mt-3 tickets:flex tickets:flex-wrap tickets:gap-2", children: c.files.map(({ id: d, kind: m }, j) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx("a", { href: `${n}/${d}`, target: "_blank", rel: "noopener", className: "tickets:flex tickets:h-20 tickets:items-center tickets:gap-2 tickets:overflow-hidden tickets:rounded-md tickets:border tickets:border-border tickets:bg-card tickets:text-sm tickets:hover:border-foreground/40", children: m === "jpg" ? /* @__PURE__ */ e.jsx("img", { src: `${n}/${d}`, alt: i("Attachment :number", { number: j + 1 }), loading: "lazy", className: "tickets:h-full tickets:max-w-40 tickets:min-w-20 tickets:object-cover" }) : /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:items-center tickets:gap-2 tickets:px-4", children: [
        /* @__PURE__ */ e.jsx(ye, { "aria-hidden": "true", className: "tickets:size-5 tickets:shrink-0 tickets:text-muted-foreground" }),
        i("Attachment :number", { number: j + 1 }),
        " (PDF)"
      ] }) }) }, d)) })
    ] }, c.id ?? g)) })
  ] });
}
function pt({ url: t, ticket: s, details: n, messages: a, older: l, limits: f, impersonating: x }) {
  r.useBreadcrumbs([{ label: i("Help"), href: t }, { label: `#${s.id}` }]);
  const c = w.useForm({}), g = w.useForm({ body: "", files: [] }), [d, m] = r.useConfirm(), j = () => c.post(`${t}/${s.id}/close`, { preserveScroll: !0 }), u = () => g.isDirty ? d(i("Your reply isn't sent yet. Mark this ticket as done without sending it?"), j, { label: i("Mark as done") }) : j();
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:max-w-3xl tickets:flex-col tickets:gap-6", children: [
    m,
    /* @__PURE__ */ e.jsx(w.Head, { title: `#${s.id} ${H(s)}` }),
    /* @__PURE__ */ e.jsx(
      r.PageHeader,
      {
        title: /* @__PURE__ */ e.jsx("span", { className: "tickets:block tickets:whitespace-normal tickets:[overflow-wrap:anywhere]", children: H(s) }),
        back: { href: t, label: i("Back to :resource", { resource: i("Help").toLowerCase() }) },
        description: /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2", children: [
          "#",
          s.id,
          " ",
          /* @__PURE__ */ e.jsx(Me, { state: s.state })
        ] }),
        actions: s.state !== "closed" && /* @__PURE__ */ e.jsxs(r.Button, { variant: "outline", disabled: c.processing || x, onClick: u, children: [
          /* @__PURE__ */ e.jsx(se, { "aria-hidden": "true" }),
          i("Mark as done")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(Fe, { items: n }),
    x && /* @__PURE__ */ e.jsx(ne, {}),
    /* @__PURE__ */ e.jsx(Ee, { messages: a, older: l, files: `${t}/${s.id}/files` }),
    s.takesReplies ? /* @__PURE__ */ e.jsx(gt, { form: g, url: `${t}/${s.id}/reply`, closed: s.state === "closed", limits: f, disabled: x }) : /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-3 tickets:text-sm tickets:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("p", { children: i("This ticket is closed. Do you still need help?") }),
      /* @__PURE__ */ e.jsx(r.Button, { asChild: !0, children: /* @__PURE__ */ e.jsx(w.Link, { href: `${t}/new`, children: i("Open a new ticket") }) })
    ] })
  ] });
}
function gt({ form: t, url: s, closed: n, limits: a, disabled: l }) {
  r.useUnsavedChanges(t.isDirty);
  const f = (x) => {
    x.preventDefault(), t.post(s, { preserveScroll: !0, onError: V, onSuccess: () => t.reset() });
  };
  return /* @__PURE__ */ e.jsx("form", { noValidate: !0, onSubmit: f, children: /* @__PURE__ */ e.jsxs(r.Card, { children: [
    /* @__PURE__ */ e.jsxs(r.CardContent, { className: "tickets:grid tickets:gap-5", children: [
      /* @__PURE__ */ e.jsx(D, { id: "body", label: i("Your reply"), required: !0, error: t.errors.body, help: n && i("This ticket is closed. Your reply opens it again."), children: (x) => /* @__PURE__ */ e.jsx(r.Textarea, { ...x, rows: 5, maxLength: a.body, value: t.data.body, onChange: (c) => t.setData("body", c.target.value) }) }),
      /* @__PURE__ */ e.jsx(re, { form: t, limits: a.files })
    ] }),
    /* @__PURE__ */ e.jsx(r.CardFooter, { children: /* @__PURE__ */ e.jsxs(r.Button, { type: "submit", className: "tickets:max-sm:w-full", disabled: t.processing || l || O(t.data.files, a.files) !== void 0, children: [
      /* @__PURE__ */ e.jsx(dt, { "aria-hidden": "true" }),
      i("Send reply")
    ] }) })
  ] }) });
}
function _(t, s) {
  const n = new URLSearchParams(Object.entries(s).filter(([, a]) => a != null && a !== "").map(([a, l]) => [a, String(l)])).toString();
  return n === "" ? t : `${t}?${n}`;
}
const We = (t) => t.workspace ?? i("Own account");
function ee({ state: t }) {
  return /* @__PURE__ */ e.jsx(_e, { state: t, label: { open: i("To answer"), answered: i("Waiting for the customer"), closed: i("Closed") }[t] });
}
function Ae({ of: t }) {
  return t === 0 ? null : /* @__PURE__ */ e.jsx(r.Badge, { variant: t > 0 ? "warning" : "outline", children: t > 0 ? i("High priority") : i("Low priority") });
}
const Re = (t) => i("Waits for :time", { time: ie(t.turned) });
function jt({ url: t, query: s, tickets: n, counts: a, waiting: l, categories: f }) {
  r.useBreadcrumbs([{ label: i("Tickets") }]);
  const { search: x, state: c, ...g } = s, d = (o) => {
    const v = { ...s, ...o }, z = v.search === "" ? "open" : "all";
    w.router.get(_(t, { ...v, state: v.state === z ? null : v.state }), {}, { preserveState: !0, replace: !0 });
  }, m = (o) => d({ search: o, state: o === "" ? "open" : "all" }), j = [["open", i("To answer")], ["answered", i("Waiting for the customer")], ["closed", i("Closed")], ["all", i("All")]], u = " any", k = [
    { label: i("Handled by"), name: "who", options: [["me", i("My tickets")], ["nobody", i("Not taken yet")]] },
    ...f.length > 0 || s.category ? [{ label: i("Category"), name: "category", options: [.../* @__PURE__ */ new Set([...f, ...s.category ? [s.category] : []])].map((o) => [o, o]) }] : [],
    { label: i("Priority"), name: "priority", options: [["1", i("High priority")], ["0", i("Normal priority")], ["-1", i("Low priority")]] }
  ], h = Object.values(g).filter((o) => o !== null).length, p = x !== "" || h > 0, y = () => d({ search: "", state: x === "" ? c : "open", who: null, category: null, priority: null });
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(w.Head, { title: i("Tickets") }),
    /* @__PURE__ */ e.jsx(r.PageHeader, { title: i("Tickets"), description: l.since === null ? i("Nobody waits for an answer.") : i("To answer: :count. The longest waits for :time.", { count: ue(l.count), time: ie(l.since) }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2", children: [
      /* @__PURE__ */ e.jsx(r.SearchInput, { value: x, onSearch: m, placeholder: i("Number, subject or customer…") }),
      /* @__PURE__ */ e.jsxs(r.Popover, { children: [
        /* @__PURE__ */ e.jsx(r.PopoverTrigger, { asChild: !0, children: /* @__PURE__ */ e.jsxs(r.Button, { variant: "outline", children: [
          /* @__PURE__ */ e.jsx(at, { "aria-hidden": "true" }),
          i("Filters"),
          h > 0 && /* @__PURE__ */ e.jsx(r.Badge, { variant: "secondary", children: h })
        ] }) }),
        /* @__PURE__ */ e.jsx(r.PopoverContent, { align: "start", className: "tickets:flex tickets:w-80 tickets:flex-col tickets:gap-3", children: k.map(({ label: o, name: v, options: z }) => /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-2", children: [
          /* @__PURE__ */ e.jsx(r.Label, { htmlFor: `filter-${v}`, children: o }),
          /* @__PURE__ */ e.jsxs(r.Select, { value: s[v] ?? u, onValueChange: (T) => d({ [v]: T === u ? null : T }), children: [
            /* @__PURE__ */ e.jsx(r.SelectTrigger, { id: `filter-${v}`, className: "tickets:w-full", children: /* @__PURE__ */ e.jsx(r.SelectValue, {}) }),
            /* @__PURE__ */ e.jsxs(r.SelectContent, { children: [
              /* @__PURE__ */ e.jsx(r.SelectItem, { value: u, children: i(":filter: all", { filter: o }) }),
              z.map(([T, M]) => /* @__PURE__ */ e.jsx(r.SelectItem, { value: T, children: M }, T))
            ] })
          ] })
        ] }, v)) })
      ] }),
      p && /* @__PURE__ */ e.jsxs(r.Button, { variant: "ghost", size: "sm", onClick: y, children: [
        /* @__PURE__ */ e.jsx(He, { "aria-hidden": "true" }),
        i("Clear filters")
      ] })
    ] }),
    /* @__PURE__ */ e.jsx(r.Tabs, { value: c, onValueChange: (o) => d({ state: o }), children: /* @__PURE__ */ e.jsx(r.TabsList, { className: "tickets:flex-wrap tickets:justify-start tickets:data-[orientation=horizontal]:h-auto", children: j.map(([o, v]) => /* @__PURE__ */ e.jsxs(r.TabsTrigger, { value: o, className: "tickets:h-8", children: [
      v,
      " ",
      /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: ue(a[o]) })
    ] }, o)) }) }),
    /* @__PURE__ */ e.jsx(r.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: /* @__PURE__ */ e.jsx(Be, { list: n, empty: p ? /* @__PURE__ */ e.jsx(r.NothingMatches, { onClear: y }) : c === "open" ? i("Nobody waits for an answer.") : a.all > 0 ? i("No tickets here.") : i("No tickets yet."), columns: [
      {
        label: i("Subject"),
        cell: (o) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx(w.Link, { href: _(`${t}/${o.id}`, g), className: "tickets:line-clamp-2 tickets:font-medium tickets:underline-offset-4 tickets:hover:underline", children: H(o) }),
          /* @__PURE__ */ e.jsxs("div", { className: "tickets:mt-1 tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:text-[0.8125rem] tickets:text-muted-foreground", children: [
            "#",
            o.id,
            /* @__PURE__ */ e.jsx(Ae, { of: o.priority })
          ] })
        ] })
      },
      { label: i("Customer"), cell: (o) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        o.customer,
        /* @__PURE__ */ e.jsx("div", { className: "tickets:text-[0.8125rem] tickets:text-muted-foreground", children: We(o) })
      ] }) },
      ...f.length > 0 || n.rows.some(({ category: o }) => o !== null) ? [{ label: i("Category"), cell: (o) => o.category ?? "—" }] : [],
      { label: i("Handled by"), cell: (o) => o.assignee ?? /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: i("Not taken yet") }) },
      { label: i(c === "open" ? "Waiting time" : "State"), cell: (o) => /* @__PURE__ */ e.jsx(bt, { ticket: o, queue: c === "open" }) }
    ] }) })
  ] });
}
function bt({ ticket: t, queue: s }) {
  return s ? ie(t.turned) : /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:items-start tickets:gap-1 tickets:max-lg:items-end", children: [
    /* @__PURE__ */ e.jsx(ee, { state: t.state }),
    /* @__PURE__ */ e.jsx("span", { className: "tickets:text-[0.8125rem] tickets:text-muted-foreground", children: t.state === "open" ? Re(t) : r.formatDate(t.turned) })
  ] });
}
const G = (t) => t.at(-1)?.id ?? 0;
function wt(t) {
  return /* @__PURE__ */ e.jsx(yt, { ...t }, t.ticket.id);
}
function yt({ url: t, filters: s, ticket: n, details: a, messages: l, older: f, customer: x, workspace: c, owner: g, plan: d, readers: m, others: j, next: u, colleagues: k, categories: h, limits: p, removed: y, may: o, impersonating: v }) {
  r.useBreadcrumbs([{ label: i("Tickets"), href: _(t, s) }, { label: `#${n.id}` }]);
  const z = (b) => _(`${t}/${n.id}${b}`, s), [T, M] = N.useState(G(l)), [U, F] = N.useState(!1), I = U ? G(l) : T, [Ve, q] = N.useState(!1), S = w.useForm({ body: "", files: [] }), L = w.useForm({ note: "" }), P = w.useForm({}), ae = { ...S.errors, ...P.errors }, E = !o.answer || v, ce = S.processing || E || O(S.data.files, p.files) !== void 0;
  r.useUnsavedChanges(S.data.body.trim() !== "" || S.data.files.length > 0 || L.data.note.trim() !== "");
  const le = (b) => {
    F(b.seen !== void 0), V();
  }, Y = (b) => {
    const { messages: C } = b.props;
    C !== void 0 && (M(G(C)), F(!1));
  }, oe = (b) => {
    if (L.data.note.trim() !== "")
      return q(!0);
    P.clearErrors(), S.transform((C) => ({ ...C, seen: I, next: b })), S.post(z("/answer"), { preserveScroll: !b, onError: le, onSuccess: (C) => {
      S.reset(), Y(C);
    } });
  }, Oe = (b) => {
    b.preventDefault(), S.clearErrors("body"), L.post(z("/note"), {
      preserveScroll: !0,
      onError: V,
      onSuccess: (C) => {
        L.reset(), q(!1), C.props.messages.filter((qe) => qe.id > T).length === 1 && Y(C);
      }
    });
  }, Ue = () => {
    S.clearErrors(), P.transform(() => ({ seen: I })), P.post(z("/close"), { preserveScroll: !0, onError: le, onSuccess: Y });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(w.Head, { title: `#${n.id} ${H(n)}` }),
    /* @__PURE__ */ e.jsx(
      r.PageHeader,
      {
        title: /* @__PURE__ */ e.jsx("span", { className: "tickets:block tickets:whitespace-normal tickets:[overflow-wrap:anywhere]", children: H(n) }),
        back: { href: _(t, s), label: i("Back to :resource", { resource: i("Tickets").toLowerCase() }) },
        description: /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2", children: [
          "#",
          n.id,
          " ",
          /* @__PURE__ */ e.jsx(ee, { state: n.state }),
          /* @__PURE__ */ e.jsx(Ae, { of: n.priority }),
          n.state === "open" && Re(n)
        ] }),
        actions: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          o.answer && n.state !== "closed" && /* @__PURE__ */ e.jsxs(r.Button, { variant: "outline", disabled: P.processing || E, onClick: Ue, children: [
            /* @__PURE__ */ e.jsx(se, { "aria-hidden": "true" }),
            i("Mark as done")
          ] }),
          u !== null && /* @__PURE__ */ e.jsx(r.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsxs(w.Link, { href: _(`${t}/${u}`, s), children: [
            i("Next ticket"),
            /* @__PURE__ */ e.jsx(de, { "aria-hidden": "true" })
          ] }) })
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(Fe, { items: a }),
    v && /* @__PURE__ */ e.jsx(ne, {}),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:grid-cols-1 tickets:items-start tickets:gap-6 tickets:xl:grid-cols-[minmax(0,1fr)_20rem]", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:min-w-0 tickets:flex-col tickets:gap-6", children: [
        /* @__PURE__ */ e.jsx(Ee, { messages: l, older: f, files: `${t}/${n.id}/files`, isNew: ({ id: b = 0 }) => b > T }),
        ae.seen && /* @__PURE__ */ e.jsx(R, { alert: !0, children: ae.seen }),
        y && /* @__PURE__ */ e.jsx(R, { children: i("What was in this ticket is removed, so nothing can be added.") }),
        !y && m.length === 0 && /* @__PURE__ */ e.jsx(R, { children: i("Nobody of the customer's side can read this ticket any more, so it can't be answered.") }),
        o.answer && !y && m.length > 0 && /* @__PURE__ */ e.jsx("form", { noValidate: !0, onSubmit: (b) => {
          b.preventDefault(), oe(u !== null);
        }, children: /* @__PURE__ */ e.jsxs(r.Card, { children: [
          /* @__PURE__ */ e.jsxs(r.CardContent, { className: "tickets:grid tickets:gap-5", children: [
            /* @__PURE__ */ e.jsx(D, { id: "body", label: i("Answer to the customer"), required: !0, error: S.errors.body, help: i("Can be read by: :names", { names: m.join(", ") }), children: (b) => /* @__PURE__ */ e.jsx(r.Textarea, { ...b, rows: 6, maxLength: p.body, value: S.data.body, onChange: (C) => S.setData("body", C.target.value) }) }),
            /* @__PURE__ */ e.jsx(re, { form: S, limits: p.files })
          ] }),
          /* @__PURE__ */ e.jsxs(r.CardFooter, { className: "tickets:flex-wrap tickets:gap-2", children: [
            u !== null && /* @__PURE__ */ e.jsxs(r.Button, { type: "submit", className: "tickets:max-sm:w-full", disabled: ce, children: [
              i("Send, then the next one"),
              /* @__PURE__ */ e.jsx(de, { "aria-hidden": "true" })
            ] }),
            /* @__PURE__ */ e.jsx(r.Button, { type: u === null ? "submit" : "button", variant: u === null ? "default" : "outline", className: "tickets:max-sm:w-full", disabled: ce, onClick: u === null ? void 0 : () => oe(!1), children: i("Send answer") })
          ] })
        ] }) }),
        o.answer && !y && /* @__PURE__ */ e.jsx("form", { noValidate: !0, onSubmit: Oe, children: /* @__PURE__ */ e.jsxs(r.Card, { className: "tickets:border-amber-500/40 tickets:bg-amber-500/10", children: [
          /* @__PURE__ */ e.jsx(r.CardContent, { children: /* @__PURE__ */ e.jsx(D, { id: "note", label: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(X, { "aria-hidden": "true", className: "tickets:size-3.5" }),
            i("Internal note")
          ] }), required: !0, error: L.errors.note ?? (Ve ? i("This note isn't saved yet. Save or empty it, and then send your answer.") : void 0), help: i("Only for your colleagues. Customers never see it."), children: (b) => /* @__PURE__ */ e.jsx(r.Textarea, { ...b, rows: 2, maxLength: p.body, className: "tickets:bg-card", value: L.data.note, onChange: (C) => {
            L.setData("note", C.target.value), q(!1);
          } }) }) }),
          /* @__PURE__ */ e.jsx(r.CardFooter, { children: /* @__PURE__ */ e.jsxs(r.Button, { type: "submit", variant: "outline", className: "tickets:max-sm:w-full", disabled: L.processing || E, children: [
            /* @__PURE__ */ e.jsx(X, { "aria-hidden": "true" }),
            i("Save note")
          ] }) })
        ] }) })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:items-start tickets:gap-6 tickets:md:grid-cols-2 tickets:xl:grid-cols-1", children: [
        /* @__PURE__ */ e.jsx(vt, { ticket: n, colleagues: k, categories: h, disabled: E, url: z("") }),
        /* @__PURE__ */ e.jsxs(r.Card, { children: [
          /* @__PURE__ */ e.jsx(r.CardHeader, { children: /* @__PURE__ */ e.jsx(r.CardTitle, { children: i("Customer") }) }),
          /* @__PURE__ */ e.jsx(r.CardContent, { children: /* @__PURE__ */ e.jsxs("dl", { className: "tickets:grid tickets:gap-4 tickets:text-sm tickets:[overflow-wrap:anywhere]", children: [
            /* @__PURE__ */ e.jsxs(A, { label: i("Opened by"), children: [
              x === null ? n.customer : /* @__PURE__ */ e.jsx(he, { ...x }),
              x?.since && /* @__PURE__ */ e.jsx("div", { className: "tickets:text-muted-foreground", children: i("Account since :day", { day: r.formatDate(x.since) }) })
            ] }),
            /* @__PURE__ */ e.jsx(A, { label: i("Is about"), children: c?.url ? /* @__PURE__ */ e.jsx(te, { href: c.url, children: c.name }) : We(n) }),
            g !== null && /* @__PURE__ */ e.jsx(A, { label: i("Owner"), children: /* @__PURE__ */ e.jsx(he, { ...g }) }),
            /* @__PURE__ */ e.jsx(A, { label: i("Plan"), children: d ?? i("No plan") })
          ] }) })
        ] }),
        j.length > 0 && /* @__PURE__ */ e.jsxs(r.Card, { children: [
          /* @__PURE__ */ e.jsx(r.CardHeader, { children: /* @__PURE__ */ e.jsx(r.CardTitle, { children: i("Other tickets") }) }),
          /* @__PURE__ */ e.jsx(r.CardContent, { children: /* @__PURE__ */ e.jsx("ul", { className: "tickets:grid tickets:gap-4 tickets:text-sm", children: j.map((b) => /* @__PURE__ */ e.jsxs("li", { className: "tickets:grid tickets:justify-items-start tickets:gap-1 tickets:[overflow-wrap:anywhere]", children: [
            /* @__PURE__ */ e.jsx(te, { href: `${t}/${b.id}`, children: H(b) }),
            /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:text-[0.8125rem] tickets:text-muted-foreground", children: [
              /* @__PURE__ */ e.jsx(ee, { state: b.state }),
              r.formatDate(b.turned)
            ] })
          ] }, b.id)) }) })
        ] })
      ] })
    ] })
  ] });
}
function vt({ url: t, ticket: s, colleagues: n, categories: a, disabled: l }) {
  const [f, x] = N.useState(!1), c = " none", g = (m, j) => w.router.patch(t, { [m]: j }, { preserveScroll: !0, preserveState: !0, onStart: () => x(!0), onFinish: () => x(!1) }), d = [
    { id: "assignee_id", label: i("Handled by"), value: s.assigneeId?.toString() ?? c, options: [[c, i("Not taken yet")], ...[...n].sort((m, j) => Number(j.you) - Number(m.you)).map(({ id: m, name: j, you: u }) => [m.toString(), u ? `${j} (${i("you")})` : j])] },
    { id: "priority", label: i("Priority"), value: s.priority.toString(), options: [["1", i("High priority")], ["0", i("Normal priority")], ["-1", i("Low priority")]] },
    ...a.length > 0 ? [{ id: "category", label: i("Category"), value: s.category ?? c, options: [[c, i("Without a category")], ...a.map((m) => [m, m])] }] : []
  ];
  return /* @__PURE__ */ e.jsx(r.Card, { children: /* @__PURE__ */ e.jsx(r.CardContent, { className: "tickets:grid tickets:gap-5", children: d.map(({ id: m, label: j, value: u, options: k }) => /* @__PURE__ */ e.jsx(D, { id: m, label: j, children: (h) => /* @__PURE__ */ e.jsxs(r.Select, { value: u, disabled: l || f, onValueChange: (p) => g(m, p === c ? null : p), children: [
    /* @__PURE__ */ e.jsx(r.SelectTrigger, { ...h, className: "tickets:w-full", children: /* @__PURE__ */ e.jsx(r.SelectValue, {}) }),
    /* @__PURE__ */ e.jsx(r.SelectContent, { children: k.map(([p, y]) => /* @__PURE__ */ e.jsx(r.SelectItem, { value: p, children: y }, p)) })
  ] }) }, m)) }) });
}
function A({ label: t, children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:min-w-0", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "tickets:text-muted-foreground", children: t }),
    /* @__PURE__ */ e.jsx("dd", { className: "tickets:mt-0.5", children: s })
  ] });
}
function he({ name: t, email: s, url: n }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    n ? /* @__PURE__ */ e.jsx(te, { href: n, children: t }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium", children: t }),
    /* @__PURE__ */ e.jsx("div", { className: "tickets:text-muted-foreground", children: s })
  ] });
}
function te({ href: t, children: s }) {
  return /* @__PURE__ */ e.jsx(w.Link, { href: t, className: "tickets:font-medium tickets:underline-offset-4 tickets:hover:underline", children: s });
}
Ye({
  pages: {
    // Customers
    "Tickets/Help/Index": mt,
    "Tickets/Help/New": kt,
    "Tickets/Help/Show": pt,
    // Staff
    "Tickets/Staff/Index": jt,
    "Tickets/Staff/Show": wt
  }
});
