/**
 * نظام حجز مقاعد العيد - M&M Barber Shop
 * تم التطوير بواسطة Eng Kareem Ahmed
 */

class EidBooking {
    constructor() {
        // رقم واتساب محمد
        this.whatsappNumber = '201503258404';
        
        // أيام الحجز وعداداتها
        this.days = {
            tuesday: { name: 'الثلاثاء', counter: 1 },
            wednesday: { name: 'الأربعاء', counter: 1 },
            thursday: { name: 'الخميس', counter: 1 }
        };
        
        // تحميل البيانات المحفوظة
        this.loadSavedData();
        
        this.visits = parseInt(localStorage.getItem('eidVisits')) || 1;
        this.selectedDay = null;
        
        // تحديث الواجهة
        this.updateCodeDisplay();
        this.updateVisitorCount();
    }

    // تحميل العدادات المحفوظة
    loadSavedData() {
        const saved = localStorage.getItem('eidCounters');
        if (saved) {
            this.days = JSON.parse(saved);
        }
    }

    // حفظ العدادات
    saveCounters() {
        localStorage.setItem('eidCounters', JSON.stringify(this.days));
    }

    // اختيار يوم
    selectDay(dayKey) {
        this.selectedDay = dayKey;
        
        // تحديث شكل الأزرار
        document.querySelectorAll('.day-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.getElementById(`btn-${dayKey}`).classList.add('active');
        
        // إظهار معلومات اليوم المختار
        const infoDiv = document.getElementById('selectedDayInfo');
        document.getElementById('selectedDayText').innerText = this.days[dayKey].name;
        infoDiv.style.display = 'flex';
        
        // تفعيل زر واتساب
        document.getElementById('whatsappBtn').disabled = false;
        
        // تحديث عرض الكود
        this.updateCodeDisplay();
    }

    // الحصول على الكود الحالي
    getCurrentCode() {
        if (!this.selectedDay) return '--';
        return this.days[this.selectedDay].counter;
    }

    // إنشاء كود جديد
    generateNewCode() {
        if (!this.selectedDay) return null;
        
        const code = this.days[this.selectedDay].counter;
        this.days[this.selectedDay].counter++;
        this.saveCounters();
        return code;
    }

    // تنسيق رسالة واتساب
    formatMessage(name, phone, dayName, code) {
        return `🎉 *حجز مقعد العيد - M&M* 🎉
━━━━━━━━━━━━━━
👤 *الاسم:* ${name}
📞 *الجوال:* ${phone}
📅 *اليوم:* ${dayName}
🔢 *كود الحجز:* ${code}
━━━━━━━━━━━━━━
✨ تم الحجز بنجاح
🌙 كل عام وأنتم بخير`;
    }

    // إرسال إلى واتساب
    sendToWhatsApp() {
        // التحقق من اختيار اليوم
        if (!this.selectedDay) {
            this.showError('❌ اختر اليوم أولاً');
            return;
        }

        // الحصول على قيم المدخلات
        const name = document.getElementById('customerName').value.trim();
        const phone = document.getElementById('customerPhone').value.trim();

        // التحقق من الحقول
        if (!name || !phone) {
            this.showError('❌ املأ جميع الحقول');
            return;
        }

        // التحقق من صحة رقم الجوال
        if (!/^(010|011|012|015)\d{8}$/.test(phone)) {
            this.showError('❌ رقم الجوال غير صحيح');
            return;
        }

        // إنشاء كود جديد
        const code = this.generateNewCode();
        if (!code) return;

        const dayName = this.days[this.selectedDay].name;
        const message = this.formatMessage(name, phone, dayName, code);

        // فتح واتساب
        window.open(`https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank');

        // عرض رسالة نجاح
        this.showSuccess(`✅ تم تجهيز الحجز!
📅 اليوم: ${dayName}
🔢 الكود: ${code}
👤 ${name}`);

        // تنظيف الحقول
        document.getElementById('customerName').value = '';
        document.getElementById('customerPhone').value = '';
        
        // تحديث الواجهة
        this.updateCodeDisplay();
    }

    // تحديث عرض الكود
    updateCodeDisplay() {
        document.getElementById('currentCode').textContent = this.getCurrentCode();
    }

    // تحديث عداد الزوار
    updateVisitorCount() {
        document.getElementById('visitorCount').textContent = this.visits;
    }

    // زيادة عداد الزوار
    incrementVisits() {
        this.visits++;
        localStorage.setItem('eidVisits', this.visits);
        this.updateVisitorCount();
    }

    // عرض رسالة خطأ
    showError(message) {
        const errorDiv = document.getElementById('errorMessage');
        const errorText = document.getElementById('errorText');
        
        errorText.innerText = message;
        errorDiv.style.display = 'flex';
        
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 3000);
    }

    // عرض رسالة نجاح
    showSuccess(message) {
        const alertDiv = document.getElementById('alert');
        alertDiv.textContent = message;
        alertDiv.classList.add('show');
        
        setTimeout(() => {
            alertDiv.classList.remove('show');
        }, 4000);
    }
}

// تهيئة النظام
const eid = new EidBooking();

// دوال عامة للاستخدام من HTML
window.selectDay = (day) => eid.selectDay(day);
window.sendToWhatsApp = () => eid.sendToWhatsApp();

// عند تحميل الصفحة
window.addEventListener('load', () => {
    // إخفاء شاشة التحميل بعد ثانيتين
    setTimeout(() => {
        document.getElementById('splashScreen').classList.add('hide');
        document.getElementById('mainContent').style.opacity = '1';
        eid.incrementVisits();
    }, 1500);
});