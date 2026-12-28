
const firebaseConfig = {
  apiKey: "AIzaSyBL0A9XNbUqNkIfN2Zt8lGy3njif9rdCl4",
  authDomain: "codera-academy-8c3d2.firebaseapp.com",
  projectId: "codera-academy-8c3d2",
  storageBucket: "codera-academy-8c3d2.firebasestorage.app",
  messagingSenderId: "309681679783",
  appId: "1:309681679783:web:3f0dea7aeacaedb5c7da82",
  measurementId: "G-VYZ1NP7SSF"
};

let appStarted = false;

function hideLoading() {
  const preloader = document.querySelector("#pre");
  if (preloader) preloader.classList.add("off");
}

function startApp() {
  if (appStarted) return;

  appStarted = true;

  // جلوگیری از بارگذاری دوباره app.js
  if (document.querySelector('script[data-codera-app]')) {
    hideLoading();
    return;
  }

  const script = document.createElement("script");
  script.src = "assets/js/app.js";
  script.dataset.coderaApp = "true";

  script.onload = () => {
    setTimeout(hideLoading, 400);
  };

  script.onerror = () => {
    console.error("اجرای app.js ناموفق بود.");
    hideLoading();
  };

  document.body.appendChild(script);
}

// یکسان‌سازی جلسات دوره‌ها
function normalizeLessons(lessons) {
  if (!Array.isArray(lessons)) return [];

  return lessons.map((lesson, index) => {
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
  });
}

// یکسان‌سازی اطلاعات دریافتی از Firebase
function normalizeContent(name, items) {
  return items.map(item => {
    const data = { ...item };

    if (["courses", "videos", "books"].includes(name)) {
      data.id = data.id ?? data._firestoreId;
    }

    if (name === "courses") {
      data.lessons = normalizeLessons(data.lessons);
      data.desc = data.desc || "";
      data.level = data.level || "";
    }

    if (name === "videos") {
      data.tags = Array.isArray(data.tags) ? data.tags : [];
      data.aparat = data.aparat || "";
    }

    if (name === "teachers") {
      data.skills = Array.isArray(data.skills) ? data.skills : [];
      data.resume = Array.isArray(data.resume) ? data.resume : [];
    }

    if (name === "books") {
      data.chapters = Array.isArray(data.chapters) ? data.chapters : [];
    }

    if (name === "banners") {
      data.img = data.img || data.image || "";
      data.alt = data.alt || data.title || "بنر کُدرا";
    }

    return data;
  });
}

// ساخت کلید برای تشخیص موارد تکراری
function getContentKey(name, item) {
  if (item.id !== undefined && item.id !== null) {
    return "id:" + String(item.id).trim().toLowerCase();
  }

  const keyFields = {
    courses: ["title"],
    videos: ["title"],
    books: ["title"],
    teachers: ["name"],
    news: ["title", "date"],
    banners: ["link", "img", "alt", "title"]
  };

  const fields = keyFields[name] || ["title", "name"];

  for (const field of fields) {
    const value = item[field];

    if (value !== undefined && value !== null && String(value).trim()) {
      return field + ":" + String(value).trim().toLowerCase();
    }
  }

  return null;
}

// ادغام اطلاعات قدیمی با اطلاعات جدید Firebase
function mergeContent(name, localItems, remoteItems) {
  const merged = Array.isArray(localItems)
    ? localItems.map(item => ({ ...item }))
    : [];

  for (const remoteItem of remoteItems) {
    const remoteKey = getContentKey(name, remoteItem);

    const index = remoteKey
      ? merged.findIndex(localItem =>
          getContentKey(name, localItem) === remoteKey
        )
      : -1;

    if (index >= 0) {
      // اطلاعات Firebase برای مورد تکراری اولویت دارد.
      merged[index] = {
        ...merged[index],
        ...remoteItem
      };
    } else {
      // موارد جدید Firebase به انتهای فهرست اضافه می‌شوند.
      merged.push(remoteItem);
    }
  }

  return merged;
}

// دریافت محتوای عمومی از Firebase
async function startSite() {
  const D = window.CODERA;

  if (!D) {
    console.error("اطلاعات اولیه CODERA پیدا نشد.");
    startApp();
    return;
  }

  try {
    const [
      { initializeApp },
      { getFirestore, collection, getDocs, query, where }
    ] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js")
    ]);

    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);

    const collections = [
      "courses",
      "videos",
      "books",
      "teachers",
      "news",
      "banners"
    ];

    async function getPublicContent(name) {
      const q = query(
        collection(db, name),
        where("published", "==", true)
      );

      const snapshot = await getDocs(q);

      return snapshot.docs.map(item => ({
        ...item.data(),
        _firestoreId: item.id
      }));
    }

    // دریافت مجموعه‌ها به‌صورت مستقل
    const results = await Promise.all(
      collections.map(async name => {
        try {
          const items = await Promise.race([
            getPublicContent(name),
            new Promise((_, reject) => {
              setTimeout(
                () => reject(new Error("Firebase timeout")),
                8000
              );
            })
          ]);

          return {
            name,
            success: true,
            items: normalizeContent(name, items)
          };

        } catch (error) {
          console.error("خطا در دریافت " + name + ":", error);

          return {
            name,
            success: false,
            items: []
          };
        }
      })
    );

    // ادغام اطلاعات محلی و Firebase
    for (const result of results) {
      if (!result.success) {
        // در صورت خطا، اطلاعات قبلی دست‌نخورده باقی می‌مانند.
        console.warn(
          "اطلاعات محلی " + result.name + " حفظ شد."
        );
        continue;
      }

      D[result.name] = mergeContent(
        result.name,
        D[result.name],
        result.items
      );

      console.log(
        result.name + ":",
        D[result.name].length,
        "مورد"
      );
    }

    console.log("اطلاعات کُدرا با موفقیت ادغام شدند.");

  } catch (error) {
    console.error("خطا در اتصال Firebase:", error);
  }

  // حتی در صورت خطای Firebase، سایت اجرا می‌شود.
  startApp();
}

// شروع بارگذاری
startSite();
