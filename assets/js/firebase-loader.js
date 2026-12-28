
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

  const script = document.createElement("script");
  script.src = "assets/js/app.js";
  script.dataset.coderaApp = "true";

  script.onload = () => {
    // رویداد load ممکن است قبلاً اجرا شده باشد.
    setTimeout(hideLoading, 400);
  };

  script.onerror = () => {
    console.error("اجرای app.js ناموفق بود.");
    hideLoading();
  };

  document.body.appendChild(script);
}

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

    const results = await Promise.all(
      collections.map(async name => {
        try {
          const items = await Promise.race([
            getPublicContent(name),
            new Promise((_, reject) =>
              setTimeout(
                () => reject(new Error("Firebase timeout")),
                8000
              )
            )
          ]);

          return {
            name,
            items: normalizeContent(name, items)
          };
        } catch (error) {
          console.error("خطا در دریافت " + name, error);

          return {
            name,
            items: D[name] || []
          };
        }
      })
    );

    for (const result of results) {
      D[result.name] = result.items;
    }

    console.log("اطلاعات کُدرا بارگذاری شد.");

  } catch (error) {
    console.error("خطا در اتصال Firebase:", error);
  }

  startApp();
}

startSite();
