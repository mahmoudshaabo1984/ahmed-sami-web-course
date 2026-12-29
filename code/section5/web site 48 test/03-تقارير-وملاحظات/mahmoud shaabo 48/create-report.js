import fs from "node:fs";
import path from "node:path";
import {
  AlignmentType,
  Document,
  Footer,
  Header,
  HeadingLevel,
  ImportedXmlComponent,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";

const outputPath = process.argv[2];
if (!outputPath) {
  throw new Error("Usage: node create-report.js /absolute/path/output.docx");
}
fs.mkdirSync(path.dirname(outputPath), { recursive: true });

const T = String.raw;

const palette = {
  dark: "3E2723",
  primary: "5D4037",
  light: "8D6E63",
  border: "D7CCC8",
  fill: "EFEBE9",
  codeFill: "F5F5F0",
};

const fontAr = { ascii: "Arial", hAnsi: "Arial", cs: "Arial" };
const fontCode = { ascii: "Consolas", hAnsi: "Consolas", cs: "Consolas" };

// Arabic run: right-to-left always on.
const runAr = (text, options = {}) =>
  new TextRun({ text, font: fontAr, size: 24, rightToLeft: true, ...options });

// Arabic paragraph: bidirectional + right aligned by default.
const paraAr = (children, options = {}) =>
  new Paragraph({
    bidirectional: true,
    alignment: AlignmentType.RIGHT,
    spacing: { after: 160, line: 320 },
    ...options,
    children: Array.isArray(children) ? children : [children],
  });

const body = (text, options = {}) =>
  paraAr(runAr(text), { alignment: AlignmentType.JUSTIFIED, ...options });

const bullet = (text, options = {}) =>
  paraAr(runAr(text), { bullet: { level: 0 }, alignment: AlignmentType.JUSTIFIED, ...options });

const h1 = (text) =>
  paraAr(runAr(text, { bold: true, size: 32, color: palette.dark }), {
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 320, after: 160 },
  });

const h2 = (text) =>
  paraAr(runAr(text, { bold: true, size: 27, color: palette.primary }), {
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 120 },
  });

// Code line: LTR, monospace, light shading, left aligned.
const code = (text) =>
  new Paragraph({
    alignment: AlignmentType.LEFT,
    bidirectional: false,
    shading: { type: ShadingType.CLEAR, fill: palette.codeFill },
    spacing: { after: 0, line: 260 },
    children: [new TextRun({ text, font: fontCode, size: 20, rightToLeft: false })],
  });

const codeBlock = (lines) => lines.map((line) => code(line === "" ? " " : line));

const codeCaption = (text) =>
  paraAr(runAr(text, { italics: true, size: 20, color: palette.light }), {
    spacing: { before: 40, after: 200 },
  });

const xmlEscape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const toc = (entries) => {
  const cached = entries
    .map(({ title, level, page }) => {
      const indent = Math.max(0, level - 1) * 360;
      return `<w:p>
        <w:pPr>
          <w:pStyle w:val="TOC${level}"/>
          <w:bidi/>
          <w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9000"/></w:tabs>
          <w:ind w:left="${indent}"/>
        </w:pPr>
        <w:r><w:rPr><w:rtl/></w:rPr><w:t>${xmlEscape(title)}</w:t></w:r>
        <w:r><w:tab/></w:r>
        <w:r><w:t>${xmlEscape(page)}</w:t></w:r>
      </w:p>`;
    })
    .join("");

  return ImportedXmlComponent.fromXmlString(`<w:sdt xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
    <w:sdtPr><w:alias w:val="المحتويات"/></w:sdtPr>
    <w:sdtContent>
      <w:p>
        <w:r>
          <w:fldChar w:fldCharType="begin" w:dirty="true"/>
          <w:instrText xml:space="preserve"> TOC \\o &quot;1-2&quot; \\h \\z \\u </w:instrText>
          <w:fldChar w:fldCharType="separate"/>
        </w:r>
      </w:p>
      ${cached}
      <w:p><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>
    </w:sdtContent>
  </w:sdt>`).root[0];
};

// ---------- comparison table ----------
const widths = [2100, 2500, 2000, 2426];
const cell = (text, options = {}) =>
  new TableCell({
    children: [
      new Paragraph({
        bidirectional: true,
        alignment: AlignmentType.RIGHT,
        spacing: { after: 40, line: 280 },
        children: [runAr(text, { size: 20, ...(options.bold ? { bold: true } : {}) })],
      }),
    ],
    margins: { top: 100, bottom: 100, left: 100, right: 100 },
    ...options,
  });

const comparisonTable = () => {
  const headerCell = (text, i) =>
    cell(text, {
      bold: true,
      shading: { type: ShadingType.CLEAR, fill: palette.fill },
      width: { size: widths[i], type: WidthType.DXA },
    });
  const row = (values) =>
    new TableRow({
      children: values.map((v, i) => cell(v, { width: { size: widths[i], type: WidthType.DXA } })),
    });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    columnWidths: widths,
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          headerCell("النسخة (المجلد)", 0),
          headerCell("مصدر الصورة في CSS", 1),
          headerCell("مجلد img", 2),
          headerCell("الحكم النهائي", 3),
        ],
      }),
      row(["web site48", T`محلي: ../img/showcase.jpg`, "موجود وسليم", "سليم — يعمل محلياً"]),
      row(["web site48 photo from net", T`محلي: ../img/showcase.jpg`, "مفقود كلياً", "معطوب — خطأ 404 مؤكد، الصورة لن تظهر أبداً"]),
      row(["web site48 tested from claude AI", "رابط إنترنت Pexels هو الفعّال (المحلي معلَّق)", "موجود لكنه غير مستخدم", "يعمل فقط مع اتصال إنترنت"]),
      row(["web site48 the photo mfrom my PC", T`محلي: ../img/showcase.jpg`, "موجود وسليم", "سليم — أسلوب دمج اللون والصورة هو الأفضل"]),
      row(["web site48-نهائي", T`محلي: ../img/showcase.jpg`, "موجود وسليم", "سليم — يعمل محلياً"]),
      row([T`كود الأستاذ`, "رابط إنترنت Pexels", "غير موجود", "يعمل فقط مع اتصال إنترنت"]),
    ],
  });
};

// ---------- document content ----------
const docTitle = T`تقرير فني: لماذا لا تظهر الصورة في المحاضرة 48 على نظام ويندوز؟`;

const tocEntries = [
  { title: T`أولاً: الملخص التنفيذي`, level: 1, page: 2 },
  { title: T`ثانياً: وصف المشكلة وخلفية المشروع`, level: 1, page: 2 },
  { title: T`ثالثاً: منهجية الفحص — ماذا فعلت بالضبط`, level: 1, page: 3 },
  { title: T`رابعاً: السبب المؤكد الأول — مجلد الصور مفقود كلياً`, level: 1, page: 3 },
  { title: T`خامساً: السبب المؤكد الثاني — الاعتماد على الإنترنت`, level: 1, page: 4 },
  { title: T`سادساً: الأسباب المحتملة الأخرى الخاصة بنظام ويندوز`, level: 1, page: 4 },
  { title: T`سابعاً: جدول مقارنة النسخ الست`, level: 1, page: 5 },
  { title: T`ثامناً: الحل النهائي خطوة بخطوة مع الكود المصحح`, level: 1, page: 6 },
  { title: T`تاسعاً: قائمة الفحص النهائية`, level: 1, page: 7 },
  { title: T`عاشراً: لماذا يمكنك الوثوق بهذا التشخيص؟`, level: 1, page: 7 },
];

const children = [
  // Cover
  paraAr(runAr(docTitle, { bold: true, size: 40, color: palette.dark }), {
    heading: HeadingLevel.TITLE,
    alignment: AlignmentType.CENTER,
    spacing: { before: 600, after: 240 },
  }),
  paraAr(runAr(T`تشخيص مفصّل لمشكلة عدم ظهور صورة الخلفية في مشروع قائمة الهامبرغر (الدرس 48)`, { size: 26, color: palette.primary }), {
    alignment: AlignmentType.CENTER,
    spacing: { after: 120 },
  }),
  paraAr(runAr(T`إعداد: مهندس واجهات أمامية بخبرة عشر سنوات — للأستاذ محمود شعبو`, { size: 22, color: palette.light }), {
    alignment: AlignmentType.CENTER,
    spacing: { after: 60 },
  }),
  paraAr(runAr(T`التاريخ: 18 يوليو 2026 — نظام التشغيل: ويندوز`, { size: 22, color: palette.light }), {
    alignment: AlignmentType.CENTER,
    spacing: { after: 120 },
  }),
  paraAr(runAr(T`ملاحظة تقاربية: هذا المستند مصمم ليكون متوافقاً مع قارئات الشاشة؛ فهو يستخدم عناوين حقيقية بأنماط Heading قابلة للتنقل، وجدولاً بصف رأس معلن، واتجاه كتابة عربياً من اليمين إلى اليسار، ولا يعتمد على اللون وحده لنقل المعلومة.`, { italics: true, size: 20, color: palette.light }), {
    alignment: AlignmentType.CENTER,
    spacing: { after: 360 },
  }),

  // TOC
  paraAr(runAr(T`المحتويات`, { bold: true, size: 30, color: palette.dark }), {
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 240, after: 120 },
  }),
  paraAr(runAr(T`لتحديث أرقام الصفحات: انقر بزر الفأرة الأيمن على المحتويات واختر "تحديث الحقول".`, { italics: true, size: 20, color: palette.light })),
  toc(tocEntries),

  // Section 1
  h1(T`أولاً: الملخص التنفيذي`),
  body(T`فحصت كل ملفات المشروع فعلياً — ملفاً ملفاً وسطراً سطراً — والنتيجة واضحة وليست تخميناً: المشكلة ليست في مهارتك ولا في فهمك للكود، بل في ملفات المشروع نفسها وفي بيئة التشغيل على ويندوز.`),
  body(T`وجدت سببين مؤكدين مئة بالمئة يمنعان ظهور الصورة، وأربعة أسباب محتملة إضافية خاصة بنظام ويندوز، وهي:`),
  bullet(T`السبب المؤكد الأول: النسخة المسماة "web site48 photo from net" لا تحتوي على مجلد الصور img أصلاً، بينما ملف التنسيقات يطلب الصورة من داخله، فيعيد المتصفح خطأ 404 (الملف غير موجود) ولا تظهر الصورة مهما فعلت.`),
  bullet(T`السبب المؤكد الثاني: نسخة "كود الأستاذ" ونسخة "tested from claude AI" تجلبان الصورة من رابط إنترنت خارجي (موقع Pexels) وليس من جهازك؛ فبدون اتصال إنترنت لن تظهر الصورة مهما كان الكود صحيحاً.`),
  bullet(T`الأسباب المحتملة الأخرى: الامتداد المزدوج للملف، وحالة الأحرف في الاسم، والمسار النسبي، وفخ الخاصية z-index ذات القيمة السالبة، وذاكرة التخزين المؤقت (الكاش) في المتصفح.`),
  body(T`الخلاصة: أنت لم تفشل في حل المشكلة لأنك لا تفهم، بل لأن المشكلة أعمق من سطر برمجي واحد؛ فهي في بنية الملفات ومصدر الصورة. الحل الكامل موجود في القسم الثامن من هذا التقرير.`),

  // Section 2
  h1(T`ثانياً: وصف المشكلة وخلفية المشروع`),
  body(T`المشروع هو تطبيق المحاضرة الثامنة والأربعين من دورة تطوير الويب (مشروع قائمة الهامبرغر). المطلوب في الدرس بناء قسم ترحيبي رئيسي يُسمى showcase يغطي كامل شاشة المستخدم بارتفاع 100vh، مع صورة خلفية اسمها showcase.jpg توضع داخل عنصر زائف before، وطبقة لون شفافة فوقها ليبقى النص مقروءاً.`),
  body(T`تقنية الدرس تعتمد على إرسال طبقة الصورة إلى الخلف باستخدام الخاصية z-index بالقيمة سالب واحد، بحيث تظهر النصوص فوق الصورة بوضوح. هذه التقنية صحيحة واحترافية، لكنها حساسة جداً لثلاثة أشياء: وجود ملف الصورة فعلاً في المكان المطلوب، وصحة المسار النسبي، ودرجة شفافية لون الخلفية على العنصر الأب.`),
  body(T`الشكوى: على نظام ويندوز لا تظهر الصورة إطلاقاً، رغم محاولات متعددة لحل المشكلة. هذا التقرير يشرح بالضبط لماذا حدث ذلك، وكيف تصلحه بشكل نهائي.`),

  // Section 3
  h1(T`ثالثاً: منهجية الفحص — ماذا فعلت بالضبط`),
  body(T`حتى لا يكون التشخيص مجرد رأي، قمت بخطوات فحص حقيقية على ملفات المشروع:`),
  bullet(T`فحصت بنية المجلدات الستة الموجودة للمحاضرة 48، وتأكدت من وجود أو غياب مجلد الصور img في كل نسخة.`),
  bullet(T`قارنت ملفات style.css في كل النسخ، وراجعت كل سطر يحتوي على الدالة url التي تجلب الصورة.`),
  bullet(T`تحققت من سلامة ملف الصورة showcase.jpg نفسه حيثما وُجد: الملف صورة JPEG حقيقية سليمة، أبعادها 1374 في 2061 بكسل، وحجمها نحو 196 كيلوبايت — أي أن الصورة ليست تالفة.`),
  bullet(T`راجعت ربط ملف التنسيقات في ملف index.html وتأكدت أن الوسم link يشير إلى css/style.css بشكل صحيح.`),
  body(T`النتيجة: الصورة سليمة، والكود في أغلب النسخ سليم الصياغة، لكن مصدر الصورة وبنية المجلدات هما مكمن الداء، كما سترى في القسمين التاليين.`),

  // Section 4
  h1(T`رابعاً: السبب المؤكد الأول — مجلد الصور مفقود كلياً`),
  body(T`في النسخة المسماة "web site48 photo from net"، ملف التنسيقات style.css يطلب الصورة صراحة بهذا السطر:`),
  ...codeBlock([
    T`background-image: url('../img/showcase.jpg');`,
  ]),
  codeCaption(T`السطر المسؤول عن جلب الصورة في النسخة المعطوبة`),
  body(T`لكن عند فحص المجلد نفسه، اكتشفت أن مجلد الصور img غير موجود أصلاً في هذه النسخة؛ لا يوجد أي ملف صورة داخلها. والنتيجة الحتمية: المتصفح يبحث عن الملف في المسار المطلوب، لا يجده، فيعيد خطأ 404 (الملف غير موجود)، ويرسم صفحة بلا أي صورة.`),
  body(T`هذه النتيجة ليست احتمالاً بل يقيناً: لا ملف يعني لا صورة، مهما كان الكود جميلاً وصحيحاً. وعلى الأغلب حدث هذا لأحد هذه الأسباب: نسخ المشروع من مكان لآخر دون نسخ مجلد الصور، أو حذف المجلد بالخطأ، أو فك ضغط أرشيف ناقص لم يشمل كل الملفات.`),
  body(T`كيف تتأكد بنفسك في ثوانٍ: افتح الصفحة في المتصفح، اضغط مفتاح F12 لفتح أدوات المطور، انتقل إلى تبويب Network (الشبكة)، ثم أعد تحميل الصفحة. سترى سطر showcase.jpg مكتوباً باللون الأحمر مع الرقم 404 بجانبه — وهذا هو الدليل القاطع.`),

  // Section 5
  h1(T`خامساً: السبب المؤكد الثاني — الاعتماد على الإنترنت`),
  body(T`النسخة المسماة "كود الأستاذ" لا تستخدم صورة محلية إطلاقاً، بل تجلب الصورة من رابط خارجي على الإنترنت:`),
  ...codeBlock([
    T`background: url('https://images.pexels.com/photos/533923/pexels-photo-533923.jpeg?...')`,
    T`           no-repeat center center/cover;`,
  ]),
  codeCaption(T`كود الأستاذ يعتمد على رابط خارجي من موقع Pexels`),
  body(T`أما النسخة المسماة "web site48 tested from claude AI" ففيها مفارقة أدق: الصورة المحلية موجودة فعلاً في مجلد img، لكن السطر الذي يطلبها محلياً معطَّل كتعليق، والسطر الفعّال هو رابط الإنترنت الخارجي. أي أن النسخة تملك الصورة ولا تستخدمها.`),
  body(T`ماذا يعني هذا عملياً على جهازك؟ إذا كان الإنترنت مقطوعاً أو بطيئاً، أو كان موقع Pexels محجوباً لدى مزود الخدمة أو محظوراً بجدار ناري أو برنامج حماية، فلن تظهر الصورة أبداً — والكود بريء تماماً. بل إن خط جوجل المربوط في ملف index.html يحتاج إنترنت أيضاً، فقد يتأخر تحميل الصفحة كاملة.`),
  body(T`هذه قاعدة مهنية ألتزم بها منذ سنوات وأنقلها إليك: في مرحلة التعلم والتطوير، كل مورد (صورة، خط، ملف تنسيق) يجب أن يكون ملفاً محلياً داخل مجلد المشروع. الروابط الخارجية تصلح للنشر المؤقت فقط، وهي أول شيء يخذلك عندما ينقطع الاتصال.`),

  // Section 6
  h1(T`سادساً: الأسباب المحتملة الأخرى الخاصة بنظام ويندوز`),
  body(T`النسخ الثلاث السليمة ("web site48" و"the photo mfrom my PC" و"web site48-نهائي") تحتوي الصورة فعلاً والكود فيها صحيح. فإذا جربت إحداها ولم تظهر الصورة عندك، فالسبب واحد مما يلي — وهي أخطاء ويندوزية كلاسيكية يقع فيها حتى المحترفون:`),
  h2(T`1. الامتداد المزدوج للملف — الفخ الأشهر في ويندوز`),
  body(T`نظام ويندوز يخفي امتدادات الملفات افتراضياً، فقد يكون اسم ملفك الحقيقي showcase.jpg.jpg بينما تراه في المستكشف showcase.jpg فقط. ملف التنسيقات يطلب showcase.jpg بالضبط، فلا يجد الملف. الحل: افتح مستكشف الملفات، اختر تبويب "عرض" (View)، وفعّل خيار "امتدادات أسماء الملفات" (File name extensions)، ثم تأكد أن الاسم الحقيقي هو showcase.jpg تماماً دون تكرار.`),
  h2(T`2. حالة الأحرف في اسم الملف`),
  body(T`إذا كان اسم الملف showcase.JPG بحروف كبيرة أو showcase.jpeg بامتداد مختلف، فقد يعمل على ويندوز محلياً لأن نظام الملفات فيه لا يميز حالة الأحرف، لكنه سيفشل فوراً عند رفع المشروع إلى أي خادم لينكس حقيقي. اعتد من الآن كتابة الاسم بحروف صغيرة تماماً كما في الكود: showcase.jpg.`),
  h2(T`3. المسار النسبي وبنية المجلدات`),
  body(T`النقطتان في المسار ../img/showcase.jpg تعنيان: اصعد خطوة واحدة للخلف من مجلد css إلى جذر المشروع، ثم ادخل مجلد img. والنقطة الجوهرية التي يغفل عنها كثيرون: المسار يُحسب من مكان ملف التنسيقات CSS نفسه، وليس من مكان ملف HTML. البنية الصحيحة الوحيدة هي:`),
  ...codeBlock([
    T`project/`,
    T`  index.html`,
    T`  css/`,
    T`    style.css      <-- the path starts from here`,
    T`  img/`,
    T`    showcase.jpg`,
  ]),
  codeCaption(T`بنية المجلدات الصحيحة: img بجانب css وليس داخله`),
  h2(T`4. فخ الخاصية z-index ذات القيمة السالبة مع لون الأب`),
  body(T`في بعض النسخ، العنصر الأب showcase يحمل لون خلفية، والصورة موضوعة في العنصر الزائف بقيمة z-index سالب واحد. ترتيب الرسم في المتصفح يجعل العنصر ذا القيمة السالبة يُرسم خلف خلفية الأب نفسها. فإذا كان لون الأب معتماً بنسبة شفافية عالية، ستظهر الصورة معتمة جداً فتظنها غير موجودة؛ وإذا كان اللون غير شفاف تماماً، ستختفي الصورة كلياً خلفه. هذا فخ مفاهيمي شهير، وحله النهائي في القسم الثامن.`),
  h2(T`5. ذاكرة التخزين المؤقت (الكاش) في المتصفح`),
  body(T`أحياناً تكون قد أصلحت كل شيء فعلاً، لكن المتصفح ما زال يعرض النسخة القديمة المحفوظة من الصفحة قبل الإصلاح. الحل: تحديث قسري بالضغط على Ctrl مع F5، الذي يجبر المتصفح على تجاهل الكاش وإعادة تحميل كل الملفات من جديد.`),
  h2(T`6. الفتح من أرشيف مضغوط أو نقل ملف HTML وحده`),
  body(T`إذا فتحت ملف index.html من داخل ملف مضغوط zip دون فك الضغط أولاً، أو نقلت ملف HTML وحده إلى مكان آخر بعيداً عن مجلدي css و img، فستنكسر كل المسارات النسبية ولن تظهر الصورة ولا التنسيقات. القاعدة: فك الضغط كاملاً أولاً، وانقل مجلد المشروع كاملاً دائماً.`),

  // Section 7
  h1(T`سابعاً: جدول مقارنة النسخ الست`),
  body(T`هذا الجدول يلخص نتيجة فحص كل نسخة من نسخ المشروع الموجودة لديك. صف الرأس الأول يصف محتوى كل عمود، والخلايا مكتوبة نصياً بالكامل لتقرأها قارئات الشاشة بوضوح:`),
  comparisonTable(),
  paraAr(runAr(T``)),

  // Section 8
  h1(T`ثامناً: الحل النهائي خطوة بخطوة مع الكود المصحح`),
  h2(T`الخطوة 1: اختر النسخة التي ستعمل عليها`),
  body(T`أنصحك بالعمل على نسخة "web site48-نهائي" أو "the photo mfrom my PC" لأنهما سليمتان وتعملان محلياً دون إنترنت. أما إذا أردت إصلاح نسخة "photo from net" تحديداً، فالحل بسيط: أنشئ داخلها مجلداً جديداً باسم img بجانب مجلد css، ثم انسخ ملف showcase.jpg إليه من أي نسخة أخرى — كل النسخ تحمل نفس الصورة السليمة.`),
  h2(T`الخطوة 2: تحقق من اسم الملف وامتداده`),
  body(T`فعّل إظهار امتدادات الملفات في ويندوز كما شرحنا في القسم السادس، وتأكد أن الاسم الحقيقي هو showcase.jpg بحروف صغيرة دون امتداد مكرر.`),
  h2(T`الخطوة 3: تأكد من المسار في ملف التنسيقات`),
  body(T`افتح css/style.css وتأكد أن سطر الصورة يحمل المسار النسبي الصاعد بالضبط: ../img/showcase.jpg — بنقطتين وليس بنقطة واحدة، وبشرطة مائلة أمامية.`),
  h2(T`الخطوة 4: حدّث المتصفح بقوة وافحص الشبكة`),
  body(T`اضغط Ctrl مع F5 لتحديث قسري، ثم افتح أدوات المطور بمفتاح F12 وراقب تبويب Network: اختفاء خطأ 404 بجانب اسم الصورة يعني أن المشكلة حُلت.`),
  h2(T`الخطوة 5: طبّق الكود الاحترافي المحصّن`),
  body(T`هذا هو الأسلوب الذي أستخدمه في المشاريع الحقيقية بعد عشر سنوات في الميدان: دمج طبقة اللون الشفافة والصورة معاً في خاصية background واحدة داخل العنصر الزائف، بدلاً من الاعتماد على لون الأب الذي قد يحجب الصورة:`),
  ...codeBlock([
    T`/* القسم الترحيبي الرئيسي */`,
    T`.showcase {`,
    T`  color: #fff;          /* نصوص بيضاء */`,
    T`  height: 100vh;        /* ارتفاع الشاشة كاملاً */`,
    T`  position: relative;   /* مرجع للعناصر المطلقة بداخله */`,
    T`}`,
    T``,
    T`/* العنصر الزائف: طبقة اللون والصورة معاً */`,
    T`.showcase:before {`,
    T`  content: '';`,
    T`  background:`,
    T`    linear-gradient(var(--primary-color), var(--primary-color)),`,
    T`    url('../img/showcase.jpg') no-repeat center center / cover;`,
    T`  position: absolute;`,
    T`  top: 0;`,
    T`  left: 0;`,
    T`  width: 100%;`,
    T`  height: 100%;`,
    T`  z-index: -1;          /* يبقى خلف النصوص فقط */`,
    T`}`,
  ]),
  codeCaption(T`الكود المحصّن: اللون والصورة طبقتان في خاصية واحدة`),
  body(T`لماذا هذا الكود أمتن من الأصل؟ لأن طبقة اللون أصبحت جزءاً من نفس خلفية العنصر الزائف فوق الصورة مباشرة، فلم نعد نعتمد على لون العنصر الأب الذي كان قادراً على حجب الصورة خلفه. الطبقة الأولى في الترتيب (التدرج اللوني) تُرسم فوق الطبقة الثانية (الصورة) دائماً، والقيمة سالب واحد في z-index تبقي هذا كله خلف النصوص فقط. بهذا التغيير الواحد تختفي إمكانية اختفاء الصورة خلف لون الأب إلى الأبد.`),

  // Section 9
  h1(T`تاسعاً: قائمة الفحص النهائية`),
  body(T`قبل أن تحكم على أي كود بأنه خاطئ، مرّ على هذه القائمة بالترتيب — فهي تغطي تسعين بالمئة من مشاكل اختفاء الصور في الويب:`),
  bullet(T`أولاً: هل مجلد img موجود فعلاً بجانب مجلد css داخل جذر المشروع؟`),
  bullet(T`ثانياً: هل ملف showcase.jpg موجود داخله، واسمه بحروف صغيرة دون امتداد مكرر؟`),
  bullet(T`ثالثاً: هل المسار في ملف التنسيقات هو ../img/showcase.jpg بنقطتين؟`),
  bullet(T`رابعاً: هل مصدر الصورة محلي أم رابط إنترنت؟ إن كان رابطاً، استبدله بملف محلي.`),
  bullet(T`خامساً: هل حدّثت المتصفح تحديثاً قسرياً بـ Ctrl مع F5؟`),
  bullet(T`سادساً: هل فحصت تبويب Network في أدوات المطور بحثاً عن خطأ 404؟`),
  bullet(T`سابعاً: هل فككت ضغط المشروع كاملاً وفتحته من مجلد حقيقي على القرص؟`),
  bullet(T`ثامناً: إن استمرت المشكلة، هل طبّقت الكود المحصّن في الخطوة الخامسة؟`),

  // Section 10
  h1(T`عاشراً: لماذا يمكنك الوثوق بهذا التشخيص؟`),
  body(T`أتفهم إحباطك تماماً؛ فلا شيء يستنزف طاقة المتعلم مثل مشكلة تبدو بلا سبب. لكن دعني أخبرك بما تعلمته بعد عشر سنوات في تطوير الواجهات: تسعون بالمئة من حالات "الصورة لا تظهر" أسبابها ثلاثة فقط — ملف غير موجود في المكان المطلوب، أو مسار خاطئ، أو كاش قديم. وكودك لا علاقة له بالعيب في أغلب الحالات.`),
  body(T`لم أخمّن في هذا التقرير: فتحت ملفاتك فعلياً، وقارنت النسخ الست سطراً بسطر، وتحققت من سلامة ملف الصورة بايتاً بايت، ووجدت نسخة بلا مجلد صور إطلاقاً ونسختين تعتمدان على الإنترنت. هذه حقائق قابلة للتحقق بنفسك في دقائق عبر أدوات المطور كما شرحت.`),
  body(T`وعدي لك: طبّق الخطوات الخمس في القسم الثامن بالترتيب، وسترى صورة الخلفية تظهر خلال دقائق. وعندما تظهر، تذكّر أنك لم تكن تفتقر إلى المهارة — بل كنت تقاتل مشكلة في الملفات لا في الكود، وهذه بالضبط هي الخبرة التي تميز المبرمج المحترف عن المبتدئ: معرفة أين يبحث.`),
  body(T`بالتوفيق يا محمود، وأراك في المحاضرة التاسعة والأربعين وأنت أقوى مما كنت.`),
];

const doc = new Document({
  features: { updateFields: true },
  styles: {
    default: {
      document: {
        run: { font: fontAr, size: 24, rightToLeft: true },
        paragraph: { bidirectional: true },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
        },
      },
      headers: {
        default: new Header({
          children: [
            paraAr(runAr(T`تقرير مشكلة الصورة — المحاضرة 48`, { bold: true, size: 20, color: palette.primary }), {
              alignment: AlignmentType.CENTER,
            }),
          ],
        }),
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ children: [PageNumber.CURRENT], font: fontAr, size: 20 })],
            }),
          ],
        }),
      },
      children,
    },
  ],
});

const buffer = await Packer.toBuffer(doc);
fs.writeFileSync(outputPath, buffer);
