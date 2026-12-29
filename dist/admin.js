function pe() {
  const t = globalThis.Sunrice;
  if (!t)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return t;
}
function Oe(t) {
  const s = pe();
  if (s.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${s.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [a, r] of Object.entries(t.pages ?? {}))
    s.registerPage(a, r);
  for (const [a, r] of Object.entries(t.lazyPages ?? {}))
    s.registerPageLoader(a, r);
}
function i(t, s = {}) {
  return pe().t(t, s);
}
const ge = globalThis.Sunrice;
if (!ge) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = ge.modules["react/jsx-runtime"], fe = globalThis.Sunrice;
if (!fe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const n = fe.modules["@imajiner/admin-sdk/ui"], je = globalThis.Sunrice;
if (!je) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const w = je.modules["@inertiajs/react"], be = globalThis.Sunrice;
if (!be) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const y = be.modules.react, Ve = (t) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t) ? t : (t.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function Ue(t, s, a = []) {
  if (s == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: Ve(t),
    size: 24,
    node: s,
    ...a.length > 0 ? { aliases: a } : {}
  };
}
const Ye = (t) => {
  let s = "", a = !1;
  for (const r of t) {
    if (r === "-" || r === "_" || r <= " ") {
      a = s.length > 0;
      continue;
    }
    s.length === 0 ? s += r.toLowerCase() : s += a ? r.toUpperCase() : r, a = !1;
  }
  return s;
}, qe = (t) => {
  const s = Ye(t);
  return s.charAt(0).toUpperCase() + s.slice(1);
}, J = (...t) => {
  const s = /* @__PURE__ */ new Set();
  for (const a of t)
    if (typeof a == "string")
      for (const r of a.split(/\s+/))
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
function Ke(t, s = {}) {
  const a = s.attributeNames ?? {}, r = (l) => a[l] ?? l, o = t.size ?? t.width ?? D.width, k = t.size ?? t.height ?? D.height, h = t.aliases?.filter((l) => typeof l == "string" && l.trim() !== "").map((l) => `lucide-${l}`) ?? [], c = [...t.name ? [`lucide-${t.name}`] : [], ...h], u = s.className?.split(" ").filter(Boolean) ?? [], p = s.includeDefaultClasses === !1 ? J(...u) : J("lucide", ...c, ...u);
  let x = s.strokeWidth ?? D["stroke-width"];
  if (s.absoluteStrokeWidth) {
    const l = Number(x) * Number(t.size ?? t.width ?? D.width) / Number(s.size ?? s.width ?? D.width);
    Number.isFinite(l) && (x = l);
  }
  return [
    "svg",
    {
      ...Object.entries(D).reduce((l, [d, m]) => (l[r(d)] = m, l), {}),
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
      [r("viewBox")]: `0 0 ${o} ${k}`,
      ...s.hasA11yProp === !1 ? {
        [r("aria-hidden")]: "true"
      } : {},
      ..."attributes" in s && s.attributes
    },
    t.node.map((l) => {
      const [d, m, j] = l, g = s.nonScalingStroke ? { [r("vector-effect")]: "non-scaling-stroke", ...m } : m;
      return j ? [d, g, j] : [d, g];
    })
  ];
}
function Ge(t, s = {}) {
  return Ke(t, {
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
const Je = (t) => {
  if (t == null || typeof t != "object")
    return !1;
  for (const s in t)
    if (Object.prototype.hasOwnProperty.call(t, s) && (s.startsWith("aria-") || s === "role" || s === "title") && t[s] != null)
      return !0;
  return !1;
}, Xe = y.createContext({}), Ze = () => y.useContext(Xe), Qe = y.forwardRef(
  ({
    color: t,
    size: s,
    width: a,
    height: r,
    strokeWidth: o,
    absoluteStrokeWidth: k,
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
      strokeWidth: m = 2,
      absoluteStrokeWidth: j = !1,
      nonScalingStroke: g = !1,
      color: $ = "currentColor",
      className: A = ""
    } = Ze() ?? {}, H = Je(f), [B, V, U = []] = Ge(x, {
      color: t ?? $,
      width: a ?? s ?? d,
      height: r ?? s ?? d,
      strokeWidth: o ?? m,
      absoluteStrokeWidth: k ?? j,
      nonScalingStroke: h ?? g,
      className: J(A, c),
      hasA11yProp: H,
      attributes: f
    });
    return y.createElement(
      B,
      {
        ref: l,
        ...V
      },
      [
        ...U.map(([I, W]) => y.createElement(I, W)),
        ...Array.isArray(u) ? u : [u]
      ]
    );
  }
);
function N(t, s = [], a = []) {
  const r = typeof t == "string" ? Ue(t, s, a) : t, o = y.forwardRef(
    ({ className: k, ...h }, c) => y.createElement(Qe, {
      ref: c,
      icon: r,
      className: k,
      ...h
    })
  );
  return r.name && (o.displayName = qe(r.name)), o;
}
const we = {
  name: "arrow-right",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
  ]
};
we.node;
const he = N(we), ye = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
};
ye.node;
const ve = N(ye), Ne = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
Ne.node;
const et = N(Ne), Se = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
Se.node;
const tt = N(Se), Ce = {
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
Ce.node;
const Te = N(Ce), $e = {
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
$e.node;
const st = N($e), ze = {
  name: "lock-keyhole",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }],
    ["rect", { x: "3", y: "10", width: "18", height: "12", rx: "2", key: "6s8ecr" }],
    ["path", { d: "M7 10V7a5 5 0 0 1 10 0v3", key: "1pqi11" }]
  ]
};
ze.node;
const He = N(ze), De = {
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
De.node;
const it = N(De), Be = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
Be.node;
const nt = N(Be), Le = {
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
Le.node;
const at = N(Le), Pe = {
  name: "x",
  size: 24,
  node: [
    ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
    ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
  ]
};
Pe.node;
const rt = N(Pe);
function _e({ list: t }) {
  return t.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:items-center tickets:justify-between tickets:gap-4 tickets:border-t tickets:border-border tickets:px-4 tickets:py-3 tickets:text-sm tickets:text-muted-foreground tickets:lg:px-6", children: [
    /* @__PURE__ */ e.jsx("span", { children: i(":count in total", { count: t.total }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:items-center tickets:gap-2", children: [
      /* @__PURE__ */ e.jsx("span", { children: i("Page :page of :pages", { page: t.page, pages: t.pages }) }),
      /* @__PURE__ */ e.jsx(me, { href: t.previous, label: i("Previous page"), children: /* @__PURE__ */ e.jsx(et, {}) }),
      /* @__PURE__ */ e.jsx(me, { href: t.next, label: i("Next page"), children: /* @__PURE__ */ e.jsx(tt, {}) })
    ] })
  ] });
}
function me({ href: t, label: s, children: a }) {
  return t === null ? /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", size: "icon", className: "tickets:size-8", disabled: !0, "aria-label": s, children: a }) : /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", size: "icon", className: "tickets:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(w.Link, { href: t, "aria-label": s, children: a }) });
}
const z = (t) => t.subject ?? i("Removed");
function X({ state: t }) {
  switch (t) {
    case "open":
      return /* @__PURE__ */ e.jsx(n.Badge, { variant: "secondary", children: i("Waiting for us") });
    case "answered":
      return /* @__PURE__ */ e.jsx(n.Badge, { variant: "success", children: i("Answered") });
    case "closed":
      return /* @__PURE__ */ e.jsx(n.Badge, { variant: "outline", children: i("Closed") });
  }
}
const ie = () => document.documentElement.lang || void 0, _ = (t) => new Date(t).toLocaleDateString(ie(), { dateStyle: "medium" }), ct = (t) => new Date(t).toLocaleString(ie(), { dateStyle: "medium", timeStyle: "short" }), lt = [["day", 86400], ["hour", 3600], ["minute", 60]];
function ne(t) {
  const s = Math.max(60, (Date.now() - new Date(t).getTime()) / 1e3), [a, r] = lt.find(([, o]) => s >= o) ?? ["minute", 60];
  return new Intl.NumberFormat(ie(), { style: "unit", unit: a, unitDisplay: "long" }).format(Math.floor(s / r));
}
function Ae({ items: t }) {
  return t?.length ? /* @__PURE__ */ e.jsx("dl", { className: "tickets:grid tickets:gap-2 tickets:text-sm tickets:[overflow-wrap:anywhere]", children: t.map(({ label: s, text: a }, r) => /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:gap-x-3", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "tickets:text-muted-foreground", children: s }),
    /* @__PURE__ */ e.jsx("dd", { className: "tickets:font-medium", children: a })
  ] }, r)) }) : null;
}
function ot({ url: t, tickets: s }) {
  return n.useBreadcrumbs([{ label: i("Help") }]), /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(w.Head, { title: i("Help") }),
    /* @__PURE__ */ e.jsx(
      n.PageHeader,
      {
        title: i("Help"),
        description: i("Ask us anything. You read our answers here."),
        primary: /* @__PURE__ */ e.jsx(n.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(w.Link, { href: `${t}/new`, children: [
          /* @__PURE__ */ e.jsx(nt, { "aria-hidden": "true" }),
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
          s.rows.map((a) => /* @__PURE__ */ e.jsxs(n.TableRow, { className: "tickets:relative tickets:max-lg:block tickets:max-lg:px-4 tickets:max-lg:py-3", children: [
            /* @__PURE__ */ e.jsxs(n.TableCell, { className: "tickets:pl-6 tickets:tabular-nums tickets:text-muted-foreground tickets:max-lg:hidden", children: [
              "#",
              a.id
            ] }),
            /* @__PURE__ */ e.jsxs(n.TableCell, { className: "tickets:whitespace-normal tickets:max-lg:block tickets:max-lg:p-0!", children: [
              /* @__PURE__ */ e.jsx(w.Link, { href: `${t}/${a.id}`, className: "tickets:font-medium tickets:underline-offset-4 tickets:after:absolute tickets:after:inset-0 tickets:hover:underline tickets:[overflow-wrap:anywhere] tickets:max-lg:line-clamp-2", children: z(a) }),
              /* @__PURE__ */ e.jsxs("div", { className: "tickets:mt-1.5 tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:text-muted-foreground tickets:lg:hidden", children: [
                /* @__PURE__ */ e.jsxs("span", { children: [
                  "#",
                  a.id,
                  " · ",
                  _(a.turned)
                ] }),
                /* @__PURE__ */ e.jsx(X, { state: a.state })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(n.TableCell, { className: "tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsx(X, { state: a.state }) }),
            /* @__PURE__ */ e.jsx(n.TableCell, { className: "tickets:pr-6 tickets:max-lg:hidden", children: _(a.turned) })
          ] }, a.id)),
          s.rows.length === 0 && /* @__PURE__ */ e.jsx(n.TableRow, { className: "tickets:max-lg:block", children: /* @__PURE__ */ e.jsx(n.TableCell, { colSpan: 4, className: "tickets:h-24 tickets:text-center tickets:whitespace-normal tickets:text-muted-foreground tickets:max-lg:block tickets:max-lg:h-auto tickets:max-lg:py-8", children: i("No tickets yet.") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(_e, { list: s })
    ] })
  ] });
}
const Ie = ["image/jpeg", "image/png", "image/webp", "application/pdf"], Z = (t) => Math.max(0.1, Math.round(t / 102.4) / 10).toLocaleString(document.documentElement.lang || "en"), Q = (t, s, a) => t && s.length > 1 ? `${t.name}: ${a}` : a;
function O(t, s) {
  if (t.length === 0) return;
  if (s === null) return i("You can't send files now. Send your message without them.");
  if (t.length > s.count) return i("Send :count files at most.", { count: s.count });
  const a = t.find(({ type: o }) => o !== "" && !Ie.includes(o));
  if (a) return Q(a, t, i("Choose a JPG, PNG, WebP or PDF."));
  const r = t.find(({ size: o }) => o / 1024 > s.kilobytes);
  if (r) return Q(r, t, i("This file is too large. It can have :size MB at most.", { size: Z(s.kilobytes) }));
  if (s.total !== null && t.reduce((o, { size: k }) => o + k / 1024, 100) > s.total) return i("These files are too large together. Send them in more than one message.");
}
function ae({ form: t, limits: s }) {
  const a = y.useRef(null), r = y.useRef(null), { files: o } = t.data;
  if (s === null && o.length === 0) return null;
  const k = Object.entries(t.errors).filter(([u]) => u.startsWith("files")), h = O(o, s), c = (u) => {
    t.clearErrors(), t.setData("files", u);
  };
  return /* @__PURE__ */ e.jsxs("div", { ref: r, tabIndex: -1, className: "tickets:grid tickets:min-w-0 tickets:gap-2 tickets:outline-none", children: [
    o.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "tickets:grid tickets:gap-2", children: o.map((u, p) => /* @__PURE__ */ e.jsxs("li", { className: "tickets:flex tickets:min-w-0 tickets:items-center tickets:gap-3 tickets:rounded-md tickets:border tickets:border-border tickets:p-2 tickets:text-sm", children: [
      /* @__PURE__ */ e.jsx(dt, { file: u }),
      /* @__PURE__ */ e.jsx("span", { className: "tickets:min-w-0 tickets:flex-1 tickets:truncate", children: u.name }),
      /* @__PURE__ */ e.jsx("span", { className: "tickets:shrink-0 tickets:text-muted-foreground", children: i(":size MB", { size: Z(u.size / 1024) }) }),
      /* @__PURE__ */ e.jsx(n.Button, { type: "button", variant: "ghost", size: "icon", className: "tickets:size-8 tickets:shrink-0", disabled: t.processing, "aria-label": i("Take out :name", { name: u.name }), onClick: () => {
        c(o.filter((x, f) => f !== p)), r.current?.focus();
      }, children: /* @__PURE__ */ e.jsx(rt, { "aria-hidden": "true" }) })
    ] }, `${u.name}-${u.lastModified}-${p}`)) }),
    (h !== void 0 || k.length > 0) && /* @__PURE__ */ e.jsx("div", { role: "alert", className: "tickets:text-sm tickets:text-destructive tickets:[overflow-wrap:anywhere]", children: h ?? k.map(([u, p]) => /* @__PURE__ */ e.jsx("p", { children: Q(o[Number(u.split(".")[1])], o, p) }, u)) }),
    s !== null && /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-x-3 tickets:gap-y-2 tickets:text-sm tickets:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("input", { ref: a, type: "file", multiple: !0, accept: Ie.join(","), hidden: !0, onChange: ({ target: u }) => {
        c([...o, ...u.files ?? []]), u.value = "";
      } }),
      /* @__PURE__ */ e.jsxs(n.Button, { type: "button", variant: "outline", size: "sm", disabled: t.processing || o.length >= s.count, "aria-describedby": "files-help", onClick: () => a.current?.click(), children: [
        /* @__PURE__ */ e.jsx(it, { "aria-hidden": "true" }),
        i("Attach files")
      ] }),
      /* @__PURE__ */ e.jsx("span", { id: "files-help", children: t.processing && o.length > 0 ? i("Sending: :percent%", { percent: Math.round(t.progress?.percentage ?? 0) }) : i("JPG, PNG, WebP or PDF, :size MB at most.", { size: Z(s.kilobytes) }) })
    ] })
  ] });
}
function dt({ file: t }) {
  const [s, a] = y.useState(null);
  return y.useEffect(() => {
    const r = t.type.startsWith("image/") ? URL.createObjectURL(t) : null;
    return a(r), () => {
      r && URL.revokeObjectURL(r);
    };
  }, [t]), s ? /* @__PURE__ */ e.jsx("img", { src: s, alt: "", onError: () => a(null), className: "tickets:size-10 tickets:shrink-0 tickets:rounded-sm tickets:object-cover" }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:grid tickets:size-10 tickets:shrink-0 tickets:place-items-center", children: /* @__PURE__ */ e.jsx(Te, { "aria-hidden": "true", className: "tickets:size-5 tickets:text-muted-foreground" }) });
}
function T({ id: t, label: s, help: a, error: r, children: o }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:content-start tickets:gap-2", children: [
    /* @__PURE__ */ e.jsx(n.Label, { htmlFor: t, children: s }),
    o,
    a && /* @__PURE__ */ e.jsx("p", { className: "tickets:text-sm tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: a }),
    r && /* @__PURE__ */ e.jsx("p", { role: "alert", className: "tickets:text-sm tickets:text-destructive", children: r })
  ] });
}
function F({ alert: t = !1, children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { role: t ? "alert" : "status", className: "tickets:flex tickets:items-start tickets:gap-2 tickets:rounded-md tickets:bg-amber-500/10 tickets:p-3 tickets:text-sm tickets:text-amber-800 tickets:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(at, { "aria-hidden": "true", className: "tickets:mt-0.5 tickets:size-4 tickets:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: s })
  ] });
}
function re() {
  return /* @__PURE__ */ e.jsx(F, { children: i("You are using the panel as someone else, so you can only look.") });
}
const M = "account";
function ut({ url: t, workspaces: s, fields: a, categories: r, intro: o, limits: k, impersonating: h }) {
  n.useBreadcrumbs([{ label: i("Help"), href: t }, { label: i("New ticket") }]);
  const c = w.useForm({ workspace_id: s.length === 0 ? null : void 0, fields: {}, category: "", subject: "", body: "", files: [] }), u = c.data.workspace_id, p = s.find(({ id: d }) => String(d) === u), x = u === void 0 ? [] : a?.[u ?? M] ?? [], f = (d) => {
    d.preventDefault(), c.transform(({ workspace_id: m, ...j }) => m === void 0 ? j : { ...j, workspace_id: m }), c.post(t, {
      preserveScroll: "errors",
      onError(m) {
        const j = { ...c.data.fields };
        for (const g in j)
          m[`fields.${g}`] && delete j[g];
        c.setData("fields", j);
      }
    });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:max-w-3xl tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(w.Head, { title: i("New ticket") }),
    /* @__PURE__ */ e.jsx(n.PageHeader, { title: i("New ticket") }),
    h && /* @__PURE__ */ e.jsx(re, {}),
    o !== "" && /* @__PURE__ */ e.jsx("p", { className: "tickets:text-sm tickets:whitespace-pre-line tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: o }),
    /* @__PURE__ */ e.jsx("form", { onSubmit: f, children: /* @__PURE__ */ e.jsxs(n.Card, { children: [
      /* @__PURE__ */ e.jsxs(n.CardContent, { className: "tickets:grid tickets:gap-5", children: [
        s.length > 0 && /* @__PURE__ */ e.jsx(T, { id: "workspace", label: i("What is it about?"), error: c.errors.workspace_id, help: l(), children: /* @__PURE__ */ e.jsxs(n.Select, { value: u === null ? M : u ?? "", onValueChange: (d) => {
          c.setData({ ...c.data, workspace_id: d === M ? null : d, fields: {} }), c.clearErrors("workspace_id", "fields", ...Object.keys(c.data.fields).map((m) => `fields.${m}`));
        }, children: [
          /* @__PURE__ */ e.jsx(n.SelectTrigger, { id: "workspace", className: "tickets:w-full", "aria-invalid": c.errors.workspace_id !== void 0, children: /* @__PURE__ */ e.jsx(n.SelectValue, { placeholder: i("Choose…") }) }),
          /* @__PURE__ */ e.jsxs(n.SelectContent, { children: [
            s.map(({ id: d, name: m }) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: String(d), children: m }, d)),
            /* @__PURE__ */ e.jsx(n.SelectItem, { value: M, children: i("My account") })
          ] })
        ] }) }),
        Object.entries(c.errors).map(([d, m]) => d.startsWith("fields.") && !x.some((j) => d === `fields.${j.name}`) && /* @__PURE__ */ e.jsx("p", { role: "alert", className: "tickets:text-sm tickets:text-destructive", children: m }, d)),
        x.map(({ name: d, label: m, options: j }) => /* @__PURE__ */ e.jsx(T, { id: `field-${d}`, label: m, error: c.errors[`fields.${d}`], children: /* @__PURE__ */ e.jsxs(n.Select, { value: c.data.fields[d] ? `key-${c.data.fields[d]}` : "none", onValueChange: (g) => {
          c.setData("fields", { ...c.data.fields, [d]: g === "none" ? "" : g.slice(4) }), c.clearErrors(`fields.${d}`);
        }, children: [
          /* @__PURE__ */ e.jsx(n.SelectTrigger, { id: `field-${d}`, className: "tickets:w-full", "aria-invalid": !!c.errors[`fields.${d}`], children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
          /* @__PURE__ */ e.jsxs(n.SelectContent, { children: [
            /* @__PURE__ */ e.jsx(n.SelectItem, { value: "none", children: i("No selection") }),
            j.map((g) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: `key-${g.value}`, children: g.label }, g.value))
          ] })
        ] }) }, d)),
        r.length > 0 && /* @__PURE__ */ e.jsx(T, { id: "category", label: i("Category"), error: c.errors.category, children: /* @__PURE__ */ e.jsxs(n.Select, { value: c.data.category, onValueChange: (d) => c.setData("category", d), children: [
          /* @__PURE__ */ e.jsx(n.SelectTrigger, { id: "category", className: "tickets:w-full", "aria-invalid": c.errors.category !== void 0, children: /* @__PURE__ */ e.jsx(n.SelectValue, { placeholder: i("Choose…") }) }),
          /* @__PURE__ */ e.jsx(n.SelectContent, { children: r.map((d) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: d, children: d }, d)) })
        ] }) }),
        /* @__PURE__ */ e.jsx(T, { id: "subject", label: i("Subject"), error: c.errors.subject, children: /* @__PURE__ */ e.jsx(n.Input, { id: "subject", required: !0, maxLength: k.subject, autoComplete: "off", value: c.data.subject, "aria-invalid": c.errors.subject !== void 0, onChange: (d) => c.setData("subject", d.target.value) }) }),
        /* @__PURE__ */ e.jsx(T, { id: "body", label: i("Your message"), error: c.errors.body, help: i("Tell us what you did, and what you expected to happen."), children: /* @__PURE__ */ e.jsx(n.Textarea, { id: "body", required: !0, rows: 8, maxLength: k.body, value: c.data.body, "aria-invalid": c.errors.body !== void 0, onChange: (d) => c.setData("body", d.target.value) }) }),
        /* @__PURE__ */ e.jsx(ae, { form: c, limits: k.files })
      ] }),
      /* @__PURE__ */ e.jsx(n.CardFooter, { children: /* @__PURE__ */ e.jsx(n.Button, { type: "submit", className: "tickets:max-sm:w-full", disabled: c.processing || h || O(c.data.files, k.files) !== void 0, children: i("Send ticket") }) })
    ] }) })
  ] });
  function l() {
    if (u !== void 0)
      return p?.reader ? i(":name, the owner of :workspace, can read this too.", { name: p.reader, workspace: p.name }) : i("Nobody else in your workspaces can read this.");
  }
}
const ht = { customer: "", staff: "tickets:bg-muted/60", note: "tickets:bg-amber-500/10" };
function We({ messages: t, older: s, files: a, isNew: r = () => !1 }) {
  const [o, k] = y.useState(!1), h = () => w.router.reload({ data: { messages: s }, only: ["messages", "older"], replace: !0, onStart: () => k(!0), onFinish: () => k(!1) });
  return /* @__PURE__ */ e.jsxs(n.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: [
    s !== null && /* @__PURE__ */ e.jsx("div", { className: "tickets:border-b tickets:border-border tickets:p-2 tickets:text-center", children: /* @__PURE__ */ e.jsx(n.Button, { variant: "ghost", size: "sm", disabled: o, onClick: h, children: i("Show older messages") }) }),
    /* @__PURE__ */ e.jsx("ol", { className: "tickets:divide-y tickets:divide-border", children: t.map((c, u) => /* @__PURE__ */ e.jsxs("li", { className: `tickets:px-4 tickets:py-4 tickets:sm:px-6 ${ht[c.side]}`, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-baseline tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:min-w-0 tickets:flex-wrap tickets:items-center tickets:gap-x-2 tickets:gap-y-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium tickets:[overflow-wrap:anywhere]", children: c.name }),
          c.side === "staff" && /* @__PURE__ */ e.jsxs(n.Badge, { variant: "outline", children: [
            /* @__PURE__ */ e.jsx(st, { "aria-hidden": "true" }),
            i("Our team")
          ] }),
          c.side === "note" && /* @__PURE__ */ e.jsxs(n.Badge, { variant: "warning", className: "tickets:text-amber-800 tickets:dark:text-amber-300", children: [
            /* @__PURE__ */ e.jsx(He, { "aria-hidden": "true" }),
            i("Internal note")
          ] }),
          r(c) && /* @__PURE__ */ e.jsx(n.Badge, { children: i("New") })
        ] }),
        /* @__PURE__ */ e.jsx("time", { dateTime: c.at, className: "tickets:text-[0.8125rem] tickets:text-muted-foreground", children: ct(c.at) })
      ] }),
      c.body === null ? /* @__PURE__ */ e.jsx("p", { className: "tickets:mt-1.5 tickets:text-sm tickets:text-muted-foreground tickets:italic", children: i("Removed") }) : /* @__PURE__ */ e.jsx("p", { dir: "auto", className: "tickets:mt-1.5 tickets:text-sm tickets:leading-relaxed tickets:whitespace-pre-wrap tickets:[overflow-wrap:anywhere]", children: c.body }),
      c.files.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "tickets:mt-3 tickets:flex tickets:flex-wrap tickets:gap-2", children: c.files.map(({ id: p, kind: x }, f) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx("a", { href: `${a}/${p}`, target: "_blank", rel: "noopener", className: "tickets:flex tickets:h-20 tickets:items-center tickets:gap-2 tickets:overflow-hidden tickets:rounded-md tickets:border tickets:border-border tickets:bg-card tickets:text-sm tickets:hover:border-foreground/40", children: x === "jpg" ? /* @__PURE__ */ e.jsx("img", { src: `${a}/${p}`, alt: i("Attachment :number", { number: f + 1 }), loading: "lazy", className: "tickets:h-full tickets:max-w-40 tickets:min-w-20 tickets:object-cover" }) : /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:items-center tickets:gap-2 tickets:px-4", children: [
        /* @__PURE__ */ e.jsx(Te, { "aria-hidden": "true", className: "tickets:size-5 tickets:shrink-0 tickets:text-muted-foreground" }),
        i("Attachment :number", { number: f + 1 }),
        " (PDF)"
      ] }) }) }, p)) })
    ] }, c.id ?? u)) })
  ] });
}
function mt({ url: t, ticket: s, details: a, messages: r, older: o, limits: k, impersonating: h }) {
  n.useBreadcrumbs([{ label: i("Help"), href: t }, { label: `#${s.id}` }]);
  const c = w.useForm({});
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:max-w-3xl tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(w.Head, { title: `#${s.id} ${z(s)}` }),
    /* @__PURE__ */ e.jsx(
      n.PageHeader,
      {
        title: /* @__PURE__ */ e.jsx("span", { className: "tickets:block tickets:whitespace-normal tickets:[overflow-wrap:anywhere]", children: z(s) }),
        description: /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:items-center tickets:gap-2", children: [
          "#",
          s.id,
          " ",
          /* @__PURE__ */ e.jsx(X, { state: s.state })
        ] }),
        actions: s.state !== "closed" && /* @__PURE__ */ e.jsxs(n.Button, { variant: "outline", disabled: c.processing || h, onClick: () => c.post(`${t}/${s.id}/close`, { preserveScroll: !0 }), children: [
          /* @__PURE__ */ e.jsx(ve, { "aria-hidden": "true" }),
          i("Mark as done")
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(Ae, { items: a }),
    h && /* @__PURE__ */ e.jsx(re, {}),
    /* @__PURE__ */ e.jsx(We, { messages: r, older: o, files: `${t}/${s.id}/files` }),
    s.takesReplies ? /* @__PURE__ */ e.jsx(xt, { url: `${t}/${s.id}/reply`, closed: s.state === "closed", limits: k, disabled: h }) : /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-3 tickets:text-sm tickets:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("p", { children: i("This ticket is closed. Do you still need help?") }),
      /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(w.Link, { href: `${t}/new`, children: i("Open a new ticket") }) })
    ] })
  ] });
}
function xt({ url: t, closed: s, limits: a, disabled: r }) {
  const o = w.useForm({ body: "", files: [] }), k = (h) => {
    h.preventDefault(), o.post(t, { preserveScroll: !0, onSuccess: () => o.reset() });
  };
  return /* @__PURE__ */ e.jsx("form", { onSubmit: k, children: /* @__PURE__ */ e.jsxs(n.Card, { children: [
    /* @__PURE__ */ e.jsxs(n.CardContent, { className: "tickets:grid tickets:gap-5", children: [
      /* @__PURE__ */ e.jsx(T, { id: "body", label: i("Your reply"), error: o.errors.body, help: s && i("This ticket is closed. Your reply opens it again."), children: /* @__PURE__ */ e.jsx(n.Textarea, { id: "body", required: !0, rows: 5, maxLength: a.body, value: o.data.body, "aria-invalid": o.errors.body !== void 0, onChange: (h) => o.setData("body", h.target.value) }) }),
      /* @__PURE__ */ e.jsx(ae, { form: o, limits: a.files })
    ] }),
    /* @__PURE__ */ e.jsx(n.CardFooter, { children: /* @__PURE__ */ e.jsx(n.Button, { type: "submit", className: "tickets:max-sm:w-full", disabled: o.processing || r || O(o.data.files, a.files) !== void 0, children: i("Send reply") }) })
  ] }) });
}
function P(t, s) {
  const a = new URLSearchParams(Object.entries(s).filter(([, r]) => r != null && r !== "").map(([r, o]) => [r, String(o)])).toString();
  return a === "" ? t : `${t}?${a}`;
}
const ee = (t) => t.workspace ?? i("Own account");
function te({ state: t }) {
  switch (t) {
    case "open":
      return /* @__PURE__ */ e.jsx(n.Badge, { children: i("To answer") });
    case "answered":
      return /* @__PURE__ */ e.jsx(n.Badge, { variant: "secondary", children: i("Waiting for the customer") });
    case "closed":
      return /* @__PURE__ */ e.jsx(n.Badge, { variant: "outline", children: i("Closed") });
  }
}
function Ee({ of: t }) {
  return t === 0 ? null : /* @__PURE__ */ e.jsx(n.Badge, { variant: t > 0 ? "destructive" : "outline", children: t > 0 ? i("High priority") : i("Low priority") });
}
const kt = (t) => i("Waits for :time", { time: ne(t.turned) });
function pt({ url: t, query: s, tickets: a, waiting: r, categories: o }) {
  n.useBreadcrumbs([{ label: i("Tickets") }]);
  const { search: k, state: h, ...c } = s, u = (l) => {
    const d = { ...s, ...l }, m = d.search === "" ? "open" : "all";
    w.router.get(P(t, { ...d, state: d.state === m ? null : d.state }), {}, { preserveState: !0, replace: !0 });
  }, p = " any", x = [
    { label: i("State"), name: "state", all: null, options: [["open", i("To answer")], ["answered", i("Waiting for the customer")], ["closed", i("Closed")], ["all", i("All tickets")]] },
    { label: i("Handled by"), name: "who", all: i("Any colleague"), options: [["me", i("My tickets")], ["nobody", i("Not taken yet")]] },
    ...o.length > 0 || s.category ? [{ label: i("Category"), name: "category", all: i("All categories"), options: [.../* @__PURE__ */ new Set([...o, ...s.category ? [s.category] : []])].map((l) => [l, l]) }] : [],
    { label: i("Priority"), name: "priority", all: i("Any priority"), options: [["1", i("High priority")], ["0", i("Normal priority")], ["-1", i("Low priority")]] }
  ], f = k !== "" || Object.values(c).some((l) => l !== null);
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(w.Head, { title: i("Tickets") }),
    /* @__PURE__ */ e.jsx(n.PageHeader, { title: i("Tickets"), description: r.since === null ? i("Nobody waits for an answer.") : i("To answer: :count. The longest waits for :time.", { count: r.count, time: ne(r.since) }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:max-sm:grid tickets:max-sm:grid-cols-2", children: [
      /* @__PURE__ */ e.jsx("div", { className: "tickets:max-sm:col-span-2 tickets:sm:w-72", children: /* @__PURE__ */ e.jsx(n.SearchInput, { value: k, onSearch: (l) => u({ search: l, state: l === "" ? "open" : "all" }), placeholder: i("Number, subject or customer…") }) }),
      x.map(({ label: l, name: d, all: m, options: j }) => /* @__PURE__ */ e.jsxs(n.Select, { value: s[d] ?? p, onValueChange: (g) => u({ [d]: g === p ? null : g }), children: [
        /* @__PURE__ */ e.jsx(n.SelectTrigger, { className: "tickets:min-w-0 tickets:max-sm:text-sm tickets:sm:w-auto", "aria-label": l, children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(n.SelectContent, { children: [
          m !== null && /* @__PURE__ */ e.jsx(n.SelectItem, { value: p, children: m }),
          j.map(([g, $]) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: g, children: $ }, g))
        ] })
      ] }, d))
    ] }),
    /* @__PURE__ */ e.jsxs(n.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: [
      /* @__PURE__ */ e.jsxs(n.Table, { children: [
        /* @__PURE__ */ e.jsx(n.TableHeader, { className: "tickets:bg-muted/60 tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsxs(n.TableRow, { children: [
          /* @__PURE__ */ e.jsx(n.TableHead, { className: "tickets:pl-6", children: i("Subject") }),
          /* @__PURE__ */ e.jsx(n.TableHead, { children: i("Customer") }),
          /* @__PURE__ */ e.jsx(n.TableHead, { children: i("Handled by") }),
          /* @__PURE__ */ e.jsx(n.TableHead, { className: "tickets:pr-6", children: i(h === "open" ? "Waiting time" : "State") })
        ] }) }),
        /* @__PURE__ */ e.jsxs(n.TableBody, { className: "tickets:max-lg:block", children: [
          a.rows.map((l) => /* @__PURE__ */ e.jsxs(n.TableRow, { className: "tickets:relative tickets:max-lg:block tickets:max-lg:px-4 tickets:max-lg:py-3", children: [
            /* @__PURE__ */ e.jsxs(n.TableCell, { className: "tickets:pl-6 tickets:whitespace-normal tickets:max-lg:block tickets:max-lg:p-0!", children: [
              /* @__PURE__ */ e.jsx(w.Link, { href: P(`${t}/${l.id}`, c), className: "tickets:line-clamp-2 tickets:font-medium tickets:underline-offset-4 tickets:after:absolute tickets:after:inset-0 tickets:hover:underline tickets:[overflow-wrap:anywhere]", children: z(l) }),
              /* @__PURE__ */ e.jsxs("div", { className: "tickets:mt-1 tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-x-2 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: [
                /* @__PURE__ */ e.jsxs("span", { children: [
                  "#",
                  l.id,
                  /* @__PURE__ */ e.jsxs("span", { className: "tickets:lg:hidden", children: [
                    " · ",
                    l.customer,
                    " · ",
                    ee(l)
                  ] }),
                  l.category && ` · ${l.category}`
                ] }),
                /* @__PURE__ */ e.jsx(Ee, { of: l.priority })
              ] }),
              /* @__PURE__ */ e.jsxs("div", { className: "tickets:mt-1.5 tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:lg:hidden", children: [
                /* @__PURE__ */ e.jsx(xe, { ticket: l, state: h }),
                /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: l.assignee ?? i("Not taken yet") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsxs(n.TableCell, { className: "tickets:whitespace-normal tickets:max-lg:hidden tickets:[overflow-wrap:anywhere]", children: [
              l.customer,
              /* @__PURE__ */ e.jsx("div", { className: "tickets:text-[0.8125rem] tickets:text-muted-foreground", children: ee(l) })
            ] }),
            /* @__PURE__ */ e.jsx(n.TableCell, { className: "tickets:min-w-36 tickets:whitespace-normal tickets:max-lg:hidden", children: l.assignee ?? /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: i("Not taken yet") }) }),
            /* @__PURE__ */ e.jsx(n.TableCell, { className: "tickets:pr-6 tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsx(xe, { ticket: l, state: h }) })
          ] }, l.id)),
          a.rows.length === 0 && /* @__PURE__ */ e.jsx(n.TableRow, { className: "tickets:max-lg:block", children: /* @__PURE__ */ e.jsx(n.TableCell, { colSpan: 4, className: "tickets:h-24 tickets:text-center tickets:whitespace-normal tickets:text-muted-foreground tickets:max-lg:block tickets:max-lg:h-auto tickets:max-lg:py-8", children: i(f ? "No ticket matches this." : h === "open" ? "Nobody waits for an answer." : "No tickets yet.") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(_e, { list: a })
    ] })
  ] });
}
function xe({ ticket: t, state: s }) {
  return /* @__PURE__ */ e.jsxs("span", { className: "tickets:inline-flex tickets:flex-wrap tickets:items-center tickets:gap-2", children: [
    s !== "open" && /* @__PURE__ */ e.jsx(te, { state: t.state }),
    t.state === "open" ? /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium", children: ne(t.turned) }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: _(t.turned) })
  ] });
}
const G = (t) => t.at(-1)?.id ?? 0;
function gt(t) {
  return /* @__PURE__ */ e.jsx(ft, { ...t }, t.ticket.id);
}
function ft({ url: t, filters: s, ticket: a, details: r, messages: o, older: k, customer: h, workspace: c, owner: u, plan: p, readers: x, others: f, next: l, colleagues: d, categories: m, limits: j, removed: g, may: $, impersonating: A }) {
  n.useBreadcrumbs([{ label: i("Tickets"), href: P(t, s) }, { label: `#${a.id}` }]);
  const H = (b) => P(`${t}/${a.id}${b}`, s), [B, V] = y.useState(G(o)), [U, I] = y.useState(!1), W = U ? G(o) : B, [ce, Y] = y.useState(!1), v = w.useForm({ body: "", files: [] }), S = w.useForm({ note: "" }), L = w.useForm({}), le = { ...v.errors, ...L.errors }, E = !$.answer || A, oe = v.processing || E || v.data.body.trim() === "" || O(v.data.files, j.files) !== void 0;
  n.useUnsavedChanges(v.data.body.trim() !== "" || v.data.files.length > 0 || S.data.note.trim() !== "");
  const de = (b) => I(b.seen !== void 0), q = (b) => {
    const { messages: C } = b.props;
    C !== void 0 && (V(G(C)), I(!1));
  }, ue = (b) => {
    if (S.data.note.trim() !== "")
      return Y(!0);
    L.clearErrors(), v.transform((C) => ({ ...C, seen: W, next: b })), v.post(H("/answer"), { preserveScroll: !b, onError: de, onSuccess: (C) => {
      v.reset(), q(C);
    } });
  }, Me = (b) => {
    b.preventDefault(), S.post(H("/note"), {
      preserveScroll: !0,
      onSuccess: (C) => {
        S.reset(), Y(!1), C.props.messages.filter((Fe) => Fe.id > B).length === 1 && q(C);
      }
    });
  }, Re = () => {
    v.clearErrors(), L.transform(() => ({ seen: W })), L.post(H("/close"), { preserveScroll: !0, onError: de, onSuccess: q });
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
          /* @__PURE__ */ e.jsx(te, { state: a.state }),
          /* @__PURE__ */ e.jsx(Ee, { of: a.priority }),
          a.state === "open" && kt(a)
        ] }),
        actions: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          $.answer && a.state !== "closed" && /* @__PURE__ */ e.jsxs(n.Button, { variant: "outline", disabled: L.processing || E, onClick: Re, children: [
            /* @__PURE__ */ e.jsx(ve, { "aria-hidden": "true" }),
            i("Mark as done")
          ] }),
          l !== null && /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsxs(w.Link, { href: P(`${t}/${l}`, s), children: [
            i("Next ticket"),
            /* @__PURE__ */ e.jsx(he, { "aria-hidden": "true" })
          ] }) })
        ] })
      }
    ),
    /* @__PURE__ */ e.jsx(Ae, { items: r }),
    A && /* @__PURE__ */ e.jsx(re, {}),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:grid-cols-1 tickets:items-start tickets:gap-6 tickets:xl:grid-cols-[minmax(0,1fr)_20rem]", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:min-w-0 tickets:flex-col tickets:gap-6", children: [
        /* @__PURE__ */ e.jsx(We, { messages: o, older: k, files: `${t}/${a.id}/files`, isNew: ({ id: b = 0 }) => b > B }),
        le.seen && /* @__PURE__ */ e.jsx(F, { alert: !0, children: le.seen }),
        g && /* @__PURE__ */ e.jsx(F, { children: i("What was in this ticket is removed, so nothing can be added.") }),
        !g && x.length === 0 && /* @__PURE__ */ e.jsx(F, { children: i("Nobody of the customer's side can read this ticket any more, so it can't be answered.") }),
        $.answer && !g && x.length > 0 && /* @__PURE__ */ e.jsx("form", { onSubmit: (b) => {
          b.preventDefault(), ue(l !== null);
        }, children: /* @__PURE__ */ e.jsxs(n.Card, { children: [
          /* @__PURE__ */ e.jsxs(n.CardContent, { className: "tickets:grid tickets:gap-5", children: [
            /* @__PURE__ */ e.jsx(T, { id: "body", label: i("Answer to the customer"), error: v.errors.body, help: i("Can be read by: :names", { names: x.join(", ") }), children: /* @__PURE__ */ e.jsx(n.Textarea, { id: "body", required: !0, rows: 6, maxLength: j.body, value: v.data.body, "aria-invalid": v.errors.body !== void 0, onChange: (b) => v.setData("body", b.target.value) }) }),
            /* @__PURE__ */ e.jsx(ae, { form: v, limits: j.files })
          ] }),
          /* @__PURE__ */ e.jsxs(n.CardFooter, { className: "tickets:flex-wrap tickets:gap-2", children: [
            l !== null && /* @__PURE__ */ e.jsxs(n.Button, { type: "submit", className: "tickets:max-sm:w-full", disabled: oe, children: [
              i("Send, then the next one"),
              /* @__PURE__ */ e.jsx(he, { "aria-hidden": "true" })
            ] }),
            /* @__PURE__ */ e.jsx(n.Button, { type: l === null ? "submit" : "button", variant: l === null ? "default" : "outline", className: "tickets:max-sm:w-full", disabled: oe, onClick: l === null ? void 0 : () => ue(!1), children: i("Send answer") })
          ] })
        ] }) }),
        $.answer && !g && /* @__PURE__ */ e.jsx("form", { onSubmit: Me, children: /* @__PURE__ */ e.jsxs(n.Card, { className: "tickets:border-amber-500/40 tickets:bg-amber-500/10", children: [
          /* @__PURE__ */ e.jsx(n.CardContent, { children: /* @__PURE__ */ e.jsx(T, { id: "note", label: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(He, { "aria-hidden": "true", className: "tickets:size-3.5" }),
            i("Internal note")
          ] }), error: S.errors.note ?? (ce ? i("This note isn't saved yet. Save or empty it, and then send your answer.") : void 0), help: i("Only for your colleagues. Customers never see it."), children: /* @__PURE__ */ e.jsx(n.Textarea, { id: "note", required: !0, rows: 2, maxLength: j.body, className: "tickets:bg-card", value: S.data.note, "aria-invalid": S.errors.note !== void 0 || ce, onChange: (b) => {
            S.setData("note", b.target.value), Y(!1);
          } }) }) }),
          /* @__PURE__ */ e.jsx(n.CardFooter, { children: /* @__PURE__ */ e.jsx(n.Button, { type: "submit", variant: "outline", className: "tickets:max-sm:w-full", disabled: S.processing || E, children: i("Save note") }) })
        ] }) })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:items-start tickets:gap-6 tickets:md:grid-cols-2 tickets:xl:grid-cols-1", children: [
        /* @__PURE__ */ e.jsx(jt, { ticket: a, colleagues: d, categories: m, disabled: E, url: H("") }),
        /* @__PURE__ */ e.jsxs(n.Card, { children: [
          /* @__PURE__ */ e.jsx(n.CardHeader, { children: /* @__PURE__ */ e.jsx(n.CardTitle, { children: i("Customer") }) }),
          /* @__PURE__ */ e.jsx(n.CardContent, { children: /* @__PURE__ */ e.jsxs("dl", { className: "tickets:grid tickets:gap-4 tickets:text-sm tickets:[overflow-wrap:anywhere]", children: [
            /* @__PURE__ */ e.jsxs(R, { label: i("Opened by"), children: [
              h === null ? a.customer : /* @__PURE__ */ e.jsx(ke, { ...h }),
              h?.since && /* @__PURE__ */ e.jsx("div", { className: "tickets:text-muted-foreground", children: i("Account since :day", { day: _(h.since) }) })
            ] }),
            /* @__PURE__ */ e.jsx(R, { label: i("Is about"), children: c?.url ? /* @__PURE__ */ e.jsx(se, { href: c.url, children: c.name }) : ee(a) }),
            u !== null && /* @__PURE__ */ e.jsx(R, { label: i("Owner"), children: /* @__PURE__ */ e.jsx(ke, { ...u }) }),
            /* @__PURE__ */ e.jsx(R, { label: i("Plan"), children: p ?? i("No plan") })
          ] }) })
        ] }),
        f.length > 0 && /* @__PURE__ */ e.jsxs(n.Card, { children: [
          /* @__PURE__ */ e.jsx(n.CardHeader, { children: /* @__PURE__ */ e.jsx(n.CardTitle, { children: i("Other tickets") }) }),
          /* @__PURE__ */ e.jsx(n.CardContent, { children: /* @__PURE__ */ e.jsx("ul", { className: "tickets:grid tickets:gap-4 tickets:text-sm", children: f.map((b) => /* @__PURE__ */ e.jsxs("li", { className: "tickets:grid tickets:justify-items-start tickets:gap-1 tickets:[overflow-wrap:anywhere]", children: [
            /* @__PURE__ */ e.jsx(se, { href: `${t}/${b.id}`, children: z(b) }),
            /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:text-[0.8125rem] tickets:text-muted-foreground", children: [
              /* @__PURE__ */ e.jsx(te, { state: b.state }),
              _(b.turned)
            ] })
          ] }, b.id)) }) })
        ] })
      ] })
    ] })
  ] });
}
function jt({ url: t, ticket: s, colleagues: a, categories: r, disabled: o }) {
  const [k, h] = y.useState(!1), c = " none", u = (x, f) => w.router.patch(t, { [x]: f }, { preserveScroll: !0, preserveState: !0, onStart: () => h(!0), onFinish: () => h(!1) }), p = [
    { id: "assignee_id", label: i("Handled by"), value: s.assigneeId?.toString() ?? c, options: [[c, i("Not taken yet")], ...[...a].sort((x, f) => Number(f.you) - Number(x.you)).map(({ id: x, name: f, you: l }) => [x.toString(), l ? `${f} (${i("you")})` : f])] },
    { id: "priority", label: i("Priority"), value: s.priority.toString(), options: [["1", i("High priority")], ["0", i("Normal priority")], ["-1", i("Low priority")]] },
    ...r.length > 0 ? [{ id: "category", label: i("Category"), value: s.category ?? c, options: [[c, i("Without a category")], ...r.map((x) => [x, x])] }] : []
  ];
  return /* @__PURE__ */ e.jsx(n.Card, { children: /* @__PURE__ */ e.jsx(n.CardContent, { className: "tickets:grid tickets:gap-5", children: p.map(({ id: x, label: f, value: l, options: d }) => /* @__PURE__ */ e.jsx(T, { id: x, label: f, children: /* @__PURE__ */ e.jsxs(n.Select, { value: l, disabled: o || k, onValueChange: (m) => u(x, m === c ? null : m), children: [
    /* @__PURE__ */ e.jsx(n.SelectTrigger, { id: x, className: "tickets:w-full", children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
    /* @__PURE__ */ e.jsx(n.SelectContent, { children: d.map(([m, j]) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: m, children: j }, m)) })
  ] }) }, x)) }) });
}
function R({ label: t, children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:min-w-0", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "tickets:text-muted-foreground", children: t }),
    /* @__PURE__ */ e.jsx("dd", { className: "tickets:mt-0.5", children: s })
  ] });
}
function ke({ name: t, email: s, url: a }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a ? /* @__PURE__ */ e.jsx(se, { href: a, children: t }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium", children: t }),
    /* @__PURE__ */ e.jsx("div", { className: "tickets:text-muted-foreground", children: s })
  ] });
}
function se({ href: t, children: s }) {
  return /* @__PURE__ */ e.jsx(w.Link, { href: t, className: "tickets:font-medium tickets:underline-offset-4 tickets:hover:underline", children: s });
}
Oe({
  pages: {
    // Customers
    "Tickets/Help/Index": ot,
    "Tickets/Help/New": ut,
    "Tickets/Help/Show": mt,
    // Staff
    "Tickets/Staff/Index": pt,
    "Tickets/Staff/Show": gt
  }
});
