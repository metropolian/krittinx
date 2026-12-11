import type { SiteSettings } from "@/lib/content/types";

export function SettingsPanel({
  form,
  patch,
  onSave,
  dirty,
}: {
  form: SiteSettings;
  patch: (p: Partial<SiteSettings>) => void;
  onSave: () => void;
  dirty: boolean;
}) {
  return (
    <div className="card border-0 shadow-sm">
      <div className="card-body">
        <h2 className="h5 mb-3">Site Settings</h2>
        <p className="text-secondary small">
          ค่าเหล่านี้เป็น single fields ใช้ทั่วเว็บ (navbar, footer, contact) — ไม่ผูกกับโพสต์แต่ละชิ้น
        </p>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">title</label>
            <input className="form-control" value={form.title} onChange={(e) => patch({ title: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label">subtitle</label>
            <input className="form-control" value={form.subtitle} onChange={(e) => patch({ subtitle: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label">email</label>
            <input className="form-control" type="email" value={form.email} onChange={(e) => patch({ email: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label">tel (phone)</label>
            <input className="form-control" value={form.phone} onChange={(e) => patch({ phone: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="form-label">address</label>
            <textarea className="form-control" rows={2} value={form.address} onChange={(e) => patch({ address: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label">line_id</label>
            <input className="form-control" value={form.line_id} onChange={(e) => patch({ line_id: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label">facebook_url</label>
            <input className="form-control" value={form.facebook_url} onChange={(e) => patch({ facebook_url: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label">company_th</label>
            <input className="form-control" value={form.company_th} onChange={(e) => patch({ company_th: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label">company_en</label>
            <input className="form-control" value={form.company_en} onChange={(e) => patch({ company_en: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label">name (ผู้เขียน / ผู้ก่อตั้ง)</label>
            <input className="form-control" value={form.name} onChange={(e) => patch({ name: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label">role</label>
            <input className="form-control" value={form.role} onChange={(e) => patch({ role: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="form-label">socials (label + url ต่อบรรทัด: Label | https://...)</label>
            <textarea
              className="form-control font-monospace"
              rows={4}
              value={(form.socials ?? []).map((s) => `${s.label} | ${s.url}`).join("\n")}
              onChange={(e) => {
                const socials = e.target.value
                  .split("\n")
                  .map((line) => line.trim())
                  .filter(Boolean)
                  .map((line) => {
                    const [label, ...rest] = line.split("|");
                    return { label: (label ?? "").trim(), url: rest.join("|").trim() };
                  });
                patch({ socials });
              }}
            />
          </div>
        </div>
        <div className="mt-3 d-flex gap-2">
          <button type="button" className="btn btn-k-cta" onClick={onSave} disabled={!dirty}>
            บันทึก Settings
          </button>
          {dirty ? <span className="text-warning align-self-center small">มีการแก้ไขที่ยังไม่บันทึก</span> : null}
        </div>
      </div>
    </div>
  );
}
