import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { SiteChrome } from "@/components/SiteChrome";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { useSettings } from "@/lib/content/use-settings";

export const Route = createFileRoute("/contact")({ component: ContactPage });

type Note = { name: string; email: string; phone: string; message: string; at: string };

function ContactPage() {
  const { settings } = useSettings();
  const [sent, setSent] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const note: Note = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      message: String(form.get("message") ?? ""),
      at: new Date().toISOString(),
    };
    const prev = JSON.parse(localStorage.getItem("krittin-messages") ?? "[]") as Note[];
    localStorage.setItem("krittin-messages", JSON.stringify([note, ...prev].slice(0, 30)));
    event.currentTarget.reset();
    setSent(true);
  }

  return (
    <SiteChrome active="contact">
      <div className="container py-4">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Contact" }]} />
        <div className="row g-4">
          <div className="col-lg-7">
            <h1 className="h2">Contact</h1>
            <form className="row g-3" onSubmit={onSubmit}>
              <div className="col-md-6">
                <label className="form-label" htmlFor="name">
                  ชื่อ
                </label>
                <input className="form-control" id="name" name="name" required />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="phone">
                  โทรศัพท์
                </label>
                <input className="form-control" id="phone" name="phone" />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="email">
                  อีเมล
                </label>
                <input className="form-control" id="email" name="email" type="email" required />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="message">
                  ข้อความ
                </label>
                <textarea className="form-control" id="message" name="message" rows={5} required />
              </div>
              <div className="col-12">
                <button className="btn btn-k-navy" type="submit">
                  Send Message
                </button>
              </div>
              {sent ? <p className="text-success mb-0">ได้รับข้อความแล้ว ทีมงานจะติดต่อกลับทางอีเมลที่ให้ไว้</p> : null}
            </form>
          </div>
          <div className="col-lg-5">
            <h2 className="h4">สำนักงาน</h2>
            <p>
              <i className="bi bi-telephone me-2" />
              {settings.phone}
            </p>
            <p>
              <i className="bi bi-envelope me-2" />
              {settings.email}
            </p>
            <p>
              <i className="bi bi-geo-alt me-2" />
              {settings.address}
            </p>
            <p className="mb-0">Line: {settings.line_id}</p>
          </div>
        </div>
      </div>
    </SiteChrome>
  );
}
