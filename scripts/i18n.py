# Generates src/i18n/*.json and src/i18n/index.ts.
# Machine-drafted except en/id; every language needs a native-speaker review (see README).
import json, os

KEYS = ["_name", "open", "title", "close", "profiles", "pLowVision", "pSenior", "pReading", "pMotion",
        "textSize", "spacing", "contrast", "contrastOff", "contrastHigh", "contrastDark", "contrastLight",
        "easy", "easyHint", "font", "motion", "guide", "cursor", "saturation", "satLow", "satGray", "align",
        "dataSaver", "dataSaverHint", "readAloud", "tapToRead", "readPage", "stop", "speed", "noVoice",
        "outline", "noHeadings", "skip", "showImage", "reset", "language", "level", "about"]

L = {}

L["en"] = ["English", "Accessibility options", "Accessibility", "Close", "Profiles", "Low vision", "Older users", "Reading difficulty", "Motion sensitive",
  "Text size", "Text spacing", "Contrast", "Off", "High", "Dark", "Light",
  "Easy mode", "Bigger buttons, underlined links", "Readable font", "Stop motion", "Reading guide", "Big cursor", "Colors", "Soft", "Gray", "Align text",
  "Data saver", "Hide images until tapped", "Read aloud", "Tap text to hear it", "Read this page", "Stop", "Speed", "Your device has no voice for this language.",
  "Page outline", "No headings found on this page.", "Skip to main content", "Show image", "Reset all", "Language", "Level", "Padiway · open source"]

L["id"] = ["Bahasa Indonesia", "Pilihan aksesibilitas", "Aksesibilitas", "Tutup", "Profil", "Penglihatan lemah", "Lansia", "Sulit membaca", "Peka gerakan",
  "Ukuran huruf", "Jarak teks", "Kontras", "Mati", "Tinggi", "Gelap", "Terang",
  "Mode mudah", "Tombol lebih besar, tautan bergaris bawah", "Huruf mudah dibaca", "Hentikan animasi", "Pemandu baca", "Kursor besar", "Warna", "Lembut", "Abu-abu", "Ratakan teks",
  "Hemat data", "Gambar muncul kalau diketuk", "Bacakan", "Ketuk teks untuk mendengarnya", "Bacakan halaman ini", "Berhenti", "Kecepatan", "HP ini belum punya suara untuk bahasa ini.",
  "Kerangka halaman", "Tidak ada judul di halaman ini.", "Lompat ke isi utama", "Tampilkan gambar", "Kembalikan semua", "Bahasa", "Tingkat", "Padiway · open source"]

L["ar"] = ["العربية", "خيارات إمكانية الوصول", "إمكانية الوصول", "إغلاق", "الملفات الجاهزة", "ضعف البصر", "كبار السن", "صعوبة القراءة", "الحساسية للحركة",
  "حجم النص", "تباعد النص", "التباين", "إيقاف", "عالٍ", "داكن", "فاتح",
  "الوضع السهل", "أزرار أكبر وروابط مسطّرة", "خط سهل القراءة", "إيقاف الحركة", "دليل القراءة", "مؤشر كبير", "الألوان", "هادئة", "رمادي", "محاذاة النص",
  "توفير البيانات", "إخفاء الصور حتى يتم النقر عليها", "القراءة بصوت عالٍ", "انقر على النص لسماعه", "اقرأ هذه الصفحة", "إيقاف", "السرعة", "لا يوجد صوت لهذه اللغة على جهازك.",
  "مخطط الصفحة", "لا توجد عناوين في هذه الصفحة.", "انتقل إلى المحتوى الرئيسي", "إظهار الصورة", "إعادة تعيين الكل", "اللغة", "المستوى", "Padiway · مفتوح المصدر"]

L["es"] = ["Español", "Opciones de accesibilidad", "Accesibilidad", "Cerrar", "Perfiles", "Baja visión", "Personas mayores", "Dificultad lectora", "Sensible al movimiento",
  "Tamaño del texto", "Espaciado del texto", "Contraste", "No", "Alto", "Oscuro", "Claro",
  "Modo fácil", "Botones más grandes, enlaces subrayados", "Fuente legible", "Detener animaciones", "Guía de lectura", "Cursor grande", "Colores", "Suaves", "Grises", "Alinear texto",
  "Ahorro de datos", "Ocultar imágenes hasta tocarlas", "Leer en voz alta", "Toca un texto para oírlo", "Leer esta página", "Detener", "Velocidad", "Tu dispositivo no tiene voz para este idioma.",
  "Estructura de la página", "No hay títulos en esta página.", "Saltar al contenido principal", "Mostrar imagen", "Restablecer todo", "Idioma", "Nivel", "Padiway · código abierto"]

L["pt"] = ["Português", "Opções de acessibilidade", "Acessibilidade", "Fechar", "Perfis", "Baixa visão", "Pessoas idosas", "Dificuldade de leitura", "Sensível a movimento",
  "Tamanho do texto", "Espaçamento do texto", "Contraste", "Desligado", "Alto", "Escuro", "Claro",
  "Modo fácil", "Botões maiores, links sublinhados", "Fonte legível", "Parar animações", "Guia de leitura", "Cursor grande", "Cores", "Suaves", "Cinza", "Alinhar texto",
  "Economia de dados", "Ocultar imagens até tocar", "Ler em voz alta", "Toque no texto para ouvir", "Ler esta página", "Parar", "Velocidade", "Seu aparelho não tem voz para este idioma.",
  "Estrutura da página", "Nenhum título nesta página.", "Pular para o conteúdo principal", "Mostrar imagem", "Redefinir tudo", "Idioma", "Nível", "Padiway · código aberto"]

L["fr"] = ["Français", "Options d’accessibilité", "Accessibilité", "Fermer", "Profils", "Malvoyance", "Personnes âgées", "Difficulté de lecture", "Sensible aux mouvements",
  "Taille du texte", "Espacement du texte", "Contraste", "Désactivé", "Élevé", "Sombre", "Clair",
  "Mode facile", "Boutons plus grands, liens soulignés", "Police lisible", "Arrêter les animations", "Guide de lecture", "Grand curseur", "Couleurs", "Douces", "Gris", "Aligner le texte",
  "Économie de données", "Masquer les images jusqu’au toucher", "Lecture à voix haute", "Touchez un texte pour l’entendre", "Lire cette page", "Arrêter", "Vitesse", "Votre appareil n’a pas de voix pour cette langue.",
  "Plan de la page", "Aucun titre sur cette page.", "Aller au contenu principal", "Afficher l’image", "Tout réinitialiser", "Langue", "Niveau", "Padiway · open source"]

L["de"] = ["Deutsch", "Barrierefreiheit-Optionen", "Barrierefreiheit", "Schließen", "Profile", "Sehschwäche", "Ältere Menschen", "Leseschwäche", "Bewegungsempfindlich",
  "Textgröße", "Textabstand", "Kontrast", "Aus", "Hoch", "Dunkel", "Hell",
  "Einfacher Modus", "Größere Schaltflächen, unterstrichene Links", "Lesbare Schrift", "Animationen stoppen", "Lesehilfe", "Großer Mauszeiger", "Farben", "Sanft", "Grau", "Text ausrichten",
  "Datensparen", "Bilder erst beim Antippen laden", "Vorlesen", "Text antippen zum Anhören", "Diese Seite vorlesen", "Stopp", "Tempo", "Ihr Gerät hat keine Stimme für diese Sprache.",
  "Seitenstruktur", "Keine Überschriften auf dieser Seite.", "Zum Hauptinhalt springen", "Bild anzeigen", "Alles zurücksetzen", "Sprache", "Stufe", "Padiway · Open Source"]

L["it"] = ["Italiano", "Opzioni di accessibilità", "Accessibilità", "Chiudi", "Profili", "Ipovisione", "Persone anziane", "Difficoltà di lettura", "Sensibile al movimento",
  "Dimensione del testo", "Spaziatura del testo", "Contrasto", "No", "Alto", "Scuro", "Chiaro",
  "Modalità facile", "Pulsanti più grandi, link sottolineati", "Carattere leggibile", "Ferma animazioni", "Guida alla lettura", "Cursore grande", "Colori", "Tenui", "Grigio", "Allinea testo",
  "Risparmio dati", "Nascondi immagini finché non tocchi", "Leggi ad alta voce", "Tocca un testo per ascoltarlo", "Leggi questa pagina", "Ferma", "Velocità", "Il dispositivo non ha una voce per questa lingua.",
  "Struttura della pagina", "Nessun titolo in questa pagina.", "Vai al contenuto principale", "Mostra immagine", "Ripristina tutto", "Lingua", "Livello", "Padiway · open source"]

L["nl"] = ["Nederlands", "Toegankelijkheidsopties", "Toegankelijkheid", "Sluiten", "Profielen", "Slechtziend", "Ouderen", "Leesproblemen", "Gevoelig voor beweging",
  "Tekstgrootte", "Tekstafstand", "Contrast", "Uit", "Hoog", "Donker", "Licht",
  "Eenvoudige modus", "Grotere knoppen, onderstreepte links", "Leesbaar lettertype", "Animaties stoppen", "Leeshulp", "Grote cursor", "Kleuren", "Zacht", "Grijs", "Tekst uitlijnen",
  "Databesparing", "Afbeeldingen pas tonen bij tikken", "Voorlezen", "Tik op tekst om te luisteren", "Deze pagina voorlezen", "Stop", "Snelheid", "Je apparaat heeft geen stem voor deze taal.",
  "Pagina-overzicht", "Geen koppen op deze pagina.", "Naar hoofdinhoud", "Afbeelding tonen", "Alles herstellen", "Taal", "Niveau", "Padiway · open source"]

L["pl"] = ["Polski", "Opcje dostępności", "Dostępność", "Zamknij", "Profile", "Słabe widzenie", "Osoby starsze", "Trudności w czytaniu", "Wrażliwość na ruch",
  "Rozmiar tekstu", "Odstępy w tekście", "Kontrast", "Wył.", "Wysoki", "Ciemny", "Jasny",
  "Tryb prosty", "Większe przyciski, podkreślone linki", "Czytelna czcionka", "Zatrzymaj animacje", "Linijka do czytania", "Duży kursor", "Kolory", "Stonowane", "Szarość", "Wyrównaj tekst",
  "Oszczędzanie danych", "Ukryj obrazy do dotknięcia", "Czytaj na głos", "Dotknij tekstu, aby go usłyszeć", "Przeczytaj tę stronę", "Zatrzymaj", "Szybkość", "Urządzenie nie ma głosu dla tego języka.",
  "Struktura strony", "Brak nagłówków na tej stronie.", "Przejdź do treści głównej", "Pokaż obraz", "Resetuj wszystko", "Język", "Poziom", "Padiway · open source"]

L["ru"] = ["Русский", "Настройки доступности", "Доступность", "Закрыть", "Профили", "Слабое зрение", "Пожилые люди", "Трудности чтения", "Чувствительность к движению",
  "Размер текста", "Интервалы текста", "Контраст", "Выкл.", "Высокий", "Тёмный", "Светлый",
  "Простой режим", "Крупные кнопки, подчёркнутые ссылки", "Удобный шрифт", "Остановить анимацию", "Линейка для чтения", "Большой курсор", "Цвета", "Мягкие", "Серые", "Выровнять текст",
  "Экономия трафика", "Скрыть картинки до нажатия", "Читать вслух", "Нажмите на текст, чтобы услышать", "Прочитать страницу", "Стоп", "Скорость", "На устройстве нет голоса для этого языка.",
  "Структура страницы", "На странице нет заголовков.", "Перейти к основному содержимому", "Показать изображение", "Сбросить всё", "Язык", "Уровень", "Padiway · открытый код"]

L["uk"] = ["Українська", "Налаштування доступності", "Доступність", "Закрити", "Профілі", "Слабкий зір", "Літні люди", "Труднощі з читанням", "Чутливість до руху",
  "Розмір тексту", "Інтервали тексту", "Контраст", "Вимк.", "Високий", "Темний", "Світлий",
  "Простий режим", "Більші кнопки, підкреслені посилання", "Зручний шрифт", "Зупинити анімацію", "Лінійка для читання", "Великий курсор", "Кольори", "М’які", "Сірі", "Вирівняти текст",
  "Економія трафіку", "Ховати зображення до натискання", "Читати вголос", "Натисніть на текст, щоб почути", "Прочитати сторінку", "Стоп", "Швидкість", "На пристрої немає голосу для цієї мови.",
  "Структура сторінки", "На сторінці немає заголовків.", "Перейти до основного вмісту", "Показати зображення", "Скинути все", "Мова", "Рівень", "Padiway · відкритий код"]

L["tr"] = ["Türkçe", "Erişilebilirlik seçenekleri", "Erişilebilirlik", "Kapat", "Profiller", "Az görme", "Yaşlı kullanıcılar", "Okuma güçlüğü", "Harekete duyarlı",
  "Metin boyutu", "Metin aralığı", "Kontrast", "Kapalı", "Yüksek", "Koyu", "Açık",
  "Kolay mod", "Daha büyük düğmeler, altı çizili bağlantılar", "Okunaklı yazı tipi", "Animasyonları durdur", "Okuma kılavuzu", "Büyük imleç", "Renkler", "Yumuşak", "Gri", "Metni hizala",
  "Veri tasarrufu", "Resimleri dokununca göster", "Sesli oku", "Dinlemek için metne dokunun", "Bu sayfayı oku", "Durdur", "Hız", "Cihazınızda bu dil için ses yok.",
  "Sayfa yapısı", "Bu sayfada başlık yok.", "Ana içeriğe geç", "Resmi göster", "Tümünü sıfırla", "Dil", "Seviye", "Padiway · açık kaynak"]

L["fa"] = ["فارسی", "گزینه‌های دسترس‌پذیری", "دسترس‌پذیری", "بستن", "پروفایل‌ها", "کم‌بینایی", "سالمندان", "دشواری در خواندن", "حساس به حرکت",
  "اندازه متن", "فاصله متن", "کنتراست", "خاموش", "بالا", "تیره", "روشن",
  "حالت ساده", "دکمه‌های بزرگ‌تر، پیوندهای زیرخط‌دار", "قلم خوانا", "توقف پویانمایی", "راهنمای خواندن", "نشانگر بزرگ", "رنگ‌ها", "ملایم", "خاکستری", "ترازبندی متن",
  "صرفه‌جویی در داده", "پنهان کردن تصاویر تا لمس", "خواندن با صدای بلند", "برای شنیدن روی متن بزنید", "خواندن این صفحه", "توقف", "سرعت", "دستگاه شما برای این زبان صدایی ندارد.",
  "ساختار صفحه", "در این صفحه عنوانی نیست.", "رفتن به محتوای اصلی", "نمایش تصویر", "بازنشانی همه", "زبان", "سطح", "Padiway · متن‌باز"]

L["ur"] = ["اردو", "رسائی کے اختیارات", "رسائی", "بند کریں", "پروفائل", "کمزور نظر", "بزرگ افراد", "پڑھنے میں دشواری", "حرکت سے حساس",
  "متن کا سائز", "متن کا فاصلہ", "کنٹراسٹ", "بند", "زیادہ", "گہرا", "ہلکا",
  "آسان موڈ", "بڑے بٹن، خط کشیدہ لنکس", "آسانی سے پڑھا جانے والا فونٹ", "حرکت روکیں", "پڑھنے کی رہنمائی", "بڑا کرسر", "رنگ", "ہلکے", "سرمئی", "متن سیدھا کریں",
  "ڈیٹا کی بچت", "تصاویر چھونے تک چھپائیں", "بلند آواز سے پڑھیں", "سننے کے لیے متن کو چھوئیں", "یہ صفحہ پڑھیں", "روکیں", "رفتار", "آپ کے آلے میں اس زبان کی آواز نہیں ہے۔",
  "صفحے کا خاکہ", "اس صفحے پر کوئی عنوان نہیں۔", "مرکزی مواد پر جائیں", "تصویر دکھائیں", "سب ری سیٹ کریں", "زبان", "سطح", "Padiway · اوپن سورس"]

L["hi"] = ["हिन्दी", "सुलभता विकल्प", "सुलभता", "बंद करें", "प्रोफ़ाइल", "कम दृष्टि", "बुज़ुर्ग", "पढ़ने में कठिनाई", "गति के प्रति संवेदनशील",
  "टेक्स्ट का आकार", "टेक्स्ट की दूरी", "कंट्रास्ट", "बंद", "उच्च", "गहरा", "हल्का",
  "आसान मोड", "बड़े बटन, रेखांकित लिंक", "पढ़ने में आसान फ़ॉन्ट", "एनिमेशन रोकें", "पढ़ने की गाइड", "बड़ा कर्सर", "रंग", "हल्के", "ग्रे", "टेक्स्ट संरेखित करें",
  "डेटा बचत", "छूने तक चित्र छिपाएँ", "पढ़कर सुनाएँ", "सुनने के लिए टेक्स्ट छुएँ", "यह पेज पढ़ें", "रोकें", "गति", "आपके डिवाइस में इस भाषा की आवाज़ नहीं है।",
  "पेज की रूपरेखा", "इस पेज पर कोई शीर्षक नहीं है।", "मुख्य सामग्री पर जाएँ", "चित्र दिखाएँ", "सब रीसेट करें", "भाषा", "स्तर", "Padiway · ओपन सोर्स"]

L["bn"] = ["বাংলা", "অ্যাক্সেসিবিলিটি বিকল্প", "অ্যাক্সেসিবিলিটি", "বন্ধ করুন", "প্রোফাইল", "দৃষ্টিশক্তি কম", "বয়স্ক ব্যবহারকারী", "পড়তে অসুবিধা", "নড়াচড়ায় সংবেদনশীল",
  "লেখার আকার", "লেখার ফাঁক", "কনট্রাস্ট", "বন্ধ", "উচ্চ", "গাঢ়", "হালকা",
  "সহজ মোড", "বড় বোতাম, আন্ডারলাইন করা লিঙ্ক", "সহজপাঠ্য ফন্ট", "অ্যানিমেশন থামান", "পড়ার গাইড", "বড় কার্সর", "রং", "নরম", "ধূসর", "লেখা সারিবদ্ধ করুন",
  "ডেটা সাশ্রয়", "ছোঁয়া পর্যন্ত ছবি লুকান", "জোরে পড়ুন", "শুনতে লেখায় ছুঁয়ে দিন", "এই পাতা পড়ুন", "থামান", "গতি", "আপনার ডিভাইসে এই ভাষার কণ্ঠ নেই।",
  "পাতার কাঠামো", "এই পাতায় কোনো শিরোনাম নেই।", "মূল বিষয়বস্তুতে যান", "ছবি দেখান", "সব রিসেট করুন", "ভাষা", "স্তর", "Padiway · ওপেন সোর্স"]

L["zh"] = ["中文（简体）", "无障碍选项", "无障碍", "关闭", "预设", "视力不佳", "老年用户", "阅读困难", "对动态敏感",
  "文字大小", "文字间距", "对比度", "关", "高", "深色", "浅色",
  "简易模式", "按钮更大，链接加下划线", "易读字体", "停止动画", "阅读辅助线", "大光标", "颜色", "柔和", "灰度", "文字对齐",
  "节省流量", "点击后才显示图片", "朗读", "点击文字即可收听", "朗读本页", "停止", "语速", "您的设备没有该语言的语音。",
  "页面大纲", "本页没有标题。", "跳到主要内容", "显示图片", "全部重置", "语言", "级别", "Padiway · 开源"]

L["ja"] = ["日本語", "アクセシビリティ設定", "アクセシビリティ", "閉じる", "プロフィール", "弱視", "高齢の方", "読むのが苦手", "動きに敏感",
  "文字サイズ", "文字の間隔", "コントラスト", "オフ", "高", "ダーク", "ライト",
  "かんたんモード", "大きなボタン、下線付きリンク", "読みやすいフォント", "アニメーション停止", "読書ガイド", "大きなカーソル", "色", "控えめ", "グレー", "文字揃え",
  "データ節約", "タップするまで画像を非表示", "読み上げ", "文字をタップして聞く", "このページを読み上げ", "停止", "速さ", "この言語の音声が端末にありません。",
  "ページ構成", "このページには見出しがありません。", "メインコンテンツへ移動", "画像を表示", "すべてリセット", "言語", "レベル", "Padiway · オープンソース"]

L["ko"] = ["한국어", "접근성 옵션", "접근성", "닫기", "프로필", "저시력", "고령 사용자", "읽기 어려움", "움직임에 민감",
  "글자 크기", "글자 간격", "대비", "끔", "높음", "어둡게", "밝게",
  "쉬운 모드", "더 큰 버튼, 밑줄 링크", "읽기 쉬운 글꼴", "애니메이션 멈춤", "읽기 가이드", "큰 커서", "색상", "부드럽게", "회색", "텍스트 정렬",
  "데이터 절약", "탭할 때까지 이미지 숨김", "소리 내어 읽기", "텍스트를 탭하면 들려줍니다", "이 페이지 읽기", "중지", "속도", "기기에 이 언어의 음성이 없습니다.",
  "페이지 구조", "이 페이지에는 제목이 없습니다.", "본문으로 건너뛰기", "이미지 보기", "모두 초기화", "언어", "단계", "Padiway · 오픈 소스"]

L["vi"] = ["Tiếng Việt", "Tùy chọn trợ năng", "Trợ năng", "Đóng", "Hồ sơ", "Thị lực kém", "Người cao tuổi", "Khó đọc", "Nhạy cảm chuyển động",
  "Cỡ chữ", "Giãn cách chữ", "Độ tương phản", "Tắt", "Cao", "Tối", "Sáng",
  "Chế độ dễ dùng", "Nút to hơn, liên kết gạch chân", "Phông chữ dễ đọc", "Dừng hiệu ứng động", "Thước đọc", "Con trỏ lớn", "Màu sắc", "Dịu", "Xám", "Căn lề chữ",
  "Tiết kiệm dữ liệu", "Ẩn ảnh cho đến khi chạm", "Đọc to", "Chạm vào chữ để nghe", "Đọc trang này", "Dừng", "Tốc độ", "Thiết bị chưa có giọng đọc cho ngôn ngữ này.",
  "Dàn ý trang", "Trang này không có tiêu đề.", "Chuyển đến nội dung chính", "Hiện ảnh", "Đặt lại tất cả", "Ngôn ngữ", "Mức", "Padiway · mã nguồn mở"]

L["th"] = ["ไทย", "ตัวเลือกการเข้าถึง", "การเข้าถึง", "ปิด", "โปรไฟล์", "สายตาเลือนราง", "ผู้สูงอายุ", "อ่านลำบาก", "ไวต่อการเคลื่อนไหว",
  "ขนาดตัวอักษร", "ระยะห่างข้อความ", "คอนทราสต์", "ปิด", "สูง", "มืด", "สว่าง",
  "โหมดง่าย", "ปุ่มใหญ่ขึ้น ลิงก์ขีดเส้นใต้", "แบบอักษรอ่านง่าย", "หยุดภาพเคลื่อนไหว", "แถบช่วยอ่าน", "เคอร์เซอร์ใหญ่", "สี", "นุ่มนวล", "ขาวดำ", "จัดแนวข้อความ",
  "ประหยัดเน็ต", "ซ่อนรูปจนกว่าจะแตะ", "อ่านออกเสียง", "แตะข้อความเพื่อฟัง", "อ่านหน้านี้", "หยุด", "ความเร็ว", "อุปกรณ์ของคุณไม่มีเสียงสำหรับภาษานี้",
  "โครงร่างหน้า", "ไม่มีหัวข้อในหน้านี้", "ข้ามไปยังเนื้อหาหลัก", "แสดงรูป", "รีเซ็ตทั้งหมด", "ภาษา", "ระดับ", "Padiway · โอเพนซอร์ส"]

L["ms"] = ["Bahasa Melayu", "Pilihan kebolehcapaian", "Kebolehcapaian", "Tutup", "Profil", "Rabun", "Warga emas", "Sukar membaca", "Sensitif pergerakan",
  "Saiz teks", "Jarak teks", "Kontras", "Mati", "Tinggi", "Gelap", "Cerah",
  "Mod mudah", "Butang lebih besar, pautan bergaris", "Fon mudah dibaca", "Hentikan animasi", "Panduan membaca", "Kursor besar", "Warna", "Lembut", "Kelabu", "Jajarkan teks",
  "Jimat data", "Sembunyikan gambar hingga disentuh", "Bacakan", "Sentuh teks untuk mendengarnya", "Bacakan halaman ini", "Berhenti", "Kelajuan", "Peranti anda tiada suara untuk bahasa ini.",
  "Rangka halaman", "Tiada tajuk di halaman ini.", "Langkau ke kandungan utama", "Tunjuk gambar", "Set semula semua", "Bahasa", "Tahap", "Padiway · sumber terbuka"]

L["fil"] = ["Filipino", "Mga opsyon sa accessibility", "Accessibility", "Isara", "Mga profile", "Malabong paningin", "Nakatatanda", "Hirap magbasa", "Sensitibo sa galaw",
  "Laki ng teksto", "Agwat ng teksto", "Contrast", "Off", "Mataas", "Madilim", "Maliwanag",
  "Madaling mode", "Mas malalaking button, may salungguhit ang link", "Madaling basahing font", "Ihinto ang animation", "Gabay sa pagbasa", "Malaking cursor", "Kulay", "Malambot", "Gray", "I-align ang teksto",
  "Tipid-data", "Itago ang larawan hanggang i-tap", "Basahin nang malakas", "I-tap ang teksto para marinig", "Basahin ang pahinang ito", "Ihinto", "Bilis", "Walang boses ang device mo para sa wikang ito.",
  "Balangkas ng pahina", "Walang heading sa pahinang ito.", "Lumaktaw sa pangunahing nilalaman", "Ipakita ang larawan", "I-reset lahat", "Wika", "Antas", "Padiway · open source"]

L["jv"] = ["Basa Jawa", "Pilihan aksesibilitas", "Aksesibilitas", "Tutup", "Profil", "Paningal kurang", "Wong sepuh", "Angel maca", "Sensitif obahan",
  "Ukuran aksara", "Jarak tulisan", "Kontras", "Mati", "Dhuwur", "Peteng", "Padhang",
  "Mode gampang", "Tombol luwih gedhe, link digaris ngisor", "Aksara gampang diwaca", "Mandhegake animasi", "Panuntun maca", "Kursor gedhe", "Werna", "Alus", "Abu-abu", "Rata tulisan",
  "Irit data", "Gambar metu yen ditutul", "Wacakake", "Tutul tulisan kanggo ngrungokake", "Wacakake kaca iki", "Mandheg", "Kacepetan", "HP iki durung duwe swara kanggo basa iki.",
  "Kerangka kaca", "Ora ana irah-irahan ing kaca iki.", "Mlumpat menyang isi utama", "Tampilake gambar", "Balekake kabeh", "Basa", "Tingkat", "Padiway · open source"]

L["su"] = ["Basa Sunda", "Pilihan aksésibilitas", "Aksésibilitas", "Tutup", "Profil", "Paningal kirang", "Kolot", "Hésé maca", "Sénsitif kana gerakan",
  "Ukuran aksara", "Jarak téks", "Kontras", "Pareum", "Luhur", "Poék", "Caang",
  "Modeu gampil", "Tombol langkung ageung, tutumbu digarisan", "Aksara gampil dibaca", "Eureunkeun animasi", "Pituduh maca", "Kursor ageung", "Warna", "Lemes", "Kulawu", "Rata téks",
  "Hemat data", "Gambar muncul upami diketeuk", "Bacakeun", "Keteuk téks pikeun ngadangukeun", "Bacakeun kaca ieu", "Eureun", "Laju", "HP ieu teu acan gaduh sora kanggo basa ieu.",
  "Kerangka kaca", "Teu aya judul dina kaca ieu.", "Luncat ka eusi utama", "Témbongkeun gambar", "Balikkeun sadayana", "Basa", "Tingkat", "Padiway · open source"]

L["sw"] = ["Kiswahili", "Chaguo za ufikivu", "Ufikivu", "Funga", "Wasifu", "Uoni hafifu", "Wazee", "Ugumu wa kusoma", "Nyeti kwa mwendo",
  "Ukubwa wa maandishi", "Nafasi ya maandishi", "Utofautishaji", "Zima", "Juu", "Giza", "Mwanga",
  "Hali rahisi", "Vitufe vikubwa, viungo vilivyopigiwa mstari", "Fonti rahisi kusoma", "Simamisha uhuishaji", "Mwongozo wa kusoma", "Kishale kikubwa", "Rangi", "Laini", "Kijivu", "Panga maandishi",
  "Okoa data", "Ficha picha hadi uguse", "Soma kwa sauti", "Gusa maandishi kuyasikia", "Soma ukurasa huu", "Simamisha", "Kasi", "Kifaa chako hakina sauti ya lugha hii.",
  "Muhtasari wa ukurasa", "Hakuna vichwa kwenye ukurasa huu.", "Ruka hadi maudhui makuu", "Onyesha picha", "Weka upya zote", "Lugha", "Kiwango", "Padiway · chanzo huria"]

here = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here, "..", "src", "i18n")
for code, vals in L.items():
    assert len(vals) == len(KEYS), (code, len(vals))
    with open(os.path.join(out, f"{code}.json"), "w", encoding="utf-8") as f:
        json.dump(dict(zip(KEYS, vals)), f, ensure_ascii=False, indent=2)
        f.write("\n")

order = list(L.keys())
CORE = ["en", "id", "ar"]
lines = ["// Generated by scripts/i18n.py. Edit the script, then rerun it."]
lines += [f"import l_{c} from './{c}.json';" for c in CORE]
lines += ["", "export const en = l_en;",
          "// Bundled in the core build. Other languages load on demand from dist/i18n/<code>.js.",
          "export const LANGS = { " + ", ".join(f"{c}: l_{c}" for c in CORE) + " };",
          "export const NAMES: Record<string, string> = {",
          *[f"  {json.dumps(c)}: {json.dumps(L[c][0], ensure_ascii=False)}," for c in order], "};",
          "export const ALL = " + json.dumps(order) + ";", ""]
with open(os.path.join(out, "index.ts"), "w", encoding="utf-8") as f:
    f.write("\n".join(lines))
print(len(L), "languages:", " ".join(order))
