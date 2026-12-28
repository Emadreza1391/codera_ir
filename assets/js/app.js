
/* =========================================
   CODERA - MAIN WEBSITE
   Firebase compatible + Aparat lessons
========================================= */

(() => {
"use strict";

const D = window.CODERA;
const I = window.ICONS || {};

if (!D) {
  console.error("اطلاعات CODERA بارگذاری نشده است.");
  return;
}

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const ic = (n, c = "") =>
  `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || I.link || ""}</svg>`;

const pg = document.body.dataset.page || "home";

const fa = n =>
  String(n ?? 0).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);

// اطمینان از آرایه بودن اطلاعات
["fields", "videos", "courses", "books", "teachers", "news", "banners", "social"]
.forEach(k => {
  if (!Array.isArray(D[k])) D[k] = [];
});

// سازگاری با ساختار جدید جلسات
D.courses = D.courses.map(course => ({
  ...course,
  lessons: Array.isArray(course.lessons)
    ? course.lessons.map((lesson, index) => {
        if (typeof lesson === "string") {
          return {
            number: index + 1,
            title: lesson,
            aparat: ""
          };
        }

        return {
          ...lesson,
          number: lesson.number || index + 1,
          title: lesson.title || `جلسه ${index + 1}`,
          aparat: lesson.aparat || lesson.url || lesson.embed || ""
        };
      })
    : []
}));

D.videos = D.videos.map(video => ({
  ...video,
  tags: Array.isArray(video.tags) ? video.tags : [],
  aparat: video.aparat || ""
}));

D.teachers = D.teachers.map(teacher => ({
  ...teacher,
  skills: Array.isArray(teacher.skills) ? teacher.skills : [],
  resume: Array.isArray(teacher.resume) ? teacher.resume : []
}));

D.books = D.books.map(book => ({
  ...book,
  chapters: Array.isArray(book.chapters) ? book.chapters : []
}));

D.banners = D.banners.map(banner => ({
  ...banner,
  img: banner.img || banner.image || "",
  alt: banner.alt || banner.title || "بنر کُدرا"
}));

const NAV = [
  ["index.html", "home", "خانه"],
  ["videos.html", "video", "ویدیوها"],
  ["teachers.html", "teacher", "اساتید"],
  ["courses.html", "book", "دوره‌ها"],
  ["books.html", "library", "کتاب‌ها"],
  ["news.html", "bell", "اطلاعیه‌ها"],
  ["social.html", "share", "شبکه‌های اجتماعی"]
];

/* =========================================
   APARAT PLAYER
   پشتیبانی از شناسه، لینک کامل و iframe
========================================= */

function getAparatEmbed(value) {
  if (!value) return "";

  let source = "";

  if (typeof value === "object") {
    source = String(
      value.aparat || value.url || value.embed || ""
    ).trim();
  } else {
    source = String(value).trim();
  }

  // استخراج آدرس از کد iframe
  const iframeMatch = source.match(
    /<iframe[^>]*src=["']([^"']+)["']/i
  );

  if (iframeMatch) {
    source = iframeMatch[1];
  }

  // لینک کامل Embed
  try {
    const url = new URL(source);

    const validHost = [
      "aparat.com",
      "www.aparat.com"
    ].includes(url.hostname);

    if (
      validHost &&
      url.protocol === "https:" &&
      url.pathname.includes("/video/video/embed/videohash/")
    ) {
      return url.href;
    }

    // لینک معمولی آپارات
    if (
      validHost &&
      url.protocol === "https:"
    ) {
      const match = url.pathname.match(
        /\/(?:v|video)\/([\w-]+)/
      );

      if (match) {
        return `https://www.aparat.com/video/video/embed/videohash/${match[1]}/vt/frame`;
      }
    }
  } catch (e) {
    // در صورت شناسه بودن مقدار، پایین‌تر بررسی می‌شود.
  }

  // شناسه ویدئو یا لینک دارای videohash
  const match =
    source.match(/videohash\/([\w-]+)/i) ||
    source.match(/\/v\/([\w-]+)/i) ||
    source.match(/^([\w-]+)$/);

  if (match) {
    return `https://www.aparat.com/video/video/embed/videohash/${match[1]}/vt/frame`;
  }

  return "";
}

const emb = value => {
  const url = getAparatEmbed(value);

  if (!url) {
    return `<div class="video-empty">${ic("video")}<br>ویدیو به‌زودی اضافه می‌شود</div>`;
  }

  return `
    <iframe
      src="${url}"
      allow="autoplay; fullscreen"
      allowfullscreen
      loading="lazy"
      referrerpolicy="strict-origin-when-cross-origin"
      title="پخش ویدیو"
    ></iframe>
  `;
};

/* =========================================
   CARDS
========================================= */

const tags = t =>
  `<div class="tg">${(t || []).map(x =>
    `<a href="videos.html#${encodeURIComponent(x)}">#${x}</a>`
  ).join("")}</div>`;

const vcard = (v, i = 0) => `
  <article class="vc rv" style="--i:${i % 6}" data-v="${v.id}">
    <div class="th" style="--h:${300 + (Number(v.id) || i) * 23 % 80}">
      ${v.cover ? `<img loading="lazy" src="${v.cover}" alt="${v.title}">` : ""}
      <span class="pl">${ic("play")}</span>
    </div>
    <h3>${v.title || ""}</h3>
    ${tags(v.tags)}
  </article>
`;

const head = (t, p) => `
  <div class="ph1 wrap">
    <h1 class="gt">${t}</h1>
    <p>${p}</p>
  </div>
`;

const sec = (t, p, l, h) => `
  <div class="sh rv">
    <div><h2>${t}</h2><p>${p}</p></div>
    ${h ? `<a class="btn gh" href="${h}">${l} ${ic("arrow")}</a>` : ""}
  </div>
`;

const tcard = (t, i = 0) => `
  <article class="cd tc rv" style="--i:${i}">
    <div class="ph">
      ${t.photo
        ? `<img loading="lazy" src="${t.photo}" alt="${t.name}">`
        : ic("teacher")}
    </div>
    <div class="bd">
      <h3>${t.name || ""}</h3>
      <em>${t.role || ""}</em>
      ${t.skills.length
        ? `<div class="cs">${t.skills.map(s => `<span>${s}</span>`).join("")}</div>`
        : ""}
      ${t.resume.length
        ? `<ul class="rs">${t.resume.map(r =>
            `<li>${ic("check")}<span>${r}</span></li>`
          ).join("")}</ul>`
        : ""}
    </div>
  </article>
`;

const ccard = (c, i = 0) => `
  <article class="cd cc vc rv" style="--i:${i}" data-c="${c.id}">
    <div class="th" style="--h:${300 + i * 23 % 80}">
      ${c.cover ? `<img loading="lazy" src="${c.cover}" alt="${c.title}">` : ""}
      <span class="pl">${ic(c.icon || "book")}</span>
    </div>
    <h3>${c.title || ""}</h3>
    <p>${c.desc || ""}</p>
    <div class="mt">
      ${c.level ? `<span>${ic("level")}${c.level}</span>` : ""}
      <span>${ic("play")}${fa(c.lessons.length)} درس</span>
    </div>
  </article>
`;

const ncard = n => `
  <article class="cd nw rv">
    <div class="nm">
      ${n.video
        ? `<video controls preload="metadata" poster="${n.img || ""}" src="${n.video}"></video>`
        : `<img loading="lazy" src="${n.img || ""}" alt="${n.title || ""}">`}
    </div>
    <div class="nb">
      <small>${ic("calendar")}${n.date || ""}</small>
      <h3>${n.title || ""}</h3>
      <p>${n.text || ""}</p>
    </div>
  </article>
`;

const scard = (s, i = 0) => `
  <article class="cd so rv" style="--i:${i}">
    ${s.logo
      ? `<img class="lg" src="${s.logo}" alt="لوگوی ${s.name}" loading="lazy">`
      : `<div class="fi">${ic(s.icon)}</div>`}
    <h3>${s.name || ""}</h3>
    <p>${s.text || ""}<br><b dir="ltr">${s.handle || ""}</b></p>
    <a class="btn" target="_blank" rel="noopener" href="${s.url || "#"}">
      ورود به ${s.name || ""} ${ic("arrow")}
    </a>
  </article>
`;

const bcard = (b, full) => full
  ? `
    <article class="cd bk rv">
      <div class="cvr">
        <img src="${b.cover || ""}" alt="جلد کتاب ${b.title || ""}" width="408" height="579">
      </div>
      <div>
        <span class="tag">${ic("spark")} ${b.edition || ""}</span>
        <h3 style="margin-top:12px">کتاب «${b.title || ""}»</h3>
        <div class="mt">
          <span>${ic("teacher")}نویسنده: ${b.author || ""}</span>
          <span>${ic("book")}ویراستار: ${b.editor || ""}</span>
          <span>${ic("calendar")}${b.year || ""}</span>
          <span>${ic("film")}${fa(b.pages)} صفحه</span>
        </div>
        <p>${b.desc || ""}</p>
        <h4 style="margin-top:18px">فهرست مطالب</h4>
        <ol>${b.chapters.map(c => `<li>${c}</li>`).join("")}</ol>
        <div class="cta">
          <a class="btn dl" href="${b.file || "#"}" download>${ic("download")} دانلود رایگان PDF</a>
          <a class="btn gh" href="${b.file || "#"}" target="_blank" rel="noopener">${ic("book")} مطالعه آنلاین</a>
        </div>
      </div>
    </article>`
  : `
    <article class="cd bkh rv">
      <img src="${b.cover || ""}" alt="جلد کتاب ${b.title || ""}" loading="lazy">
      <div>
        <h3>${b.title || ""}</h3>
        <p>${b.author || ""} — ${b.edition || ""}</p>
        <div class="cta" style="margin-top:12px">
          <a class="btn sm" href="books.html">${ic("book")} مشاهده</a>
          <a class="btn sm dl" href="${b.file || "#"}" download>${ic("download")} دانلود</a>
        </div>
      </div>
    </article>
  `;

/* =========================================
   PAGES
========================================= */

const pages = {

home: () => `
<section class="hero">
  <div class="wrap hg">
    <div>
      <span class="tag rv">${ic("spark")} ${D.site.slogan}</span>
      <h1 class="rv">
        <span class="gt">کُدرا <span dir="ltr" style="font-family:system-ui,sans-serif">Codera</span></span>
        <br>جایی که ساختن را یاد می‌گیری
      </h1>
      <p class="rv">آموزش رباتیک، برنامه‌نویسی، هوش مصنوعی، تولید محتوا، الکترونیک و نرم‌افزارهای کاربردی؛ همراه با اساتید جوان و پروژه‌محور.</p>
      <div class="cta rv">
        <a class="btn" href="courses.html">${ic("book")} دیدن دوره‌ها</a>
        <a class="btn gh" href="videos.html">${ic("video")} تماشای ویدیوها</a>
      </div>
    </div>
    <div class="orb rv">
      <i></i><i></i>
      <img src="assets/img/logo.webp" alt="لوگوی کُدرا" width="512" height="512">
      <b style="top:6%;right:10%">${ic("robot")}</b>
      <b style="top:20%;left:2%;animation-delay:-1s">${ic("code")}</b>
      <b style="bottom:14%;right:2%;animation-delay:-2s">${ic("ai")}</b>
      <b style="bottom:4%;left:14%;animation-delay:-3s">${ic("film")}</b>
    </div>
  </div>
</section>

<div class="wrap">
  <div class="sl rv" id="sl" role="region" aria-label="بنرها">
    ${D.banners.map((b,i) => `
      <a href="${b.link || "#"}" class="${i ? "" : "on"}">
        <img src="${b.img}" alt="${b.alt}" ${i ? 'loading="lazy"' : ""}>
      </a>
    `).join("")}
    ${D.banners.length > 1 ? `
      <button class="ib sa p" aria-label="قبلی">${ic("arrow")}</button>
      <button class="ib sa n" aria-label="بعدی" style="scale:-1 1">${ic("arrow")}</button>
      <div class="sd">
        ${D.banners.map((_,i) =>
          `<button aria-label="بنر ${i+1}" class="${i ? "" : "on"}"></button>`
        ).join("")}
      </div>
    ` : ""}
  </div>
</div>

<section>
  <div class="wrap st">
    ${[
      [D.fields.length, "حوزه آموزشی"],
      [D.courses.length, "دوره"],
      [D.videos.length, "ویدیو"],
      [D.teachers.length, "استاد"]
    ].map(([n,l]) => `
      <div class="rv"><b class="gt" data-n="${n}">0</b><span>${l}</span></div>
    `).join("")}
  </div>
</section>

<div class="mq" aria-hidden="true">
  <div>${[...D.fields,...D.fields,...D.fields,...D.fields].map(f =>
    `<span>${ic(f.icon)}${f.title}</span>`
  ).join("")}</div>
</div>

<section>
  <div class="wrap">
    ${sec("چه چیزی یاد می‌گیری؟", "شش حوزه‌ی کاربردی برای ساختن آینده")}
    <div class="g3">
      ${D.fields.map((f,i) => `
        <article class="cd rv" style="--i:${i}">
          <div class="fi">${ic(f.icon)}</div>
          <h3>${f.title}</h3><p>${f.text}</p>
        </article>
      `).join("")}
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    ${sec("تازه‌ترین ویدیوها", "جدیدترین آموزش‌ها و کلیپ‌های کُدرا", "همه ویدیوها", "videos.html")}
    <div class="g3">${D.videos.slice(0,6).map(vcard).join("")}</div>
  </div>
</section>

<section>
  <div class="wrap">
    ${sec("دوره‌های آموزشی", "مسیر یادگیری‌ات را انتخاب کن", "همه دوره‌ها", "courses.html")}
    <div class="g3">${D.courses.slice(0,3).map(ccard).join("")}</div>
  </div>
</section>

<section>
  <div class="wrap">
    ${sec("کتاب‌های کُدرا", "مطالعه کن و رایگان دانلود کن", "همه کتاب‌ها", "books.html")}
    <div style="display:grid;gap:22px">${D.books.map(b => bcard(b)).join("")}</div>
  </div>
</section>

<section>
  <div class="wrap">
    ${sec("اساتید کُدرا", "با مربیان خلاق و جوان ما آشنا شو", "همه اساتید", "teachers.html")}
    <div class="g3">${D.teachers.slice(0,4).map(tcard).join("")}</div>
  </div>
</section>

<section>
  <div class="wrap">
    ${sec("آخرین اطلاعیه‌ها", "از خبرهای تازه جا نمان", "همه اطلاعیه‌ها", "news.html")}
    <div style="display:grid;gap:22px">${D.news.slice(0,2).map(ncard).join("")}</div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="cd rv" style="text-align:center;padding:60px 20px;background:var(--g);color:#fff">
      <h2 style="font-size:2.2rem">${D.site.slogan}!</h2>
      <p style="color:#fff;margin:10px 0 24px">همین حالا در شبکه‌های اجتماعی به ما بپیوند.</p>
      <a class="btn gh" href="social.html" style="color:var(--tx)">${ic("share")} شبکه‌های اجتماعی</a>
    </div>
  </div>
</section>
`,

videos: () =>
  head("ویدیوها", "مثل اکسپلور؛ بگرد، فیلتر کن و تماشا کن") +
  `<section style="padding-top:30px">
    <div class="wrap">
      <div class="tb">
        <label class="sb">${ic("search")}
          <input id="q" placeholder="جستجوی ویدیو یا هشتگ..." aria-label="جستجو">
        </label>
        <div class="seg">
          <button data-m="ex" class="on">${ic("explore")} اکسپلور</button>
          <button data-m="gr">${ic("grid")} جدولی</button>
        </div>
      </div>
      <div class="chips" id="ch"></div>
      <div id="vl" class="ex"></div>
    </div>
  </section>`,

books: () =>
  head("کتاب‌ها", "کتاب‌های آموزشی کُدرا؛ مطالعه آنلاین و دانلود رایگان") +
  `<section style="padding-top:30px">
    <div class="wrap" style="display:grid;gap:26px">
      ${D.books.map(b => bcard(b,1)).join("")}
    </div>
  </section>`,

teachers: () =>
  head("اساتید کُدرا", "تیم آموزشی خلاق و پروژه‌محور") +
  `<section style="padding-top:30px">
    <div class="wrap g3">${D.teachers.map(tcard).join("")}</div>
  </section>`,

courses: () =>
  head("دوره‌های آموزشی", "روی هر دوره بزن و درس‌ها را تماشا کن") +
  `<section style="padding-top:30px">
    <div class="wrap g3">${D.courses.map(ccard).join("")}</div>
  </section>`,

news: () =>
  head("اطلاعیه‌ها", "آخرین اخبار و رویدادهای کُدرا") +
  `<section style="padding-top:30px">
    <div class="wrap" style="display:grid;gap:26px">${D.news.map(ncard).join("")}</div>
  </section>`,

social: () =>
  head("شبکه‌های اجتماعی", "ما را دنبال کن") +
  `<section style="padding-top:30px">
    <div class="wrap g3">${D.social.map(scard).join("")}</div>
  </section>`,

404: () => `
  <section class="e4">
    <div class="wrap">
      ${ic("warn")}
      <h1 class="gt">۴۰۴</h1>
      <h2>این صفحه پیدا نشد!</h2>
      <p style="color:var(--mu);margin:10px 0 26px">ممکن است آدرس اشتباه باشد یا صفحه جابه‌جا شده باشد.</p>
      <a class="btn" href="index.html">${ic("home")} بازگشت به خانه</a>
    </div>
  </section>
`
};

/* =========================================
   PAGE LAYOUT
========================================= */

document.body.insertAdjacentHTML("afterbegin", `
<div id="pre"><div><i></i><img src="assets/img/logo.webp" alt=""></div></div>
<div id="prog"></div>
<canvas id="cv"></canvas>
<div id="cur"></div>

<header>
  <div class="wrap hd">
    <a class="brand" href="index.html">
      <img src="assets/img/logo.webp" alt="لوگوی کُدرا" width="48" height="48">
      <span>${D.site.name}<em>Codera</em><small>THE AGE OF CREATION BEGINS</small></span>
    </a>
    <nav id="nv" aria-label="منوی اصلی">
      ${NAV.map(([h,i,t]) => `
        <a href="${h}" class="${h.startsWith(pg === "home" ? "index" : pg) ? "on" : ""}">
          ${ic(i)}${t}
        </a>
      `).join("")}
    </nav>
    <button class="btn sm gh" id="ins" aria-label="نصب اپلیکیشن">${ic("download")} نصب</button>
    <button class="ib" id="th" aria-label="تغییر حالت تاریک/روشن"></button>
    <button class="ib" id="mb" aria-label="منو">${ic("menu")}</button>
  </div>
</header>

<main id="app">${(pages[pg] || pages[404])()}</main>

<footer>
  <div class="wrap fb">
    <div>
      <a class="brand" href="index.html">
        <img src="assets/img/logo.webp" alt="" width="48" height="48">
        <span>${D.site.name}<em>Codera</em></span>
      </a>
      <p>${D.site.desc}</p>
      <div class="fs">
        ${D.social.map(s => `
          <a class="ib" target="_blank" rel="noopener" href="${s.url}" aria-label="${s.name}">
            ${s.logo ? `<img src="${s.logo}" alt="">` : ic(s.icon)}
          </a>
        `).join("")}
      </div>
    </div>
    <div>
      <h4>صفحات</h4>
      ${NAV.slice(0,3).map(([h,i,t]) => `<a href="${h}">${ic(i)}${t}</a>`).join("")}
    </div>
    <div>
      <h4>بیشتر</h4>
      ${NAV.slice(3).map(([h,i,t]) => `<a href="${h}">${ic(i)}${t}</a>`).join("")}
    </div>
    <div>
      <h4>حوزه‌ها</h4>
      ${D.fields.slice(0,4).map(f => `<a href="courses.html">${ic(f.icon)}${f.title}</a>`).join("")}
    </div>
  </div>
  <div class="cp">
    <button class="btn sm gh" id="ins2" hidden>${ic("phone")} نصب اپلیکیشن کُدرا</button>
    <br>© ${fa(new Date().toLocaleDateString("fa-IR-u-nu-latn").split("/")[0])} کُدرا — ${D.site.slogan}
  </div>
</footer>

<button class="ib" id="up" aria-label="بازگشت به بالا">${ic("up")}</button>

<nav class="bn" aria-label="منوی موبایل">
  ${[0,1,3,4,2].map(i => NAV[i]).map(([h,i,t]) => `
    <a href="${h}" class="${h.startsWith(pg === "home" ? "index" : pg) ? "on" : ""}">
      ${ic(i)}${t}
    </a>
  `).join("")}
</nav>

<div id="md" role="dialog" aria-modal="true">
  <div class="mb">
    <button class="ib x" aria-label="بستن">${ic("close")}</button>
    <div id="mc"></div>
  </div>
</div>
`);

/* =========================================
   THEME
========================================= */

const root = document.documentElement;
const tb = $("#th");

const setT = t => {
  root.dataset.theme = t;

  try {
    localStorage.setItem("t", t);
  } catch(e) {}

  tb.innerHTML = ic(t === "dark" ? "sun" : "moon");
};

setT(root.dataset.theme || "dark");

tb.onclick = () =>
  setT(root.dataset.theme === "dark" ? "light" : "dark");

$("#mb").onclick = () => $("#nv").classList.toggle("on");

/* =========================================
   MODAL
========================================= */

const md = $("#md");
const mc = $("#mc");

const open = html => {
  mc.innerHTML = html;
  md.classList.add("on");
  document.body.style.overflow = "hidden";
};

const shut = () => {
  md.classList.remove("on");
  mc.innerHTML = "";
  document.body.style.overflow = "";
};

md.onclick = e => {
  if (e.target === md || e.target.closest(".x")) shut();
};

addEventListener("keydown", e => {
  if (e.key === "Escape") shut();
});

/* =========================================
   COURSE AND VIDEO MODALS
========================================= */

document.addEventListener("click", e => {
  const link = e.target.closest("a[href]");

  if (link) {
    const u = new URL(link.href, location.href);

    if (
      u.origin === location.origin &&
      u.pathname !== location.pathname &&
      !link.target &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.shiftKey
    ) {
      e.preventDefault();
      document.body.classList.add("out");
      setTimeout(() => location.href = link.href, 250);
    }

    return;
  }

  const courseCard = e.target.closest("[data-c]");
  const videoCard = e.target.closest("[data-v]");

  // پخش ویدئوی مستقل
  if (videoCard) {
    const video = D.videos.find(
      x => String(x.id) === String(videoCard.dataset.v)
    );

    if (!video) return;

    open(`
      <div class="fr">${emb(video.aparat)}</div>
      <h3>${video.title || ""}</h3>
      ${tags(video.tags)}
    `);

    return;
  }

  // نمایش جلسات دوره
  if (courseCard) {
    const course = D.courses.find(
      x => String(x.id) === String(courseCard.dataset.c)
    );

    if (!course) return;

    const lessons = Array.isArray(course.lessons)
      ? course.lessons
      : [];

    if (!lessons.length) {
      open(`
        <h3>${course.title || ""}</h3>
        <div class="emp">
          ${ic("video")}
          <p>هنوز جلسه‌ای برای این دوره ثبت نشده است.</p>
        </div>
      `);
      return;
    }

    const play = index => {
      const lesson = lessons[index];

      const player = $("#cp");

      if (!player || !lesson) return;

      player.innerHTML = emb(lesson.aparat);

      $$(".ls button").forEach((button, j) => {
        button.classList.toggle("on", index === j);
      });

      const currentTitle = $("#current-lesson");

      if (currentTitle) {
        currentTitle.textContent = lesson.title || `جلسه ${index + 1}`;
      }
    };

    open(`
      <h3 style="margin-top:0;padding-inline-end:50px">
        ${course.title || ""}
      </h3>

      <div class="cv">
        <div id="cp" class="fr"></div>

        <div id="current-lesson" class="current-lesson">
          ${lessons[0].title || "جلسه اول"}
        </div>

        <div class="ls">
          ${lessons.map((lesson, index) => `
            <button type="button" data-l="${index}">
              ${ic("play")}
              ${lesson.title || `جلسه ${index + 1}`}
            </button>
          `).join("")}
        </div>
      </div>
    `);

    $$(".ls button").forEach(button => {
      button.onclick = () => play(Number(button.dataset.l));
    });

    play(0);
  }
});

/* =========================================
   VIDEOS PAGE
========================================= */

if (pg === "videos") {
  let q = "";
  let tag = "";
  let mode = "ex";

  const all = [...new Set(D.videos.flatMap(v => v.tags || []))];
  const vl = $("#vl");
  const ch = $("#ch");

  const draw = () => {
    const result = D.videos.filter(v =>
      (!tag || v.tags.includes(tag)) &&
      (!q || (v.title + " " + v.tags.join(" ")).toLowerCase().includes(q.toLowerCase()))
    );

    ch.innerHTML =
      `<span class="chip ${tag ? "" : "on"}" data-t="">همه</span>` +
      all.map(t =>
        `<span class="chip ${t === tag ? "on" : ""}" data-t="${t}">#${t}</span>`
      ).join("");

    vl.className = mode === "ex" ? "ex" : "g3";

    vl.innerHTML = result.length
      ? result.map(vcard).join("")
      : `<div class="emp">${ic("search")}<p>ویدیویی پیدا نشد.</p></div>`;

    reveal();

    $$(".seg button").forEach(b =>
      b.classList.toggle("on", b.dataset.m === mode)
    );
  };

  const fromHash = () => {
    tag = decodeURIComponent(location.hash.slice(1));
    draw();
  };

  $("#q").oninput = e => {
    q = e.target.value.trim();
    draw();
  };

  $(".seg").onclick = e => {
    const button = e.target.closest("button");

    if (button) {
      mode = button.dataset.m;
      draw();
    }
  };

  ch.onclick = e => {
    const chip = e.target.closest(".chip");

    if (chip) {
      tag = chip.dataset.t;
      history.replaceState(
        null,
        "",
        tag ? "#" + encodeURIComponent(tag) : location.pathname
      );
      draw();
    }
  };

  addEventListener("hashchange", fromHash);
  fromHash();

  const ld = D.videos
    .filter(v => v.aparat)
    .map(v => {
      const embedUrl = getAparatEmbed(v.aparat);

      return {
        "@type": "VideoObject",
        name: v.title,
        description: v.title + " — " + v.tags.join("، "),
        ...(embedUrl ? { embedUrl } : {}),
        ...(v.cover
          ? { thumbnailUrl: new URL(v.cover, location.href).href }
          : {}),
        uploadDate: new Date().toISOString().slice(0,10)
      };
    })
    .filter(v => v.embedUrl);

  if (ld.length) {
    const schema = document.createElement("script");
    schema.type = "application/ld+json";
    schema.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": ld
    });
    document.head.appendChild(schema);
  }
}

/* =========================================
   REVEAL ANIMATIONS
========================================= */

function reveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  $$(".rv:not(.in)").forEach(x => observer.observe(x));
}

reveal();

/* =========================================
   NUMBER COUNTERS
========================================= */

$$("[data-n]").forEach(el => {
  const n = Number(el.dataset.n);
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;

    observer.disconnect();

    let s = 0;

    const timer = setInterval(() => {
      el.textContent = fa(Math.min(++s, n)) + "+";

      if (s >= n) clearInterval(timer);
    }, 900 / Math.max(n, 1));
  });

  observer.observe(el);
});

/* =========================================
   BANNER SLIDER
========================================= */

const sl = $("#sl");

if (sl && D.banners.length > 1) {
  let i = 0;
  let timer;

  const slides = $$("a", sl);
  const dots = $$(".sd button", sl);

  const go = n => {
    i = (n + slides.length) % slides.length;

    slides.forEach((x,j) =>
      x.classList.toggle("on", j === i)
    );

    dots.forEach((x,j) =>
      x.classList.toggle("on", j === i)
    );
  };

  const run = () => {
    clearInterval(timer);
    timer = setInterval(() => go(i + 1), 5000);
  };

  $(".sa.n", sl).onclick = () => {
    go(i + 1);
    run();
  };

  $(".sa.p", sl).onclick = () => {
    go(i - 1);
    run();
  };

  dots.forEach((x,j) => {
    x.onclick = () => {
      go(j);
      run();
    };
  });

  run();
}

/* =========================================
   MOUSE EFFECT
========================================= */

document.addEventListener("mousemove", e => {
  const cursor = $("#cur");

  if (cursor) {
    cursor.style.left = e.clientX + "px";
    cursor.style.top = e.clientY + "px";
  }

  const card = e.target.closest?.(".cd:not(.nw)");

  if (card && matchMedia("(hover:hover)").matches) {
    const r = card.getBoundingClientRect();

    card.style.transform = `
      perspective(800px)
      rotateY(${((e.clientX-r.left)/r.width-.5)*10}deg)
      rotateX(${-((e.clientY-r.top)/r.height-.5)*10}deg)
      translateY(-6px)
    `;
  }
});

document.addEventListener("mouseout", e => {
  const card = e.target.closest?.(".cd");
  if (card) card.style.transform = "";
});

/* =========================================
   SCROLL EFFECTS
========================================= */

const hd = $("header");
const up = $("#up");
const pr = $("#prog");

addEventListener("scroll", () => {
  const y = scrollY;

  hd.classList.toggle("sc", y > 20);
  up.classList.toggle("on", y > 500);

  const total = document.documentElement.scrollHeight - innerHeight;

  pr.style.width = (total > 0 ? y / total * 100 : 0) + "%";
}, { passive: true });

up.onclick = () => scrollTo({ top: 0, behavior: "smooth" });

/* =========================================
   BACKGROUND PARTICLES
========================================= */

const cv = $("#cv");
const x = cv.getContext("2d");

let W, H, P = [];

const rs = () => {
  W = cv.width = innerWidth;
  H = cv.height = innerHeight;

  P = Array.from(
    { length: Math.min(60, W / 22 | 0) },
    () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - .5) * .4,
      vy: (Math.random() - .5) * .4
    })
  );
};

rs();
addEventListener("resize", rs);

(function animate() {
  x.clearRect(0, 0, W, H);

  P.forEach((a,i) => {
    a.x = (a.x + a.vx + W) % W;
    a.y = (a.y + a.vy + H) % H;

    x.fillStyle = "#ff2d9a";
    x.fillRect(a.x, a.y, 3, 3);

    for (let j = i + 1; j < P.length; j++) {
      const b = P[j];
      const d = Math.hypot(a.x-b.x, a.y-b.y);

      if (d < 130) {
        x.strokeStyle = `rgba(255,45,154,${.35*(1-d/130)})`;
        x.beginPath();
        x.moveTo(a.x, a.y);
        x.lineTo(b.x, b.y);
        x.stroke();
      }
    }
  });

  requestAnimationFrame(animate);
})();

/* =========================================
   PWA INSTALL
========================================= */

let dp;

addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  dp = e;

  $("#ins").classList.add("on");
  $("#ins2").hidden = false;
});

[$("#ins"), $("#ins2")].forEach(button => {
  button.onclick = async () => {
    if (!dp) return;

    dp.prompt();
    await dp.userChoice;

    dp = null;

    $("#ins").classList.remove("on");
    $("#ins2").hidden = true;
  };
});

addEventListener("appinstalled", () => {
  $("#ins").classList.remove("on");
  $("#ins2").hidden = true;
});

/* =========================================
   SERVICE WORKER
========================================= */

if (
  "serviceWorker" in navigator &&
  /^https?:$/.test(location.protocol)
) {
  navigator.serviceWorker.register("sw.js").catch(console.error);
}

/* =========================================
   PAGE LOADING
========================================= */

addEventListener("load", () => {
  setTimeout(() => {
    const pre = $("#pre");
    if (pre) pre.classList.add("off");
  }, 350);
});

addEventListener("pageshow", () => {
  document.body.classList.remove("out");
});

})();

/* =========================================
   CODERA - SMART SEASONAL SYSTEM
========================================= */

(() => {
"use strict";

if (window.coderaSeasonalInitialized) return;
window.coderaSeasonalInitialized = true;

const STORAGE_KEY = "codera-season-preference";
const MOTION_KEY = "codera-season-motion";

const seasons = {
  winter: {
    name: "زمستان",
    particles: ["❄", "❅", "❆", "✧"],
    decoration: "⛄"
  },
  spring: {
    name: "بهار",
    particles: ["🌸", "❀", "✿", "❁"],
    decoration: "🌷"
  },
  summer: {
    name: "تابستان",
    particles: ["☀", "✦", "✧", "✨"],
    decoration: "🌞"
  },
  autumn: {
    name: "پاییز",
    particles: ["🍂", "🍁", "🍃"],
    decoration: "🍁"
  }
};

const style = document.createElement("style");

style.textContent = `
#codera-season-panel {
  position:fixed;
  left:16px;
  bottom:16px;
  z-index:1002;
  display:flex;
  align-items:center;
  gap:8px;
  padding:10px;
  border-radius:16px;
  background:rgba(255,255,255,.88);
  color:#263445;
  border:1px solid rgba(120,150,180,.25);
  box-shadow:0 5px 25px rgba(0,0,0,.12);
  backdrop-filter:blur(12px);
  direction:rtl;
  font-family:inherit;
}

#codera-season-panel select,
#codera-season-panel button {
  font:inherit;
  border:1px solid rgba(100,130,160,.25);
  border-radius:10px;
  padding:8px 10px;
  background:transparent;
  color:inherit;
  cursor:pointer;
}

#codera-season-panel button:hover,
#codera-season-panel select:hover {
  background:rgba(100,160,220,.12);
}

#codera-season-panel select:focus-visible,
#codera-season-panel button:focus-visible {
  outline:2px solid #4389d8;
  outline-offset:3px;
}

@media(max-width:480px) {
  #codera-season-panel {
    left:8px;
    bottom:8px;
    gap:5px;
    padding:7px;
  }

  #codera-season-panel select,
  #codera-season-panel button {
    padding:7px;
    font-size:12px;
  }
}

@media(prefers-reduced-motion:reduce) {
  .season-particle {
    display:none !important;
  }
}
`;

document.head.appendChild(style);

const getAutomaticSeason = () => {
  const month = new Date().getMonth() + 1;

  if ([12,1,2].includes(month)) return "winter";
  if ([3,4,5].includes(month)) return "spring";
  if ([6,7,8].includes(month)) return "summer";

  return "autumn";
};

const readStorage = (key, fallback) => {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
};

const saveStorage = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {}
};

let preference = readStorage(STORAGE_KEY, "auto");
let motionEnabled = readStorage(MOTION_KEY, "on") !== "off";

if (!["auto", ...Object.keys(seasons)].includes(preference)) {
  preference = "auto";
}

const getCurrentSeason = () =>
  preference === "auto" ? getAutomaticSeason() : preference;

const atmosphere = document.createElement("div");
atmosphere.className = "seasonal-atmosphere";
atmosphere.setAttribute("aria-hidden", "true");

const decoration = document.createElement("div");
decoration.className = "season-decoration";
decoration.setAttribute("aria-hidden", "true");

const panel = document.createElement("div");
panel.id = "codera-season-panel";

const select = document.createElement("select");
select.setAttribute("aria-label", "انتخاب فصل سایت");

const options = [
  ["auto", "فصل خودکار"],
  ["winter", "زمستان ❄️"],
  ["spring", "بهار 🌸"],
  ["summer", "تابستان ☀️"],
  ["autumn", "پاییز 🍂"]
];

options.forEach(([value,label]) => {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  select.appendChild(option);
});

select.value = preference;

const motionButton = document.createElement("button");
motionButton.type = "button";
motionButton.setAttribute(
  "aria-label",
  "روشن یا خاموش کردن انیمیشن‌ها"
);

const updateMotionButton = () => {
  motionButton.textContent = motionEnabled
    ? "انیمیشن: روشن"
    : "انیمیشن: خاموش";
};

updateMotionButton();
panel.append(select, motionButton);

let particleTimer = null;

const clearParticles = () => {
  if (particleTimer) {
    clearInterval(particleTimer);
    particleTimer = null;
  }

  atmosphere.replaceChildren();
};

const createParticle = season => {
  const particle = document.createElement("span");
  const items = seasons[season].particles;

  particle.className = "season-particle";
  particle.textContent =
    items[Math.floor(Math.random() * items.length)];

  particle.style.setProperty(
    "--particle-left",
    `${Math.random() * 100}%`
  );

  particle.style.setProperty(
    "--particle-speed",
    `${8 + Math.random() * 9}s`
  );

  particle.style.setProperty(
    "--particle-delay",
    `${Math.random() * 4}s`
  );

  particle.style.fontSize = `${14 + Math.random() * 14}px`;

  atmosphere.appendChild(particle);

  setTimeout(() => particle.remove(), 18000);
};

const renderSeason = () => {
  const season = getCurrentSeason();

  document.body.dataset.season = season;
  decoration.textContent = seasons[season].decoration;

  clearParticles();

  if (
    !motionEnabled ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  for (let i = 0; i < 10; i++) {
    createParticle(season);
  }

  particleTimer = setInterval(() => {
    if (atmosphere.childElementCount < 24) {
      createParticle(season);
    }
  }, 850);
};

select.addEventListener("change", () => {
  preference = select.value;
  saveStorage(STORAGE_KEY, preference);
  renderSeason();
});

motionButton.addEventListener("click", () => {
  motionEnabled = !motionEnabled;

  saveStorage(MOTION_KEY, motionEnabled ? "on" : "off");

  updateMotionButton();
  renderSeason();
});

const init = () => {
  document.body.append(atmosphere, decoration, panel);
  renderSeason();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}

})();
