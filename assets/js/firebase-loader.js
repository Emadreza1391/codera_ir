
import { initializeApp } from
"https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
  getFirestore,
  collection,
  getDocs,
  query,
  where
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// تنظیمات Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBL0A9XNbUqNkIfN2Zt8lGy3njif9rdCl4",
  authDomain: "codera-academy-8c3d2.firebaseapp.com",
  projectId: "codera-academy-8c3d2",
  storageBucket: "codera-academy-8c3d2.firebasestorage.app",
  messagingSenderId: "309681679783",
  appId: "1:309681679783:web:3f0dea7aeacaedb5c7da82"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// دریافت فقط محتواهای منتشرشده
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

// جلوگیری از حذف اطلاعات قبلی سایت
function mergeContent(oldItems, newItems, type) {
  const getKey = item => {
    if (["courses", "videos", "books"].includes(type)) {
      return String(item.id ?? item._firestoreId);
    }

    if (type === "teachers") {
      return item.name;
    }

    if (type === "news") {
      return item.title || item._firestoreId;
    }

    return item.title || item.link || item._firestoreId;
  };

  const result = [...oldItems];

  for (const item of newItems) {
    const key = getKey(item);
    const index = result.findIndex(x => getKey(x) === key);

    if (index >= 0) {
      result[index] = { ...result[index], ...item };
    } else {
      result.push(item);
    }
  }

  return result;
}

async function startSite() {
  const collections = [
    "courses",
    "videos",
    "books",
    "teachers",
    "news",
    "banners"
  ];

  try {
    const results = await Promise.all(
      collections.map(name => getPublicContent(name))
    );

    const content = Object.fromEntries(
      collections.map((name, index) => [name, results[index]])
    );

    const D = window.CODERA;

    // هماهنگ‌سازی ساختار داده‌ها
    content.courses = content.courses.map(course => ({
      ...course,
      lessons: Array.isArray(course.lessons)
        ? course.lessons.map(lesson =>
            typeof lesson === "string"
              ? { title: lesson, aparat: "" }
              : lesson
          )
        : []
    }));

    content.videos = content.videos.map(video => ({
      ...video,
      tags: Array.isArray(video.tags) ? video.tags : []
    }));

    content.teachers = content.teachers.map(teacher => ({
      ...teacher,
      skills: Array.isArray(teacher.skills) ? teacher.skills : [],
      resume: Array.isArray(teacher.resume) ? teacher.resume : []
    }));

    content.books = content.books.map(book => ({
      ...book,
      chapters: Array.isArray(book.chapters) ? book.chapters : []
    }));

    // هماهنگ‌سازی نام فیلدهای بنر
    content.banners = content.banners.map(banner => ({
      ...banner,
      img: banner.img || banner.image || "",
      alt: banner.alt || banner.title || "بنر کُدرا"
    }));

    // ترکیب محتوای Firebase با اطلاعات قبلی
    for (const name of collections) {
      D[name] = mergeContent(D[name] || [], content[name], name);
    }

    console.log("محتوای Firebase با موفقیت بارگذاری شد.");

  } catch (error) {
    console.error("خطا در دریافت اطلاعات Firebase:", error);
    console.warn("سایت با اطلاعات قبلی ادامه می‌دهد.");
  }

  // اجرای سایت پس از آماده شدن اطلاعات
  const script = document.createElement("script");
  script.src = "assets/js/app.js";
  document.body.appendChild(script);
}

startSite();
