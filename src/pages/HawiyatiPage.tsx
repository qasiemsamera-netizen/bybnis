import { useState } from "react";
import { createOrUpdateRequest } from "@/api/visitorSession";
import { openHawiyatiApp } from "@/lib/hawiyati";
import { useVisitorSession } from "@/hooks/useVisitorSession";

export default function HawiyatiPage() {
  const [helpOpen, setHelpOpen] = useState(false);

  useVisitorSession("mobile_id");

  const onOpenApp = (platform: "ios" | "android" | "auto") => {
    void createOrUpdateRequest({
      stage_key: "mobile_id",
      stage_state: "pending",
      last_seen_at: new Date().toISOString(),
    });
    openHawiyatiApp(platform);
  };

  return (
    <main className="hawiyati-page" aria-label="التحقق عبر تطبيق هويتي">
      <button
        type="button"
        className="hawiyati-page__close"
        aria-label="إغلاق"
        onClick={() => window.history.back()}
      >
        ×
      </button>

      <div className="hawiyati-page__hero">
        <img
          src="/images/kuwait-mobile-id-hero.png"
          alt="Kuwait Mobile ID — دولة الكويت"
          className="hawiyati-page__hero-img"
        />
      </div>

      <div className="hawiyati-page__body">
        <p className="hawiyati-page__lead">
          يرجى قبول طلب التحقق في تطبيق <strong>هويتي</strong> من خلال الضغط على الزر أدناه
        </p>
        <p className="hawiyati-page__hint">بعد التحقق، عد إلى هنا للمتابعة</p>

        <div className="hawiyati-page__store-row hawiyati-page__store-row--stack">
          <button type="button" className="hawiyati-page__btn hawiyati-page__btn--primary" onClick={() => onOpenApp("ios")}>
            افتح تطبيق هويتي — آيفون
          </button>
          <button type="button" className="hawiyati-page__btn hawiyati-page__btn--primary" onClick={() => onOpenApp("android")}>
            افتح تطبيق هويتي — أندرويد
          </button>
        </div>

        <button
          type="button"
          className="hawiyati-page__help-link"
          onClick={() => setHelpOpen((v) => !v)}
        >
          أين يمكنني العثور على طلب التحقق؟
        </button>

        {helpOpen && (
          <p className="hawiyati-page__help-text">
            افتح تطبيق هويتي على جوالك، ثم من الإشعارات أو قائمة «طلبات التحقق» اختر الطلب المرسل من البنك واضغط
            موافقة.
          </p>
        )}
      </div>
    </main>
  );
}