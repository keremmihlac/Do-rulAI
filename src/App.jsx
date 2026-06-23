import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  ChevronRight,
  ClipboardPaste,
  Download,
  FileSearch,
  Gauge,
  Globe2,
  GraduationCap,
  Info,
  Instagram,
  LayoutDashboard,
  Link2,
  Loader2,
  Menu,
  MessageSquareWarning,
  PlaySquare,
  Radio,
  SearchCheck,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Moon,
  Sun,
  TrendingUp,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import React from "react";
import { useEffect, useMemo, useState } from "react";

const navItems = [
  { id: "home", label: "Ana Sayfa" },
  { id: "analysis", label: "Analiz" },
  { id: "dashboard", label: "Panel" },
  { id: "learn", label: "Öğren" },
  { id: "how", label: "Nasıl Çalışır?" },
  { id: "about", label: "Hakkında" },
];

const examples = [
  "Uzmanlara göre sosyal medyada hızla yayılan bu haber, resmi kaynaklarca henüz doğrulanmadı ancak milyonlarca kişiyi ilgilendirdiği iddia ediliyor.",
  "Yeni araştırma, şehirlerde dijital medya okuryazarlığı eğitimlerinin yanlış bilgiye karşı daha dikkatli okuma alışkanlığı geliştirdiğini gösteriyor.",
  "Son dakika: Gizli belgelerin ortaya çıktığı ve tüm sistemi değiştirecek büyük kararların alındığı öne sürüldü.",
];

const urlExamples = [
  "https://www.bbc.com/turkce/articles/cx0000000000",
  "https://www.instagram.com/reel/C8Example/",
  "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "https://x.com/example/status/1800000000000000000",
];

const analysisSteps = [
  "İçerik alınıyor",
  "Kaynaklar inceleniyor",
  "Duygu analizi",
  "Manipülasyon analizi",
  "Güvenilirlik puanı hesaplanıyor",
];

const highlightedPhrases = [
  { phrase: "kesin olarak", tone: "red", note: "Kesin hüküm bildirir; kanıt ve kaynak kontrolü gerektirir." },
  { phrase: "herkes biliyor", tone: "red", note: "Genel kabul varmış gibi gösteren manipülatif bir kalıp olabilir." },
  { phrase: "gizlenen gerçek", tone: "red", note: "Komplo veya sansasyon hissi yaratabilir." },
  { phrase: "şok", tone: "red", note: "Duygusal tepkiyi artıran sansasyonel bir ifade." },
  { phrase: "uzmanlara göre", tone: "yellow", note: "Uzmanın adı, alanı ve kaynağı belirtilmeli." },
  { phrase: "iddia edildi", tone: "yellow", note: "Doğrulanmamış iddia sinyali taşır." },
  { phrase: "söylentilere göre", tone: "yellow", note: "Kaynağı belirsiz bilgi aktarımı olabilir." },
];

const learnCards = [
  {
    icon: Info,
    title: "Fake News Nedir?",
    text: "Yanlış veya yanıltıcı bilgilerin haber formatında sunulmasıdır. Amaç bazen tıklanma almak, bazen algı oluşturmak, bazen de kitleleri yönlendirmektir.",
  },
  {
    icon: PlaySquare,
    title: "Deepfake Nedir?",
    text: "Yapay zeka ile oluşturulan veya değiştirilen ses, görüntü ve videolardır. Gerçek gibi görünebilir ama doğrulama gerektirir.",
  },
  {
    icon: SearchCheck,
    title: "Kaynak Doğrulama Nasıl Yapılır?",
    text: "Haberde kaynak, tarih, kurum adı, uzman görüşü ve birincil bağlantılar kontrol edilmelidir.",
  },
  {
    icon: Globe2,
    title: "Tersine Görsel Arama",
    text: "Bir görselin daha önce nerede kullanıldığını bulmak için Google Lens veya benzeri araçlarla kontrol yapılabilir.",
  },
  {
    icon: ShieldCheck,
    title: "Güvenilir Haber Nasıl Anlaşılır?",
    text: "Güvenilir haberlerde açık kaynak, tarih, bağlam, uzman görüşü ve doğrulanabilir bilgi bulunur.",
  },
  {
    icon: MessageSquareWarning,
    title: "Manipülatif Dil Belirtileri",
    text: "“Şok”, “gizlenen gerçek”, “herkes bunu konuşuyor” gibi ifadeler dikkatli incelenmelidir.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const cardReveal = {
  hidden: { opacity: 0, y: 28, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1 },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const smoothTransition = { duration: 0.55, ease: [0.22, 1, 0.36, 1] };

const suspiciousWords = [
  "son dakika",
  "şok",
  "gizli",
  "kesin",
  "asla",
  "herkes",
  "milyonlar",
  "iddia",
  "ortaya çıktı",
  "paylaş",
  "kanıtlandı",
  "skandal",
];

function getScore(text) {
  const normalized = text.toLocaleLowerCase("tr-TR");
  const found = suspiciousWords.filter((word) => normalized.includes(word));
  const punctuationRisk = (text.match(/!|\?/g) || []).length;
  const sourceSignals = ["resmi", "rapor", "araştırma", "veri", "kurum", "uzman", "kaynak"].filter((word) =>
    normalized.includes(word),
  ).length;
  const claimSignals = ["iddia", "öne sür", "belirtildi", "açıklandı", "duyuruldu"].filter((word) =>
    normalized.includes(word),
  ).length;
  const lengthAdjustment = text.length < 180 ? 10 : text.length > 900 ? -4 : 0;
  const riskPenalty = found.length * 7 + punctuationRisk * 3 + claimSignals * 4 + lengthAdjustment;
  const sourceBonus = Math.min(sourceSignals * 5, 18);
  return Math.max(18, Math.min(94, 82 - riskPenalty + sourceBonus));
}

function getRisk(score) {
  return score >= 72 ? "Düşük" : score >= 48 ? "Orta" : "Yüksek";
}

function getTrustBadge(score) {
  if (score >= 72) {
    return { label: "Güvenilir", color: "green", className: "border-emerald-200 bg-emerald-50 text-emerald-700" };
  }

  if (score >= 48) {
    return { label: "Doğrulanmalı", color: "yellow", className: "border-amber-200 bg-amber-50 text-amber-700" };
  }

  return { label: "Yüksek Risk", color: "red", className: "border-rose-200 bg-rose-50 text-rose-700" };
}

function getResultTrustBadge(score) {
  if (score >= 70) {
    return { label: "Güvenilir", className: "border-emerald-200 bg-emerald-50 text-emerald-700" };
  }

  if (score >= 40) {
    return { label: "Doğrulanmalı", className: "border-amber-200 bg-amber-50 text-amber-700" };
  }

  return { label: "Yüksek Risk", className: "border-rose-200 bg-rose-50 text-rose-700" };
}

function getResultScoreBreakdown(result) {
  const sourceReliability = result.scores?.sourceReliability ?? result.sourceQuality ?? Math.max(18, Math.min(94, result.score + 6));
  const manipulationRisk = result.scores?.manipulationRisk ?? result.manipulationScore ?? Math.max(12, Math.min(92, 100 - result.score + 12));
  const sensationalLanguage = result.scores?.sensationalLanguage ?? Math.max(8, Math.min(90, manipulationRisk + (result.score < 50 ? 12 : -8)));
  const emotionalIntensity =
    result.scores?.emotionalIntensity ??
    (result.type === "url"
      ? Math.max(15, Math.min(88, manipulationRisk + 4))
      : Math.max(10, Math.min(84, 100 - result.score + 6)));
  const verificationNeed = result.scores?.verificationNeed ?? Math.max(10, Math.min(96, 100 - result.score + (sourceReliability < 50 ? 16 : 4)));

  return [
    { label: "Kaynak güvenilirliği", value: sourceReliability, tone: "emerald" },
    { label: "Manipülasyon riski", value: manipulationRisk, tone: "violet" },
    { label: "Sansasyonel dil", value: sensationalLanguage, tone: "rose" },
    { label: "Duygu yoğunluğu", value: emotionalIntensity, tone: "sky" },
    { label: "Doğrulama ihtiyacı", value: verificationNeed, tone: "amber" },
  ];
}

function getResultReasons(result) {
  if (result.whyReasons?.length) {
    return result.whyReasons;
  }

  const sourceScore = result.sourceQuality ?? Math.max(18, Math.min(94, result.score + 6));
  const manipulationScore = result.manipulationScore ?? Math.max(12, Math.min(92, 100 - result.score + 12));

  return [
    {
      label: "Kaynak kalitesi",
      text:
        sourceScore >= 70
          ? "Kaynak sinyalleri güçlü görünüyor; yine de tarih, yazar ve birincil bağlantılar kontrol edilmeli."
          : "Kaynak sinyalleri sınırlı. Haberin dayandığı belge, kurum veya orijinal açıklama netleştirilmeli.",
    },
    {
      label: "Manipülatif dil",
      text:
        manipulationScore >= 60
          ? "Metin veya bağlantı, okuru hızlı tepkiye yöneltebilecek manipülatif dil sinyalleri taşıyor."
          : "Manipülatif dil baskısı sınırlı; değerlendirme daha çok kaynak ve doğrulanabilirlik üzerinden yapılmalı.",
    },
    {
      label: "Kesin ifadeler",
      text:
        result.score < 55
          ? "Kesin hüküm veren kalıplar, kanıt düzeyi görülmeden güven hissi oluşturabilir."
          : "Kesin ifade riski düşük görünüyor; yine de iddia cümleleri bağımsız kaynaklarla karşılaştırılmalı.",
    },
    {
      label: "Sansasyonel ifadeler",
      text:
        manipulationScore >= 55
          ? "Dikkat çekici veya abartılı ifade olasılığı yüksek. Başlık ile içerik uyumu kontrol edilmeli."
          : "Sansasyonel dil sınırlı; bu sonuç güvenilirlik açısından olumlu bir sinyal.",
    },
    {
      label: "Uzman görüşü eksikliği",
      text:
        result.score < 70
          ? "İçerikte uzman adı, uzmanlık alanı veya doğrudan alıntı net değilse sonuç doğrulanmalı kabul edilir."
          : "Uzman veya kurum sinyali daha güçlü görünse de açıklamanın bağlamı ve tarihi incelenmeli.",
    },
    {
      label: "Doğrulanabilirlik",
      text:
        result.score >= 70
          ? "İddialar karşılaştırılabilir ve doğrulanabilir görünüyor; paylaşmadan önce son kaynak kontrolü yeterli olabilir."
          : "İddiaların doğrulanabilirliği sınırlı. En az iki bağımsız ve güvenilir kaynakla karşılaştırma önerilir.",
    },
  ];
}

function getFinalAdvice(result) {
  if (result.score >= 70) {
    return "Bu içerik düşük riskli görünse de paylaşmadan önce tarih, kaynak ve bağlam kontrolünü tamamlayın.";
  }

  if (result.score >= 40) {
    return "Bu sonucu paylaşmadan önce iddiaları bağımsız kaynaklarla karşılaştırın ve özellikle kaynak zincirini kontrol edin.";
  }

  return "Bu içerik yüksek riskli görünüyor. Doğrulanmış kaynak bulunmadan paylaşmamanız önerilir.";
}

function buildWhyReasons({ score, risk, hasSource = false, platform = "Metin", sentiment = "Nötr" }) {
  return [
    {
      label: "Kaynak kalitesi",
      text: hasSource
        ? "İçerikte kaynak sinyalleri bulunuyor; buna rağmen kaynağın birincil olup olmadığı ayrıca kontrol edilmeli."
        : "Açık kaynak, belge, kurum veya tarih sinyali sınırlı görünüyor. Bu durum güvenilirlik puanını düşürüyor.",
    },
    {
      label: "Kullanılan dil",
      text:
        score < 55
          ? "Dil daha yüksek duygu yoğunluğu ve hızlı tepki üretme eğilimi taşıyor."
          : "Dil görece dengeli; ancak iddia içeren bölümlerde bağlam kontrolü gerekir.",
    },
    {
      label: "Kesin ifadeler",
      text:
        risk === "Yüksek"
          ? "Kesin hüküm veren veya tartışmayı kapatan ifadeler tespit edilme olasılığı yüksek."
          : "Kesin ifade baskısı sınırlı; yine de karar vermeden önce kanıt düzeyi incelenmeli.",
    },
    {
      label: "Sansasyonel ifadeler",
      text:
        score < 60
          ? "Başlık veya içerik dikkat çekmek için abartılı kalıplara yaslanıyor olabilir."
          : "Sansasyonel dil baskın görünmüyor; bu olumlu bir sinyal.",
    },
    {
      label: "Uzman görüşü",
      text:
        platform === "Haber sitesi"
          ? "Haber formatı uzman görüşü veya kurum açıklaması sunmaya daha elverişli; alıntıların kimden geldiği kontrol edilmeli."
          : "Sosyal medya formatında uzman görüşü çoğu zaman bağlam dışı aktarılabilir; orijinal açıklamaya ulaşmak önemlidir.",
    },
    {
      label: "Doğrulanabilirlik",
      text: `${platform} içeriği ${sentiment.toLocaleLowerCase("tr-TR")} bir ton taşıyor. İddialar tarih, kaynak ve bağımsız yayınlarla karşılaştırılmalı.`,
    },
  ];
}

async function savePdfReport(result) {
  const date = new Date(result.createdAt || Date.now()).toLocaleString("tr-TR");
  const badge = getResultTrustBadge(result.score);
  const reasons = getResultReasons(result);
  const breakdown = getResultScoreBreakdown(result);
  const report = document.createElement("div");
  const pageWidthPx = 794;
  const pageHeightPx = 1123;
  const pagePaddingPx = 40;
  const contentHeightPx = pageHeightPx - pagePaddingPx * 2;

  report.style.cssText = `
    position: fixed;
    left: -10000px;
    top: 0;
    width: ${pageWidthPx}px;
    background: transparent;
    color: #0f172a;
    font-family: Arial, "Noto Sans", "Segoe UI", sans-serif;
    letter-spacing: 0;
    line-height: 1.45;
  `;

  report.innerHTML = `
    <style>
      .pdf-page {
        width: ${pageWidthPx}px;
        height: ${pageHeightPx}px;
        box-sizing: border-box;
        padding: ${pagePaddingPx}px;
        background: #f8fbff;
        overflow: hidden;
      }

      .pdf-page + .pdf-page {
        margin-top: 24px;
      }

      .pdf-content {
        width: 100%;
      }

      .no-break {
        break-inside: avoid;
        page-break-inside: avoid;
        page-break-before: auto;
        page-break-after: auto;
      }
    </style>
  `;

  const blocks = [
    `
    <div class="no-break" style="border-radius: 18px; background: #020617; color: white; padding: 30px; margin-bottom: 18px;">
      <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 16px;">
        <img src="/logo.png" alt="DoğrulAI logo" style="width: 52px; height: 52px; object-fit: contain;" />
        <div>
          <h2 style="margin: 0 0 5px; font-size: 24px; line-height: 1.1;">DoğrulAI</h2>
          <p style="margin: 0; color: #cbd5e1; font-size: 13px;">Yapay Zeka Destekli Medya Doğrulama Platformu</p>
        </div>
      </div>
      <div style="font-size: 13px; font-weight: 800; color: #7dd3fc; letter-spacing: 1.5px;">DOĞRULAI v2.0</div>
      <h1 style="margin: 8px 0 10px; font-size: 30px; line-height: 1.1;">DoğrulAI v2.0 Raporu</h1>
      <p style="margin: 0; color: #cbd5e1; font-size: 14px;">Yapay zeka destekli haber ve URL ön analiz raporu</p>
    </div>
    `,
    `
    <div class="no-break" style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 18px;">
      ${pdfInfoCard("Analiz tarihi", date)}
      ${pdfInfoCard("Analiz türü", result.type === "url" ? "URL Analizi" : "Metin Analizi")}
      ${pdfInfoCard("Güven rozeti", badge.label)}
    </div>
    `,
    `
    <div class="no-break" style="display: grid; grid-template-columns: 250px 1fr; gap: 16px; margin-bottom: 18px;">
      <div style="border-radius: 18px; background: #020617; color: white; padding: 24px;">
        <div style="font-size: 12px; font-weight: 800; color: #bae6fd; letter-spacing: 1.4px;">GÜVENİLİRLİK PUANI</div>
        <div style="margin-top: 14px; font-size: 54px; font-weight: 900; line-height: 1;">${result.score}<span style="font-size: 22px; color: #bae6fd;">%</span></div>
        <div style="height: 8px; border-radius: 999px; background: rgba(255,255,255,0.16); margin-top: 18px; overflow: hidden;">
          <div style="height: 8px; width: ${result.score}%; border-radius: 999px; background: #38bdf8;"></div>
        </div>
        <div style="display: inline-block; margin-top: 16px; border-radius: 12px; padding: 9px 12px; background: white; color: #0f172a; font-weight: 900;">Risk: ${pdfEscape(result.risk)}</div>
      </div>
      <div style="border: 1px solid #e2e8f0; border-radius: 18px; background: white; padding: 24px;">
        <div style="font-size: 12px; font-weight: 800; color: #64748b; letter-spacing: 1.4px;">AI AÇIKLAMASI</div>
        <p style="margin: 12px 0 0; font-size: 15px; color: #334155;">${pdfEscape(result.aiComment || result.summary || "")}</p>
      </div>
    </div>
    `,
    `
    <div class="no-break" style="border: 1px solid #e2e8f0; border-radius: 18px; background: white; padding: 24px; margin-bottom: 18px;">
      <h2 style="margin: 0 0 14px; font-size: 20px;">Analiz Skorları</h2>
      <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px;">
        ${breakdown.map((item) => pdfScoreCard(item.label, `${Math.round(item.value)}%`)).join("")}
      </div>
    </div>
    `,
    `
    <div class="no-break" style="border: 1px solid #e2e8f0; border-radius: 18px; background: white; padding: 24px; margin-bottom: 18px;">
      <h2 style="margin: 0 0 14px; font-size: 20px;">Neden Bu Sonuç?</h2>
      ${reasons.map((item) => pdfReasonBlock(item.label, item.text)).join("")}
    </div>
    `,
    `
    <div class="no-break" style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 18px;">
      <div style="border: 1px solid #e2e8f0; border-radius: 18px; background: white; padding: 22px;">
        <h2 style="margin: 0 0 12px; font-size: 18px;">Manipülasyon Analizi</h2>
        <p style="margin: 0; color: #475569; font-size: 14px;">${pdfEscape(result.manipulation || `Manipülasyon skoru: ${result.manipulationScore}%`)}</p>
      </div>
      <div style="border: 1px solid #e2e8f0; border-radius: 18px; background: white; padding: 22px;">
        <h2 style="margin: 0 0 12px; font-size: 18px;">Tavsiyeler</h2>
        <p style="margin: 0; color: #475569; font-size: 14px;">${pdfEscape(getFinalAdvice(result))}</p>
      </div>
    </div>
    `,
  ];

  document.body.appendChild(report);

  try {
    const pdf = new jsPDF("p", "mm", "a4");
    const createPage = () => {
      const page = document.createElement("div");
      page.className = "pdf-page";
      const content = document.createElement("div");
      content.className = "pdf-content";
      page.appendChild(content);
      report.appendChild(page);
      return { page, content };
    };

    let current = createPage();

    blocks.forEach((html) => {
      const block = document.createElement("div");
      block.className = "no-break";
      block.innerHTML = html;
      current.content.appendChild(block);

      if (current.content.scrollHeight > contentHeightPx && current.content.children.length > 1) {
        current.content.removeChild(block);
        current = createPage();
        current.content.appendChild(block);
      }
    });

    const pages = Array.from(report.querySelectorAll(".pdf-page"));

    for (const [index, page] of pages.entries()) {
      const canvas = await html2canvas(page, {
        backgroundColor: "#f8fbff",
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const imgData = canvas.toDataURL("image/png");

      if (index > 0) {
        pdf.addPage();
      }

      pdf.addImage(imgData, "PNG", 0, 0, 210, 297);
    }

    pdf.save(`dogrulaai-rapor-${Date.now()}.pdf`);
  } finally {
    report.remove();
  }
}

function pdfEscape(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function pdfInfoCard(label, value) {
  return `
    <div class="no-break" style="border: 1px solid #e2e8f0; border-radius: 16px; background: white; padding: 16px;">
      <div style="font-size: 11px; font-weight: 900; color: #64748b; letter-spacing: 1.1px;">${pdfEscape(label).toLocaleUpperCase("tr-TR")}</div>
      <div style="margin-top: 7px; font-size: 15px; font-weight: 900; color: #0f172a;">${pdfEscape(value)}</div>
    </div>
  `;
}

function pdfScoreCard(label, value) {
  return `
    <div class="no-break" style="border: 1px solid #e2e8f0; border-radius: 14px; background: #f8fafc; padding: 14px;">
      <div style="min-height: 36px; font-size: 12px; font-weight: 900; color: #475569;">${pdfEscape(label)}</div>
      <div style="margin-top: 10px; font-size: 24px; font-weight: 900; color: #0f172a;">${pdfEscape(value)}</div>
      <div style="height: 6px; border-radius: 999px; background: #e2e8f0; margin-top: 8px; overflow: hidden;">
        <div style="height: 6px; width: ${pdfEscape(value)}; background: linear-gradient(90deg, #38bdf8, #8b5cf6);"></div>
      </div>
    </div>
  `;
}

function pdfReasonBlock(label, text) {
  return `
    <div class="no-break" style="border: 1px solid #e2e8f0; border-radius: 14px; background: #f8fafc; padding: 14px; margin-top: 10px;">
      <div style="font-size: 14px; font-weight: 900; color: #0f172a;">${pdfEscape(label)}</div>
      <div style="margin-top: 6px; font-size: 13px; color: #475569;">${pdfEscape(text)}</div>
    </div>
  `;
}

function buildTextAnalysis(text) {
  const score = getScore(text);
  const normalized = text.toLocaleLowerCase("tr-TR");
  const found = suspiciousWords.filter((word) => normalized.includes(word)).slice(0, 5);
  const risk = getRisk(score);
  const hasSource = ["kaynak", "rapor", "resmi", "kurum", "araştırma", "uzman"].some((word) =>
    normalized.includes(word),
  );

  return {
    type: "text",
    originalText: text,
    score,
    risk,
    suspicious:
      found.length > 0
        ? found.map((word) => `"${word}" ifadesi haberin tonunu güçlendirmek için kullanılmış olabilir.`)
        : ["Metinde belirgin abartılı kalıp az görünüyor, yine de bağlam ve kaynak kontrolü yapılmalı."],
    manipulation:
      score < 50
        ? "Metin aciliyet, kesinlik veya duygusal tepki yaratma eğilimi taşıyor. Bu dil, okurun hızlı karar vermesine neden olabilir."
        : "Metnin dili görece dengeli; ancak iddia içeren cümlelerde kanıt ve bağlam ihtiyacı devam ediyor.",
    sourceWarning: hasSource
      ? "Metinde kaynak sinyalleri var. Bu kaynakların doğrudan bağlantı, tarih ve kurum bilgisiyle desteklenmesi gerekir."
      : "Metinde açık kaynak, tarih, kurum veya belge referansı zayıf. Haber paylaşılmadan önce güvenilir kaynaklarla karşılaştırılmalı.",
    claims: [
      "Haberde adı geçen kurum veya kişilerin gerçekten açıklama yapıp yapmadığı",
      "Verilen sayıların güncel ve güvenilir bir rapora dayanıp dayanmadığı",
      "Başlık ile haber içeriğinin aynı iddiayı destekleyip desteklemediği",
    ],
    summary:
      risk === "Yüksek"
        ? "Bu metin yüksek dikkat gerektiren bir ön analiz sonucu verdi. Haber, paylaşılmadan önce bağımsız kaynaklardan doğrulanmalı."
        : risk === "Orta"
          ? "Metin bazı doğrulama ihtiyacı taşıyor. Kaynak ve iddia kontrolü yapıldığında daha sağlıklı değerlendirilebilir."
          : "Metin düşük riskli görünüyor; yine de DoğrulAI sonucu kesin hüküm değil, medya okuryazarlığı için ön değerlendirmedir.",
    advice:
      "Haberi paylaşmadan önce en az iki güvenilir kaynakla karşılaştırın, tarihleri kontrol edin ve başlık yerine içeriğin tamamını okuyun.",
    aiComment:
      risk === "Yüksek"
        ? "Metin, kesinlik ve sansasyon sinyalleri nedeniyle yüksek dikkat gerektiriyor. İddialar birincil kaynaklarla doğrulanmadan paylaşılmamalı."
        : risk === "Orta"
          ? "Metin bazı kaynak ve bağlam kontrolleri tamamlandığında daha sağlıklı değerlendirilebilir. Özellikle iddia cümleleri izlenmeli."
          : "Metin dil ve kaynak sinyalleri açısından daha dengeli görünüyor; yine de sonuç kesin hüküm değil, ön değerlendirmedir.",
    whyReasons: buildWhyReasons({ score, risk, hasSource, platform: "Metin", sentiment: "Nötr" }),
  };
}

function validateAndDetectUrl(value) {
  let parsed;

  try {
    parsed = new URL(value.trim());
  } catch {
    return { ok: false, message: "Lütfen geçerli bir URL girin. Örnek: https://haber-sitesi.com/haber" };
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    return { ok: false, message: "URL http veya https ile başlamalı." };
  }

  const host = parsed.hostname.replace(/^www\./, "").toLocaleLowerCase("tr-TR");
  const path = parsed.pathname.toLocaleLowerCase("tr-TR");
  const full = `${host}${path}`;

  if (host.includes("instagram.com")) {
    if (path.includes("/reel/")) {
      return { ok: true, platform: "Instagram", contentType: "Reels", host, icon: Instagram };
    }
    if (path.includes("/p/") || path.includes("/tv/")) {
      return { ok: true, platform: "Instagram", contentType: "Post", host, icon: Instagram };
    }
    return { ok: false, message: "Instagram için post veya Reels bağlantısı girin." };
  }

  if (host.includes("youtube.com") || host.includes("youtu.be")) {
    if (path.includes("/shorts/")) {
      return { ok: true, platform: "YouTube", contentType: "Shorts videosu", host, icon: PlaySquare };
    }
    return { ok: true, platform: "YouTube", contentType: "Video", host, icon: PlaySquare };
  }

  if (host === "x.com" || host === "twitter.com" || host.endsWith(".x.com") || host.endsWith(".twitter.com")) {
    if (path.includes("/status/")) {
      return { ok: true, platform: "X", contentType: "Gönderi", host, icon: MessageSquareWarning };
    }
    return { ok: false, message: "X için bir gönderi bağlantısı girin. URL içinde /status/ bulunmalı." };
  }

  const unsupportedSocial = ["tiktok.com", "facebook.com", "linkedin.com", "threads.net"].some((domain) =>
    host.includes(domain),
  );

  if (unsupportedSocial) {
    return { ok: false, message: "Bu sosyal platform şu an desteklenmiyor. Haber, Instagram, YouTube veya X URL'si girin." };
  }

  const looksLikeNews =
    full.includes("haber") ||
    full.includes("news") ||
    full.includes("gundem") ||
    full.includes("son-dakika") ||
    path.split("/").filter(Boolean).length >= 2;

  if (looksLikeNews) {
    return { ok: true, platform: "Haber sitesi", contentType: "Haber makalesi", host, icon: Globe2 };
  }

  return { ok: true, platform: "Haber sitesi", contentType: "Web içeriği", host, icon: Globe2 };
}

function hashString(value) {
  return value.split("").reduce((total, char) => total + char.charCodeAt(0), 0);
}

function buildUrlAnalysis(url, meta) {
  const seed = hashString(url);
  const platformPenalty = {
    "Haber sitesi": 4,
    Instagram: 13,
    YouTube: 10,
    X: 18,
  }[meta.platform];
  const sourceBonus = meta.platform === "Haber sitesi" ? 12 : 3;
  const score = Math.max(24, Math.min(93, 84 - platformPenalty - (seed % 23) + sourceBonus));
  const manipulationScore = Math.max(10, Math.min(91, 100 - score + (seed % 18)));
  const sourceQuality = Math.max(18, Math.min(95, score + (meta.platform === "Haber sitesi" ? 8 : -10) - (seed % 12)));
  const sentimentOptions = ["Nötr ve bilgilendirici", "Duygusal yoğunluğu yüksek", "Kaygı uyandırıcı", "Tartışma odaklı"];
  const sentiment = sentimentOptions[seed % sentimentOptions.length];
  const risk = getRisk(score);

  return {
    type: "url",
    url,
    meta,
    score,
    risk,
    manipulationScore,
    sentiment,
    sourceQuality,
    aiComment:
      risk === "Yüksek"
        ? `${meta.platform} üzerinde yayılan bu içerik hızlı tepki üretmeye elverişli görünüyor. Kaynak zinciri ve iddia bağlamı mutlaka kontrol edilmeli.`
        : risk === "Orta"
          ? `İçerik bazı güvenilirlik sinyalleri taşısa da ${meta.contentType.toLocaleLowerCase("tr-TR")} formatı nedeniyle bağlam kaybı yaşanabilir.`
          : `Bağlantı genel olarak daha düşük riskli sinyaller veriyor; yine de platform içi yorumlar yerine birincil kaynaklar incelenmeli.`,
    advice:
      meta.platform === "Haber sitesi"
        ? "Haberde tarih, yazar, kaynak bağlantısı ve aynı iddianın farklı güvenilir yayınlarda yer alıp almadığını kontrol edin."
        : "Sosyal medya içeriğini paylaşmadan önce açıklama metnini, orijinal kaynağı, tarih bilgisini ve platform dışı doğrulama kaynaklarını karşılaştırın.",
    whyReasons: buildWhyReasons({
      score,
      risk,
      hasSource: meta.platform === "Haber sitesi",
      platform: meta.platform,
      sentiment,
    }),
  };
}

async function requestAiAnalysis(type, content) {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, content }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error || "AI analizi şu anda tamamlanamadı.");
  }

  return payload;
}

async function requestUploadAnalysis(endpoint, file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(endpoint, {
    method: "POST",
    body: formData,
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error || "Dosya analizi tamamlanamadı.");
  }

  return payload;
}

function normalizeApiAnalysis(apiResult, { type, content, meta }) {
  const why = apiResult.whyThisResult || {};
  const scores = apiResult.scores || {};
  const originalText =
    type === "text"
      ? content
      : type === "audio"
        ? apiResult.transcript || content
        : type === "file"
          ? apiResult.extractedSummary || content
          : undefined;

  return {
    type,
    originalText,
    url: type === "url" ? content : undefined,
    meta,
    score: clampScore(apiResult.score),
    risk: apiResult.riskLevel || getRisk(clampScore(apiResult.score)),
    trustBadge: apiResult.trustBadge,
    suspicious: Array.isArray(apiResult.suspiciousExpressions) ? apiResult.suspiciousExpressions : [],
    manipulation: apiResult.manipulativeLanguageAnalysis || "",
    sourceWarning: apiResult.sourceWarning || "",
    claims: Array.isArray(apiResult.claimsToVerify) ? apiResult.claimsToVerify : [],
    summary: apiResult.generalEvaluation || "",
    advice: apiResult.userAdvice || "",
    aiComment: apiResult.generalEvaluation || "",
    whyReasons: [
      { label: "Kaynak kalitesi", text: why.sourceQuality || "" },
      { label: "Manipülatif dil", text: why.manipulativeLanguage || "" },
      { label: "Kesin ifadeler", text: why.definitiveStatements || "" },
      { label: "Sansasyonel ifadeler", text: why.sensationalLanguage || "" },
      { label: "Uzman görüşü eksikliği", text: why.expertOpinion || "" },
      { label: "Doğrulanabilirlik", text: why.verifiability || "" },
    ].filter((item) => item.text),
    scores: {
      sourceReliability: clampScore(scores.sourceReliability),
      manipulationRisk: clampScore(scores.manipulationRisk),
      sensationalLanguage: clampScore(scores.sensationalLanguage),
      emotionalIntensity: clampScore(scores.emotionalIntensity),
      verificationNeed: clampScore(scores.verificationNeed),
    },
    manipulationScore: clampScore(scores.manipulationRisk),
    sourceQuality: clampScore(scores.sourceReliability),
    sentiment: `${clampScore(scores.emotionalIntensity)}% duygu yoğunluğu`,
    sourceStatus: apiResult.sourceStatus,
    sourceWarningNote: apiResult.sourceWarningNote,
    transcript: apiResult.transcript,
    fileName: apiResult.fileName,
    extractedSummary: apiResult.extractedSummary,
  };
}

function formatFileSize(size) {
  if (!size) return "0 KB";
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function clampScore(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return 0;
  }

  return Math.max(0, Math.min(100, Math.round(number)));
}

function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("dogrulai-theme") || "dark");
  const [activeMode, setActiveMode] = useState("text");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [audioFile, setAudioFile] = useState(null);
  const [documentFile, setDocumentFile] = useState(null);
  const [urlMeta, setUrlMeta] = useState(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [isTextAnalyzing, setIsTextAnalyzing] = useState(false);
  const [isUrlAnalyzing, setIsUrlAnalyzing] = useState(false);
  const [isAudioAnalyzing, setIsAudioAnalyzing] = useState(false);
  const [isFileAnalyzing, setIsFileAnalyzing] = useState(false);
  const [uploadSteps, setUploadSteps] = useState([]);
  const [activeStep, setActiveStep] = useState(-1);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [history, setHistory] = useState([]);
  const textLength = useMemo(() => text.trim().length, [text]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem("dogrulai-theme", theme);
  }, [theme]);

  useEffect(() => {
    const saved = localStorage.getItem("dogrulaai-history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch {
        setHistory([]);
      }
    }
  }, []);

  const saveHistory = (analysis, inputPreview) => {
    const entry = {
      id: crypto.randomUUID(),
      type: analysis.type,
      inputPreview,
      inputLabel: inputPreview,
      score: analysis.score,
      risk: analysis.risk,
      createdAt: analysis.createdAt,
      detail: analysis,
    };
    setHistory((items) => {
      const next = [entry, ...items].slice(0, 12);
      localStorage.setItem("dogrulaai-history", JSON.stringify(next));
      return next;
    });
  };

  const runTextAnalysis = async () => {
    if (!text.trim()) {
      setError("Lütfen analiz etmek için bir haber metni girin.");
      setResult(null);
      return;
    }

    setError("");
    setIsTextAnalyzing(true);
    let analysis;

    try {
      const apiResult = await requestAiAnalysis("text", text.trim());
      analysis = { ...normalizeApiAnalysis(apiResult, { type: "text", content: text.trim() }), createdAt: new Date().toISOString() };
    } catch (apiError) {
      setError(`${apiError.message} Simülasyon sonucu gösteriliyor.`);
      analysis = { ...buildTextAnalysis(text), createdAt: new Date().toISOString() };
    } finally {
      setIsTextAnalyzing(false);
    }

    setResult(analysis);
    saveHistory(analysis, text.trim().slice(0, 100) || "Metin analizi");
    setTimeout(() => scrollToSection("result"), 80);
  };

  const runUrlAnalysis = async () => {
    const detected = validateAndDetectUrl(url);
    if (!detected.ok) {
      setError(detected.message);
      setUrlMeta(null);
      setResult(null);
      return;
    }

    setError("");
    setUrlMeta(detected);
    setResult(null);
    setIsUrlAnalyzing(true);
    setCompletedSteps([]);
    setActiveStep(0);

    analysisSteps.forEach((_, index) => {
      window.setTimeout(() => {
        setCompletedSteps((steps) => [...new Set([...steps, index])]);
        setActiveStep(index + 1);
      }, 620 * (index + 1));
    });

    window.setTimeout(async () => {
      setActiveStep(-1);
      let analysis;

      try {
        const apiResult = await requestAiAnalysis("url", url.trim());
        analysis = { ...normalizeApiAnalysis(apiResult, { type: "url", content: url.trim(), meta: detected }), createdAt: new Date().toISOString() };
      } catch (apiError) {
        setError(`${apiError.message} Simülasyon sonucu gösteriliyor.`);
        analysis = { ...buildUrlAnalysis(url.trim(), detected), createdAt: new Date().toISOString() };
      } finally {
        setIsUrlAnalyzing(false);
      }

      setResult(analysis);
      saveHistory(analysis, url.trim());
      setTimeout(() => scrollToSection("result"), 80);
    }, 620 * analysisSteps.length + 420);
  };

  const runUploadAnalysis = async (kind) => {
    const isAudio = kind === "audio";
    const file = isAudio ? audioFile : documentFile;
    const allowed = isAudio ? [".mp3", ".wav", ".m4a", ".webm"] : [".txt", ".pdf", ".docx"];
    const extension = file ? `.${file.name.split(".").pop().toLocaleLowerCase("tr-TR")}` : "";

    if (!file) {
      setError(isAudio ? "Lütfen analiz etmek için bir ses dosyası yükleyin." : "Lütfen analiz etmek için bir dosya yükleyin.");
      return;
    }

    if (!allowed.includes(extension)) {
      setError(isAudio ? "Desteklenen ses formatları: mp3, wav, m4a, webm." : "Desteklenen dosya formatları: txt, pdf, docx.");
      return;
    }

    setError("");
    setResult(null);
    setUploadSteps(isAudio ? ["Dosya alınıyor", "Ses metne dönüştürülüyor", "Transkript analiz ediliyor", "Rapor hazırlanıyor"] : ["Dosya okunuyor", "Metin çıkarılıyor", "İçerik analiz ediliyor", "Rapor hazırlanıyor"]);
    setCompletedSteps([]);
    setActiveStep(0);
    isAudio ? setIsAudioAnalyzing(true) : setIsFileAnalyzing(true);

    const steps = isAudio ? 4 : 4;
    Array.from({ length: steps }).forEach((_, index) => {
      window.setTimeout(() => {
        setCompletedSteps((items) => [...new Set([...items, index])]);
        setActiveStep(index + 1);
      }, 520 * (index + 1));
    });

    try {
      const apiResult = await requestUploadAnalysis(isAudio ? "/api/analyze-audio" : "/api/analyze-file", file);
      const analysis = {
        ...normalizeApiAnalysis(apiResult, { type: isAudio ? "audio" : "file", content: apiResult.transcript || apiResult.extractedSummary || file.name }),
        createdAt: new Date().toISOString(),
      };
      setResult(analysis);
      saveHistory(analysis, `${isAudio ? "Ses" : "Dosya"}: ${file.name}`.slice(0, 100));
      setTimeout(() => scrollToSection("result"), 80);
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setActiveStep(-1);
      isAudio ? setIsAudioAnalyzing(false) : setIsFileAnalyzing(false);
    }
  };

  const showHistoryDetail = (item) => {
    if (!item.detail) {
      return;
    }

    setResult(item.detail);
    setTimeout(() => scrollToSection("result"), 80);
  };

  const useExample = (example) => {
    setActiveMode("text");
    setText(example);
    setError("");
    scrollToSection("analysis");
  };

  const useUrlExample = (example) => {
    setActiveMode("url");
    setUrl(example);
    const detected = validateAndDetectUrl(example);
    setUrlMeta(detected.ok ? detected : null);
    setError("");
    scrollToSection("analysis");
  };

  const handleUrlChange = (value) => {
    setUrl(value);
    setError("");
    if (!value.trim()) {
      setUrlMeta(null);
      return;
    }

    const detected = validateAndDetectUrl(value);
    setUrlMeta(detected.ok ? detected : null);
  };

  return (
    <main className={`theme-shell theme-${theme} min-h-screen bg-slate-50 text-slate-950 transition-colors duration-300`} data-theme={theme}>
      <Header
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        theme={theme}
        toggleTheme={() => setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"))}
      />
      <Hero />
      <Stats />
      <Analysis
        activeMode={activeMode}
        setActiveMode={setActiveMode}
        text={text}
        setText={setText}
        url={url}
        setUrl={handleUrlChange}
        audioFile={audioFile}
        setAudioFile={setAudioFile}
        documentFile={documentFile}
        setDocumentFile={setDocumentFile}
        urlMeta={urlMeta}
        textLength={textLength}
        error={error}
        runTextAnalysis={runTextAnalysis}
        runUrlAnalysis={runUrlAnalysis}
        runUploadAnalysis={runUploadAnalysis}
        useExample={useExample}
        useUrlExample={useUrlExample}
        isTextAnalyzing={isTextAnalyzing}
        isUrlAnalyzing={isUrlAnalyzing}
        isAudioAnalyzing={isAudioAnalyzing}
        isFileAnalyzing={isFileAnalyzing}
        uploadSteps={uploadSteps}
        activeStep={activeStep}
        completedSteps={completedSteps}
      />
      {result && <Result result={result} />}
      <Dashboard history={history} onSelectAnalysis={showHistoryDetail} />
      <LearnCenter />
      <HowItWorks />
      <About />
      <Footer />
    </main>
  );
}

function Header({ mobileOpen, setMobileOpen, theme, toggleTheme }) {
  const isDark = theme === "dark";

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => scrollToSection("home")}
          className="btn-motion flex items-center gap-3 rounded-lg px-1 py-1 text-left"
          aria-label="DoğrulAI ana sayfaya git"
        >
          <span className="brand-logo-shell flex size-10 shrink-0 items-center justify-center rounded-full">
            <img src="/logo.png" alt="DoğrulAI logo" className="brand-logo-img h-8 w-8 shrink-0 object-contain" />
          </span>
          <span className="brand-copy flex flex-col justify-center">
            <span className="brand-title block text-lg font-bold leading-5">DoğrulAI</span>
            <span className="brand-subtitle block text-xs font-medium">Haber ve URL ön analizi</span>
          </span>
        </button>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Ana menü">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              className="btn-motion rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={toggleTheme}
          className="btn-motion ml-auto flex size-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-all hover:bg-slate-100 md:ml-0"
          aria-label={isDark ? "Aydınlık temaya geç" : "Karanlık temaya geç"}
          title={isDark ? "Aydınlık tema" : "Karanlık tema"}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button
          type="button"
          onClick={() => scrollToSection("analysis")}
          className="btn-motion hidden items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-sky-600 md:flex"
        >
          Analize Başla
          <ArrowRight className="button-arrow" size={16} />
        </button>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          className="btn-motion flex size-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden"
          aria-label="Mobil menüyü aç veya kapat"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="mx-auto grid max-w-7xl gap-2">
            {navItems.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => {
                  scrollToSection(item.id);
                  setMobileOpen(false);
                }}
                className="btn-motion flex items-center justify-between rounded-lg px-3 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                {item.label}
                <ChevronRight className="button-arrow" size={16} />
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section id="home" className="relative overflow-hidden bg-slate-950">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(56,189,248,0.28),transparent_34%),radial-gradient(circle_at_74%_18%,rgba(168,85,247,0.2),transparent_30%)]" />
      <div className="relative mx-auto grid min-h-[620px] max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1.04fr_0.96fr] lg:px-8">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...smoothTransition, delay: 0.05 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-sky-300/30 bg-white/8 px-4 py-2 text-sm font-semibold text-sky-100"
          >
            <Sparkles size={16} />
            Metin, haber ve sosyal medya URL ön analizi
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 34 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...smoothTransition, delay: 0.16 }}
            className="max-w-4xl text-4xl font-black leading-tight tracking-normal text-white sm:text-5xl lg:text-6xl"
          >
            Şüpheli Haberleri Saniyeler İçinde Analiz Et
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...smoothTransition, delay: 0.3 }}
            className="mt-6 max-w-2xl text-lg leading-8 text-slate-300"
          >
            DoğrulAI, haber metinlerini ve bağlantıları manipülasyon, kaynak eksikliği, duygu tonu ve doğrulanması
            gereken iddialar açısından analiz eder.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...smoothTransition, delay: 0.44 }}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <button
              type="button"
              onClick={() => scrollToSection("analysis")}
              className="btn-motion group inline-flex items-center justify-center gap-2 rounded-lg bg-sky-400 px-6 py-3 text-base font-bold text-slate-950 shadow-glow transition hover:bg-sky-300"
            >
              Analize Başla
              <FileSearch className="button-arrow" size={19} />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("how")}
              className="btn-motion group inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/8 px-6 py-3 text-base font-bold text-white transition hover:bg-white/14"
            >
              Nasıl Çalışır?
              <BookOpenCheck className="button-arrow" size={19} />
            </button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ ...smoothTransition, delay: 0.28 }}
          className="rounded-lg border border-white/14 bg-white/8 p-4 shadow-glow backdrop-blur"
        >
          <div className="rounded-lg bg-white p-5 shadow-panel">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-500">Ön Analiz Paneli</p>
                <p className="text-xl font-black text-slate-950">Güvenilirlik sinyalleri</p>
              </div>
              <Gauge className="text-sky-500" size={28} />
            </div>
            <div className="space-y-4">
              {[
                ["Kaynak kalitesi", "73%", "bg-sky-500"],
                ["Manipülasyon riski", "41%", "bg-violet-500"],
                ["Duygu yoğunluğu", "58%", "bg-indigo-500"],
              ].map(([label, value, color]) => (
                <div key={label}>
                  <div className="mb-2 flex justify-between text-sm font-semibold text-slate-700">
                    <span>{label}</span>
                    <span>{value}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div className={`h-2 rounded-full ${color}`} style={{ width: value }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-3xl font-black text-slate-950">URL</p>
                <p className="mt-1 text-sm font-medium text-slate-500">Platform algılama</p>
              </div>
              <div className="rounded-lg bg-violet-50 p-4">
                <p className="text-3xl font-black text-violet-700">AI</p>
                <p className="mt-1 text-sm font-medium text-violet-600">Yorum ve tavsiye</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Stats() {
  const cards = [
    {
      icon: AlertTriangle,
      title: "Yanlış bilgi yayılımı",
      text: "Şüpheli içerikler kısa sürede geniş kitlelere ulaşabilir; ilk okuma anında dikkatli değerlendirme önemlidir.",
    },
    {
      icon: MessageSquareWarning,
      title: "Sosyal medya etkisi",
      text: "Başlık, görsel ve duygusal dil kullanıcıların haberi kaynak kontrolü yapmadan paylaşmasına yol açabilir.",
    },
    {
      icon: BookOpenCheck,
      title: "Dijital medya okuryazarlığı ihtiyacı",
      text: "Doğru soruları soran kullanıcılar, haberleri daha bilinçli tüketir ve paylaşım kararlarını daha sağlıklı verir.",
    },
  ];

  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-sky-600">İstatistikler</p>
            <h2 className="mt-2 text-3xl font-black tracking-normal text-slate-950">Bilgi kirliliğine karşı hızlı farkındalık</h2>
          </div>
          <p className="max-w-xl text-base leading-7 text-slate-600">
            Bu bölüm genel bilgilendirici ifadeler içerir; gerçek veri veya kesin oran iddiası sunmaz.
          </p>
        </div>
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.22 }}
          className="grid gap-4 md:grid-cols-3"
        >
          {cards.map(({ icon: Icon, title, text }) => (
            <motion.article
              key={title}
              variants={cardReveal}
              transition={smoothTransition}
              className="motion-card rounded-lg border border-slate-200 bg-slate-50 p-6 shadow-sm"
            >
              <Icon className="mb-5 text-violet-600" size={30} />
              <h3 className="text-xl font-black text-slate-950">{title}</h3>
              <p className="mt-3 leading-7 text-slate-600">{text}</p>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function Analysis({
  activeMode,
  setActiveMode,
  text,
  setText,
  url,
  setUrl,
  audioFile,
  setAudioFile,
  documentFile,
  setDocumentFile,
  urlMeta,
  textLength,
  error,
  runTextAnalysis,
  runUrlAnalysis,
  runUploadAnalysis,
  useExample,
  useUrlExample,
  isTextAnalyzing,
  isUrlAnalyzing,
  isAudioAnalyzing,
  isFileAnalyzing,
  uploadSteps,
  activeStep,
  completedSteps,
}) {
  return (
    <section id="analysis" className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-violet-600">Analiz Merkezi</p>
            <h2 className="mt-2 text-3xl font-black text-slate-950">Metin veya URL ile güvenilirlik ön analizi</h2>
          </div>
          <div className="grid rounded-xl border border-slate-200 bg-white p-1 shadow-sm sm:grid-cols-4">
            {[
              ["text", "Metin", ClipboardPaste],
              ["url", "URL", Link2],
              ["audio", "Ses", Radio],
              ["file", "Dosya", FileSearch],
            ].map(([mode, label, Icon]) => (
              <button
                type="button"
                key={mode}
                onClick={() => setActiveMode(mode)}
                className={`btn-motion inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-black transition ${
                  activeMode === mode ? "bg-slate-950 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon size={17} />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[0.72fr_0.28fr]">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.18 }}
            transition={smoothTransition}
            className="motion-card rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-panel backdrop-blur sm:p-7"
          >
            {activeMode === "text" ? (
              <TextAnalysisPanel
                text={text}
                setText={setText}
                textLength={textLength}
                error={error}
                runTextAnalysis={runTextAnalysis}
                isTextAnalyzing={isTextAnalyzing}
              />
            ) : activeMode === "url" ? (
              <UrlAnalysisPanel
                url={url}
                setUrl={setUrl}
                urlMeta={urlMeta}
                error={error}
                runUrlAnalysis={runUrlAnalysis}
                isUrlAnalyzing={isUrlAnalyzing}
                activeStep={activeStep}
                completedSteps={completedSteps}
              />
            ) : activeMode === "audio" ? (
              <UploadAnalysisPanel
                kind="audio"
                file={audioFile}
                setFile={setAudioFile}
                error={error}
                runUploadAnalysis={runUploadAnalysis}
                isAnalyzing={isAudioAnalyzing}
                activeStep={activeStep}
                completedSteps={completedSteps}
                steps={uploadSteps}
              />
            ) : (
              <UploadAnalysisPanel
                kind="file"
                file={documentFile}
                setFile={setDocumentFile}
                error={error}
                runUploadAnalysis={runUploadAnalysis}
                isAnalyzing={isFileAnalyzing}
                activeStep={activeStep}
                completedSteps={completedSteps}
                steps={uploadSteps}
              />
            )}
          </motion.div>

          <motion.aside
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.18 }}
            transition={{ ...smoothTransition, delay: 0.08 }}
            className="motion-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            {(activeMode === "audio" || activeMode === "file") && <UploadInfoCard kind={activeMode} />}
            {(activeMode === "text" || activeMode === "url") && (activeMode === "text" ? (
              <ExampleList title="Örnek Metinler" icon={ClipboardPaste} examples={examples} onSelect={useExample} />
            ) : (
              <ExampleList title="Örnek URL'ler" icon={Globe2} examples={urlExamples} onSelect={useUrlExample} />
            ))}
          </motion.aside>
        </div>
      </div>
    </section>
  );
}

function TextAnalysisPanel({ text, setText, textLength, error, runTextAnalysis, isTextAnalyzing }) {
  return (
    <>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-violet-600">Metin Analizi</p>
          <h3 className="mt-2 text-2xl font-black text-slate-950">Haberi yapıştır ve ön analizi başlat</h3>
        </div>
        <span className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-bold text-slate-600">{textLength} karakter</span>
      </div>
      <textarea
        value={text}
        onChange={(event) => {
          setText(event.target.value);
        }}
        placeholder="Şüpheli haber metnini buraya yapıştırın..."
        className="min-h-[280px] w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 leading-7 text-slate-800 outline-none transition duration-300 placeholder:text-slate-400 focus:-translate-y-0.5 focus:border-sky-400 focus:bg-white focus:shadow-lg focus:shadow-sky-100 focus:ring-4 focus:ring-sky-100"
      />
      {error && <ErrorMessage message={error} />}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={runTextAnalysis}
          disabled={isTextAnalyzing}
          className="btn-motion inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-6 py-3 font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {isTextAnalyzing ? "Analiz Ediliyor" : "Analiz Et"}
          {isTextAnalyzing ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
        </button>
        <button
          type="button"
          onClick={() => setText("")}
          className="btn-motion inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-5 py-3 font-bold text-slate-700 transition hover:bg-slate-100"
        >
          Temizle
          <X size={17} />
        </button>
      </div>
    </>
  );
}

function UrlAnalysisPanel({ url, setUrl, urlMeta, error, runUrlAnalysis, isUrlAnalyzing, activeStep, completedSteps }) {
  const PlatformIcon = urlMeta?.icon || Link2;

  return (
    <>
      <div className="mb-5">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-sky-600">URL Analizi</p>
        <h3 className="mt-2 text-2xl font-black text-slate-950">Bağlantıyı gir, platformu algılayalım</h3>
        <p className="mt-3 max-w-2xl leading-7 text-slate-600">
          Haber siteleri, Instagram postları, Instagram Reels, YouTube videoları ve X gönderileri desteklenir.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
        <label className="mb-2 block px-1 text-sm font-black text-slate-700" htmlFor="url-input">
          İncelenecek URL
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="url-input"
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://..."
            className="min-h-12 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-slate-800 outline-none transition duration-300 placeholder:text-slate-400 focus:-translate-y-0.5 focus:border-sky-400 focus:shadow-lg focus:shadow-sky-100 focus:ring-4 focus:ring-sky-100"
          />
          <button
            type="button"
            onClick={runUrlAnalysis}
            disabled={isUrlAnalyzing}
            className="btn-motion inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-slate-950 px-6 font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isUrlAnalyzing ? <Loader2 className="animate-spin" size={18} /> : <SearchCheck size={18} />}
            URL Analiz Et
          </button>
        </div>
      </div>

      {urlMeta && (
        <div className="mt-4 grid gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 sm:grid-cols-3">
          <div className="flex items-center gap-3 sm:col-span-1">
            <span className="flex size-11 items-center justify-center rounded-xl bg-white text-sky-600 shadow-sm">
              <PlatformIcon size={21} />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-700">Platform</p>
              <p className="font-black text-slate-950">{urlMeta.platform}</p>
            </div>
          </div>
          <MetaPill label="İçerik tipi" value={urlMeta.contentType} />
          <MetaPill label="Alan adı" value={urlMeta.host} />
        </div>
      )}

      {isUrlAnalyzing && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={smoothTransition}
          className="premium-loader-panel mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black text-slate-950">Analiz süreci</p>
              <p className="text-sm text-slate-500">Bağlantı için simülasyon tabanlı ön değerlendirme hazırlanıyor.</p>
            </div>
            <div className="premium-orbit" aria-hidden="true">
              <span />
            </div>
          </div>
          <div className="space-y-3">
            {analysisSteps.map((step, index) => {
              const done = completedSteps.includes(index);
              const active = activeStep === index;
              return (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.26, delay: index * 0.04 }}
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition ${
                    done
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : active
                        ? "border-sky-200 bg-sky-50 text-sky-800"
                        : "border-slate-200 bg-slate-50 text-slate-500"
                  }`}
                >
                  {done ? (
                    <CheckCircle2 size={18} />
                  ) : active ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <span className="size-[18px] rounded-full border border-current" />
                  )}
                  <span className="font-bold">{step}</span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {error && <ErrorMessage message={error} />}
    </>
  );
}

function UploadAnalysisPanel({ kind, file, setFile, error, runUploadAnalysis, isAnalyzing, activeStep, completedSteps, steps }) {
  const isAudio = kind === "audio";
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState("");
  const config = isAudio
    ? {
        eyebrow: "Ses Analizi",
        title: "Ses dosyasını yükle, transkripti analiz edelim",
        description: "mp3, wav, m4a ve webm formatındaki ses dosyaları desteklenir.",
        accept: ".mp3,.wav,.m4a,.webm",
        formats: [".mp3", ".wav", ".m4a", ".webm"],
        icon: Radio,
        button: "Ses Analiz Et",
      }
    : {
        eyebrow: "Dosya Analizi",
        title: "Belgeyi yükle, metni çıkarıp analiz edelim",
        description: "txt, pdf ve docx formatındaki dosyalardan okunabilir metin çıkarılır.",
        accept: ".txt,.pdf,.docx",
        formats: [".txt", ".pdf", ".docx"],
        icon: FileSearch,
        button: "Dosya Analiz Et",
      };
  const Icon = config.icon;
  const shownSteps = steps?.length ? steps : isAudio
    ? ["Dosya alınıyor", "Ses metne dönüştürülüyor", "Transkript analiz ediliyor", "Rapor hazırlanıyor"]
    : ["Dosya okunuyor", "Metin çıkarılıyor", "İçerik analiz ediliyor", "Rapor hazırlanıyor"];

  const handleSelectedFile = (selectedFile) => {
    if (!selectedFile) return;
    const extension = `.${selectedFile.name.split(".").pop().toLocaleLowerCase("tr-TR")}`;
    if (!config.formats.includes(extension)) {
      setLocalError(isAudio ? "Desteklenen ses formatları: mp3, wav, m4a, webm." : "Desteklenen dosya formatları: txt, pdf, docx.");
      setFile(null);
      return;
    }
    setLocalError("");
    setFile(selectedFile);
  };

  return (
    <>
      <div className="mb-5">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-sky-600">{config.eyebrow}</p>
        <h3 className="mt-2 text-2xl font-black text-slate-950">{config.title}</h3>
        <p className="mt-3 max-w-2xl leading-7 text-slate-600">{config.description}</p>
      </div>

      <label
        htmlFor={`${kind}-upload`}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          handleSelectedFile(event.dataTransfer.files?.[0]);
        }}
        className={`flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-6 text-center transition ${
          isDragging ? "border-sky-400 bg-sky-50 shadow-lg shadow-sky-100" : "border-slate-300 bg-slate-50 hover:border-violet-300 hover:bg-white"
        }`}
      >
        <input
          id={`${kind}-upload`}
          type="file"
          accept={config.accept}
          className="sr-only"
          onChange={(event) => handleSelectedFile(event.target.files?.[0])}
        />
        <span className="flex size-14 items-center justify-center rounded-2xl bg-white text-sky-600 shadow-sm">
          <Icon size={25} />
        </span>
        <span className="mt-4 text-lg font-black text-slate-950">{file ? file.name : "Dosyayı buraya sürükleyin veya seçin"}</span>
        <span className="mt-2 text-sm font-semibold text-slate-500">
          {file ? `${formatFileSize(file.size)} · ${config.formats.join(", ")}` : config.formats.join(", ")}
        </span>
      </label>

      {(localError || error) && <ErrorMessage message={localError || error} />}

      {isAnalyzing && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={smoothTransition}
          className="premium-loader-panel mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black text-slate-950">Analiz süreci</p>
              <p className="text-sm text-slate-500">İçerik backend üzerinden hazırlanıyor ve AI raporuna dönüştürülüyor.</p>
            </div>
            <div className="premium-orbit" aria-hidden="true">
              <span />
            </div>
          </div>
          <div className="space-y-3">
            {shownSteps.map((step, index) => {
              const done = completedSteps.includes(index);
              const active = activeStep === index;
              return (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.26, delay: index * 0.04 }}
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition ${
                    done
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : active
                        ? "border-sky-200 bg-sky-50 text-sky-800"
                        : "border-slate-200 bg-slate-50 text-slate-500"
                  }`}
                >
                  {done ? (
                    <CheckCircle2 size={18} />
                  ) : active ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <span className="size-[18px] rounded-full border border-current" />
                  )}
                  <span className="font-bold">{step}</span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => runUploadAnalysis(kind)}
          disabled={isAnalyzing}
          className="btn-motion inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-6 py-3 font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {isAnalyzing ? "Analiz Ediliyor" : config.button}
          {isAnalyzing ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
        </button>
        <button
          type="button"
          onClick={() => {
            setFile(null);
            setLocalError("");
          }}
          className="btn-motion inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-5 py-3 font-bold text-slate-700 transition hover:bg-slate-100"
        >
          Temizle
          <X size={17} />
        </button>
      </div>
    </>
  );
}

function UploadInfoCard({ kind }) {
  const isAudio = kind === "audio";
  const Icon = isAudio ? Radio : FileSearch;
  const items = isAudio
    ? ["Desteklenen formatlar: mp3, wav, m4a, webm", "Ses önce transkripte dönüştürülür.", "Analiz raporunda transkript de gösterilir."]
    : ["Desteklenen formatlar: txt, pdf, docx", "Dosyadan okunabilir metin çıkarılır.", "Raporda dosya adı ve kısa özet gösterilir."];

  return (
    <>
      <div className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-slate-500">
        <Icon size={17} />
        {isAudio ? "Ses Analizi" : "Dosya Analizi"}
      </div>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold leading-6 text-slate-700">
            {item}
          </div>
        ))}
      </div>
    </>
  );
}

function MetaPill({ label, value }) {
  return (
    <div className="rounded-xl bg-white px-4 py-3 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="mt-1 break-words font-black text-slate-950">{value}</p>
    </div>
  );
}

function ErrorMessage({ message }) {
  return (
    <div className="mt-4 flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
      <AlertTriangle className="mt-0.5 shrink-0" size={18} />
      {message}
    </div>
  );
}

function ExampleList({ title, icon: Icon, examples: items, onSelect }) {
  return (
    <>
      <div className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-slate-500">
        <Icon size={17} />
        {title}
      </div>
      <div className="space-y-3">
        {items.map((example, index) => (
          <button
            type="button"
            key={example}
            onClick={() => onSelect(example)}
            className="btn-motion w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-sm leading-6 text-slate-700 transition hover:border-sky-300 hover:bg-sky-50"
          >
            <span className="mb-2 block font-black text-slate-950">Örnek {index + 1}</span>
            <span className={example.startsWith("http") ? "break-all" : ""}>{example}</span>
          </button>
        ))}
      </div>
    </>
  );
}

function Result({ result }) {
  return result.type === "url" ? <UrlResult result={result} /> : <TextResult result={result} />;
}

function ScorePanel({ score, risk, eyebrow = "Güvenilirlik Puanı" }) {
  const riskColor =
    risk === "Yüksek"
      ? "bg-rose-50 text-rose-700 border-rose-200"
      : risk === "Orta"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-emerald-50 text-emerald-700 border-emerald-200";

  const badge = getResultTrustBadge(score);

  return (
    <motion.div
      variants={cardReveal}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      transition={smoothTransition}
      className="motion-card rounded-2xl bg-slate-950 p-6 text-white shadow-glow"
    >
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-sky-200">{eyebrow}</p>
      <div className="mt-5 flex items-end gap-2">
        <span className="text-6xl font-black">{score}</span>
        <span className="pb-2 text-2xl font-black text-sky-200">%</span>
      </div>
      <div className="mt-6 h-3 rounded-full bg-white/12">
        <div className="h-3 rounded-full bg-sky-400" style={{ width: `${score}%` }} />
      </div>
      <div className={`mt-6 inline-flex rounded-lg border px-4 py-2 text-sm font-black ${riskColor}`}>
        Risk Seviyesi: {risk}
      </div>
      <div className={`mt-4 flex items-center gap-3 rounded-2xl border px-4 py-4 text-xl font-black ${badge.className}`}>
        <span className="size-3 rounded-full bg-current shadow-[0_0_18px_currentColor]" />
        {badge.label}
      </div>
    </motion.div>
  );
}

function TextResult({ result }) {
  return (
    <section id="result" className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {(result.sourceStatus || result.transcript || result.fileName) && (
          <div className="mb-5 grid gap-5 md:grid-cols-2">
            {result.sourceStatus && <SourceStatusCard status={result.sourceStatus} warning={result.sourceWarningNote} />}
            {result.transcript && <TranscriptCard transcript={result.transcript} />}
            {result.fileName && <FileSummaryCard fileName={result.fileName} summary={result.extractedSummary} />}
          </div>
        )}
        <ResultHeader subtitle="Analiz Sonucu" title="Doğrulama ön raporu" result={result} />
        <div className="grid gap-5 lg:grid-cols-[0.36fr_0.64fr]">
          <ScorePanel score={result.score} risk={result.risk} eyebrow="Güvenilirlik Skoru" />
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.18 }}
            className="grid gap-5 md:grid-cols-2"
          >
            <ResultCard icon={AlertTriangle} title="Şüpheli İfadeler" items={result.suspicious} />
            <ResultCard icon={BarChart3} title="Manipülatif Dil Analizi" text={result.manipulation} />
            <ResultCard icon={Info} title="Kaynak Eksikliği Uyarısı" text={result.sourceWarning} />
            <ResultCard icon={CheckCircle2} title="Doğrulanması Gereken İddialar" items={result.claims} />
          </motion.div>
        </div>
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.18 }}
          className="mt-5 grid gap-5 md:grid-cols-2"
        >
          <ResultCard icon={ShieldCheck} title="Genel Değerlendirme" text={result.summary} />
          <ResultCard icon={BookOpenCheck} title="Kullanıcıya Tavsiye" text={result.advice} />
        </motion.div>
        <ResultScoreBreakdown result={result} />
        <div className="mt-5 grid gap-5 lg:grid-cols-[0.54fr_0.46fr]">
          <HighlightedTextCard text={result.originalText} />
          <WhyResultCard result={result} />
        </div>
        <FinalAdvice result={result} />
      </div>
    </section>
  );
}

function UrlResult({ result }) {
  const PlatformIcon = result.meta.icon;

  return (
    <section id="result" className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ResultHeader subtitle="URL Analiz Sonucu" title="Platform ve kaynak ön raporu" result={result} />
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          transition={smoothTransition}
          className="motion-card mb-5 rounded-2xl border border-slate-200 bg-slate-50 p-4"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-xl bg-white text-sky-600 shadow-sm">
                <PlatformIcon size={23} />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-500">{result.meta.host}</p>
                <p className="text-xl font-black text-slate-950">
                  {result.meta.platform} · {result.meta.contentType}
                </p>
              </div>
            </div>
            <p className="max-w-xl break-all rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm">
              {result.url}
            </p>
          </div>
        </motion.div>

        {result.sourceStatus && (
          <div className="mb-5">
            <SourceStatusCard status={result.sourceStatus} warning={result.sourceWarningNote} />
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-[0.36fr_0.64fr]">
          <ScorePanel score={result.score} risk={result.risk} />
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.18 }}
            className="grid gap-5 md:grid-cols-3"
          >
            <MetricCard icon={TrendingUp} label="Manipülasyon Skoru" value={`${result.manipulationScore}%`} tone="violet" />
            <MetricCard icon={Radio} label="Duygu Analizi" value={result.sentiment} tone="sky" />
            <MetricCard icon={BadgeCheck} label="Kaynak Kalitesi" value={`${result.sourceQuality}%`} tone="emerald" />
          </motion.div>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.18 }}
          className="mt-5 grid gap-5 md:grid-cols-2"
        >
          <ResultCard icon={Sparkles} title="AI Yorumu" text={result.aiComment} />
          <ResultCard icon={BookOpenCheck} title="Kullanıcı Tavsiyesi" text={result.advice} />
        </motion.div>
        <ResultScoreBreakdown result={result} />
        <div className="mt-5">
          <WhyResultCard result={result} />
        </div>
        <FinalAdvice result={result} />
      </div>
    </section>
  );
}

function ResultHeader({ subtitle, title, result }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-sky-600">{subtitle}</p>
        <h2 className="mt-2 text-3xl font-black text-slate-950">{title}</h2>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => scrollToSection("analysis")}
          className="btn-motion inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-5 py-3 font-bold text-slate-700 transition hover:bg-slate-100"
        >
          Yeni Analiz
          <FileSearch className="button-arrow" size={17} />
        </button>
        <button
          type="button"
          onClick={() => savePdfReport(result)}
          className="btn-motion inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 py-3 font-bold text-white transition hover:bg-slate-800"
        >
          PDF Rapor İndir
          <Download className="button-arrow" size={17} />
        </button>
      </div>
    </div>
  );
}

function HighlightedTextCard({ text }) {
  const parts = getHighlightedParts(text);

  return (
    <motion.article
      variants={cardReveal}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.18 }}
      transition={smoothTransition}
      className="motion-card rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="mb-4 flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
          <ShieldAlert size={20} />
        </span>
        <h3 className="text-lg font-black text-slate-950">Şüpheli İfade Tespiti</h3>
      </div>
      <p className="leading-8 text-slate-700">
        {parts.map((part, index) =>
          part.match ? (
            <span
              key={`${part.text}-${index}`}
              className={`highlight-token ${part.match.tone === "red" ? "highlight-red" : "highlight-yellow"}`}
              data-tooltip={part.match.note}
            >
              {part.text}
            </span>
          ) : (
            <span key={`${part.text}-${index}`}>{part.text}</span>
          ),
        )}
      </p>
    </motion.article>
  );
}

function getHighlightedParts(text) {
  if (!text) {
    return [{ text: "Analiz edilen metin burada renklendirilmiş olarak gösterilir.", match: null }];
  }

  const escaped = highlightedPhrases.map((item) => item.phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = [];
  let lastIndex = 0;

  text.replace(regex, (match, _phrase, offset) => {
    if (offset > lastIndex) {
      parts.push({ text: text.slice(lastIndex, offset), match: null });
    }
    const found = highlightedPhrases.find((item) => item.phrase.toLocaleLowerCase("tr-TR") === match.toLocaleLowerCase("tr-TR"));
    parts.push({ text: match, match: found });
    lastIndex = offset + match.length;
    return match;
  });

  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), match: null });
  }

  return parts;
}

function ResultScoreBreakdown({ result }) {
  const scores = getResultScoreBreakdown(result);

  return (
    <motion.article
      variants={cardReveal}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.18 }}
      transition={smoothTransition}
      className="motion-card mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="mb-5 flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
          <BarChart3 size={20} />
        </span>
        <h3 className="text-lg font-black text-slate-950">Ayrı Analiz Skorları</h3>
      </div>
      <div className="grid gap-4 md:grid-cols-5">
        {scores.map((item) => (
          <div key={item.label} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="min-h-10 text-sm font-black leading-5 text-slate-700">{item.label}</p>
            <div className="mt-4 flex items-end gap-1">
              <span className="text-3xl font-black text-slate-950">{Math.round(item.value)}</span>
              <span className="pb-1 text-sm font-black text-slate-500">%</span>
            </div>
            <div className="mt-3 h-2 rounded-full bg-white">
              <div className={`h-2 rounded-full ${scoreToneClass(item.tone)}`} style={{ width: `${item.value}%` }} />
            </div>
          </div>
        ))}
      </div>
    </motion.article>
  );
}

function scoreToneClass(tone) {
  const classes = {
    emerald: "bg-emerald-500",
    violet: "bg-violet-500",
    rose: "bg-rose-500",
    sky: "bg-sky-500",
    amber: "bg-amber-500",
  };

  return classes[tone] || "bg-slate-500";
}

function WhyResultCard({ result }) {
  const reasons = getResultReasons(result);

  return (
    <motion.article
      variants={cardReveal}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.18 }}
      transition={smoothTransition}
      className="motion-card rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="mb-5 flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
          <Sparkles size={20} />
        </span>
        <h3 className="text-lg font-black text-slate-950">Neden Bu Sonuç?</h3>
      </div>
      <div className="space-y-3">
        {reasons.map((reason) => (
          <div key={reason.label} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="font-black text-slate-950">{reason.label}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">{reason.text}</p>
          </div>
        ))}
      </div>
    </motion.article>
  );
}

function FinalAdvice({ result }) {
  return (
    <motion.article
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.18 }}
      transition={smoothTransition}
      className="motion-card mt-5 rounded-2xl border border-sky-200 bg-sky-50 p-6 shadow-sm"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-sky-600 shadow-sm">
          <BookOpenCheck size={23} />
        </span>
        <div>
          <h3 className="text-lg font-black text-slate-950">Profesyonel Tavsiye</h3>
          <p className="mt-2 leading-7 text-slate-700">{getFinalAdvice(result)}</p>
        </div>
      </div>
    </motion.article>
  );
}

function getAnalysisTypeLabel(type) {
  if (type === "url") return "URL";
  if (type === "audio") return "Ses";
  if (type === "file") return "Dosya";
  return "Metin";
}

function Dashboard({ history, onSelectAnalysis }) {
  const total = history.length;
  const average = total ? Math.round(history.reduce((sum, item) => sum + item.score, 0) / total) : 0;
  const lastDate = total ? new Date(history[0].createdAt).toLocaleString("tr-TR") : "Henüz analiz yok";
  const risks = ["Düşük", "Orta", "Yüksek"].map((risk) => ({
    risk,
    count: history.filter((item) => item.risk === risk).length,
  }));

  return (
    <section id="dashboard" className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-sky-600">Panel</p>
            <h2 className="mt-2 text-3xl font-black text-slate-950">Analiz geçmişi ve risk görünümü</h2>
          </div>
          <button
            type="button"
            onClick={() => scrollToSection("analysis")}
            className="btn-motion inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 py-3 font-bold text-white"
          >
            Yeni Analiz Yap
            <ArrowRight className="button-arrow" size={17} />
          </button>
        </div>

        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.18 }} className="grid gap-5 md:grid-cols-3">
          <MetricSummary icon={LayoutDashboard} label="Toplam analiz" value={total} />
          <MetricSummary icon={Gauge} label="Ortalama güvenilirlik" value={`${average}%`} />
          <MetricSummary icon={ClockIcon} label="Son analiz tarihi" value={lastDate} />
        </motion.div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[0.42fr_0.58fr]">
          <motion.article variants={cardReveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.18 }} transition={smoothTransition} className="motion-card rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <h3 className="text-xl font-black text-slate-950">Risk dağılımı</h3>
            <div className="mt-5 space-y-4">
              {risks.map(({ risk, count }) => {
                const width = total ? `${Math.max(8, (count / total) * 100)}%` : "8%";
                return (
                  <div key={risk}>
                    <div className="mb-2 flex justify-between text-sm font-bold text-slate-600">
                      <span>{risk}</span>
                      <span>{count}</span>
                    </div>
                    <div className="h-3 rounded-full bg-white">
                      <div className="h-3 rounded-full bg-gradient-to-r from-sky-400 to-violet-500" style={{ width }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.article>

          <motion.article variants={cardReveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.18 }} transition={smoothTransition} className="motion-card rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-black text-slate-950">Son analizler</h3>
            <div className="mt-5 space-y-3">
              {history.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-4 text-sm font-semibold text-slate-500">Henüz analiz geçmişi yok. İlk analizi başlattığınızda burada görünecek.</p>
              ) : (
                history.slice(0, 8).map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => onSelectAnalysis(item)}
                    disabled={!item.detail}
                    className="btn-motion flex w-full flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left sm:flex-row sm:items-center sm:justify-between disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <div>
                      <p className="break-words font-black text-slate-950">{item.inputPreview || item.inputLabel}</p>
                      <p className="text-sm text-slate-500">{new Date(item.createdAt).toLocaleString("tr-TR")} · {getAnalysisTypeLabel(item.type)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-white px-3 py-2 text-sm font-black text-slate-700">{item.score}%</span>
                      <span className={`rounded-lg border px-3 py-2 text-sm font-black ${getTrustBadge(item.score).className}`}>{item.risk}</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}

function ClockIcon(props) {
  return <Info {...props} />;
}

function MetricSummary({ icon: Icon, label, value }) {
  return (
    <motion.article variants={cardReveal} transition={smoothTransition} className="motion-card rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <Icon className="mb-4 text-sky-600" size={26} />
      <p className="text-sm font-bold uppercase tracking-[0.14em] text-slate-500">{label}</p>
      <p className="mt-3 text-2xl font-black text-slate-950">{value}</p>
    </motion.article>
  );
}

function LearnCenter() {
  return (
    <section id="learn" className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-violet-600">Öğren</p>
          <h2 className="mt-2 text-3xl font-black text-slate-950">Medya okuryazarlığı merkezi</h2>
          <p className="mt-4 leading-7 text-slate-600">Kısa, uygulanabilir ve doğrulama odaklı rehber kartlarıyla şüpheli içerikleri daha bilinçli değerlendirin.</p>
        </div>
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.18 }} className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {learnCards.map((card) => {
            const Icon = card.icon;

            return (
            <motion.article key={card.title} variants={cardReveal} transition={smoothTransition} className="motion-card rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <Icon className="mb-5 text-violet-600" size={30} />
              <h3 className="text-xl font-black text-slate-950">{card.title}</h3>
              <p className="mt-3 leading-7 text-slate-600">{card.text}</p>
            </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

function MetricCard({ icon: Icon, label, value, tone }) {
  const toneClasses = {
    violet: "bg-violet-50 text-violet-700",
    sky: "bg-sky-50 text-sky-700",
    emerald: "bg-emerald-50 text-emerald-700",
  };

  return (
    <motion.article variants={cardReveal} transition={smoothTransition} className="motion-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <span className={`mb-5 flex size-11 items-center justify-center rounded-xl ${toneClasses[tone]}`}>
        <Icon size={21} />
      </span>
      <p className="text-sm font-bold uppercase tracking-[0.14em] text-slate-500">{label}</p>
      <p className="mt-3 text-2xl font-black leading-tight text-slate-950">{value}</p>
    </motion.article>
  );
}

function SourceStatusCard({ status, warning }) {
  return (
    <motion.article variants={cardReveal} transition={smoothTransition} className="motion-card rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
          <Globe2 size={20} />
        </span>
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-slate-500">Analiz Kaynağı</p>
          <p className="mt-2 text-xl font-black text-slate-950">{status}</p>
          {warning && <p className="mt-2 leading-6 text-slate-600">{warning}</p>}
        </div>
      </div>
    </motion.article>
  );
}

function TranscriptCard({ transcript }) {
  return (
    <motion.article variants={cardReveal} transition={smoothTransition} className="motion-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
          <Radio size={20} />
        </span>
        <h3 className="text-lg font-black text-slate-950">Ses Transkripti</h3>
      </div>
      <p className="max-h-44 overflow-auto rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-700">{transcript}</p>
    </motion.article>
  );
}

function FileSummaryCard({ fileName, summary }) {
  return (
    <motion.article variants={cardReveal} transition={smoothTransition} className="motion-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:col-span-2">
      <div className="mb-3 flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
          <FileSearch size={20} />
        </span>
        <div>
          <h3 className="text-lg font-black text-slate-950">Dosya Özeti</h3>
          <p className="break-all text-sm font-semibold text-slate-500">{fileName}</p>
        </div>
      </div>
      {summary && <p className="rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-700">{summary}</p>}
    </motion.article>
  );
}

function ResultCard({ icon: Icon, title, text, items }) {
  return (
    <motion.article variants={cardReveal} transition={smoothTransition} className="motion-card rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
          <Icon size={20} />
        </span>
        <h3 className="text-lg font-black text-slate-950">{title}</h3>
      </div>
      {text && <p className="leading-7 text-slate-600">{text}</p>}
      {items && (
        <ul className="space-y-3 text-sm leading-6 text-slate-600">
          {items.map((item) => (
            <li key={item} className="flex gap-2">
              <CheckCircle2 className="mt-0.5 shrink-0 text-violet-600" size={16} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </motion.article>
  );
}

function HowItWorks() {
  const steps = [
    { icon: ClipboardPaste, title: "Metni veya URL'yi gir", text: "Haber metnini yapıştırın ya da desteklenen sosyal medya/haber bağlantısını ekleyin." },
    { icon: Sparkles, title: "Yapay zeka analizi başlat", text: "DoğrulAI dil, kaynak, duygu ve platform sinyallerini simülasyonla değerlendirir." },
    { icon: ShieldCheck, title: "Güvenilirlik raporunu incele", text: "Skor, risk seviyesi, AI yorumu ve tavsiyelerle daha bilinçli karar verin." },
  ];

  return (
    <section id="how" className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-violet-600">Nasıl Çalışır?</p>
          <h2 className="mt-2 text-3xl font-black text-slate-950">Üç adımda hızlı medya okuryazarlığı desteği</h2>
        </div>
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.24 }}
          className="grid gap-5 md:grid-cols-3"
        >
          {steps.map(({ icon: Icon, title, text }, index) => (
            <motion.article
              key={title}
              variants={cardReveal}
              transition={smoothTransition}
              className="motion-card rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-6 flex items-center justify-between">
                <span className="flex size-12 items-center justify-center rounded-lg bg-slate-950 text-sky-300">
                  <Icon size={23} />
                </span>
                <span className="text-4xl font-black text-slate-100">0{index + 1}</span>
              </div>
              <h3 className="text-xl font-black text-slate-950">{title}</h3>
              <p className="mt-3 leading-7 text-slate-600">{text}</p>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="bg-white py-20">
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.24 }}
        className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-3 lg:px-8"
      >
        <motion.article variants={cardReveal} transition={smoothTransition} className="motion-card rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-rose-600">Problem</p>
          <h2 className="mt-3 text-2xl font-black text-slate-950">Yanlış bilgi çok hızlı yayılıyor</h2>
          <p className="mt-4 leading-7 text-slate-600">
            Sosyal medyada paylaşılan haberler, çoğu zaman kaynak ve bağlam kontrolü yapılmadan geniş kitlelere ulaşabiliyor.
          </p>
        </motion.article>
        <motion.article variants={cardReveal} transition={smoothTransition} className="motion-card rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-sky-600">Çözüm</p>
          <h2 className="mt-3 text-2xl font-black text-slate-950">Hızlı ön değerlendirme</h2>
          <p className="mt-4 leading-7 text-slate-600">
            DoğrulAI, kullanıcıya haberin güvenilirliği hakkında anlaşılır, pratik ve paylaşım öncesi düşünmeye yönelten bir rapor sunar.
          </p>
        </motion.article>
        <motion.article variants={cardReveal} transition={smoothTransition} className="motion-card rounded-2xl border border-violet-200 bg-violet-50 p-6">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-violet-700">Not</p>
          <h2 className="mt-3 text-2xl font-black text-slate-950">Kesin hüküm vermez</h2>
          <p className="mt-4 leading-7 text-slate-700">
            Bu platform kesin karar aracı değildir; kullanıcıyı bilinçli medya okuryazarlığına ve kaynak kontrolüne yönlendirir.
          </p>
        </motion.article>
      </motion.div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-slate-950 py-8 text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-lg bg-sky-400 text-slate-950">
            <ShieldCheck size={21} />
          </span>
          <div>
            <p className="font-black">DoğrulAI</p>
            <p className="text-sm text-slate-400">Yapay zeka destekli haber ve URL ön analizi</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              className="btn-motion rounded-lg px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
}

export default App;
