import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { SiteChrome } from "@/components/SiteChrome";
import { sanitizeHtml } from "@/lib/content/sanitize";
import { toStrapiEntry, toWordPressPost } from "@/lib/content/present";
import { AUTHOR } from "@/lib/content/seed";
import { fileToDataUrl, nextId } from "@/lib/content/store";
import { COLLECTIONS, isCollection, type Collection, type Entry, type MediaFile } from "@/lib/content/types";
import { useCatalog } from "@/lib/content/use-catalog";

export const Route = createFileRoute("/studio")({ component: StudioPage });

type PickerMode = "featured" | "insert" | null;

function StudioPage() {
  const { catalog, replace, reset } = useCatalog();
  const [collection, setCollection] = useState<Collection>("articles");
  const [selectedId, setSelectedId] = useState<number | null>(catalog.entries.find((e) => e.category === "articles")?.id ?? null);
  const [picker, setPicker] = useState<PickerMode>(null);
  const [showJson, setShowJson] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const list = catalog.entries.filter((entry) => entry.category === collection);
  const current = catalog.entries.find((entry) => entry.id === selectedId) ?? null;

  const mirror = useMemo(() => {
    if (!current) return null;
    return {
      strapi: toStrapiEntry(current, catalog.media),
      wordpress: toWordPressPost(current, catalog.media),
    };
  }, [current, catalog.media]);

  function commit(nextEntries: Entry[], nextMedia = catalog.media) {
    replace({ entries: nextEntries, media: nextMedia });
  }

  function update(patch: Partial<Entry>) {
    if (!current) return;
    commit(catalog.entries.map((entry) => (entry.id === current.id ? { ...entry, ...patch } : entry)));
  }

  function createEntry() {
    const id = nextId(catalog.entries);
    const slug = `draft-${id}`;
    const created: Entry = {
      id,
      documentId: `post-${id}`,
      wpId: 8000 + id,
      title: "เรื่องใหม่",
      slug,
      excerpt: "",
      content: "<p></p>",
      featuredImageId: null,
      category: collection,
      author: AUTHOR.name,
      publishedAt: new Date().toISOString(),
    };
    commit([created, ...catalog.entries]);
    setSelectedId(id);
  }

  function removeEntry() {
    if (!current) return;
    commit(catalog.entries.filter((entry) => entry.id !== current.id));
    setSelectedId(null);
  }

  async function onUpload(file: File | undefined) {
    if (!file) return;
    const url = await fileToDataUrl(file);
    const id = nextId(catalog.media);
    const added: MediaFile = {
      id,
      documentId: `media-${id}`,
      wpId: 9000 + id,
      name: file.name.replace(/\.\w+$/, ".jpg"),
      alternativeText: file.name.replace(/\.\w+$/, ""),
      url,
      mime: "image/jpeg",
      width: 0,
      height: 0,
    };
    commit(catalog.entries, [added, ...catalog.media]);
  }

  function chooseMedia(file: MediaFile) {
    if (!current) return;
    if (picker === "featured") {
      update({ featuredImageId: file.id });
    } else if (picker === "insert") {
      const html = `<figure class="content-figure"><img src="${file.url}" alt="${file.alternativeText}" data-media-id="${file.id}" class="img-fluid wp-image-${file.wpId}" /><figcaption>${file.alternativeText}</figcaption></figure>`;
      const area = bodyRef.current;
      const content = current.content;
      if (!area) {
        update({ content: `${content}\n${html}` });
      } else {
        const start = area.selectionStart ?? content.length;
        const end = area.selectionEnd ?? start;
        update({ content: content.slice(0, start) + html + content.slice(end) });
      }
    }
    setPicker(null);
  }

  function wrap(before: string, after: string) {
    if (!current || !bodyRef.current) return;
    const area = bodyRef.current;
    const start = area.selectionStart ?? 0;
    const end = area.selectionEnd ?? start;
    const selected = current.content.slice(start, end) || "ข้อความ";
    const content = current.content.slice(0, start) + before + selected + after + current.content.slice(end);
    update({ content });
  }

  return (
    <SiteChrome active="studio">
      <div className="container-fluid py-3 k-studio">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
          <div>
            <h1 className="h3 mb-1">Strapi Content Manager</h1>
            <p className="mb-0 text-secondary">
              รูปภาพเด่นคือฟิลด์ <code>featuredImage</code> (WordPress <code>featured_media</code>) คนละช่องกับรูปที่แทรกใน <code>content</code>
            </p>
          </div>
          <div className="d-flex gap-2">
            <a className="btn btn-outline-secondary btn-sm" href="/api/strapi/articles" target="_blank" rel="noreferrer">
              เปิด REST
            </a>
            <button className="btn btn-outline-danger btn-sm" type="button" onClick={reset}>
              คืนคลังต้นฉบับ
            </button>
          </div>
        </div>

        <ul className="nav nav-tabs">
          {(Object.keys(COLLECTIONS) as Collection[]).map((key) => (
            <li className="nav-item" key={key}>
              <button
                type="button"
                className={`nav-link${collection === key ? " active" : ""}`}
                onClick={() => {
                  setCollection(key);
                  setSelectedId(catalog.entries.find((entry) => entry.category === key)?.id ?? null);
                }}
              >
                {COLLECTIONS[key].label}
              </button>
            </li>
          ))}
        </ul>

        <div className="row g-3 mt-1">
          <div className="col-lg-3">
            <button className="btn btn-k-navy w-100 mb-2" type="button" onClick={createEntry}>
              + สร้าง{COLLECTIONS[collection].label}
            </button>
            <div className="list-group">
              {list.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className={`list-group-item list-group-item-action${entry.id === current?.id ? " active" : ""}`}
                  onClick={() => setSelectedId(entry.id)}
                >
                  {entry.title}
                </button>
              ))}
            </div>
          </div>

          <div className="col-lg-9">
            {current ? (
              <div className="row g-3">
                <div className="col-md-8">
                  <label className="form-label">ชื่อเรื่อง</label>
                  <input className="form-control mb-2" value={current.title} onChange={(event) => update({ title: event.target.value })} />
                  <label className="form-label">Slug</label>
                  <input className="form-control mb-2" value={current.slug} onChange={(event) => update({ slug: event.target.value })} />
                  <label className="form-label">คำเกริ่น</label>
                  <textarea className="form-control mb-2" rows={2} value={current.excerpt} onChange={(event) => update({ excerpt: event.target.value })} />
                  <div className="d-flex flex-wrap gap-2 mb-2">
                    <button className="btn btn-outline-secondary btn-sm" type="button" onClick={() => wrap("<p>", "</p>")}>
                      ย่อหน้า
                    </button>
                    <button className="btn btn-outline-secondary btn-sm" type="button" onClick={() => wrap("<h2>", "</h2>")}>
                      หัวข้อ
                    </button>
                    <button className="btn btn-outline-secondary btn-sm" type="button" onClick={() => wrap("<strong>", "</strong>")}>
                      ตัวหนา
                    </button>
                    <button className="btn btn-k-cta btn-sm" type="button" onClick={() => setPicker("insert")}>
                      แทรกรูปในเนื้อหา
                    </button>
                  </div>
                  <textarea
                    ref={bodyRef}
                    className="form-control"
                    rows={12}
                    value={current.content}
                    onChange={(event) => update({ content: event.target.value })}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">หมวด — เทียบ category ของ WordPress</label>
                  <select
                    className="form-select mb-3"
                    value={current.category}
                    onChange={(event) => {
                      const value = event.target.value;
                      if (!isCollection(value)) return;
                      update({ category: value });
                      setCollection(value);
                    }}
                  >
                    {(Object.keys(COLLECTIONS) as Collection[]).map((key) => (
                      <option key={key} value={key}>
                        {COLLECTIONS[key].label}
                      </option>
                    ))}
                  </select>
                  <p className="form-label mb-1">รูปภาพเด่น</p>
                  {catalog.media.find((file) => file.id === current.featuredImageId) ? (
                    <img
                      alt=""
                      className="img-fluid border mb-2"
                      src={catalog.media.find((file) => file.id === current.featuredImageId)?.url}
                    />
                  ) : (
                    <p className="text-secondary">ยังไม่ได้ตั้งรูปเด่น</p>
                  )}
                  <button className="btn btn-outline-primary btn-sm w-100 mb-2" type="button" onClick={() => setPicker("featured")}>
                    เลือกรูปเด่นจากคลัง
                  </button>
                  <label className="btn btn-outline-secondary btn-sm w-100">
                    อัปโหลดเข้าคลังสื่อ
                    <input
                      className="d-none"
                      type="file"
                      accept="image/*"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        void onUpload(file);
                        event.target.value = "";
                      }}
                    />
                  </label>
                  <button className="btn btn-outline-danger btn-sm w-100 mt-3" type="button" onClick={removeEntry}>
                    ลบรายการ
                  </button>
                  <button className="btn btn-link btn-sm px-0" type="button" onClick={() => setShowJson((value) => !value)}>
                    {showJson ? "ซ่อน" : "ดู"} JSON ที่ Strapi / WordPress ใช้
                  </button>
                </div>
                <div className="col-12">
                  <p className="form-label">ตัวอย่างเนื้อหา</p>
                  <div className="border p-3 k-prose bg-white" dangerouslySetInnerHTML={{ __html: sanitizeHtml(current.content) }} />
                </div>
                {showJson && mirror ? (
                  <div className="col-12">
                    <div className="row g-2">
                      <div className="col-md-6">
                        <p className="mb-1">Strapi <code>populate=featuredImage</code></p>
                        <pre className="bg-dark text-white p-2 small" style={{ maxHeight: 280, overflow: "auto" }}>
                          {JSON.stringify(mirror.strapi, null, 2)}
                        </pre>
                      </div>
                      <div className="col-md-6">
                        <p className="mb-1">WordPress <code>featured_media</code> + <code>content.rendered</code></p>
                        <pre className="bg-dark text-white p-2 small" style={{ maxHeight: 280, overflow: "auto" }}>
                          {JSON.stringify(mirror.wordpress, null, 2)}
                        </pre>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <p>เลือกเรื่อง หรือสร้างเรื่องใหม่</p>
            )}
          </div>
        </div>

        {picker ? (
          <div className="position-fixed top-0 start-0 w-100 h-100" style={{ background: "rgba(0,0,0,.45)", zIndex: 40 }}>
            <div className="bg-white container my-4 p-3" style={{ maxHeight: "88vh", overflow: "auto" }}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h2 className="h5 mb-0">{picker === "featured" ? "ตั้งเป็นรูปภาพเด่น" : "แทรกรูปนี้ในเนื้อหา"}</h2>
                <button className="btn btn-sm btn-outline-secondary" type="button" onClick={() => setPicker(null)}>
                  ปิด
                </button>
              </div>
              <div className="row g-2">
                {catalog.media.map((file) => (
                  <div className="col-4 col-md-2" key={file.id}>
                    <button className="k-media-pick" type="button" onClick={() => chooseMedia(file)}>
                      <img src={file.url} alt={file.alternativeText} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </SiteChrome>
  );
}
