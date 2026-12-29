export type Lang = "en" | "ar";

const NAV_AR: Record<string, string> = {
  Home: "الرئيسية",
  Products: "المنتجات",
  Services: "الخدمات",
  "Our Brand": "علامتنا التجارية",
  About: "عن زعبيل فيد",
  Media: "المعرض",
  "Contact Us": "تواصل معنا",
  "Customer support": "دعم العملاء",
  "Useful links": "روابط مفيدة",
  "My account": "حسابي",
  "Order history": "سجل الطلبات",
  "Track my order": "تتبع طلبي",
  "Business quotes": "عروض أسعار الشركات",
  "Terms & conditions": "الشروط والأحكام",
  "Privacy policy": "سياسة الخصوصية",
  "Delivery & shipping": "التوصيل والشحن",
  "Refund & returns policy": "سياسة الإرجاع والاسترداد",
  FAQs: "الأسئلة الشائعة",
};

const UI_AR: Record<string, string> = {
  "Search the range": "ابحث في المنتجات",
  "Search feeds, supplements and hay": "ابحث عن الأعلاف والمكملات والتبن",
  "No products found.": "لم يتم العثور على منتجات.",
  "Price on request": "السعر عند الطلب",
  "Stay connected": "ابقَ على تواصل",
  "LET’S TALK": "تواصل معنا",
  Enquiries: "الاستفسارات",
  "Find us": "موقعنا",
  "Visiting hours": "ساعات العمل",
  "Buying for a business?": "هل تشتري لشركتك أو إسطبلك؟",
  "Request a quote": "اطلب عرض سعر",
  "Shop by": "تسوق حسب",
  Goal: "الهدف",
  "Shop all": "تسوق جميع",
  "Open menu": "فتح القائمة",
  "Close menu": "إغلاق القائمة",
  Search: "بحث",
  "Your cart": "سلة التسوق",
  Checkout: "إتمام الطلب",
  "Continue shopping": "مواصلة التسوق",
  "Add to cart": "أضف إلى السلة",
  "Out of stock": "غير متوفر حالياً",
  Subtotal: "المجموع الفرعي",
  Delivery: "التوصيل",
  Total: "الإجمالي",
  "Place order": "تأكيد الطلب",
  "Continue to payment": "المتابعة إلى الدفع",
  "Send enquiry": "إرسال الاستفسار",
  "Sending…": "جاري الإرسال…",
  "Apply": "تطبيق",
  "Discount code": "كود الخصم",
  "Track an order": "تتبع طلب",
  "Sign in": "تسجيل الدخول",
  "Sign out": "تسجيل الخروج",
  "Create account": "إنشاء حساب",
  "Order received": "تم استلام الطلب",
  "Thank you": "شكراً لك",
  "Complete your order": "أكمل طلبك",
  "Explore the range": "اكتشف التشكيلة",
  "Discover": "اكتشف",
  "Language": "اللغة",
  "English": "English",
  "Arabic": "العربية",
};

export function tr(lang: Lang, text: string): string {
  if (lang !== "ar") return text;
  return NAV_AR[text] ?? UI_AR[text] ?? text;
}

/** Prefixes internal storefront paths with /ar when browsing in Arabic. */
export function localeHref(lang: Lang, href: string): string {
  if (!href || !href.startsWith("/") || href.startsWith("//")) return href;
  if (href.startsWith("/admin") || href.startsWith("/api")) return href;
  if (lang === "ar") {
    if (href === "/ar" || href.startsWith("/ar/")) return href;
    return href === "/" ? "/ar" : `/ar${href}`;
  }
  if (href === "/ar") return "/";
  if (href.startsWith("/ar/")) return href.slice(3) || "/";
  return href;
}

/** Converts any current pathname between English and internal /ar routes. */
export function toggleLocalePath(pathname: string, target: Lang): string {
  const clean = pathname === "/ar" ? "/" : pathname.startsWith("/ar/") ? pathname.slice(3) || "/" : pathname;
  if (target === "ar") return clean === "/" ? "/ar" : `/ar${clean}`;
  return clean;
}
