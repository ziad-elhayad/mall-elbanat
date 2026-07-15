export default function NotFound() {
  return (
    <div className="wrap section">
      <div className="empty-state">
        <div className="icon-circle">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" />
            <path d="M9.5 9.5a3 3 0 015 0M9 15h6" />
          </svg>
        </div>
        <h3>الصفحة غير موجودة</h3>
        <p>عذرًا، لم نتمكن من العثور على الصفحة المطلوبة.</p>
        <a href="/" className="btn btn-primary">
          العودة للرئيسية
        </a>
      </div>
    </div>
  );
}
