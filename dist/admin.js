function ke() {
  const t = globalThis.Sunrice;
  if (!t)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return t;
}
function Fe(t) {
  const s = ke();
  if (s.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${s.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [a, r] of Object.entries(t.pages ?? {}))
    s.registerPage(a, r);
  for (const [a, r] of Object.entries(t.lazyPages ?? {}))
    s.registerPageLoader(a, r);
}
function i(t, s = {}) {
  return ke().t(t, s);
}
const pe = globalThis.Sunrice;
if (!pe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = pe.modules["react/jsx-runtime"], ge = globalThis.Sunrice;
if (!ge) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const n = ge.modules["@imajiner/admin-sdk/ui"], fe = globalThis.Sunrice;
if (!fe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const j = fe.modules["@inertiajs/react"], je = globalThis.Sunrice;
if (!je) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const b = je.modules.react, Ee = (t) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t) ? t : (t.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function Oe(t, s, a = []) {
  if (s == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: Ee(t),
    size: 24,
    node: s,
    ...a.length > 0 ? { aliases: a } : {}
  };
}
const Ve = (t) => {
  let s = "", a = !1;
  for (const r of t) {
    if (r === "-" || r === "_" || r <= " ") {
      a = s.length > 0;
      continue;
    }
    s.length === 0 ? s += r.toLowerCase() : s += a ? r.toUpperCase() : r, a = !1;
  }
  return s;
}, Ue = (t) => {
  const s = Ve(t);
  return s.charAt(0).toUpperCase() + s.slice(1);
}, J = (...t) => {
  const s = /* @__PURE__ */ new Set();
  for (const a of t)
    if (typeof a == "string")
      for (const r of a.split(/\s+/))
        r && s.add(r);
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
function q(t) {
  return t != null;
}
function Ye(t, s = {}) {
  const a = s.attributeNames ?? {}, r = (l) => a[l] ?? l, c = t.size ?? t.width ?? B.width, m = t.size ?? t.height ?? B.height, o = t.aliases?.filter((l) => typeof l == "string" && l.trim() !== "").map((l) => `lucide-${l}`) ?? [], u = [...t.name ? [`lucide-${t.name}`] : [], ...o], h = s.className?.split(" ").filter(Boolean) ?? [], k = s.includeDefaultClasses === !1 ? J(...h) : J("lucide", ...u, ...h);
  let x = s.strokeWidth ?? B["stroke-width"];
  if (s.absoluteStrokeWidth) {
    const l = Number(x) * Number(t.size ?? t.width ?? B.width) / Number(s.size ?? s.width ?? B.width);
    Number.isFinite(l) && (x = l);
  }
  return [
    "svg",
    {
      ...Object.entries(B).reduce((l, [g, f]) => (l[r(g)] = f, l), {}),
      ..."color" in s && s.color && {
        [r("stroke")]: s.color
      },
      ..."size" in s && q(s.size) && {
        [r("width")]: s.size,
        [r("height")]: s.size
      },
      ..."width" in s && q(s.width) && {
        [r("width")]: s.width
      },
      ..."height" in s && q(s.height) && {
        [r("height")]: s.height
      },
      [r("stroke-width")]: x,
      ...k && {
        [r("class")]: k
      },
      [r("viewBox")]: `0 0 ${c} ${m}`,
      ...s.hasA11yProp === !1 ? {
        [r("aria-hidden")]: "true"
      } : {},
      ..."attributes" in s && s.attributes
    },
    t.node.map((l) => {
      const [g, f, v] = l, w = s.nonScalingStroke ? { [r("vector-effect")]: "non-scaling-stroke", ...f } : f;
      return v ? [g, w, v] : [g, w];
    })
  ];
}
function qe(t, s = {}) {
  return Ye(t, {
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
const Ke = (t) => {
  if (t == null || typeof t != "object")
    return !1;
  for (const s in t)
    if (Object.prototype.hasOwnProperty.call(t, s) && (s.startsWith("aria-") || s === "role" || s === "title") && t[s] != null)
      return !0;
  return !1;
}, Ge = b.createContext({}), Je = () => b.useContext(Ge), Xe = b.forwardRef(
  ({
    color: t,
    size: s,
    width: a,
    height: r,
    strokeWidth: c,
    absoluteStrokeWidth: m,
    nonScalingStroke: o,
    className: u = "",
    children: h,
    iconNode: k = [],
    icon: x = {
      node: k,
      aliases: [],
      size: 24
    },
    ...d
  }, l) => {
    const {
      size: g = 24,
      strokeWidth: f = 2,
      absoluteStrokeWidth: v = !1,
      nonScalingStroke: w = !1,
      color: z = "currentColor",
      className: H = ""
    } = Je() ?? {}, D = Ke(d), [O, V, A = []] = qe(x, {
      color: t ?? z,
      width: a ?? s ?? g,
      height: r ?? s ?? g,
      strokeWidth: c ?? f,
      absoluteStrokeWidth: m ?? v,
      nonScalingStroke: o ?? w,
      className: J(H, u),
      hasA11yProp: D,
      attributes: d
    });
    return b.createElement(
      O,
      {
        ref: l,
        ...V
      },
      [
        ...A.map(([I, M]) => b.createElement(I, M)),
        ...Array.isArray(h) ? h : [h]
      ]
    );
  }
);
function N(t, s = [], a = []) {
  const r = typeof t == "string" ? Oe(t, s, a) : t, c = b.forwardRef(
    ({ className: m, ...o }, u) => b.createElement(Xe, {
      ref: u,
      icon: r,
      className: m,
      ...o
    })
  );
  return r.name && (c.displayName = Ue(r.name)), c;
}
const be = {
  name: "arrow-right",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
  ]
};
be.node;
const ue = N(be), we = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
};
we.node;
const ye = N(we), ve = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
ve.node;
const Ze = N(ve), Ne = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
Ne.node;
const Qe = N(Ne), Se = {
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
Se.node;
const Ce = N(Se), Te = {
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
Te.node;
const et = N(Te), $e = {
  name: "lock-keyhole",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }],
    ["rect", { x: "3", y: "10", width: "18", height: "12", rx: "2", key: "6s8ecr" }],
    ["path", { d: "M7 10V7a5 5 0 0 1 10 0v3", key: "1pqi11" }]
  ]
};
$e.node;
const ze = N($e), He = {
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
He.node;
const tt = N(He), Be = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
Be.node;
const st = N(Be), De = {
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
const it = N(De), Le = {
  name: "x",
  size: 24,
  node: [
    ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
    ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
  ]
};
Le.node;
const nt = N(Le);
function Pe({ list: t }) {
  return t.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:items-center tickets:justify-between tickets:gap-4 tickets:border-t tickets:border-border tickets:px-4 tickets:py-3 tickets:text-sm tickets:text-muted-foreground tickets:lg:px-6", children: [
    /* @__PURE__ */ e.jsx("span", { children: i(":count in total", { count: t.total }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:items-center tickets:gap-2", children: [
      /* @__PURE__ */ e.jsx("span", { children: i("Page :page of :pages", { page: t.page, pages: t.pages }) }),
      /* @__PURE__ */ e.jsx(he, { href: t.previous, label: i("Previous page"), children: /* @__PURE__ */ e.jsx(Ze, {}) }),
      /* @__PURE__ */ e.jsx(he, { href: t.next, label: i("Next page"), children: /* @__PURE__ */ e.jsx(Qe, {}) })
    ] })
  ] });
}
function he({ href: t, label: s, children: a }) {
  return t === null ? /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", size: "icon", className: "tickets:size-8", disabled: !0, "aria-label": s, children: a }) : /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", size: "icon", className: "tickets:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(j.Link, { href: t, "aria-label": s, children: a }) });
}
const $ = (t) => t.subject ?? i("Removed");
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
const ie = () => document.documentElement.lang || void 0, _ = (t) => new Date(t).toLocaleDateString(ie(), { dateStyle: "medium" }), at = (t) => new Date(t).toLocaleString(ie(), { dateStyle: "medium", timeStyle: "short" }), rt = [["day", 86400], ["hour", 3600], ["minute", 60]];
function ne(t) {
  const s = Math.max(60, (Date.now() - new Date(t).getTime()) / 1e3), [a, r] = rt.find(([, c]) => s >= c) ?? ["minute", 60];
  return new Intl.NumberFormat(ie(), { style: "unit", unit: a, unitDisplay: "long" }).format(Math.floor(s / r));
}
function ct({ url: t, tickets: s }) {
  return n.useBreadcrumbs([{ label: i("Help") }]), /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: i("Help") }),
    /* @__PURE__ */ e.jsx(
      n.PageHeader,
      {
        title: i("Help"),
        description: i("Ask us anything. You read our answers here."),
        primary: /* @__PURE__ */ e.jsx(n.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(j.Link, { href: `${t}/new`, children: [
          /* @__PURE__ */ e.jsx(st, { "aria-hidden": "true" }),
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
              /* @__PURE__ */ e.jsx(j.Link, { href: `${t}/${a.id}`, className: "tickets:font-medium tickets:underline-offset-4 tickets:after:absolute tickets:after:inset-0 tickets:hover:underline tickets:[overflow-wrap:anywhere] tickets:max-lg:line-clamp-2", children: $(a) }),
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
      /* @__PURE__ */ e.jsx(Pe, { list: s })
    ] })
  ] });
}
const _e = ["image/jpeg", "image/png", "image/webp", "application/pdf"], Z = (t) => Math.max(0.1, Math.round(t / 102.4) / 10).toLocaleString(document.documentElement.lang || "en"), Q = (t, s, a) => t && s.length > 1 ? `${t.name}: ${a}` : a;
function E(t, s) {
  if (t.length === 0) return;
  if (s === null) return i("You can't send files now. Send your message without them.");
  if (t.length > s.count) return i("Send :count files at most.", { count: s.count });
  const a = t.find(({ type: c }) => c !== "" && !_e.includes(c));
  if (a) return Q(a, t, i("Choose a JPG, PNG, WebP or PDF."));
  const r = t.find(({ size: c }) => c / 1024 > s.kilobytes);
  if (r) return Q(r, t, i("This file is too large. It can have :size MB at most.", { size: Z(s.kilobytes) }));
  if (s.total !== null && t.reduce((c, { size: m }) => c + m / 1024, 100) > s.total) return i("These files are too large together. Send them in more than one message.");
}
function ae({ form: t, limits: s }) {
  const a = b.useRef(null), r = b.useRef(null), { files: c } = t.data;
  if (s === null && c.length === 0) return null;
  const m = Object.entries(t.errors).filter(([h]) => h.startsWith("files")), o = E(c, s), u = (h) => {
    t.clearErrors(), t.setData("files", h);
  };
  return /* @__PURE__ */ e.jsxs("div", { ref: r, tabIndex: -1, className: "tickets:grid tickets:min-w-0 tickets:gap-2 tickets:outline-none", children: [
    c.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "tickets:grid tickets:gap-2", children: c.map((h, k) => /* @__PURE__ */ e.jsxs("li", { className: "tickets:flex tickets:min-w-0 tickets:items-center tickets:gap-3 tickets:rounded-md tickets:border tickets:border-border tickets:p-2 tickets:text-sm", children: [
      /* @__PURE__ */ e.jsx(lt, { file: h }),
      /* @__PURE__ */ e.jsx("span", { className: "tickets:min-w-0 tickets:flex-1 tickets:truncate", children: h.name }),
      /* @__PURE__ */ e.jsx("span", { className: "tickets:shrink-0 tickets:text-muted-foreground", children: i(":size MB", { size: Z(h.size / 1024) }) }),
      /* @__PURE__ */ e.jsx(n.Button, { type: "button", variant: "ghost", size: "icon", className: "tickets:size-8 tickets:shrink-0", disabled: t.processing, "aria-label": i("Take out :name", { name: h.name }), onClick: () => {
        u(c.filter((x, d) => d !== k)), r.current?.focus();
      }, children: /* @__PURE__ */ e.jsx(nt, { "aria-hidden": "true" }) })
    ] }, `${h.name}-${h.lastModified}-${k}`)) }),
    (o !== void 0 || m.length > 0) && /* @__PURE__ */ e.jsx("div", { role: "alert", className: "tickets:text-sm tickets:text-destructive tickets:[overflow-wrap:anywhere]", children: o ?? m.map(([h, k]) => /* @__PURE__ */ e.jsx("p", { children: Q(c[Number(h.split(".")[1])], c, k) }, h)) }),
    s !== null && /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-x-3 tickets:gap-y-2 tickets:text-sm tickets:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("input", { ref: a, type: "file", multiple: !0, accept: _e.join(","), hidden: !0, onChange: ({ target: h }) => {
        u([...c, ...h.files ?? []]), h.value = "";
      } }),
      /* @__PURE__ */ e.jsxs(n.Button, { type: "button", variant: "outline", size: "sm", disabled: t.processing || c.length >= s.count, "aria-describedby": "files-help", onClick: () => a.current?.click(), children: [
        /* @__PURE__ */ e.jsx(tt, { "aria-hidden": "true" }),
        i("Attach files")
      ] }),
      /* @__PURE__ */ e.jsx("span", { id: "files-help", children: t.processing && c.length > 0 ? i("Sending: :percent%", { percent: Math.round(t.progress?.percentage ?? 0) }) : i("JPG, PNG, WebP or PDF, :size MB at most.", { size: Z(s.kilobytes) }) })
    ] })
  ] });
}
function lt({ file: t }) {
  const [s, a] = b.useState(null);
  return b.useEffect(() => {
    const r = t.type.startsWith("image/") ? URL.createObjectURL(t) : null;
    return a(r), () => {
      r && URL.revokeObjectURL(r);
    };
  }, [t]), s ? /* @__PURE__ */ e.jsx("img", { src: s, alt: "", onError: () => a(null), className: "tickets:size-10 tickets:shrink-0 tickets:rounded-sm tickets:object-cover" }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:grid tickets:size-10 tickets:shrink-0 tickets:place-items-center", children: /* @__PURE__ */ e.jsx(Ce, { "aria-hidden": "true", className: "tickets:size-5 tickets:text-muted-foreground" }) });
}
function T({ id: t, label: s, help: a, error: r, children: c }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:content-start tickets:gap-2", children: [
    /* @__PURE__ */ e.jsx(n.Label, { htmlFor: t, children: s }),
    c,
    a && /* @__PURE__ */ e.jsx("p", { className: "tickets:text-sm tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: a }),
    r && /* @__PURE__ */ e.jsx("p", { role: "alert", className: "tickets:text-sm tickets:text-destructive", children: r })
  ] });
}
function F({ alert: t = !1, children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { role: t ? "alert" : "status", className: "tickets:flex tickets:items-start tickets:gap-2 tickets:rounded-md tickets:bg-amber-500/10 tickets:p-3 tickets:text-sm tickets:text-amber-800 tickets:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(it, { "aria-hidden": "true", className: "tickets:mt-0.5 tickets:size-4 tickets:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: s })
  ] });
}
function re() {
  return /* @__PURE__ */ e.jsx(F, { children: i("You are using the panel as someone else, so you can only look.") });
}
const K = "account";
function ot({ url: t, workspaces: s, categories: a, intro: r, limits: c, impersonating: m }) {
  n.useBreadcrumbs([{ label: i("Help"), href: t }, { label: i("New ticket") }]);
  const o = j.useForm({ workspace_id: s.length === 0 ? null : void 0, category: "", subject: "", body: "", files: [] }), u = o.data.workspace_id, h = s.find(({ id: d }) => String(d) === u), k = (d) => {
    d.preventDefault(), o.transform(({ workspace_id: l, ...g }) => l === void 0 ? g : { ...g, workspace_id: l }), o.post(t, { preserveScroll: "errors" });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:max-w-3xl tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: i("New ticket") }),
    /* @__PURE__ */ e.jsx(n.PageHeader, { title: i("New ticket") }),
    m && /* @__PURE__ */ e.jsx(re, {}),
    r !== "" && /* @__PURE__ */ e.jsx("p", { className: "tickets:text-sm tickets:whitespace-pre-line tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: r }),
    /* @__PURE__ */ e.jsx("form", { onSubmit: k, children: /* @__PURE__ */ e.jsxs(n.Card, { children: [
      /* @__PURE__ */ e.jsxs(n.CardContent, { className: "tickets:grid tickets:gap-5", children: [
        s.length > 0 && /* @__PURE__ */ e.jsx(T, { id: "workspace", label: i("What is it about?"), error: o.errors.workspace_id, help: x(), children: /* @__PURE__ */ e.jsxs(n.Select, { value: u === null ? K : u ?? "", onValueChange: (d) => o.setData("workspace_id", d === K ? null : d), children: [
          /* @__PURE__ */ e.jsx(n.SelectTrigger, { id: "workspace", className: "tickets:w-full", "aria-invalid": o.errors.workspace_id !== void 0, children: /* @__PURE__ */ e.jsx(n.SelectValue, { placeholder: i("Choose…") }) }),
          /* @__PURE__ */ e.jsxs(n.SelectContent, { children: [
            s.map(({ id: d, name: l }) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: String(d), children: l }, d)),
            /* @__PURE__ */ e.jsx(n.SelectItem, { value: K, children: i("My account") })
          ] })
        ] }) }),
        a.length > 0 && /* @__PURE__ */ e.jsx(T, { id: "category", label: i("Category"), error: o.errors.category, children: /* @__PURE__ */ e.jsxs(n.Select, { value: o.data.category, onValueChange: (d) => o.setData("category", d), children: [
          /* @__PURE__ */ e.jsx(n.SelectTrigger, { id: "category", className: "tickets:w-full", "aria-invalid": o.errors.category !== void 0, children: /* @__PURE__ */ e.jsx(n.SelectValue, { placeholder: i("Choose…") }) }),
          /* @__PURE__ */ e.jsx(n.SelectContent, { children: a.map((d) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: d, children: d }, d)) })
        ] }) }),
        /* @__PURE__ */ e.jsx(T, { id: "subject", label: i("Subject"), error: o.errors.subject, children: /* @__PURE__ */ e.jsx(n.Input, { id: "subject", required: !0, maxLength: c.subject, autoComplete: "off", value: o.data.subject, "aria-invalid": o.errors.subject !== void 0, onChange: (d) => o.setData("subject", d.target.value) }) }),
        /* @__PURE__ */ e.jsx(T, { id: "body", label: i("Your message"), error: o.errors.body, help: i("Tell us what you did, and what you expected to happen."), children: /* @__PURE__ */ e.jsx(n.Textarea, { id: "body", required: !0, rows: 8, maxLength: c.body, value: o.data.body, "aria-invalid": o.errors.body !== void 0, onChange: (d) => o.setData("body", d.target.value) }) }),
        /* @__PURE__ */ e.jsx(ae, { form: o, limits: c.files })
      ] }),
      /* @__PURE__ */ e.jsx(n.CardFooter, { children: /* @__PURE__ */ e.jsx(n.Button, { type: "submit", className: "tickets:max-sm:w-full", disabled: o.processing || m || E(o.data.files, c.files) !== void 0, children: i("Send ticket") }) })
    ] }) })
  ] });
  function x() {
    if (u !== void 0)
      return h?.reader ? i(":name, the owner of :workspace, can read this too.", { name: h.reader, workspace: h.name }) : i("Nobody else in your workspaces can read this.");
  }
}
const dt = { customer: "", staff: "tickets:bg-muted/60", note: "tickets:bg-amber-500/10" };
function Ae({ messages: t, older: s, files: a, isNew: r = () => !1 }) {
  const [c, m] = b.useState(!1), o = () => j.router.reload({ data: { messages: s }, only: ["messages", "older"], replace: !0, onStart: () => m(!0), onFinish: () => m(!1) });
  return /* @__PURE__ */ e.jsxs(n.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: [
    s !== null && /* @__PURE__ */ e.jsx("div", { className: "tickets:border-b tickets:border-border tickets:p-2 tickets:text-center", children: /* @__PURE__ */ e.jsx(n.Button, { variant: "ghost", size: "sm", disabled: c, onClick: o, children: i("Show older messages") }) }),
    /* @__PURE__ */ e.jsx("ol", { className: "tickets:divide-y tickets:divide-border", children: t.map((u, h) => /* @__PURE__ */ e.jsxs("li", { className: `tickets:px-4 tickets:py-4 tickets:sm:px-6 ${dt[u.side]}`, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-baseline tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-sm", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:min-w-0 tickets:flex-wrap tickets:items-center tickets:gap-x-2 tickets:gap-y-1", children: [
          /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium tickets:[overflow-wrap:anywhere]", children: u.name }),
          u.side === "staff" && /* @__PURE__ */ e.jsxs(n.Badge, { variant: "outline", children: [
            /* @__PURE__ */ e.jsx(et, { "aria-hidden": "true" }),
            i("Our team")
          ] }),
          u.side === "note" && /* @__PURE__ */ e.jsxs(n.Badge, { variant: "warning", className: "tickets:text-amber-800 tickets:dark:text-amber-300", children: [
            /* @__PURE__ */ e.jsx(ze, { "aria-hidden": "true" }),
            i("Internal note")
          ] }),
          r(u) && /* @__PURE__ */ e.jsx(n.Badge, { children: i("New") })
        ] }),
        /* @__PURE__ */ e.jsx("time", { dateTime: u.at, className: "tickets:text-[0.8125rem] tickets:text-muted-foreground", children: at(u.at) })
      ] }),
      u.body === null ? /* @__PURE__ */ e.jsx("p", { className: "tickets:mt-1.5 tickets:text-sm tickets:text-muted-foreground tickets:italic", children: i("Removed") }) : /* @__PURE__ */ e.jsx("p", { dir: "auto", className: "tickets:mt-1.5 tickets:text-sm tickets:leading-relaxed tickets:whitespace-pre-wrap tickets:[overflow-wrap:anywhere]", children: u.body }),
      u.files.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "tickets:mt-3 tickets:flex tickets:flex-wrap tickets:gap-2", children: u.files.map(({ id: k, kind: x }, d) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx("a", { href: `${a}/${k}`, target: "_blank", rel: "noopener", className: "tickets:flex tickets:h-20 tickets:items-center tickets:gap-2 tickets:overflow-hidden tickets:rounded-md tickets:border tickets:border-border tickets:bg-card tickets:text-sm tickets:hover:border-foreground/40", children: x === "jpg" ? /* @__PURE__ */ e.jsx("img", { src: `${a}/${k}`, alt: i("Attachment :number", { number: d + 1 }), loading: "lazy", className: "tickets:h-full tickets:max-w-40 tickets:min-w-20 tickets:object-cover" }) : /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:items-center tickets:gap-2 tickets:px-4", children: [
        /* @__PURE__ */ e.jsx(Ce, { "aria-hidden": "true", className: "tickets:size-5 tickets:shrink-0 tickets:text-muted-foreground" }),
        i("Attachment :number", { number: d + 1 }),
        " (PDF)"
      ] }) }) }, k)) })
    ] }, u.id ?? h)) })
  ] });
}
function ut({ url: t, ticket: s, messages: a, older: r, limits: c, impersonating: m }) {
  n.useBreadcrumbs([{ label: i("Help"), href: t }, { label: `#${s.id}` }]);
  const o = j.useForm({});
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:max-w-3xl tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: `#${s.id} ${$(s)}` }),
    /* @__PURE__ */ e.jsx(
      n.PageHeader,
      {
        title: /* @__PURE__ */ e.jsx("span", { className: "tickets:block tickets:whitespace-normal tickets:[overflow-wrap:anywhere]", children: $(s) }),
        description: /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:items-center tickets:gap-2", children: [
          "#",
          s.id,
          " ",
          /* @__PURE__ */ e.jsx(X, { state: s.state })
        ] }),
        actions: s.state !== "closed" && /* @__PURE__ */ e.jsxs(n.Button, { variant: "outline", disabled: o.processing || m, onClick: () => o.post(`${t}/${s.id}/close`, { preserveScroll: !0 }), children: [
          /* @__PURE__ */ e.jsx(ye, { "aria-hidden": "true" }),
          i("Mark as done")
        ] })
      }
    ),
    m && /* @__PURE__ */ e.jsx(re, {}),
    /* @__PURE__ */ e.jsx(Ae, { messages: a, older: r, files: `${t}/${s.id}/files` }),
    s.takesReplies ? /* @__PURE__ */ e.jsx(ht, { url: `${t}/${s.id}/reply`, closed: s.state === "closed", limits: c, disabled: m }) : /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-3 tickets:text-sm tickets:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("p", { children: i("This ticket is closed. Do you still need help?") }),
      /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(j.Link, { href: `${t}/new`, children: i("Open a new ticket") }) })
    ] })
  ] });
}
function ht({ url: t, closed: s, limits: a, disabled: r }) {
  const c = j.useForm({ body: "", files: [] }), m = (o) => {
    o.preventDefault(), c.post(t, { preserveScroll: !0, onSuccess: () => c.reset() });
  };
  return /* @__PURE__ */ e.jsx("form", { onSubmit: m, children: /* @__PURE__ */ e.jsxs(n.Card, { children: [
    /* @__PURE__ */ e.jsxs(n.CardContent, { className: "tickets:grid tickets:gap-5", children: [
      /* @__PURE__ */ e.jsx(T, { id: "body", label: i("Your reply"), error: c.errors.body, help: s && i("This ticket is closed. Your reply opens it again."), children: /* @__PURE__ */ e.jsx(n.Textarea, { id: "body", required: !0, rows: 5, maxLength: a.body, value: c.data.body, "aria-invalid": c.errors.body !== void 0, onChange: (o) => c.setData("body", o.target.value) }) }),
      /* @__PURE__ */ e.jsx(ae, { form: c, limits: a.files })
    ] }),
    /* @__PURE__ */ e.jsx(n.CardFooter, { children: /* @__PURE__ */ e.jsx(n.Button, { type: "submit", className: "tickets:max-sm:w-full", disabled: c.processing || r || E(c.data.files, a.files) !== void 0, children: i("Send reply") }) })
  ] }) });
}
function P(t, s) {
  const a = new URLSearchParams(Object.entries(s).filter(([, r]) => r != null && r !== "").map(([r, c]) => [r, String(c)])).toString();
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
function Ie({ of: t }) {
  return t === 0 ? null : /* @__PURE__ */ e.jsx(n.Badge, { variant: t > 0 ? "destructive" : "outline", children: t > 0 ? i("High priority") : i("Low priority") });
}
const mt = (t) => i("Waits for :time", { time: ne(t.turned) });
function xt({ url: t, query: s, tickets: a, waiting: r, categories: c }) {
  n.useBreadcrumbs([{ label: i("Tickets") }]);
  const { search: m, state: o, ...u } = s, h = (l) => {
    const g = { ...s, ...l }, f = g.search === "" ? "open" : "all";
    j.router.get(P(t, { ...g, state: g.state === f ? null : g.state }), {}, { preserveState: !0, replace: !0 });
  }, k = " any", x = [
    { label: i("State"), name: "state", all: null, options: [["open", i("To answer")], ["answered", i("Waiting for the customer")], ["closed", i("Closed")], ["all", i("All tickets")]] },
    { label: i("Handled by"), name: "who", all: i("Any colleague"), options: [["me", i("My tickets")], ["nobody", i("Not taken yet")]] },
    ...c.length > 0 || s.category ? [{ label: i("Category"), name: "category", all: i("All categories"), options: [.../* @__PURE__ */ new Set([...c, ...s.category ? [s.category] : []])].map((l) => [l, l]) }] : [],
    { label: i("Priority"), name: "priority", all: i("Any priority"), options: [["1", i("High priority")], ["0", i("Normal priority")], ["-1", i("Low priority")]] }
  ], d = m !== "" || Object.values(u).some((l) => l !== null);
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: i("Tickets") }),
    /* @__PURE__ */ e.jsx(n.PageHeader, { title: i("Tickets"), description: r.since === null ? i("Nobody waits for an answer.") : i("To answer: :count. The longest waits for :time.", { count: r.count, time: ne(r.since) }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:max-sm:grid tickets:max-sm:grid-cols-2", children: [
      /* @__PURE__ */ e.jsx("div", { className: "tickets:max-sm:col-span-2 tickets:sm:w-72", children: /* @__PURE__ */ e.jsx(n.SearchInput, { value: m, onSearch: (l) => h({ search: l, state: l === "" ? "open" : "all" }), placeholder: i("Number, subject or customer…") }) }),
      x.map(({ label: l, name: g, all: f, options: v }) => /* @__PURE__ */ e.jsxs(n.Select, { value: s[g] ?? k, onValueChange: (w) => h({ [g]: w === k ? null : w }), children: [
        /* @__PURE__ */ e.jsx(n.SelectTrigger, { className: "tickets:min-w-0 tickets:max-sm:text-sm tickets:sm:w-auto", "aria-label": l, children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(n.SelectContent, { children: [
          f !== null && /* @__PURE__ */ e.jsx(n.SelectItem, { value: k, children: f }),
          v.map(([w, z]) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: w, children: z }, w))
        ] })
      ] }, g))
    ] }),
    /* @__PURE__ */ e.jsxs(n.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: [
      /* @__PURE__ */ e.jsxs(n.Table, { children: [
        /* @__PURE__ */ e.jsx(n.TableHeader, { className: "tickets:bg-muted/60 tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsxs(n.TableRow, { children: [
          /* @__PURE__ */ e.jsx(n.TableHead, { className: "tickets:pl-6", children: i("Subject") }),
          /* @__PURE__ */ e.jsx(n.TableHead, { children: i("Customer") }),
          /* @__PURE__ */ e.jsx(n.TableHead, { children: i("Handled by") }),
          /* @__PURE__ */ e.jsx(n.TableHead, { className: "tickets:pr-6", children: i(o === "open" ? "Waiting time" : "State") })
        ] }) }),
        /* @__PURE__ */ e.jsxs(n.TableBody, { className: "tickets:max-lg:block", children: [
          a.rows.map((l) => /* @__PURE__ */ e.jsxs(n.TableRow, { className: "tickets:relative tickets:max-lg:block tickets:max-lg:px-4 tickets:max-lg:py-3", children: [
            /* @__PURE__ */ e.jsxs(n.TableCell, { className: "tickets:pl-6 tickets:whitespace-normal tickets:max-lg:block tickets:max-lg:p-0!", children: [
              /* @__PURE__ */ e.jsx(j.Link, { href: P(`${t}/${l.id}`, u), className: "tickets:line-clamp-2 tickets:font-medium tickets:underline-offset-4 tickets:after:absolute tickets:after:inset-0 tickets:hover:underline tickets:[overflow-wrap:anywhere]", children: $(l) }),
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
                /* @__PURE__ */ e.jsx(Ie, { of: l.priority })
              ] }),
              /* @__PURE__ */ e.jsxs("div", { className: "tickets:mt-1.5 tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:lg:hidden", children: [
                /* @__PURE__ */ e.jsx(me, { ticket: l, state: o }),
                /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: l.assignee ?? i("Not taken yet") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsxs(n.TableCell, { className: "tickets:whitespace-normal tickets:max-lg:hidden tickets:[overflow-wrap:anywhere]", children: [
              l.customer,
              /* @__PURE__ */ e.jsx("div", { className: "tickets:text-[0.8125rem] tickets:text-muted-foreground", children: ee(l) })
            ] }),
            /* @__PURE__ */ e.jsx(n.TableCell, { className: "tickets:min-w-36 tickets:whitespace-normal tickets:max-lg:hidden", children: l.assignee ?? /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: i("Not taken yet") }) }),
            /* @__PURE__ */ e.jsx(n.TableCell, { className: "tickets:pr-6 tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsx(me, { ticket: l, state: o }) })
          ] }, l.id)),
          a.rows.length === 0 && /* @__PURE__ */ e.jsx(n.TableRow, { className: "tickets:max-lg:block", children: /* @__PURE__ */ e.jsx(n.TableCell, { colSpan: 4, className: "tickets:h-24 tickets:text-center tickets:whitespace-normal tickets:text-muted-foreground tickets:max-lg:block tickets:max-lg:h-auto tickets:max-lg:py-8", children: i(d ? "No ticket matches this." : o === "open" ? "Nobody waits for an answer." : "No tickets yet.") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(Pe, { list: a })
    ] })
  ] });
}
function me({ ticket: t, state: s }) {
  return /* @__PURE__ */ e.jsxs("span", { className: "tickets:inline-flex tickets:flex-wrap tickets:items-center tickets:gap-2", children: [
    s !== "open" && /* @__PURE__ */ e.jsx(te, { state: t.state }),
    t.state === "open" ? /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium", children: ne(t.turned) }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: _(t.turned) })
  ] });
}
const G = (t) => t.at(-1)?.id ?? 0;
function kt(t) {
  return /* @__PURE__ */ e.jsx(pt, { ...t }, t.ticket.id);
}
function pt({ url: t, filters: s, ticket: a, messages: r, older: c, customer: m, workspace: o, owner: u, plan: h, readers: k, others: x, next: d, colleagues: l, categories: g, limits: f, removed: v, may: w, impersonating: z }) {
  n.useBreadcrumbs([{ label: i("Tickets"), href: P(t, s) }, { label: `#${a.id}` }]);
  const H = (p) => P(`${t}/${a.id}${p}`, s), [D, O] = b.useState(G(r)), [V, A] = b.useState(!1), I = V ? G(r) : D, [M, U] = b.useState(!1), y = j.useForm({ body: "", files: [] }), S = j.useForm({ note: "" }), L = j.useForm({}), ce = { ...y.errors, ...L.errors }, R = !w.answer || z, le = y.processing || R || y.data.body.trim() === "" || E(y.data.files, f.files) !== void 0;
  n.useUnsavedChanges(y.data.body.trim() !== "" || y.data.files.length > 0 || S.data.note.trim() !== "");
  const oe = (p) => A(p.seen !== void 0), Y = (p) => {
    const { messages: C } = p.props;
    C !== void 0 && (O(G(C)), A(!1));
  }, de = (p) => {
    if (S.data.note.trim() !== "")
      return U(!0);
    L.clearErrors(), y.transform((C) => ({ ...C, seen: I, next: p })), y.post(H("/answer"), { preserveScroll: !p, onError: oe, onSuccess: (C) => {
      y.reset(), Y(C);
    } });
  }, Me = (p) => {
    p.preventDefault(), S.post(H("/note"), {
      preserveScroll: !0,
      onSuccess: (C) => {
        S.reset(), U(!1), C.props.messages.filter((We) => We.id > D).length === 1 && Y(C);
      }
    });
  }, Re = () => {
    y.clearErrors(), L.transform(() => ({ seen: I })), L.post(H("/close"), { preserveScroll: !0, onError: oe, onSuccess: Y });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: `#${a.id} ${$(a)}` }),
    /* @__PURE__ */ e.jsx(
      n.PageHeader,
      {
        title: /* @__PURE__ */ e.jsx("span", { className: "tickets:block tickets:whitespace-normal tickets:[overflow-wrap:anywhere]", children: $(a) }),
        description: /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2", children: [
          "#",
          a.id,
          " ",
          /* @__PURE__ */ e.jsx(te, { state: a.state }),
          /* @__PURE__ */ e.jsx(Ie, { of: a.priority }),
          a.state === "open" && mt(a)
        ] }),
        actions: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          w.answer && a.state !== "closed" && /* @__PURE__ */ e.jsxs(n.Button, { variant: "outline", disabled: L.processing || R, onClick: Re, children: [
            /* @__PURE__ */ e.jsx(ye, { "aria-hidden": "true" }),
            i("Mark as done")
          ] }),
          d !== null && /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsxs(j.Link, { href: P(`${t}/${d}`, s), children: [
            i("Next ticket"),
            /* @__PURE__ */ e.jsx(ue, { "aria-hidden": "true" })
          ] }) })
        ] })
      }
    ),
    z && /* @__PURE__ */ e.jsx(re, {}),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:grid-cols-1 tickets:items-start tickets:gap-6 tickets:xl:grid-cols-[minmax(0,1fr)_20rem]", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:min-w-0 tickets:flex-col tickets:gap-6", children: [
        /* @__PURE__ */ e.jsx(Ae, { messages: r, older: c, files: `${t}/${a.id}/files`, isNew: ({ id: p = 0 }) => p > D }),
        ce.seen && /* @__PURE__ */ e.jsx(F, { alert: !0, children: ce.seen }),
        v && /* @__PURE__ */ e.jsx(F, { children: i("What was in this ticket is removed, so nothing can be added.") }),
        !v && k.length === 0 && /* @__PURE__ */ e.jsx(F, { children: i("Nobody of the customer's side can read this ticket any more, so it can't be answered.") }),
        w.answer && !v && k.length > 0 && /* @__PURE__ */ e.jsx("form", { onSubmit: (p) => {
          p.preventDefault(), de(d !== null);
        }, children: /* @__PURE__ */ e.jsxs(n.Card, { children: [
          /* @__PURE__ */ e.jsxs(n.CardContent, { className: "tickets:grid tickets:gap-5", children: [
            /* @__PURE__ */ e.jsx(T, { id: "body", label: i("Answer to the customer"), error: y.errors.body, help: i("Can be read by: :names", { names: k.join(", ") }), children: /* @__PURE__ */ e.jsx(n.Textarea, { id: "body", required: !0, rows: 6, maxLength: f.body, value: y.data.body, "aria-invalid": y.errors.body !== void 0, onChange: (p) => y.setData("body", p.target.value) }) }),
            /* @__PURE__ */ e.jsx(ae, { form: y, limits: f.files })
          ] }),
          /* @__PURE__ */ e.jsxs(n.CardFooter, { className: "tickets:flex-wrap tickets:gap-2", children: [
            d !== null && /* @__PURE__ */ e.jsxs(n.Button, { type: "submit", className: "tickets:max-sm:w-full", disabled: le, children: [
              i("Send, then the next one"),
              /* @__PURE__ */ e.jsx(ue, { "aria-hidden": "true" })
            ] }),
            /* @__PURE__ */ e.jsx(n.Button, { type: d === null ? "submit" : "button", variant: d === null ? "default" : "outline", className: "tickets:max-sm:w-full", disabled: le, onClick: d === null ? void 0 : () => de(!1), children: i("Send answer") })
          ] })
        ] }) }),
        w.answer && !v && /* @__PURE__ */ e.jsx("form", { onSubmit: Me, children: /* @__PURE__ */ e.jsxs(n.Card, { className: "tickets:border-amber-500/40 tickets:bg-amber-500/10", children: [
          /* @__PURE__ */ e.jsx(n.CardContent, { children: /* @__PURE__ */ e.jsx(T, { id: "note", label: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx(ze, { "aria-hidden": "true", className: "tickets:size-3.5" }),
            i("Internal note")
          ] }), error: S.errors.note ?? (M ? i("This note isn't saved yet. Save or empty it, and then send your answer.") : void 0), help: i("Only for your colleagues. Customers never see it."), children: /* @__PURE__ */ e.jsx(n.Textarea, { id: "note", required: !0, rows: 2, maxLength: f.body, className: "tickets:bg-card", value: S.data.note, "aria-invalid": S.errors.note !== void 0 || M, onChange: (p) => {
            S.setData("note", p.target.value), U(!1);
          } }) }) }),
          /* @__PURE__ */ e.jsx(n.CardFooter, { children: /* @__PURE__ */ e.jsx(n.Button, { type: "submit", variant: "outline", className: "tickets:max-sm:w-full", disabled: S.processing || R, children: i("Save note") }) })
        ] }) })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:items-start tickets:gap-6 tickets:md:grid-cols-2 tickets:xl:grid-cols-1", children: [
        /* @__PURE__ */ e.jsx(gt, { ticket: a, colleagues: l, categories: g, disabled: R, url: H("") }),
        /* @__PURE__ */ e.jsxs(n.Card, { children: [
          /* @__PURE__ */ e.jsx(n.CardHeader, { children: /* @__PURE__ */ e.jsx(n.CardTitle, { children: i("Customer") }) }),
          /* @__PURE__ */ e.jsx(n.CardContent, { children: /* @__PURE__ */ e.jsxs("dl", { className: "tickets:grid tickets:gap-4 tickets:text-sm tickets:[overflow-wrap:anywhere]", children: [
            /* @__PURE__ */ e.jsxs(W, { label: i("Opened by"), children: [
              m === null ? a.customer : /* @__PURE__ */ e.jsx(xe, { ...m }),
              m?.since && /* @__PURE__ */ e.jsx("div", { className: "tickets:text-muted-foreground", children: i("Account since :day", { day: _(m.since) }) })
            ] }),
            /* @__PURE__ */ e.jsx(W, { label: i("Is about"), children: o?.url ? /* @__PURE__ */ e.jsx(se, { href: o.url, children: o.name }) : ee(a) }),
            u !== null && /* @__PURE__ */ e.jsx(W, { label: i("Owner"), children: /* @__PURE__ */ e.jsx(xe, { ...u }) }),
            /* @__PURE__ */ e.jsx(W, { label: i("Plan"), children: h ?? i("No plan") })
          ] }) })
        ] }),
        x.length > 0 && /* @__PURE__ */ e.jsxs(n.Card, { children: [
          /* @__PURE__ */ e.jsx(n.CardHeader, { children: /* @__PURE__ */ e.jsx(n.CardTitle, { children: i("Other tickets") }) }),
          /* @__PURE__ */ e.jsx(n.CardContent, { children: /* @__PURE__ */ e.jsx("ul", { className: "tickets:grid tickets:gap-4 tickets:text-sm", children: x.map((p) => /* @__PURE__ */ e.jsxs("li", { className: "tickets:grid tickets:justify-items-start tickets:gap-1 tickets:[overflow-wrap:anywhere]", children: [
            /* @__PURE__ */ e.jsx(se, { href: `${t}/${p.id}`, children: $(p) }),
            /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:text-[0.8125rem] tickets:text-muted-foreground", children: [
              /* @__PURE__ */ e.jsx(te, { state: p.state }),
              _(p.turned)
            ] })
          ] }, p.id)) }) })
        ] })
      ] })
    ] })
  ] });
}
function gt({ url: t, ticket: s, colleagues: a, categories: r, disabled: c }) {
  const [m, o] = b.useState(!1), u = " none", h = (x, d) => j.router.patch(t, { [x]: d }, { preserveScroll: !0, preserveState: !0, onStart: () => o(!0), onFinish: () => o(!1) }), k = [
    { id: "assignee_id", label: i("Handled by"), value: s.assigneeId?.toString() ?? u, options: [[u, i("Not taken yet")], ...[...a].sort((x, d) => Number(d.you) - Number(x.you)).map(({ id: x, name: d, you: l }) => [x.toString(), l ? `${d} (${i("you")})` : d])] },
    { id: "priority", label: i("Priority"), value: s.priority.toString(), options: [["1", i("High priority")], ["0", i("Normal priority")], ["-1", i("Low priority")]] },
    ...r.length > 0 ? [{ id: "category", label: i("Category"), value: s.category ?? u, options: [[u, i("Without a category")], ...r.map((x) => [x, x])] }] : []
  ];
  return /* @__PURE__ */ e.jsx(n.Card, { children: /* @__PURE__ */ e.jsx(n.CardContent, { className: "tickets:grid tickets:gap-5", children: k.map(({ id: x, label: d, value: l, options: g }) => /* @__PURE__ */ e.jsx(T, { id: x, label: d, children: /* @__PURE__ */ e.jsxs(n.Select, { value: l, disabled: c || m, onValueChange: (f) => h(x, f === u ? null : f), children: [
    /* @__PURE__ */ e.jsx(n.SelectTrigger, { id: x, className: "tickets:w-full", children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
    /* @__PURE__ */ e.jsx(n.SelectContent, { children: g.map(([f, v]) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: f, children: v }, f)) })
  ] }) }, x)) }) });
}
function W({ label: t, children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:min-w-0", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "tickets:text-muted-foreground", children: t }),
    /* @__PURE__ */ e.jsx("dd", { className: "tickets:mt-0.5", children: s })
  ] });
}
function xe({ name: t, email: s, url: a }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a ? /* @__PURE__ */ e.jsx(se, { href: a, children: t }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium", children: t }),
    /* @__PURE__ */ e.jsx("div", { className: "tickets:text-muted-foreground", children: s })
  ] });
}
function se({ href: t, children: s }) {
  return /* @__PURE__ */ e.jsx(j.Link, { href: t, className: "tickets:font-medium tickets:underline-offset-4 tickets:hover:underline", children: s });
}
Fe({
  pages: {
    // Customers
    "Tickets/Help/Index": ct,
    "Tickets/Help/New": ot,
    "Tickets/Help/Show": ut,
    // Staff
    "Tickets/Staff/Index": xt,
    "Tickets/Staff/Show": kt
  }
});
