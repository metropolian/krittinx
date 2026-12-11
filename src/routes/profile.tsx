import { createFileRoute } from "@tanstack/react-router";
import { SiteChrome } from "@/components/SiteChrome";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AUTHOR } from "@/lib/content/seed";

export const Route = createFileRoute("/profile")({ component: ProfilePage });

function ProfilePage() {
  return (
    <SiteChrome active="profile">
      <div className="container py-4 k-prose" style={{ maxWidth: 980 }}>
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Profile" }]} />
        <h1 className="h2">Profile</h1>
        <p>
          <img src="/media/logo.png" alt="" width={120} height={120} className="float-md-end ms-md-4 mb-3" />
          จากแนวคิดของ{AUTHOR.name} ที่เริ่มก่อตั้งบริษัทไอโอดี คอนเซาท์ติ้ง แอนด์ เทรนนิ่ง เมื่อวันที่ 1 กรกฎาคม 2555
          การตระหนักว่า “คน” คือจุดที่ทำให้องค์กรสำเร็จหรือไม่สำเร็จ คือเหตุผลของการตั้งสถาบัน
        </p>
        <p>
          ผู้ก่อตั้งให้บริการด้านการบริหารคน จัดฝึกอบรม สัมมนา และออกแบบหลักสูตรให้ผู้บริหารทั้งภาครัฐและเอกชน
          รวมถึงนิสิตนักศึกษาด้านการบริหารทรัพยากรมนุษย์ที่ใช้เป็นแนวทางค้นคว้า
        </p>
        <p>
          งาน In-house ช่วงแรกเน้นองค์กรที่เพิ่งตั้งตัวและยังมีงบไม่มาก แต่ให้ความสำคัญกับระบบคน เช่น
          การวางผังโครงสร้างองค์กร การบริหารอัตรากำลัง การสรรหาและคัดเลือก การพัฒนาและการฝึกอบรม การบริหารผลตอบแทน
          การประเมินผลงานและศักยภาพ และการวางแผนสืบทอดตำแหน่ง
        </p>
        <h2>การเรียนรู้ที่เอาไปใช้ได้</h2>
        <p>
          การเข้าสัมมนานอกจากองค์ความรู้จากวิทยากรแล้ว ยังได้การแลกเปลี่ยนสิ่งที่แต่ละองค์กรทำแล้วได้ผล
          ส่วนช่องว่างที่ยังขาด เติมได้จากเวิร์กช็อปในห้อง
        </p>
        <h2>พันธกิจ</h2>
        <ul>
          <li>สร้างสรรค์ผลิตภัณฑ์ที่มีคุณภาพ</li>
          <li>สร้างความพึงพอใจและสร้างความผูกพันแก่ลูกค้า</li>
          <li>สร้างความผูกพันแก่บุคลากร โดยพัฒนาศักยภาพและคุณภาพชีวิตที่ดี</li>
        </ul>
        <p>
          {AUTHOR.name} {AUTHOR.role} {AUTHOR.companyTh} วิทยากรและที่ปรึกษาภาครัฐและเอกชน ประสบการณ์ด้านการบริหารทรัพยากรมนุษย์และพัฒนาองค์กร
          เชี่ยวชาญ HR สมัยใหม่ วัฒนธรรมองค์กร และการทำ Competency Model · Line: {AUTHOR.line}
        </p>
      </div>
    </SiteChrome>
  );
}
