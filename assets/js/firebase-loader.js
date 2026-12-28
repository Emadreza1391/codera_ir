
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
  getFirestore,
  collection,
  getDocs,
  query,
  where
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// تنظیمات فعلی پروژه Firebase
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBL0A9XNbUqNkIfN2Zt8lGy3njif9rdCl4",
  authDomain: "codera-academy-8c3d2.firebaseapp.com",
  projectId: "codera-academy-8c3d2",
  storageBucket: "codera-academy-8c3d2.firebasestorage.app",
  messagingSenderId: "309681679783",
  appId: "1:309681679783:web:3f0dea7aeacaedb5c7da82",
  measurementId: "G-VYZ1NP7SSF"
};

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

// دریافت اطلاعات هر مجموعه به‌صورت مستقل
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

// هماهنگ‌سازی جلسات دوره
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

// هماهنگ‌سازی اطلاعات مجموعه‌ها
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

async function startSite() {
  const D = window.CODERA;

  if (!D) {
    console.error("اطلاعات اولیه CODERA پیدا نشد.");
    return;
  }

  // هر مجموعه جداگانه دریافت می‌شود.
  // خطای یک مجموعه مانع دریافت بقیه نمی‌شود.
  const results = await Promise.all(
    collections.map(async name => {
      try {
        const items = await getPublicContent(name);

        return {
          name,
          success: true,
          items: normalizeContent(name, items)
        };
      } catch (error) {
        console.error(`خطا در دریافت ${name}:`, error);

        return {
          name,
          success: false,
          items: D[name] || []
        };
      }
    })
  );

  for (const result of results) {
    // اگر دریافت موفق باشد، اطلاعات Firebase جایگزین
    // اطلاعات اولیه می‌شود؛ حتی اگر مجموعه خالی باشد.
    D[result.name] = result.items;
  }

  console.log("بارگذاری اطلاعات کُدرا انجام شد.");

  // اجرای app.js پس از آماده‌شدن اطلاعات
  if (!document.querySelector('script[data-codera-app]')) {
    const script = document.createElement("script");
    script.src = "assets/js/app.js";
    script.dataset.coderaApp = "true";
    document.body.appendChild(script);
  }
}

startSite();
