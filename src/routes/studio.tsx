/**
 * Strapi-compatible Content Manager.
 * Modes: Content editor | Settings — both persist to the server database.
 */
import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { SiteChrome } from "@/components/SiteChrome";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SettingsPanel } from "@/components/SettingsPanel";
import { sanitizeHtml } from "@/lib/content/sanitize";
import { AUTHOR } from "@/lib/content/seed";
import { fileToDataUrl, nextId } from "@/lib/content/store";
import { COLLECTIONS, type Collection, type Entry, type MediaFile, type SiteSettings } from "@/lib/content/types";
import { useCatalog } from "@/lib/content/use-catalog";
import { useSettings } from "@/lib/content/use-settings";

export const Route = createFileRoute("/studio")({ component: StudioPage });

type PickerMode = "featured" | "insert" | null;
type StudioTab = "content" | "settings";

function StudioPage() {
  const { catalog, replace, reset, error: catalogError } = useCatalog();
  const [saveNote, setSaveNote] = useState<string | null>(null);
  const { settings, save: saveSettings, reset: resetSettings } = useSettings();
  const [tab, setTab] = useState<StudioTab>("content");
  const [collection, setCollection] = useState<Collection>("articles");
  const [selectedId, setSelectedId] = useState<number | null>(
    catalog.entries.find((e) => e.category === "articles")?.id ?? null,
  );
  const [picker, setPicker] = useState<PickerMode>(null);
  const [draftSettings, setDraftSettings] = useState<SiteSettings | null>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const list = catalog.entries.filter((entry) => entry.category === collection);
  const current = catalog.entries.find((entry) => entry.id === selectedId) ?? null;
  const form = draftSettings ?? settings;

  async function commit(nextEntries: Entry[], nextMedia = catalog.media) {
    try {
      await replace({ entries: nextEntries, media: nextMedia });
      setSaveNote("บันทึกลงฐานข้อมูลแล้ว");
      window.setTimeout(() => setSaveNote(null), 2500);
    } catch {
      setSaveNote("บันทึกไม่สำเร็จ — ลองอีกครั้ง");
    }
  }

  function update(patch: Partial<Entry>) {
    if (!current) return;
    void commit(catalog.entries.map((entry) => (entry.id === current.id ? { ...entry, ...patch } : entry)));
  }

  function createEntry() {
    const id = nextId(catalog.entries);
    const created: Entry = {
      id,
      documentId: `post-${id}`,
      wpId: 8000 + id,
      title: "เรื่องใหม่",
      slug: `draft-${id}`,
      excerpt: "",
      content: "<p></p>",
      featuredImageId: null,
      category: collection,
      author: settings.name || AUTHOR.name,
      publishedAt: new Date().toISOString(),
    };
    void commit([created, ...catalog.entries]);
    setSelectedId(id);
  }

  function removeEntry() {
    if (!current) return;
    void commit(catalog.entries.filter((entry) => entry.id !== current.id));
    setSelectedId(null);
  }

  async function onUpload(file: File | null) {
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
    void commit(catalog.entries, [added, ...catalog.media]);
  }

  function chooseMedia(file: MediaFile) {
    if (!current) return;
    if (picker === "featured") {
      update({ featuredImageId: file.id });
    } else if (picker === "insert") {
      const html = `<figure class="content-figure"><img src="${file.url}" alt="${file.alternativeText}" data-media-id="${file.id}" class="img-fluid" /><figcaption>${file.alternativeText}</figcaption></figure>`;
      const area = bodyRef.current;
      const content = current.content;
      if (!area) update({ content: `${content}\n${html}` });
      else {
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
    update({
      content: current.content.slice(0, start) + before + selected + after + current.content.slice(end),
    });
  }

  return (
    <SiteChrome active="studio">
      <div className="container-fluid py-3 k-studio">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Studio" }]} />

        <div className="k-editor-banner" role="status">
          <div>
            <span className="k-editor-banner-badge">
              <i className="bi bi-pencil-square" /> Editor mode
            </span>
            <p className="mt-2">
              คุณกำลังอยู่ในโหมด Content Manager — การบันทึกเขียนลงฐานข้อมูลจริง (Postgres / PGLite) ไม่ใช่แค่ localStorage
            </p>
          </div>
          <div className="d-flex gap-2 flex-wrap">
            <button type="button" className={`btn btn-sm ${tab === "content" ? "btn-light" : "btn-outline-light"}`} onClick={() => setTab("content")}>
              Content
            </button>
            <button
              type="button"
              className={`btn btn-sm ${tab === "settings" ? "btn-light" : "btn-outline-light"}`}
              onClick={() => {
                setTab("settings");
                setDraftSettings({ ...settings });
              }}
            >
              Settings
            </button>
          </div>
        </div>

        {(saveNote || catalogError) ? (
          <div className={`alert ${catalogError && !saveNote ? "alert-warning" : "alert-success"} py-2`} role="status">
            {saveNote || `โหลดคลัง: ${catalogError}`}
          </div>
        ) : null}

        <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
          <div>
            <h1 className="h3 mb-1">Strapi Content Manager</h1>
            <p className="mb-0 text-secondary">
              {tab === "content"
                ? "featuredImage คนละช่องกับรูปใน content — บันทึกผ่าน /api/catalog ลง DB"
                : "ตั้งค่าฟิลด์คงที่ — บันทึกผ่าน /api/settings ลง DB"}
            </p>
          </div>
          <div className="d-flex gap-2">
            {tab === "content" ? (
              <button className="btn btn-outline-danger btn-sm" type="button" onClick={() => void reset()}>
                คืนคลังต้นฉบับ
              </button>
            ) : (
              <button
                className="btn btn-outline-danger btn-sm"
                type="button"
                onClick={() => {
                  void resetSettings();
                  setDraftSettings(null);
                }}
              >
                คืนค่า Settings
              </button>
            )}
          </div>
        </div>

        {tab === "settings" ? (
          <SettingsPanel
            form={form}
            patch={(partial) => setDraftSettings({ ...form, ...partial })}
            onSave={async () => {
              try {
                await saveSettings(form);
                setDraftSettings(null);
                setSaveNote("Settings บันทึกลงฐานข้อมูลแล้ว");
                window.setTimeout(() => setSaveNote(null), 2500);
              } catch {
                setSaveNote("บันทึก Settings ไม่สำเร็จ");
              }
            }}
            dirty={draftSettings != null}
          />
        ) : (
          <>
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
                      <input className="form-control mb-2" value={current.title} onChange={(e) => update({ title: e.target.value })} />
                      <label className="form-label">Slug</label>
                      <input className="form-control mb-2" value={current.slug} onChange={(e) => update({ slug: e.target.value })} />
                      <label className="form-label">คำโปรย</label>
                      <textarea className="form-control mb-2" rows={2} value={current.excerpt} onChange={(e) => update({ excerpt: e.target.value })} />
                      <div className="btn-group mb-2">
                        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => wrap("<strong>", "</strong>")}>
                          Bold
                        </button>
                        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => wrap("<em>", "</em>")}>
                          Italic
                        </button>
                        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setPicker("insert")}>
                          แทรกรูป
                        </button>
                      </div>
                      <label className="form-label">เนื้อหา HTML</label>
                      <textarea
                        ref={bodyRef}
                        className="form-control font-monospace"
                        rows={12}
                        value={current.content}
                        onChange={(e) => update({ content: e.target.value })}
                      />
                      <button type="button" className="btn btn-outline-danger btn-sm mt-2" onClick={removeEntry}>
                        ลบเรื่องนี้
                      </button>
                    </div>
                    <div className="col-md-4">
                      <p className="form-label">รูปภาพเด่น (featuredImage)</p>
                      {current.featuredImageId != null ? (
                        <img
                          src={catalog.media.find((m) => m.id === current.featuredImageId)?.url}
                          alt=""
                          className="img-fluid mb-2 rounded border"
                        />
                      ) : (
                        <div className="border rounded mb-2 p-4 text-center text-secondary">ยังไม่มีรูปเด่น</div>
                      )}
                      <button type="button" className="btn btn-k-navy btn-sm w-100 mb-2" onClick={() => setPicker("featured")}>
                        เลือกรูปเด่น
                      </button>
                      <label className="form-label">อัปโหลดสื่อ</label>
                      <input
                        type="file"
                        accept="image/*"
                        className="form-control form-control-sm mb-3"
                        onChange={(e) => void onUpload(e.target.files?.[0] ?? null)}
                      />
                      <p className="form-label">ตัวอย่าง</p>
                      <div className="border p-3 k-prose bg-white" dangerouslySetInnerHTML={{ __html: sanitizeHtml(current.content) }} />
                    </div>
                  </div>
                ) : (
                  <p>เลือกเรื่อง หรือสร้างเรื่องใหม่</p>
                )}
              </div>
            </div>
          </>
        )}

        {picker ? (
          <div className="position-fixed top-0 start-0 w-100 h-100" style={{ background: "rgba(0,0,0,.45)", zIndex: 1050 }}>
            <div className="bg-white container my-4 p-3" style={{ maxHeight: "88vh", overflow: "auto" }}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h2 className="h5 mb-0">{picker === "featured" ? "ตั้งเป็นรูปภาพเด่น" : "แทรกรูปในเนื้อหา"}</h2>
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
