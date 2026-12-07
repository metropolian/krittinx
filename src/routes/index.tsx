/**
 * Homepage (`/`)
 * Full-bleed hero slider embeds logo + company title (not a separate brand strip).
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteChrome } from "@/components/SiteChrome";
import { useCatalog } from "@/lib/content/use-catalog";
import { entriesIn, mediaOf } from "@/lib/content/store";
import { AUTHOR } from "@/lib/content/seed";

export const Route = createFileRoute("/")({ component: Home });

const HERO_SLIDES = [
  {
    mediaId: 4,
    eyebrow: "Online Training",
    title: "อบรมออนไลน์ที่นำไปใช้ได้จริง",
    subtitle: "Competency · อัตรากำลัง · เครื่องมือ HR สมัยใหม่",
    cta: "ดูหลักสูตรออนไลน์",
    to: "/$collection/$slug" as const,
    params: { collection: "courses", slug: "online-training" },
  },
  {
    mediaId: 3,
    eyebrow: "In-House",
    title: "ออกแบบห้องอบรมให้เข้ากับองค์กรคุณ",
    subtitle: "โครงสร้าง · สรรหา · ประเมินผล · สืบทอดตำแหน่ง",
    cta: "ดู In-House Training",
    to: "/$collection/$slug" as const,
    params: { collection: "courses", slug: "in-house-training" },
  },
  {
    mediaId: 10,
    eyebrow: "Leadership",
    title: "ผู้นำยุคใหม่ 5 บทบาท",
    subtitle: "เชื่อมสมรรถนะกับ KPI อย่างเป็นระบบ",
    cta: "อ่านบทความ",
    to: "/$collection/$slug" as const,
    params: { collection: "articles", slug: "five-leader-roles" },
  },
  {
    mediaId: 12,
    eyebrow: "HR 5.0",
    title: "ทรัพยากรบุคคลยุค 5.0",
    subtitle: "AI · ข้อมูล · และคุณค่าของคนในองค์กร",
    cta: "อ่านต่อ",
    to: "/$collection/$slug" as const,
    params: { collection: "articles", slug: "hr-5" },
  },
];

function Home() {
  const { catalog } = useCatalog();
  const courses = entriesIn(catalog, "courses");
  const books = entriesIn(catalog, "books").slice(0, 4);
  const articles = entriesIn(catalog, "articles").slice(0, 3);
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setSlide((value) => (value + 1) % HERO_SLIDES.length), 6000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const active = HERO_SLIDES[slide]!;

  return (
    <SiteChrome active="home">
      <section
        className="k-hero-slider"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        aria-roledescription="carousel"
        aria-label="ไฮไลต์หน้าแรก"
      >
        {HERO_SLIDES.map((item, index) => {
          const file = mediaOf(catalog, item.mediaId);
          return (
            <div
              key={item.mediaId}
              className={`k-hero-slide${index === slide ? " is-active" : ""}`}
              aria-hidden={index !== slide}
            >
              {file ? (
                <img src={file.url} alt={file.alternativeText} className="k-hero-slide-img" />
              ) : (
                <div className="k-hero-slide-img k-hero-slide-fallback" />
              )}
              <div className="k-hero-slide-shade" />
            </div>
          );
        })}

        <div className="k-hero-copy container">
          {/* Logo + company titles inside the slider */}
          <div className="k-hero-brand">
            <Link to="/" className="k-hero-logo-link">
              <img src="/media/logo.png" width={96} height={96} alt="Krittin" className="k-hero-logo" />
            </Link>
            <div className="k-hero-brand-text">
              <p className="k-hero-company-th mb-0">{AUTHOR.companyTh}</p>
              <p className="k-hero-company-en mb-0">{AUTHOR.companyEn}</p>
            </div>
          </div>

          <p className="k-hero-eyebrow">{active.eyebrow}</p>
          <h1 className="k-hero-title">{active.title}</h1>
          <p className="k-hero-sub">{active.subtitle}</p>
          <div className="k-hero-actions">
            <Link to={active.to} params={active.params} className="btn btn-k-cta btn-lg">
              {active.cta}
            </Link>
            <Link to="/$collection" params={{ collection: "courses" }} className="btn btn-outline-light btn-lg">
              หลักสูตรทั้งหมด
            </Link>
          </div>
        </div>

        <div className="k-hero-nav">
          <button
            type="button"
            className="k-hero-arrow"
            aria-label="สไลด์ก่อนหน้า"
            onClick={() => setSlide((value) => (value - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          >
            <i className="bi bi-chevron-left" />
          </button>
          <div className="k-hero-dots" role="tablist">
            {HERO_SLIDES.map((item, index) => (
              <button
                key={item.mediaId}
                type="button"
                role="tab"
                aria-selected={index === slide}
                aria-label={`สไลด์ ${index + 1}: ${item.title}`}
                className={`k-hero-dot${index === slide ? " is-active" : ""}`}
                onClick={() => setSlide(index)}
              />
            ))}
          </div>
          <button
            type="button"
            className="k-hero-arrow"
            aria-label="สไลด์ถัดไป"
            onClick={() => setSlide((value) => (value + 1) % HERO_SLIDES.length)}
          >
            <i className="bi bi-chevron-right" />
          </button>
        </div>

        <div className="k-hero-progress">
          <div
            key={`${slide}-${paused}`}
            className={`k-hero-progress-bar${paused ? " is-paused" : ""}`}
          />
        </div>
      </section>

      <section className="container py-5">
        <div className="row g-4 align-items-stretch">
          <div className="col-lg-7">
            <div className="k-panel h-100">
              <h2 className="k-display">
                <span className="k-rule">วิสัยทัศน์</span>
              </h2>
              <p className="mb-0 fs-5">
                เป็นสถาบันฝึกอบรมที่ได้มาตรฐาน ครบวงจร มุ่งเน้นด้านนวัตกรรม
                และสามารถตอบสนองความต้องการทางด้านฝึกอบรม
              </p>
            </div>
          </div>
          <div className="col-lg-5">
            <div className="k-panel k-panel-navy h-100">
              <h2 className="k-display text-white">
                <span className="k-rule-light">พันธกิจ</span>
              </h2>
              <ol className="k-mission mb-3">
                <li>สร้างสรรค์ผลิตภัณฑ์ที่มีคุณภาพ</li>
                <li>สร้างความพึงพอใจและสร้างความผูกพันแก่ลูกค้า</li>
                <li>สร้างความผูกพันแก่บุคลากร โดยพัฒนาศักยภาพและคุณภาพชีวิตที่ดี</li>
              </ol>
              <Link to="/profile" className="btn btn-light">
                อ่านโปรไฟล์
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="k-section-soft py-5">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
            <h2 className="k-display mb-0">
              <span className="k-rule">Courses</span>
            </h2>
            <Link to="/$collection" params={{ collection: "courses" }} className="btn btn-k-cta">
              View All Courses
            </Link>
          </div>
          <div className="row g-4">
            {courses.slice(0, 3).map((course) => {
              const image = mediaOf(catalog, course.featuredImageId);
              return (
                <div className="col-md-4" key={course.id}>
                  <article className="k-card-course h-100">
                    <Link to="/$collection/$slug" params={{ collection: "courses", slug: course.slug }}>
                      {image ? <img src={image.url} alt="" className="k-card-course-img" /> : null}
                    </Link>
                    <div className="p-3">
                      <Link
                        to="/$collection/$slug"
                        params={{ collection: "courses", slug: course.slug }}
                        className="k-card-course-title"
                      >
                        {course.title}
                      </Link>
                      <p className="k-card-course-excerpt mb-0">{course.excerpt}</p>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {articles.length > 0 ? (
        <section className="container py-5">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
            <h2 className="k-display mb-0">
              <span className="k-rule">บทความล่าสุด</span>
            </h2>
            <Link to="/$collection" params={{ collection: "articles" }} className="btn btn-k-navy">
              ดูทั้งหมด
            </Link>
          </div>
          <div className="row g-4">
            {articles.map((article) => {
              const image = mediaOf(catalog, article.featuredImageId);
              return (
                <div className="col-md-4" key={article.id}>
                  <article className="k-card-article h-100">
                    <Link to="/$collection/$slug" params={{ collection: "articles", slug: article.slug }}>
                      {image ? <img src={image.url} alt="" className="k-card-article-img" /> : null}
                    </Link>
                    <div className="pt-3">
                      <Link
                        to="/$collection/$slug"
                        params={{ collection: "articles", slug: article.slug }}
                        className="k-card-article-title"
                      >
                        {article.title}
                      </Link>
                      <p className="text-secondary small mb-0 mt-2">{article.excerpt}</p>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="container pb-5">
        <h2 className="k-display text-center">
          <span className="k-rule">BOOK</span>
        </h2>
        <div className="row g-3 mt-1">
          {books.map((book) => {
            const image = mediaOf(catalog, book.featuredImageId);
            return (
              <div className="col-6 col-md-3 k-book text-center" key={book.id}>
                <Link to="/$collection/$slug" params={{ collection: "books", slug: book.slug }}>
                  {image ? <img src={image.url} alt={book.title} /> : null}
                </Link>
              </div>
            );
          })}
        </div>
        <div className="text-center mt-3">
          <Link to="/$collection" params={{ collection: "books" }} className="btn btn-k-cta btn-lg">
            View all books
          </Link>
        </div>
      </section>
    </SiteChrome>
  );
}
