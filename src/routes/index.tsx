import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteChrome } from "@/components/SiteChrome";
import { useCatalog } from "@/lib/content/use-catalog";
import { entriesIn, mediaOf } from "@/lib/content/store";

export const Route = createFileRoute("/")({ component: Home });

const SLIDES = [3, 4, 6];

function Home() {
  const { catalog } = useCatalog();
  const courses = entriesIn(catalog, "courses");
  const books = entriesIn(catalog, "books").slice(0, 4);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setSlide((value) => (value + 1) % SLIDES.length), 7000);
    return () => window.clearInterval(timer);
  }, []);

  const slideFile = mediaOf(catalog, SLIDES[slide] ?? null);

  return (
    <SiteChrome active="home">
      <section className="k-hero">
        <img src="/media/hero.png" alt="Krittin" />
      </section>

      <section className="container py-4">
        <h2 className="k-display">
          <span className="k-rule">วิสัยทัศน์</span>
        </h2>
        <p>
          <img src="/media/logo.png" alt="" width={96} height={96} className="float-end ms-3 mb-2" />
          เป็นสถาบันฝึกอบรมที่ได้มาตรฐาน ครบวงจร มุ่งเน้นด้านนวัตกรรม และสามารถตอบสนองความต้องการทางด้านฝึกอบรม
        </p>
        <h2 className="k-display mt-4">
          <span className="k-rule">พันธกิจ</span>
        </h2>
        <p className="mb-1">1. สร้างสรรค์ผลิตภัณฑ์ที่มีคุณภาพ</p>
        <p className="mb-1">2. สร้างความพึงพอใจและสร้างความผูกพันแก่ลูกค้า</p>
        <p>3. สร้างความผูกพันแก่บุคลากร โดยพัฒนาศักยภาพและคุณภาพชีวิตที่ดี</p>
        <Link to="/profile" className="btn btn-k-navy">
          อ่านต่อ…
        </Link>
      </section>

      <section className="container pb-4">
        <div className="row g-4">
          <div className="col-lg-6">
            <div className="k-slide border">
              {slideFile ? <img src={slideFile.url} alt={slideFile.alternativeText} /> : null}
            </div>
            <div className="d-flex gap-2 justify-content-center mt-2">
              {SLIDES.map((id, index) => (
                <button
                  key={id}
                  type="button"
                  aria-label={`สไลด์ ${index + 1}`}
                  className="btn btn-sm rounded-circle p-0"
                  style={{
                    width: 12,
                    height: 12,
                    background: index === slide ? "#990000" : "#c5c5c5",
                  }}
                  onClick={() => setSlide(index)}
                />
              ))}
            </div>
          </div>
          <div className="col-lg-6">
            <h2 className="k-display">
              <span className="k-rule">Courses</span>
            </h2>
            {courses.slice(0, 2).map((course) => {
              const image = mediaOf(catalog, course.featuredImageId);
              return (
                <div className="row g-0 k-course-row" key={course.id}>
                  <div className="col-4">
                    <Link to="/$collection/$slug" params={{ collection: "courses", slug: course.slug }}>
                      {image ? <img src={image.url} alt="" /> : null}
                    </Link>
                  </div>
                  <div className="col-8 ps-3">
                    <Link to="/$collection/$slug" params={{ collection: "courses", slug: course.slug }}>
                      {course.title}
                    </Link>
                    <p>{course.excerpt}</p>
                  </div>
                </div>
              );
            })}
            <Link to="/$collection" params={{ collection: "courses" }} className="btn btn-k-cta btn-lg mt-2">
              View All Courses
            </Link>
          </div>
        </div>
      </section>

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
