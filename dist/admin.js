function xe() {
  const t = globalThis.Sunrice;
  if (!t)
    throw new Error("[sunrice] This script runs outside the Sunrice admin panel (window.Sunrice is missing).");
  return t;
}
function We(t) {
  const s = xe();
  if (s.version !== 3)
    throw new Error(`[sunrice] This plugin was built for admin runtime 3, but the panel runs ${s.version}. Rebuild it with a matching @imajiner/admin-sdk.`);
  for (const [a, r] of Object.entries(t.pages ?? {}))
    s.registerPage(a, r);
  for (const [a, r] of Object.entries(t.lazyPages ?? {}))
    s.registerPageLoader(a, r);
}
function i(t, s = {}) {
  return xe().t(t, s);
}
const ke = globalThis.Sunrice;
if (!ke) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const e = ke.modules["react/jsx-runtime"], pe = globalThis.Sunrice;
if (!pe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const n = pe.modules["@imajiner/admin-sdk/ui"], ge = globalThis.Sunrice;
if (!ge) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const j = ge.modules["@inertiajs/react"], fe = globalThis.Sunrice;
if (!fe) throw new Error("[sunrice] This bundle needs the Sunrice admin panel (window.Sunrice is missing).");
const w = fe.modules.react, Fe = (t) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t) ? t : (t.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function Ee(t, s, a = []) {
  if (s == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: Fe(t),
    size: 24,
    node: s,
    ...a.length > 0 ? { aliases: a } : {}
  };
}
const Oe = (t) => {
  let s = "", a = !1;
  for (const r of t) {
    if (r === "-" || r === "_" || r <= " ") {
      a = s.length > 0;
      continue;
    }
    s.length === 0 ? s += r.toLowerCase() : s += a ? r.toUpperCase() : r, a = !1;
  }
  return s;
}, Ve = (t) => {
  const s = Oe(t);
  return s.charAt(0).toUpperCase() + s.slice(1);
}, G = (...t) => {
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
function Y(t) {
  return t != null;
}
function Ue(t, s = {}) {
  const a = s.attributeNames ?? {}, r = (l) => a[l] ?? l, c = t.size ?? t.width ?? H.width, m = t.size ?? t.height ?? H.height, o = t.aliases?.filter((l) => typeof l == "string" && l.trim() !== "").map((l) => `lucide-${l}`) ?? [], x = [...t.name ? [`lucide-${t.name}`] : [], ...o], u = s.className?.split(" ").filter(Boolean) ?? [], f = s.includeDefaultClasses === !1 ? G(...u) : G("lucide", ...x, ...u);
  let h = s.strokeWidth ?? H["stroke-width"];
  if (s.absoluteStrokeWidth) {
    const l = Number(h) * Number(t.size ?? t.width ?? H.width) / Number(s.size ?? s.width ?? H.width);
    Number.isFinite(l) && (h = l);
  }
  return [
    "svg",
    {
      ...Object.entries(H).reduce((l, [k, g]) => (l[r(k)] = g, l), {}),
      ..."color" in s && s.color && {
        [r("stroke")]: s.color
      },
      ..."size" in s && Y(s.size) && {
        [r("width")]: s.size,
        [r("height")]: s.size
      },
      ..."width" in s && Y(s.width) && {
        [r("width")]: s.width
      },
      ..."height" in s && Y(s.height) && {
        [r("height")]: s.height
      },
      [r("stroke-width")]: h,
      ...f && {
        [r("class")]: f
      },
      [r("viewBox")]: `0 0 ${c} ${m}`,
      ...s.hasA11yProp === !1 ? {
        [r("aria-hidden")]: "true"
      } : {},
      ..."attributes" in s && s.attributes
    },
    t.node.map((l) => {
      const [k, g, y] = l, v = s.nonScalingStroke ? { [r("vector-effect")]: "non-scaling-stroke", ...g } : g;
      return y ? [k, v, y] : [k, v];
    })
  ];
}
function Ye(t, s = {}) {
  return Ue(t, {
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
const qe = (t) => {
  if (t == null || typeof t != "object")
    return !1;
  for (const s in t)
    if (Object.prototype.hasOwnProperty.call(t, s) && (s.startsWith("aria-") || s === "role" || s === "title") && t[s] != null)
      return !0;
  return !1;
}, Ke = w.createContext({}), Ge = () => w.useContext(Ke), Je = w.forwardRef(
  ({
    color: t,
    size: s,
    width: a,
    height: r,
    strokeWidth: c,
    absoluteStrokeWidth: m,
    nonScalingStroke: o,
    className: x = "",
    children: u,
    iconNode: f = [],
    icon: h = {
      node: f,
      aliases: [],
      size: 24
    },
    ...d
  }, l) => {
    const {
      size: k = 24,
      strokeWidth: g = 2,
      absoluteStrokeWidth: y = !1,
      nonScalingStroke: v = !1,
      color: T = "currentColor",
      className: B = ""
    } = Ge() ?? {}, O = qe(d), [V, R, I = []] = Ye(h, {
      color: t ?? T,
      width: a ?? s ?? k,
      height: r ?? s ?? k,
      strokeWidth: c ?? g,
      absoluteStrokeWidth: m ?? y,
      nonScalingStroke: o ?? v,
      className: G(B, x),
      hasA11yProp: O,
      attributes: d
    });
    return w.createElement(
      V,
      {
        ref: l,
        ...R
      },
      [
        ...I.map(([M, D]) => w.createElement(M, D)),
        ...Array.isArray(u) ? u : [u]
      ]
    );
  }
);
function N(t, s = [], a = []) {
  const r = typeof t == "string" ? Ee(t, s, a) : t, c = w.forwardRef(
    ({ className: m, ...o }, x) => w.createElement(Je, {
      ref: x,
      icon: r,
      className: m,
      ...o
    })
  );
  return r.name && (c.displayName = Ve(r.name)), c;
}
const je = {
  name: "arrow-right",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
  ]
};
je.node;
const de = N(je), be = {
  name: "check",
  size: 24,
  node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
};
be.node;
const we = N(be), ye = {
  name: "chevron-left",
  size: 24,
  node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
};
ye.node;
const Xe = N(ye), ve = {
  name: "chevron-right",
  size: 24,
  node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
};
ve.node;
const Ze = N(ve), Ne = {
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
Ne.node;
const Se = N(Ne), Ce = {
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
Ce.node;
const Qe = N(Ce), Te = {
  name: "lock-keyhole",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }],
    ["rect", { x: "3", y: "10", width: "18", height: "12", rx: "2", key: "6s8ecr" }],
    ["path", { d: "M7 10V7a5 5 0 0 1 10 0v3", key: "1pqi11" }]
  ]
};
Te.node;
const $e = N(Te), ze = {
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
ze.node;
const et = N(ze), He = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
He.node;
const tt = N(He), Be = {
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
Be.node;
const st = N(Be), De = {
  name: "x",
  size: 24,
  node: [
    ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
    ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
  ]
};
De.node;
const it = N(De);
function Le({ list: t }) {
  return t.pages > 1 && /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:items-center tickets:justify-between tickets:gap-4 tickets:border-t tickets:border-border tickets:px-4 tickets:py-3 tickets:text-sm tickets:text-muted-foreground tickets:lg:px-6", children: [
    /* @__PURE__ */ e.jsx("span", { children: i(":count in total", { count: t.total }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:items-center tickets:gap-2", children: [
      /* @__PURE__ */ e.jsx("span", { children: i("Page :page of :pages", { page: t.page, pages: t.pages }) }),
      /* @__PURE__ */ e.jsx(ue, { href: t.previous, label: i("Previous page"), children: /* @__PURE__ */ e.jsx(Xe, {}) }),
      /* @__PURE__ */ e.jsx(ue, { href: t.next, label: i("Next page"), children: /* @__PURE__ */ e.jsx(Ze, {}) })
    ] })
  ] });
}
function ue({ href: t, label: s, children: a }) {
  return t === null ? /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", size: "icon", className: "tickets:size-8", disabled: !0, "aria-label": s, children: a }) : /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", size: "icon", className: "tickets:size-8", asChild: !0, children: /* @__PURE__ */ e.jsx(j.Link, { href: t, "aria-label": s, children: a }) });
}
const z = (t) => t.subject ?? i("Removed");
function J({ state: t }) {
  switch (t) {
    case "open":
      return /* @__PURE__ */ e.jsx(n.Badge, { variant: "secondary", children: i("Waiting for us") });
    case "answered":
      return /* @__PURE__ */ e.jsx(n.Badge, { variant: "success", children: i("Answered") });
    case "closed":
      return /* @__PURE__ */ e.jsx(n.Badge, { variant: "outline", children: i("Closed") });
  }
}
const se = () => document.documentElement.lang || void 0, A = (t) => new Date(t).toLocaleDateString(se(), { dateStyle: "medium" }), nt = (t) => new Date(t).toLocaleString(se(), { dateStyle: "medium", timeStyle: "short" }), at = [["day", 86400], ["hour", 3600], ["minute", 60]];
function ie(t) {
  const s = Math.max(60, (Date.now() - new Date(t).getTime()) / 1e3), [a, r] = at.find(([, c]) => s >= c) ?? ["minute", 60];
  return new Intl.NumberFormat(se(), { style: "unit", unit: a, unitDisplay: "long" }).format(Math.floor(s / r));
}
function rt({ url: t, tickets: s }) {
  return n.useBreadcrumbs([{ label: i("Help") }]), /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: i("Help") }),
    /* @__PURE__ */ e.jsx(
      n.PageHeader,
      {
        title: i("Help"),
        description: i("Ask us anything. You read our answers here."),
        primary: /* @__PURE__ */ e.jsx(n.Button, { asChild: !0, children: /* @__PURE__ */ e.jsxs(j.Link, { href: `${t}/new`, children: [
          /* @__PURE__ */ e.jsx(tt, { "aria-hidden": "true" }),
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
              /* @__PURE__ */ e.jsx(j.Link, { href: `${t}/${a.id}`, className: "tickets:font-medium tickets:underline-offset-4 tickets:after:absolute tickets:after:inset-0 tickets:hover:underline tickets:[overflow-wrap:anywhere] tickets:max-lg:line-clamp-2", children: z(a) }),
              /* @__PURE__ */ e.jsxs("div", { className: "tickets:mt-1.5 tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:text-muted-foreground tickets:lg:hidden", children: [
                /* @__PURE__ */ e.jsxs("span", { children: [
                  "#",
                  a.id,
                  " · ",
                  A(a.turned)
                ] }),
                /* @__PURE__ */ e.jsx(J, { state: a.state })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx(n.TableCell, { className: "tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsx(J, { state: a.state }) }),
            /* @__PURE__ */ e.jsx(n.TableCell, { className: "tickets:pr-6 tickets:max-lg:hidden", children: A(a.turned) })
          ] }, a.id)),
          s.rows.length === 0 && /* @__PURE__ */ e.jsx(n.TableRow, { className: "tickets:max-lg:block", children: /* @__PURE__ */ e.jsx(n.TableCell, { colSpan: 4, className: "tickets:h-24 tickets:text-center tickets:whitespace-normal tickets:text-muted-foreground tickets:max-lg:block tickets:max-lg:h-auto tickets:max-lg:py-8", children: i("No tickets yet.") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(Le, { list: s })
    ] })
  ] });
}
const Pe = ["image/jpeg", "image/png", "image/webp", "application/pdf"], X = (t) => Math.max(0.1, Math.round(t / 102.4) / 10).toLocaleString(document.documentElement.lang || "en"), Z = (t, s, a) => t && s.length > 1 ? `${t.name}: ${a}` : a;
function E(t, s) {
  if (t.length === 0) return;
  if (s === null) return i("You can't send files now. Send your message without them.");
  if (t.length > s.count) return i("Send :count files at most.", { count: s.count });
  const a = t.find(({ type: c }) => c !== "" && !Pe.includes(c));
  if (a) return Z(a, t, i("Choose a JPG, PNG, WebP or PDF."));
  const r = t.find(({ size: c }) => c / 1024 > s.kilobytes);
  if (r) return Z(r, t, i("This file is too large. It can have :size MB at most.", { size: X(s.kilobytes) }));
  if (s.total !== null && t.reduce((c, { size: m }) => c + m / 1024, 100) > s.total) return i("These files are too large together. Send them in more than one message.");
}
function ne({ form: t, limits: s }) {
  const a = w.useRef(null), r = w.useRef(null), { files: c } = t.data;
  if (s === null && c.length === 0) return null;
  const m = Object.entries(t.errors).filter(([u]) => u.startsWith("files")), o = E(c, s), x = (u) => {
    t.clearErrors(), t.setData("files", u);
  };
  return /* @__PURE__ */ e.jsxs("div", { ref: r, tabIndex: -1, className: "tickets:grid tickets:min-w-0 tickets:gap-2 tickets:outline-none", children: [
    c.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "tickets:grid tickets:gap-2", children: c.map((u, f) => /* @__PURE__ */ e.jsxs("li", { className: "tickets:flex tickets:min-w-0 tickets:items-center tickets:gap-3 tickets:rounded-md tickets:border tickets:border-border tickets:p-2 tickets:text-sm", children: [
      /* @__PURE__ */ e.jsx(ct, { file: u }),
      /* @__PURE__ */ e.jsx("span", { className: "tickets:min-w-0 tickets:flex-1 tickets:truncate", children: u.name }),
      /* @__PURE__ */ e.jsx("span", { className: "tickets:shrink-0 tickets:text-muted-foreground", children: i(":size MB", { size: X(u.size / 1024) }) }),
      /* @__PURE__ */ e.jsx(n.Button, { type: "button", variant: "ghost", size: "icon", className: "tickets:size-8 tickets:shrink-0", disabled: t.processing, "aria-label": i("Take out :name", { name: u.name }), onClick: () => {
        x(c.filter((h, d) => d !== f)), r.current?.focus();
      }, children: /* @__PURE__ */ e.jsx(it, { "aria-hidden": "true" }) })
    ] }, `${u.name}-${u.lastModified}-${f}`)) }),
    (o !== void 0 || m.length > 0) && /* @__PURE__ */ e.jsx("div", { role: "alert", className: "tickets:text-sm tickets:text-destructive tickets:[overflow-wrap:anywhere]", children: o ?? m.map(([u, f]) => /* @__PURE__ */ e.jsx("p", { children: Z(c[Number(u.split(".")[1])], c, f) }, u)) }),
    s !== null && /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-x-3 tickets:gap-y-2 tickets:text-sm tickets:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("input", { ref: a, type: "file", multiple: !0, accept: Pe.join(","), hidden: !0, onChange: ({ target: u }) => {
        x([...c, ...u.files ?? []]), u.value = "";
      } }),
      /* @__PURE__ */ e.jsxs(n.Button, { type: "button", variant: "outline", size: "sm", disabled: t.processing || c.length >= s.count, "aria-describedby": "files-help", onClick: () => a.current?.click(), children: [
        /* @__PURE__ */ e.jsx(et, { "aria-hidden": "true" }),
        i("Attach files")
      ] }),
      /* @__PURE__ */ e.jsx("span", { id: "files-help", children: t.processing && c.length > 0 ? i("Sending: :percent%", { percent: Math.round(t.progress?.percentage ?? 0) }) : i("JPG, PNG, WebP or PDF, :size MB at most.", { size: X(s.kilobytes) }) })
    ] })
  ] });
}
function ct({ file: t }) {
  const [s, a] = w.useState(null);
  return w.useEffect(() => {
    const r = t.type.startsWith("image/") ? URL.createObjectURL(t) : null;
    return a(r), () => {
      r && URL.revokeObjectURL(r);
    };
  }, [t]), s ? /* @__PURE__ */ e.jsx("img", { src: s, alt: "", onError: () => a(null), className: "tickets:size-10 tickets:shrink-0 tickets:rounded-sm tickets:object-cover" }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:grid tickets:size-10 tickets:shrink-0 tickets:place-items-center", children: /* @__PURE__ */ e.jsx(Se, { "aria-hidden": "true", className: "tickets:size-5 tickets:text-muted-foreground" }) });
}
function $({ id: t, label: s, help: a, error: r, children: c }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:content-start tickets:gap-2", children: [
    /* @__PURE__ */ e.jsx(n.Label, { htmlFor: t, children: s }),
    c,
    a && /* @__PURE__ */ e.jsx("p", { className: "tickets:text-sm tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: a }),
    r && /* @__PURE__ */ e.jsx("p", { role: "alert", className: "tickets:text-sm tickets:text-destructive", children: r })
  ] });
}
function F({ alert: t = !1, children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { role: t ? "alert" : "status", className: "tickets:flex tickets:items-start tickets:gap-2 tickets:rounded-md tickets:bg-amber-500/10 tickets:p-3 tickets:text-sm tickets:text-amber-800 tickets:dark:text-amber-300", children: [
    /* @__PURE__ */ e.jsx(st, { "aria-hidden": "true", className: "tickets:mt-0.5 tickets:size-4 tickets:shrink-0" }),
    /* @__PURE__ */ e.jsx("div", { children: s })
  ] });
}
function ae() {
  return /* @__PURE__ */ e.jsx(F, { children: i("You are using the panel as someone else, so you can only look.") });
}
const q = "account";
function lt({ url: t, workspaces: s, categories: a, intro: r, limits: c, impersonating: m }) {
  n.useBreadcrumbs([{ label: i("Help"), href: t }, { label: i("New ticket") }]);
  const o = j.useForm({ workspace_id: s.length === 0 ? null : void 0, category: "", subject: "", body: "", files: [] }), x = o.data.workspace_id, u = s.find(({ id: d }) => String(d) === x), f = (d) => {
    d.preventDefault(), o.transform(({ workspace_id: l, ...k }) => l === void 0 ? k : { ...k, workspace_id: l }), o.post(t, { preserveScroll: "errors" });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:max-w-3xl tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: i("New ticket") }),
    /* @__PURE__ */ e.jsx(n.PageHeader, { title: i("New ticket") }),
    m && /* @__PURE__ */ e.jsx(ae, {}),
    r !== "" && /* @__PURE__ */ e.jsx("p", { className: "tickets:text-sm tickets:whitespace-pre-line tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: r }),
    /* @__PURE__ */ e.jsx("form", { onSubmit: f, children: /* @__PURE__ */ e.jsxs(n.Card, { children: [
      /* @__PURE__ */ e.jsxs(n.CardContent, { className: "tickets:grid tickets:gap-5", children: [
        s.length > 0 && /* @__PURE__ */ e.jsx($, { id: "workspace", label: i("What is it about?"), error: o.errors.workspace_id, help: h(), children: /* @__PURE__ */ e.jsxs(n.Select, { value: x === null ? q : x ?? "", onValueChange: (d) => o.setData("workspace_id", d === q ? null : d), children: [
          /* @__PURE__ */ e.jsx(n.SelectTrigger, { id: "workspace", className: "tickets:w-full", "aria-invalid": o.errors.workspace_id !== void 0, children: /* @__PURE__ */ e.jsx(n.SelectValue, { placeholder: i("Choose…") }) }),
          /* @__PURE__ */ e.jsxs(n.SelectContent, { children: [
            s.map(({ id: d, name: l }) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: String(d), children: l }, d)),
            /* @__PURE__ */ e.jsx(n.SelectItem, { value: q, children: i("My account") })
          ] })
        ] }) }),
        a.length > 0 && /* @__PURE__ */ e.jsx($, { id: "category", label: i("Category"), error: o.errors.category, children: /* @__PURE__ */ e.jsxs(n.Select, { value: o.data.category, onValueChange: (d) => o.setData("category", d), children: [
          /* @__PURE__ */ e.jsx(n.SelectTrigger, { id: "category", className: "tickets:w-full", "aria-invalid": o.errors.category !== void 0, children: /* @__PURE__ */ e.jsx(n.SelectValue, { placeholder: i("Choose…") }) }),
          /* @__PURE__ */ e.jsx(n.SelectContent, { children: a.map((d) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: d, children: d }, d)) })
        ] }) }),
        /* @__PURE__ */ e.jsx($, { id: "subject", label: i("Subject"), error: o.errors.subject, children: /* @__PURE__ */ e.jsx(n.Input, { id: "subject", required: !0, maxLength: c.subject, autoComplete: "off", value: o.data.subject, "aria-invalid": o.errors.subject !== void 0, onChange: (d) => o.setData("subject", d.target.value) }) }),
        /* @__PURE__ */ e.jsx($, { id: "body", label: i("Your message"), error: o.errors.body, help: i("Tell us what you did, and what you expected to happen."), children: /* @__PURE__ */ e.jsx(n.Textarea, { id: "body", required: !0, rows: 8, maxLength: c.body, value: o.data.body, "aria-invalid": o.errors.body !== void 0, onChange: (d) => o.setData("body", d.target.value) }) }),
        /* @__PURE__ */ e.jsx(ne, { form: o, limits: c.files })
      ] }),
      /* @__PURE__ */ e.jsx(n.CardFooter, { children: /* @__PURE__ */ e.jsx(n.Button, { type: "submit", className: "tickets:max-sm:w-full", disabled: o.processing || m || E(o.data.files, c.files) !== void 0, children: i("Send ticket") }) })
    ] }) })
  ] });
  function h() {
    if (x !== void 0)
      return u?.reader ? i(":name, the owner of :workspace, can read this too.", { name: u.reader, workspace: u.name }) : i("Nobody else in your workspaces can read this.");
  }
}
const ot = { customer: "", staff: "tickets:bg-muted/60", note: "tickets:bg-amber-500/10" };
function _e({ messages: t, files: s, isNew: a = () => !1 }) {
  return /* @__PURE__ */ e.jsx(n.Card, { className: "tickets:gap-0 tickets:overflow-hidden tickets:py-0", children: /* @__PURE__ */ e.jsx("ol", { className: "tickets:divide-y tickets:divide-border", children: t.map((r, c) => /* @__PURE__ */ e.jsxs("li", { className: `tickets:px-4 tickets:py-4 tickets:sm:px-6 ${ot[r.side]}`, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-baseline tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-sm", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:min-w-0 tickets:flex-wrap tickets:items-center tickets:gap-x-2 tickets:gap-y-1", children: [
        /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium tickets:[overflow-wrap:anywhere]", children: r.name }),
        r.side === "staff" && /* @__PURE__ */ e.jsxs(n.Badge, { variant: "outline", children: [
          /* @__PURE__ */ e.jsx(Qe, { "aria-hidden": "true" }),
          i("Our team")
        ] }),
        r.side === "note" && /* @__PURE__ */ e.jsxs(n.Badge, { variant: "warning", children: [
          /* @__PURE__ */ e.jsx($e, { "aria-hidden": "true" }),
          i("Internal note")
        ] }),
        a(r) && /* @__PURE__ */ e.jsx(n.Badge, { children: i("New") })
      ] }),
      /* @__PURE__ */ e.jsx("time", { dateTime: r.at, className: "tickets:text-[0.8125rem] tickets:text-muted-foreground", children: nt(r.at) })
    ] }),
    r.body === null ? /* @__PURE__ */ e.jsx("p", { className: "tickets:mt-1.5 tickets:text-sm tickets:text-muted-foreground tickets:italic", children: i("Removed") }) : /* @__PURE__ */ e.jsx("p", { dir: "auto", className: "tickets:mt-1.5 tickets:text-sm tickets:leading-relaxed tickets:whitespace-pre-wrap tickets:[overflow-wrap:anywhere]", children: r.body }),
    r.files.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "tickets:mt-3 tickets:flex tickets:flex-wrap tickets:gap-2", children: r.files.map(({ id: m, kind: o }, x) => /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsx("a", { href: `${s}/${m}`, target: "_blank", rel: "noopener", className: "tickets:flex tickets:h-20 tickets:items-center tickets:gap-2 tickets:overflow-hidden tickets:rounded-md tickets:border tickets:border-border tickets:bg-card tickets:text-sm tickets:hover:border-foreground/40", children: o === "jpg" ? /* @__PURE__ */ e.jsx("img", { src: `${s}/${m}`, alt: i("Attachment :number", { number: x + 1 }), loading: "lazy", className: "tickets:h-full tickets:max-w-40 tickets:min-w-20 tickets:object-cover" }) : /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:items-center tickets:gap-2 tickets:px-4", children: [
      /* @__PURE__ */ e.jsx(Se, { "aria-hidden": "true", className: "tickets:size-5 tickets:shrink-0 tickets:text-muted-foreground" }),
      i("Attachment :number", { number: x + 1 }),
      " (PDF)"
    ] }) }) }, m)) })
  ] }, r.id ?? c)) }) });
}
function dt({ url: t, ticket: s, messages: a, limits: r, impersonating: c }) {
  n.useBreadcrumbs([{ label: i("Help"), href: t }, { label: `#${s.id}` }]);
  const m = j.useForm({});
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:max-w-3xl tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: `#${s.id} ${z(s)}` }),
    /* @__PURE__ */ e.jsx(
      n.PageHeader,
      {
        title: /* @__PURE__ */ e.jsx("span", { className: "tickets:block tickets:whitespace-normal tickets:[overflow-wrap:anywhere]", children: z(s) }),
        description: /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:items-center tickets:gap-2", children: [
          "#",
          s.id,
          " ",
          /* @__PURE__ */ e.jsx(J, { state: s.state })
        ] }),
        actions: s.state !== "closed" && /* @__PURE__ */ e.jsxs(n.Button, { variant: "outline", disabled: m.processing || c, onClick: () => m.post(`${t}/${s.id}/close`, { preserveScroll: !0 }), children: [
          /* @__PURE__ */ e.jsx(we, { "aria-hidden": "true" }),
          i("Mark as done")
        ] })
      }
    ),
    c && /* @__PURE__ */ e.jsx(ae, {}),
    /* @__PURE__ */ e.jsx(_e, { messages: a, files: `${t}/${s.id}/files` }),
    s.takesReplies ? /* @__PURE__ */ e.jsx(ut, { url: `${t}/${s.id}/reply`, closed: s.state === "closed", limits: r, disabled: c }) : /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-3 tickets:text-sm tickets:text-muted-foreground", children: [
      /* @__PURE__ */ e.jsx("p", { children: i("This ticket was closed a while ago. Do you still need help?") }),
      /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsx(j.Link, { href: `${t}/new`, children: i("Open a new ticket") }) })
    ] })
  ] });
}
function ut({ url: t, closed: s, limits: a, disabled: r }) {
  const c = j.useForm({ body: "", files: [] }), m = (o) => {
    o.preventDefault(), c.post(t, { preserveScroll: !0, onSuccess: () => c.reset() });
  };
  return /* @__PURE__ */ e.jsx("form", { onSubmit: m, children: /* @__PURE__ */ e.jsxs(n.Card, { children: [
    /* @__PURE__ */ e.jsxs(n.CardContent, { className: "tickets:grid tickets:gap-5", children: [
      /* @__PURE__ */ e.jsx($, { id: "body", label: i("Your reply"), error: c.errors.body, help: s && i("This ticket is closed. Your reply opens it again."), children: /* @__PURE__ */ e.jsx(n.Textarea, { id: "body", required: !0, rows: 5, maxLength: a.body, value: c.data.body, "aria-invalid": c.errors.body !== void 0, onChange: (o) => c.setData("body", o.target.value) }) }),
      /* @__PURE__ */ e.jsx(ne, { form: c, limits: a.files })
    ] }),
    /* @__PURE__ */ e.jsx(n.CardFooter, { children: /* @__PURE__ */ e.jsx(n.Button, { type: "submit", className: "tickets:max-sm:w-full", disabled: c.processing || r || E(c.data.files, a.files) !== void 0, children: i("Send reply") }) })
  ] }) });
}
function _(t, s) {
  const a = new URLSearchParams(Object.entries(s).filter(([, r]) => r != null && r !== "").map(([r, c]) => [r, String(c)])).toString();
  return a === "" ? t : `${t}?${a}`;
}
const Q = (t) => t.workspace ?? i("Own account");
function ee({ state: t }) {
  switch (t) {
    case "open":
      return /* @__PURE__ */ e.jsx(n.Badge, { children: i("To answer") });
    case "answered":
      return /* @__PURE__ */ e.jsx(n.Badge, { variant: "secondary", children: i("Waiting for the customer") });
    case "closed":
      return /* @__PURE__ */ e.jsx(n.Badge, { variant: "outline", children: i("Closed") });
  }
}
function Ae({ of: t }) {
  return t === 0 ? null : /* @__PURE__ */ e.jsx(n.Badge, { variant: t > 0 ? "destructive" : "outline", children: t > 0 ? i("High priority") : i("Low priority") });
}
const ht = (t) => i("Waits for :time", { time: ie(t.turned) });
function mt({ url: t, query: s, tickets: a, waiting: r, categories: c }) {
  n.useBreadcrumbs([{ label: i("Tickets") }]);
  const { search: m, state: o, ...x } = s, u = (l) => {
    const k = { ...s, ...l }, g = k.search === "" ? "open" : "all";
    j.router.get(_(t, { ...k, state: k.state === g ? null : k.state }), {}, { preserveState: !0, replace: !0 });
  }, f = " any", h = [
    { label: i("State"), name: "state", all: null, options: [["open", i("To answer")], ["answered", i("Waiting for the customer")], ["closed", i("Closed")], ["all", i("All tickets")]] },
    { label: i("Handled by"), name: "who", all: i("Any colleague"), options: [["me", i("My tickets")], ["nobody", i("Not taken yet")]] },
    ...c.length > 0 || s.category ? [{ label: i("Category"), name: "category", all: i("All categories"), options: [.../* @__PURE__ */ new Set([...c, ...s.category ? [s.category] : []])].map((l) => [l, l]) }] : [],
    { label: i("Priority"), name: "priority", all: i("Any priority"), options: [["1", i("High priority")], ["0", i("Normal priority")], ["-1", i("Low priority")]] }
  ], d = m !== "" || Object.values(x).some((l) => l !== null);
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: i("Tickets") }),
    /* @__PURE__ */ e.jsx(n.PageHeader, { title: i("Tickets"), description: r.since === null ? i("Nobody waits for an answer.") : i("To answer: :count. The longest waits for :time.", { count: r.count, time: ie(r.since) }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:max-sm:grid tickets:max-sm:grid-cols-2", children: [
      /* @__PURE__ */ e.jsx("div", { className: "tickets:max-sm:col-span-2 tickets:sm:w-72", children: /* @__PURE__ */ e.jsx(n.SearchInput, { value: m, onSearch: (l) => u({ search: l, state: l === "" ? "open" : "all" }), placeholder: i("Number, subject or customer…") }) }),
      h.map(({ label: l, name: k, all: g, options: y }) => /* @__PURE__ */ e.jsxs(n.Select, { value: s[k] ?? f, onValueChange: (v) => u({ [k]: v === f ? null : v }), children: [
        /* @__PURE__ */ e.jsx(n.SelectTrigger, { className: "tickets:min-w-0 tickets:max-sm:text-sm tickets:sm:w-auto", "aria-label": l, children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
        /* @__PURE__ */ e.jsxs(n.SelectContent, { children: [
          g !== null && /* @__PURE__ */ e.jsx(n.SelectItem, { value: f, children: g }),
          y.map(([v, T]) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: v, children: T }, v))
        ] })
      ] }, k))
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
              /* @__PURE__ */ e.jsx(j.Link, { href: _(`${t}/${l.id}`, x), className: "tickets:line-clamp-2 tickets:font-medium tickets:underline-offset-4 tickets:after:absolute tickets:after:inset-0 tickets:hover:underline tickets:[overflow-wrap:anywhere]", children: z(l) }),
              /* @__PURE__ */ e.jsxs("div", { className: "tickets:mt-1 tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-x-2 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:text-muted-foreground tickets:[overflow-wrap:anywhere]", children: [
                /* @__PURE__ */ e.jsxs("span", { children: [
                  "#",
                  l.id,
                  /* @__PURE__ */ e.jsxs("span", { className: "tickets:lg:hidden", children: [
                    " · ",
                    l.customer,
                    " · ",
                    Q(l)
                  ] }),
                  l.category && ` · ${l.category}`
                ] }),
                /* @__PURE__ */ e.jsx(Ae, { of: l.priority })
              ] }),
              /* @__PURE__ */ e.jsxs("div", { className: "tickets:mt-1.5 tickets:flex tickets:flex-wrap tickets:items-center tickets:justify-between tickets:gap-x-3 tickets:gap-y-1 tickets:text-[0.8125rem] tickets:lg:hidden", children: [
                /* @__PURE__ */ e.jsx(he, { ticket: l, state: o }),
                /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: l.assignee ?? i("Not taken yet") })
              ] })
            ] }),
            /* @__PURE__ */ e.jsxs(n.TableCell, { className: "tickets:whitespace-normal tickets:max-lg:hidden tickets:[overflow-wrap:anywhere]", children: [
              l.customer,
              /* @__PURE__ */ e.jsx("div", { className: "tickets:text-[0.8125rem] tickets:text-muted-foreground", children: Q(l) })
            ] }),
            /* @__PURE__ */ e.jsx(n.TableCell, { className: "tickets:min-w-36 tickets:whitespace-normal tickets:max-lg:hidden", children: l.assignee ?? /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: i("Not taken yet") }) }),
            /* @__PURE__ */ e.jsx(n.TableCell, { className: "tickets:pr-6 tickets:max-lg:hidden", children: /* @__PURE__ */ e.jsx(he, { ticket: l, state: o }) })
          ] }, l.id)),
          a.rows.length === 0 && /* @__PURE__ */ e.jsx(n.TableRow, { className: "tickets:max-lg:block", children: /* @__PURE__ */ e.jsx(n.TableCell, { colSpan: 4, className: "tickets:h-24 tickets:text-center tickets:whitespace-normal tickets:text-muted-foreground tickets:max-lg:block tickets:max-lg:h-auto tickets:max-lg:py-8", children: i(d ? "No ticket matches this." : o === "open" ? "Nobody waits for an answer." : "No tickets yet.") }) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(Le, { list: a })
    ] })
  ] });
}
function he({ ticket: t, state: s }) {
  return /* @__PURE__ */ e.jsxs("span", { className: "tickets:inline-flex tickets:flex-wrap tickets:items-center tickets:gap-2", children: [
    s !== "open" && /* @__PURE__ */ e.jsx(ee, { state: t.state }),
    t.state === "open" ? /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium", children: ie(t.turned) }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:text-muted-foreground", children: A(t.turned) })
  ] });
}
const K = (t) => t.at(-1)?.id ?? 0;
function xt(t) {
  return /* @__PURE__ */ e.jsx(kt, { ...t }, t.ticket.id);
}
function kt({ url: t, filters: s, ticket: a, messages: r, customer: c, workspace: m, owner: o, plan: x, readers: u, others: f, next: h, colleagues: d, categories: l, limits: k, removed: g, may: y, impersonating: v }) {
  n.useBreadcrumbs([{ label: i("Tickets"), href: _(t, s) }, { label: `#${a.id}` }]);
  const T = (p) => _(`${t}/${a.id}${p}`, s), [B, O] = w.useState(K(r)), [V, R] = w.useState(!1), I = V ? K(r) : B, [M, D] = w.useState(!1), b = j.useForm({ body: "", files: [] }), S = j.useForm({ note: "" }), L = j.useForm({}), re = { ...b.errors, ...L.errors }, ce = E(b.data.files, k.files) !== void 0, P = !y.answer || v;
  n.useUnsavedChanges(b.data.body.trim() !== "" || b.data.files.length > 0 || S.data.note.trim() !== "");
  const le = (p) => R(p.seen !== void 0), U = (p) => {
    const { messages: C } = p.props;
    C !== void 0 && (O(K(C)), R(!1));
  }, oe = (p) => {
    if (S.data.note.trim() !== "")
      return D(!0);
    L.clearErrors(), b.transform((C) => ({ ...C, seen: I, next: p })), b.post(T("/answer"), { preserveScroll: !p, onError: le, onSuccess: (C) => {
      b.reset(), U(C);
    } });
  }, Re = (p) => {
    p.preventDefault(), S.post(T("/note"), {
      preserveScroll: !0,
      onSuccess: (C) => {
        S.reset(), D(!1), C.props.messages.filter((Me) => Me.id > B).length === 1 && U(C);
      }
    });
  }, Ie = () => {
    b.clearErrors(), L.transform(() => ({ seen: I })), L.post(T("/close"), { preserveScroll: !0, onError: le, onSuccess: U });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:flex-col tickets:gap-6", children: [
    /* @__PURE__ */ e.jsx(j.Head, { title: `#${a.id} ${z(a)}` }),
    /* @__PURE__ */ e.jsx(
      n.PageHeader,
      {
        title: /* @__PURE__ */ e.jsx("span", { className: "tickets:block tickets:whitespace-normal tickets:[overflow-wrap:anywhere]", children: z(a) }),
        description: /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2", children: [
          "#",
          a.id,
          " ",
          /* @__PURE__ */ e.jsx(ee, { state: a.state }),
          /* @__PURE__ */ e.jsx(Ae, { of: a.priority }),
          a.state === "open" && ht(a)
        ] }),
        actions: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          y.answer && a.state !== "closed" && /* @__PURE__ */ e.jsxs(n.Button, { variant: "outline", disabled: L.processing || P, onClick: Ie, children: [
            /* @__PURE__ */ e.jsx(we, { "aria-hidden": "true" }),
            i("Mark as done")
          ] }),
          h !== null && /* @__PURE__ */ e.jsx(n.Button, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e.jsxs(j.Link, { href: _(`${t}/${h}`, s), children: [
            i("Next ticket"),
            /* @__PURE__ */ e.jsx(de, { "aria-hidden": "true" })
          ] }) })
        ] })
      }
    ),
    v && /* @__PURE__ */ e.jsx(ae, {}),
    /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:grid-cols-1 tickets:items-start tickets:gap-6 tickets:xl:grid-cols-[minmax(0,1fr)_20rem]", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:flex tickets:min-w-0 tickets:flex-col tickets:gap-6", children: [
        /* @__PURE__ */ e.jsx(_e, { messages: r, files: `${t}/${a.id}/files`, isNew: ({ id: p = 0 }) => p > B }),
        re.seen && /* @__PURE__ */ e.jsx(F, { alert: !0, children: re.seen }),
        g && /* @__PURE__ */ e.jsx(F, { children: i("What was in this ticket is removed, so nothing can be added.") }),
        !g && u.length === 0 && /* @__PURE__ */ e.jsx(F, { children: i("Nobody of the customer's side can read this ticket any more, so it can't be answered.") }),
        y.answer && !g && u.length > 0 && /* @__PURE__ */ e.jsx("form", { onSubmit: (p) => {
          p.preventDefault(), oe(h !== null);
        }, children: /* @__PURE__ */ e.jsxs(n.Card, { children: [
          /* @__PURE__ */ e.jsxs(n.CardContent, { className: "tickets:grid tickets:gap-5", children: [
            /* @__PURE__ */ e.jsx($, { id: "body", label: i("Answer to the customer"), error: b.errors.body, help: i("Read by: :names", { names: u.join(", ") }), children: /* @__PURE__ */ e.jsx(n.Textarea, { id: "body", required: !0, rows: 6, maxLength: k.body, value: b.data.body, "aria-invalid": b.errors.body !== void 0, onChange: (p) => b.setData("body", p.target.value) }) }),
            /* @__PURE__ */ e.jsx(ne, { form: b, limits: k.files })
          ] }),
          /* @__PURE__ */ e.jsxs(n.CardFooter, { className: "tickets:flex-wrap tickets:gap-2", children: [
            h !== null && /* @__PURE__ */ e.jsxs(n.Button, { type: "submit", className: "tickets:max-sm:w-full", disabled: b.processing || P || ce, children: [
              i("Send, then the next one"),
              /* @__PURE__ */ e.jsx(de, { "aria-hidden": "true" })
            ] }),
            /* @__PURE__ */ e.jsx(n.Button, { type: h === null ? "submit" : "button", variant: h === null ? "default" : "outline", className: "tickets:max-sm:w-full", disabled: b.processing || P || ce || h !== null && b.data.body.trim() === "", onClick: h === null ? void 0 : () => oe(!1), children: i("Send answer") })
          ] })
        ] }) }),
        y.answer && !g && /* @__PURE__ */ e.jsx("form", { onSubmit: Re, children: /* @__PURE__ */ e.jsxs(n.Card, { className: "tickets:border-amber-500/40 tickets:bg-amber-500/10", children: [
          /* @__PURE__ */ e.jsx(n.CardContent, { children: /* @__PURE__ */ e.jsx($, { id: "note", label: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx($e, { "aria-hidden": "true", className: "tickets:size-3.5" }),
            i("Internal note")
          ] }), error: S.errors.note ?? (M ? i("This note isn't saved yet. Save or empty it, and then send your answer.") : void 0), help: i("Only for your colleagues. Customers never see it."), children: /* @__PURE__ */ e.jsx(n.Textarea, { id: "note", required: !0, rows: 2, maxLength: k.body, className: "tickets:bg-card", value: S.data.note, "aria-invalid": S.errors.note !== void 0 || M, onChange: (p) => {
            S.setData("note", p.target.value), D(!1);
          } }) }) }),
          /* @__PURE__ */ e.jsx(n.CardFooter, { children: /* @__PURE__ */ e.jsx(n.Button, { type: "submit", variant: "outline", className: "tickets:max-sm:w-full", disabled: S.processing || P, children: i("Save note") }) })
        ] }) })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tickets:grid tickets:min-w-0 tickets:grid-cols-1 tickets:items-start tickets:gap-6 tickets:md:grid-cols-2 tickets:xl:grid-cols-1", children: [
        /* @__PURE__ */ e.jsx(pt, { ticket: a, colleagues: d, categories: l, disabled: P, url: T("") }),
        /* @__PURE__ */ e.jsxs(n.Card, { children: [
          /* @__PURE__ */ e.jsx(n.CardHeader, { children: /* @__PURE__ */ e.jsx(n.CardTitle, { children: i("Customer") }) }),
          /* @__PURE__ */ e.jsx(n.CardContent, { children: /* @__PURE__ */ e.jsxs("dl", { className: "tickets:grid tickets:gap-4 tickets:text-sm tickets:[overflow-wrap:anywhere]", children: [
            /* @__PURE__ */ e.jsxs(W, { label: i("Opened by"), children: [
              c === null ? a.customer : /* @__PURE__ */ e.jsx(me, { ...c }),
              c?.since && /* @__PURE__ */ e.jsx("div", { className: "tickets:text-muted-foreground", children: i("Account since :day", { day: A(c.since) }) })
            ] }),
            /* @__PURE__ */ e.jsx(W, { label: i("Is about"), children: m?.url ? /* @__PURE__ */ e.jsx(te, { href: m.url, children: m.name }) : Q(a) }),
            o !== null && /* @__PURE__ */ e.jsx(W, { label: i("Owner"), children: /* @__PURE__ */ e.jsx(me, { ...o }) }),
            /* @__PURE__ */ e.jsx(W, { label: i("Plan"), children: x ?? i("No plan") })
          ] }) })
        ] }),
        f.length > 0 && /* @__PURE__ */ e.jsxs(n.Card, { children: [
          /* @__PURE__ */ e.jsx(n.CardHeader, { children: /* @__PURE__ */ e.jsx(n.CardTitle, { children: i("Other tickets") }) }),
          /* @__PURE__ */ e.jsx(n.CardContent, { children: /* @__PURE__ */ e.jsx("ul", { className: "tickets:grid tickets:gap-4 tickets:text-sm", children: f.map((p) => /* @__PURE__ */ e.jsxs("li", { className: "tickets:grid tickets:justify-items-start tickets:gap-1 tickets:[overflow-wrap:anywhere]", children: [
            /* @__PURE__ */ e.jsx(te, { href: `${t}/${p.id}`, children: z(p) }),
            /* @__PURE__ */ e.jsxs("span", { className: "tickets:flex tickets:flex-wrap tickets:items-center tickets:gap-2 tickets:text-[0.8125rem] tickets:text-muted-foreground", children: [
              /* @__PURE__ */ e.jsx(ee, { state: p.state }),
              A(p.turned)
            ] })
          ] }, p.id)) }) })
        ] })
      ] })
    ] })
  ] });
}
function pt({ url: t, ticket: s, colleagues: a, categories: r, disabled: c }) {
  const [m, o] = w.useState(!1), x = " none", u = (h, d) => j.router.patch(t, { [h]: d }, { preserveScroll: !0, preserveState: !0, onStart: () => o(!0), onFinish: () => o(!1) }), f = [
    { id: "assignee_id", label: i("Handled by"), value: s.assigneeId?.toString() ?? x, options: [[x, i("Not taken yet")], ...[...a].sort((h, d) => Number(d.you) - Number(h.you)).map(({ id: h, name: d, you: l }) => [h.toString(), l ? `${d} (${i("you")})` : d])] },
    { id: "priority", label: i("Priority"), value: s.priority.toString(), options: [["1", i("High priority")], ["0", i("Normal priority")], ["-1", i("Low priority")]] },
    ...r.length > 0 ? [{ id: "category", label: i("Category"), value: s.category ?? x, options: [[x, i("Without a category")], ...r.map((h) => [h, h])] }] : []
  ];
  return /* @__PURE__ */ e.jsx(n.Card, { children: /* @__PURE__ */ e.jsx(n.CardContent, { className: "tickets:grid tickets:gap-5", children: f.map(({ id: h, label: d, value: l, options: k }) => /* @__PURE__ */ e.jsx($, { id: h, label: d, children: /* @__PURE__ */ e.jsxs(n.Select, { value: l, disabled: c || m, onValueChange: (g) => u(h, g === x ? null : g), children: [
    /* @__PURE__ */ e.jsx(n.SelectTrigger, { id: h, className: "tickets:w-full", children: /* @__PURE__ */ e.jsx(n.SelectValue, {}) }),
    /* @__PURE__ */ e.jsx(n.SelectContent, { children: k.map(([g, y]) => /* @__PURE__ */ e.jsx(n.SelectItem, { value: g, children: y }, g)) })
  ] }) }, h)) }) });
}
function W({ label: t, children: s }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "tickets:min-w-0", children: [
    /* @__PURE__ */ e.jsx("dt", { className: "tickets:text-muted-foreground", children: t }),
    /* @__PURE__ */ e.jsx("dd", { className: "tickets:mt-0.5", children: s })
  ] });
}
function me({ name: t, email: s, url: a }) {
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    a ? /* @__PURE__ */ e.jsx(te, { href: a, children: t }) : /* @__PURE__ */ e.jsx("span", { className: "tickets:font-medium", children: t }),
    /* @__PURE__ */ e.jsx("div", { className: "tickets:text-muted-foreground", children: s })
  ] });
}
function te({ href: t, children: s }) {
  return /* @__PURE__ */ e.jsx(j.Link, { href: t, className: "tickets:font-medium tickets:underline-offset-4 tickets:hover:underline", children: s });
}
We({
  pages: {
    // Customers
    "Tickets/Help/Index": rt,
    "Tickets/Help/New": lt,
    "Tickets/Help/Show": dt,
    // Staff
    "Tickets/Staff/Index": mt,
    "Tickets/Staff/Show": xt
  }
});
