import Link from "next/link";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Link href="/" className="logo">
              <span className="logo-mark">مب</span>مول البنات
            </Link>
            <p className="desc">
              وجهتكِ الفاخرة للتسوق أونلاين — نجمع أفضل المتاجر المحلية في مكان واحد
              موثوق، لكل امرأة تستحق الأفضل.
            </p>
            <div className="social-row">
              <a href="#" aria-label="انستجرام">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" />
                </svg>
              </a>
              <a href="#" aria-label="فيسبوك">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 8h2V5h-2a4 4 0 00-4 4v2H9v3h2v6h3v-6h2.5l.5-3H14V9a1 1 0 011-1z" />
                </svg>
              </a>
              <a href="#" aria-label="تيك توك">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 4v10.5a3.5 3.5 0 11-3-3.46" />
                  <path d="M14 4a5 5 0 005 5" />
                </svg>
              </a>
            </div>
          </div>
          <div>
            <h5>الشركة</h5>
            <ul>
              <li><Link href="/about">من نحن</Link></li>
              <li><Link href="/contact">تواصل معنا</Link></li>
              <li><a href="#">انضمي كمتجر</a></li>
              <li><a href="#">وظائف</a></li>
            </ul>
          </div>
          <div>
            <h5>الدعم</h5>
            <ul>
              <li><a href="#">الأسئلة الشائعة</a></li>
              <li><a href="#">الشحن والتوصيل</a></li>
              <li><a href="#">سياسة الاسترجاع</a></li>
              <li><a href="#">تتبع الطلب</a></li>
            </ul>
          </div>
          <div>
            <h5>قانوني</h5>
            <ul>
              <li><a href="#">الشروط والأحكام</a></li>
              <li><a href="#">سياسة الخصوصية</a></li>
              <li><a href="#">سياسة ملفات الارتباط</a></li>
            </ul>
          </div>
          <div>
            <h5>تسوقي</h5>
            <ul>
              <li><Link href="/shop?type=fashion">الأزياء</Link></li>
              <li><Link href="/shop?type=cosmetics">المكياج</Link></li>
              <li><Link href="/categories">كل التصنيفات</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 مول البنات. جميع الحقوق محفوظة.</span>
          <span>صُنع بحب لكل امرأة أنيقة 🌸</span>
        </div>
      </div>
    </footer>
  );
}
