export type DemoMessageRole = "student" | "ai" | "rep";

export type DemoThreadStatus = "ai_answered" | "needs_rep" | "answered";

export type DemoAuthorRole = "student" | "rep";

export type DemoChatMessage = {
  id: string;
  role: DemoMessageRole;
  text: string;
  authorName: string | null;
  createdAt: string;
};

export type DemoChatThread = {
  id: string;
  title: string;
  details: string;
  authorName: string;
  authorRole: DemoAuthorRole;
  urgent: boolean;
  status: DemoThreadStatus;
  studentReadAt: string | null;
  repReadAt: string | null;
  createdAt: string;
  updatedAt: string;
  messages: DemoChatMessage[];
};

export function buildDemoOwnerKey(role: DemoAuthorRole, name: string): string {
  const normalized = name.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase();
  return `${role}:${normalized}`;
}

export function isKnownDemoQuestion(text: string): boolean {
  return /تظلم|درجات|درجة|control|grade|appeal|نتيجة|قواعد البيانات|database|مجموعة|group|schedule|جدول/.test(text.toLowerCase());
}

export function getDemoAiReply(text: string, urgent: boolean): string {
  const normalized = text.toLowerCase();
  if (urgent || /طوارئ|إغماء|تعبان|دمي|emergency|fainted|unwell/.test(normalized)) {
    return "تم تصعيد الحالة للعناية الفورية ومندوب الدفعة. لو الموضوع صحي أو خطر مباشر، توجه للوحدة الطبية الآن ولا تنتظر الرد.";
  }
  if (/تظلم|درجات|درجة|control|grade|appeal/.test(normalized)) {
    return "هذا الإجراء موثّق: اذهب للكنترول، الدور الثاني، مكتب 204، املأ طلب التظلم واحتفظ بإثبات الاستلام.";
  }
  if (/نتيجة|قواعد البيانات|grades|database/.test(normalized)) {
    return "شغالين على حل مشكلة ظهور النتيجة وهنبلغك عند تحديث الحالة. اتأكد من الصفحة خلال ساعات العمل الرسمية.";
  }
  if (/مجموعة|group|schedule|جدول/.test(normalized)) {
    return "تغيير المجموعة يحتاج مراجعة مندوب الدفعة. وصلت مشكلتك للصندوق وهتظهر له للمتابعة.";
  }
  return "وصلت مشكلتك وأنا محتاج تفاصيل أطول لأقدر أحدد القرار الصح. اذكر اسم المادة أو الجهة التي تتعامل معها وما الخطوة التي ظهرت لك.";
}

export function planDemoAiReply(text: string, urgent: boolean): { status: DemoThreadStatus; reply: string } {
  const known = isKnownDemoQuestion(text);
  return {
    status: known ? "ai_answered" : "needs_rep",
    reply: known
      ? getDemoAiReply(text, urgent)
      : "حاضر، هوصل طلبك لمناديب الدفعة. استناني شوية وهيردوا عليك هنا.",
  };
}
