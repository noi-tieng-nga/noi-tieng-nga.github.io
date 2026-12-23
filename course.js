/* Курс. Фраза, слово и пример: «русский с ударением|как прочитать|по-вьетнамски». Пропуск: «Я ___ ко́фе|хочу́|хо́чет,хотя́т|перевод».
   Подсказку «как прочитать» руками не писать: оставить между чертами пусто и запустить node tools/hint.js --fill.
   Буква: «Вв|как звучит|с чем путают|пример|как прочитать|перевод», read — слова, которые уже можно прочитать самой. */
const COURSE = [
  {
    id: "t01", icon: "👋", title: "Làm quen", goal: "Chào hỏi và nói tên mình",
    tips: [{
      h: "Cách đọc", t: "<p>Dưới mỗi câu tiếng Nga có dòng ghi cách đọc. Phần <b>VIẾT HOA</b> thì đọc mạnh và dài hơn.</p><p><b>z</b> như trong “zoo”, <b>sh</b> như trong “she”, <b>zh</b> giống sh nhưng rung cổ họng, <b>y</b> đọc lướt thật nhanh.</p>",
      ex: ["приве́т|pri-VYÉT|xin chào", "спаси́бо|xpa-XÍ-ba|cảm ơn", "пожа́луйста|pa-ZHÁ-lux-ta|làm ơn, không có gì"]
    }, {
      h: "“Tôi tên là…”", t: "<p>Người Nga nói “người ta gọi tôi là…”. Bạn chỉ cần thay tên ở cuối câu.</p>",
      ex: ["Меня́ зову́т Линь.|mi-NHÁ za-VÚT Linh|Tôi tên là Linh.", "Меня́ зову́т Анто́н.|mi-NHÁ za-VÚT an-TÓN|Tôi tên là Anton."]
    }],
    letters: {
      h: "Năm chữ quen thuộc", t: "<p>Năm chữ này viết và đọc gần giống tiếng Việt. Riêng chữ <b>O</b>: khi không được nhấn mạnh thì đọc như <b>a</b>.</p>",
      list: ["Аа|a|o,e|да|đa|vâng, có", "Оо|o|a,u|кот|kot|con mèo", "Кк|k|r,h|как|kak|như thế nào", "Мм|m|n,v|ма́ма|MÁ-ma|mẹ", "Тт|t|r,l|ты|tư|bạn"],
      read: ["ма́ма|MÁ-ma|mẹ", "кот|kot|con mèo", "там|tam|ở đó", "кто|kto|ai", "кака́о|ka-KÁ-o|ca cao"]
    },
    phrases: [
      "Приве́т!|pri-VYÉT|Xin chào!",
      "Как дела́?|kak đi-LÁ|Bạn khỏe không?",
      "Хорошо́, спаси́бо.|kha-ra-SHÓ, xpa-XÍ-ba|Khỏe, cảm ơn.",
      "А у тебя́?|a u ti-BYÁ|Còn bạn thì sao?",
      "Пока́!|pa-KÁ|Tạm biệt!",
      "Меня́ зову́т Линь.|mi-NHÁ za-VÚT Linh|Tôi tên là Linh.",
      "Как тебя́ зову́т?|kak ti-BYÁ za-VÚT|Bạn tên là gì?",
      "О́чень прия́тно!|Ó-chinh pri-YÁT-na|Rất vui được gặp bạn!",
      "До́брое у́тро!|ĐÓB-ra-ye ÚT-ra|Chào buổi sáng!",
      "До за́втра!|đa ZÁPHT-ra|Hẹn mai gặp lại!"
    ],
    words: [
      "да|đa|vâng, có", "нет|nhet|không", "я|ya|tôi", "ты|tư|bạn", "и́мя|Í-mya|tên",
      "друг|đruk|người bạn", "подру́га|pađ-RÚ-ga|bạn nữ", "у́тро|ÚT-ra|buổi sáng", "день|đyenh|ngày", "ве́чер|VYÉ-chir|buổi tối"
    ],
    gaps: [
      "Как тебя́ ___?|зову́т|дела́,пока́|Bạn tên là gì?",
      "___ зову́т Линь.|Меня́|Я,Ты|Tôi tên là Linh.",
      "О́чень ___!|прия́тно|зову́т,дела́|Rất vui được gặp bạn!",
      "До ___!|за́втра|у́тро,спаси́бо|Hẹn mai gặp lại!"
    ]
  },
  {
    id: "t02", icon: "❓", title: "Tôi không hiểu", goal: "Hỏi lại khi chưa hiểu",
    tips: [{
      h: "Nói “không”", t: "<p>Thêm một từ rất ngắn, đọc là <b>ni</b>, ngay trước động từ.</p>",
      ex: ["Я понима́ю.|ya pa-ni-MÁ-yu|Tôi hiểu.", "Я не понима́ю.|ya ni pa-ni-MÁ-yu|Tôi không hiểu."]
    }, {
      h: "Không cần từ “là”", t: "<p>Tiếng Nga nói thẳng: “đây” + tên đồ vật. Hỏi cũng vậy.</p>",
      ex: ["Э́то чай.|É-ta chai|Đây là trà.", "Что э́то?|shto É-ta|Đây là cái gì?"]
    }],
    letters: {
      h: "Bảy chữ dễ nhầm", t: "<p>Những chữ này trông giống chữ Việt nhưng đọc <b>khác hẳn</b>. Hãy nhìn thật kỹ.</p>",
      list: ["Вв|v|b,x|вопро́с|vap-RÓX|câu hỏi", "Ее|ye|e,i|нет|nhet|không", "Нн|n|h,m|не|ni|không", "Рр|r|p,b|раз|rax|lần", "Сс|x|k,t|суп|xup|món súp", "Уу|u|y,v|у́тро|ÚT-ra|buổi sáng", "Хх|kh|x,k|хорошо́|kha-ra-SHÓ|tốt"],
      read: ["нет|nhet|không", "мо́ре|MÓ-ri|biển", "метро́|mit-RÓ|tàu điện ngầm", "са́хар|XÁ-khar|đường (để ăn)", "рестора́н|rix-ta-RÁN|nhà hàng", "Москва́|max-KVÁ|Mát-xcơ-va"]
    },
    phrases: [
      "Я не понима́ю.|ya ni pa-ni-MÁ-yu|Tôi không hiểu.",
      "Ещё раз, пожа́луйста.|yi-SHÓ rax, pa-ZHÁ-lux-ta|Xin nói lại lần nữa.",
      "Ме́дленнее, пожа́луйста.|MYÉĐ-li-ni-ye, pa-ZHÁ-lux-ta|Xin nói chậm hơn.",
      "Что э́то?|shto É-ta|Đây là cái gì?",
      "Тепе́рь поня́тно!|ti-PYÉR pa-NHÁT-na|Giờ thì hiểu rồi!",
      "Что э́то зна́чит?|shto É-ta ZNÁ-chit|Cái này nghĩa là gì?",
      "Как э́то по-ру́сски?|kak É-ta pa-RÚX-ki|Cái này tiếng Nga nói thế nào?",
      "Я не зна́ю.|ya ni ZNÁ-yu|Tôi không biết.",
      "Мину́ту, пожа́луйста.|mi-NÚ-tu, pa-ZHÁ-lux-ta|Xin chờ một chút.",
      "Я учу́ ру́сский.|ya u-CHÚ RÚX-ki|Tôi đang học tiếng Nga."
    ],
    words: [
      "что|shto|cái gì", "кто|kto|ai", "как|kak|như thế nào", "э́то|É-ta|đây, cái này", "сло́во|XLÓ-va|từ",
      "вопро́с|vap-RÓX|câu hỏi", "отве́т|at-VYÉT|câu trả lời", "ме́дленно|MYÉĐ-li-na|chậm", "бы́стро|BỨXT-ra|nhanh", "поня́тно|pa-NHÁT-na|rõ rồi"
    ],
    gaps: [
      "Я не ___.|понима́ю|поня́тно,ру́сский|Tôi không hiểu.",
      "Что э́то ___?|зна́чит|зна́ю,учу́|Cái này nghĩa là gì?",
      "Как э́то ___?|по-ру́сски|ру́сский,сло́во|Cái này tiếng Nga nói thế nào?",
      "Ещё ___, пожа́луйста.|раз|что,как|Xin nói lại lần nữa."
    ]
  },
  {
    id: "t03", icon: "🙋", title: "Về tôi", goal: "Kể mình từ đâu đến và làm việc ở đâu",
    tips: [{
      h: "“Tôi” và “bạn” đổi đuôi từ", t: "<p>Khi nói về <b>tôi</b>, động từ thường kết thúc bằng âm <b>u</b>. Khi nói với <b>bạn</b>, nó kết thúc bằng âm <b>sh</b>.</p>",
      ex: ["я рабо́таю|ya ra-BÓ-ta-yu|tôi làm việc", "ты рабо́таешь|tư ra-BÓ-ta-yish|bạn làm việc", "я живу́|ya zhư-VÚ|tôi sống", "ты живёшь|tư zhư-VYÓSH|bạn sống"]
    }, {
      h: "Tên nước cũng đổi đuôi", t: "<p>Chưa cần học quy tắc. Bạn chỉ cần nhớ cả cụm.</p>",
      ex: ["Вьетна́м|vyet-NÁM|Việt Nam", "из Вьетна́ма|iz vyet-NÁ-ma|từ Việt Nam", "во Вьетна́ме|va vyet-NÁ-mi|ở Việt Nam"]
    }],
    letters: {
      h: "Tám chữ mới", t: "<p>Hình lạ nhưng âm rất quen. Mỗi chữ chỉ có một cách đọc chính.</p>",
      list: ["Бб|b|v,p|спаси́бо|xpa-XÍ-ba|cảm ơn", "Гг|g|r,t|го́род|GÓ-rat|thành phố", "Дд|đ|l,a|дом|đom|nhà", "Зз|z|e,b|зову́т|za-VÚT|(người ta) gọi", "Ии|i|n,u|и́мя|Í-mya|tên", "Лл|l|n,p|сло́во|XLÓ-va|từ", "Пп|p|n,l|приве́т|pri-VYÉT|xin chào", "Яя|ya|r,i|я|ya|tôi"],
      read: ["вода́|va-ĐÁ|nước", "кни́га|KNÍ-ga|sách", "рабо́та|ra-BÓ-ta|công việc", "пого́да|pa-GÓ-đa|thời tiết", "магази́н|ma-ga-ZÍN|cửa hàng", "Росси́я|ra-XÍ-ya|nước Nga"]
    },
    phrases: [
      "Я из Вьетна́ма.|ya iz vyet-NÁ-ma|Tôi đến từ Việt Nam.",
      "Отку́да ты?|at-KÚ-đa tư|Bạn từ đâu đến?",
      "Я живу́ во Вьетна́ме.|ya zhư-VÚ va vyet-NÁ-mi|Tôi sống ở Việt Nam.",
      "Где ты живёшь?|gđye tư zhư-VYÓSH|Bạn sống ở đâu?",
      "Я мно́го рабо́таю.|ya MNÓ-ga ra-BÓ-ta-yu|Tôi làm việc nhiều.",
      "Кем ты рабо́таешь?|kyem tư ra-BÓ-ta-yish|Bạn làm nghề gì?",
      "Я рабо́таю в магази́не.|ya ra-BÓ-ta-yu v ma-ga-ZÍ-ni|Tôi làm việc ở cửa hàng.",
      "Я немно́го говорю́ по-ру́сски.|ya nim-NÓ-ga ga-va-RYÚ pa-RÚX-ki|Tôi nói được một chút tiếng Nga.",
      "Ты говори́шь по-англи́йски?|tư ga-va-RÍSH pa-an-GLÍX-ki|Bạn có nói tiếng Anh không?",
      "Мне нра́вится Росси́я.|mnye NRÁ-vi-tsa ra-XÍ-ya|Tôi thích nước Nga."
    ],
    words: [
      "Вьетна́м|vyet-NÁM|Việt Nam", "Росси́я|ra-XÍ-ya|nước Nga", "го́род|GÓ-rat|thành phố", "дом|đom|nhà", "рабо́та|ra-BÓ-ta|công việc",
      "магази́н|ma-ga-ZÍN|cửa hàng", "мо́ре|MÓ-ri|biển", "здесь|zđyex|ở đây", "там|tam|ở đó", "немно́го|nim-NÓ-ga|một chút"
    ],
    gaps: [
      "Я ___ Вьетна́ма.|из|во,не|Tôi đến từ Việt Nam.",
      "Где ты ___?|живёшь|живу́,рабо́таю|Bạn sống ở đâu?",
      "Я ___ в магази́не.|рабо́таю|рабо́таешь,живёшь|Tôi làm việc ở cửa hàng.",
      "Я немно́го ___ по-ру́сски.|говорю́|говори́шь,живу́|Tôi nói được một chút tiếng Nga.",
      "Мне ___ Росси́я.|нра́вится|говорю́,живу́|Tôi thích nước Nga."
    ]
  },
  {
    id: "t04", icon: "💵", title: "Số và tiền", goal: "Hỏi giá, trả giá và trả tiền",
    tips: [{
      h: "Hỏi giá", t: "<p>Nói “bao nhiêu giá” rồi thêm tên món hàng. Hoặc chỉ tay vào món đó và nói cả câu có sẵn.</p>",
      ex: ["Ско́лько сто́ит?|XKÓL-ka XTÓ-it|Giá bao nhiêu?", "Ско́лько сто́ит чай?|XKÓL-ka XTÓ-it chai|Trà giá bao nhiêu?"]
    }, {
      h: "Đếm tiền rúp", t: "<p>Đuôi của từ “rúp” đổi theo con số. Chưa cần thuộc quy tắc, nói sai người Nga vẫn hiểu.</p>",
      ex: ["оди́н рубль|a-ĐÍN rubl|một rúp", "два рубля́|đva rub-LYÁ|hai rúp", "пять рубле́й|pyat rub-LYÉI|năm rúp", "сто рубле́й|xto rub-LYÉI|một trăm rúp"]
    }],
    letters: {
      h: "Bảy chữ tiếp theo", t: "<p>Có một chữ <b>không đọc</b>: nó chỉ làm âm đứng trước mềm hơn.</p>",
      list: ["Жж|zh|x,k|живу́|zhư-VÚ|tôi sống", "Йй|i|n,u|мой|moi|của tôi", "Чч|ch|u,h|чай|chai|trà", "Шш|sh|m,e|хорошо́|kha-ra-SHÓ|tốt", "Ыы|ư|b,i|вы|vư|anh, chị", "Ьь|(không đọc)|b,v|день|đyenh|ngày", "Ээ|e|c,x|э́то|É-ta|đây, cái này"],
      read: ["чай|chai|trà", "хорошо́|kha-ra-SHÓ|tốt", "день|đyenh|ngày", "ры́ба|RỨ-ba|cá", "шокола́д|sha-ka-LÁT|sô-cô-la", "нож|nosh|con dao"]
    },
    phrases: [
      "Ско́лько э́то сто́ит?|XKÓL-ka É-ta XTÓ-it|Cái này giá bao nhiêu?",
      "Э́то до́рого.|É-ta ĐÓ-ra-ga|Đắt quá.",
      "А мо́жно деше́вле?|a MÓZH-na đi-SHÉV-li|Bớt một chút được không?",
      "Сто рубле́й.|xto rub-LYÉI|Một trăm rúp.",
      "Хорошо́, я беру́.|kha-ra-SHÓ, ya bi-RÚ|Được, tôi lấy.",
      "Мо́жно ка́ртой?|MÓZH-na KÁR-tai|Trả bằng thẻ được không?",
      "То́лько нали́чные.|TÓL-ka na-LÍCH-nư-ye|Chỉ nhận tiền mặt.",
      "Вот де́ньги.|vot ĐYÉNH-ghi|Tiền đây.",
      "Вот сда́ча.|vot ZĐÁ-cha|Đây là tiền thối lại.",
      "Да́йте два, пожа́луйста.|ĐÁI-ti đva, pa-ZHÁ-lux-ta|Cho tôi hai cái."
    ],
    words: [
      "оди́н|a-ĐÍN|một", "два|đva|hai", "три|t-ri|ba", "четы́ре|chi-TỨ-ri|bốn", "пять|pyat|năm (số 5)",
      "де́сять|ĐYÉ-xit|mười", "сто|xto|một trăm", "ты́сяча|TỨ-xi-cha|một nghìn", "рубль|rubl|đồng rúp", "де́ньги|ĐYÉNH-ghi|tiền"
    ],
    gaps: [
      "Ско́лько э́то ___?|сто́ит|до́рого,беру́|Cái này giá bao nhiêu?",
      "Мо́жно ___?|ка́ртой|рубле́й,беру́|Trả bằng thẻ được không?",
      "Вот ___.|де́ньги|сто́ит,мо́жно|Tiền đây.",
      "Хорошо́, я ___.|беру́|сто́ит,сда́ча|Được, tôi lấy."
    ]
  },
  {
    id: "t05", icon: "🛍", title: "Bán hàng", goal: "Chào khách và giúp khách chọn đồ",
    tips: [{
      h: "Thân mật và lịch sự", t: "<p>Với bạn bè, dùng từ thứ nhất. Với khách hàng, người lớn tuổi và người lạ, dùng từ thứ hai.</p>",
      ex: ["ты|tư|bạn (thân mật)", "вы|vư|anh, chị, quý khách (lịch sự)", "Приве́т!|pri-VYÉT|Chào! (thân mật)", "Здра́вствуйте!|ZĐRÁX-tvui-ti|Xin chào! (lịch sự)"]
    }, {
      h: "Mời khách lịch sự", t: "<p>Thêm đuôi <b>ti</b> vào cuối động từ thì câu nói thành lịch sự.</p>",
      ex: ["посмотри́|pax-mat-RÍ|xem đi (thân mật)", "посмотри́те|pax-mat-RÍ-ti|mời xem (lịch sự)"]
    }],
    letters: {
      h: "Sáu chữ cuối cùng", t: "<p>Học xong bài này là bạn biết đủ <b>33 chữ</b> tiếng Nga!</p>",
      list: ["Ёё|yo|e,i|ещё|yi-SHÓ|nữa", "Фф|ph|o,q|фо́то|PHÓ-ta|ảnh", "Цц|ts|u,h|цена́|tse-NÁ|giá", "Щщ|sh|m,u|борщ|borsh|súp borsch", "Ъъ|(không đọc)|b,v|подъе́зд|pa-ĐYÉXT|cửa vào tòa nhà", "Юю|yu|o,h|люблю́|lyub-LYÚ|tôi yêu, tôi thích"],
      read: ["ко́фе|KÓ-phi|cà phê", "борщ|borsh|súp borsch", "телефо́н|ti-li-PHÓN|điện thoại", "центр|tsentr|trung tâm", "ключ|klyuch|chìa khóa", "самолёт|xa-ma-LYÓT|máy bay"]
    },
    phrases: [
      "Здра́вствуйте!|ZĐRÁX-tvui-ti|Xin chào quý khách!",
      "Вам помо́чь?|vam pa-MÓCH|Quý khách cần giúp gì không?",
      "Посмотри́те, пожа́луйста.|pax-mat-RÍ-ti, pa-ZHÁ-lux-ta|Mời quý khách xem.",
      "Како́й разме́р?|ka-KÓI raz-MYÉR|Quý khách mặc cỡ nào?",
      "Есть друго́й цвет.|yext đru-GÓI tsvyet|Có màu khác nữa.",
      "О́чень хоро́шее ка́чество.|Ó-chinh kha-RÓ-she-ye KÁ-chix-tva|Chất lượng rất tốt.",
      "Сего́дня ски́дка.|xi-VÓĐ-nha XKÍT-ka|Hôm nay có giảm giá.",
      "Вам о́чень идёт!|vam Ó-chinh i-ĐYÓT|Rất hợp với quý khách!",
      "Что́-нибудь ещё?|SHTÓ-ni-but yi-SHÓ|Quý khách cần gì nữa không?",
      "Спаси́бо за поку́пку!|xpa-XÍ-ba za pa-KÚP-ku|Cảm ơn quý khách đã mua hàng!"
    ],
    words: [
      "разме́р|raz-MYÉR|cỡ", "цвет|tsvyet|màu", "ски́дка|XKÍT-ka|giảm giá", "большо́й|bal-SHÓI|to, lớn", "ма́ленький|MÁ-linh-ki|nhỏ",
      "но́вый|NÓ-vưi|mới", "краси́вый|kra-XÍ-vưi|đẹp", "бе́лый|BYÉ-lưi|màu trắng", "чёрный|CHÓR-nưi|màu đen", "покупа́тель|pa-ku-PÁ-til|khách hàng"
    ],
    gaps: [
      "Вам ___?|помо́чь|разме́р,цвет|Quý khách cần giúp gì không?",
      "Есть друго́й ___.|цвет|ски́дка,посмотри́те|Có màu khác nữa.",
      "Сего́дня ___.|ски́дка|разме́р,друго́й|Hôm nay có giảm giá.",
      "Спаси́бо за ___!|поку́пку|ски́дка,помо́чь|Cảm ơn quý khách đã mua hàng!"
    ]
  },
  {
    id: "t06", icon: "🗺", title: "Khách du lịch", goal: "Bắt chuyện và chỉ đường cho khách Nga",
    tips: [{
      h: "Hỏi bằng giọng nói", t: "<p>Muốn hỏi, bạn chỉ cần lên giọng. Thứ tự các từ vẫn giữ nguyên.</p>",
      ex: ["Вам нра́вится Вьетна́м.|vam NRÁ-vi-tsa vyet-NÁM|Anh chị thích Việt Nam.", "Вам нра́вится Вьетна́м?|vam NRÁ-vi-tsa vyet-NÁM|Anh chị có thích Việt Nam không?"]
    }, {
      h: "Mời thử và nhắc nhở", t: "<p>Thêm <b>ni</b> phía trước thì thành “đừng”.</p>",
      ex: ["Попро́буйте!|pap-RÓ-bui-ti|Hãy thử xem!", "Не забу́дьте!|ni za-BÚT-ti|Đừng quên nhé!"]
    }],
    phrases: [
      "Отку́да вы?|at-KÚ-đa vư|Anh chị từ đâu đến?",
      "Вам нра́вится Вьетна́м?|vam NRÁ-vi-tsa vyet-NÁM|Anh chị có thích Việt Nam không?",
      "Вы здесь впервы́е?|vư zđyex ph-pir-VỨ-ye|Anh chị đến đây lần đầu à?",
      "Я вам помогу́.|ya vam pa-ma-GÚ|Tôi sẽ giúp anh chị.",
      "Попро́буйте, э́то вку́сно!|pap-RÓ-bui-ti, É-ta PHKÚX-na|Thử đi, ngon lắm!",
      "Пляж недалеко́.|plyash ni-đa-li-KÓ|Bãi biển không xa.",
      "Иди́те пря́мо.|i-ĐÍ-ti PRYÁ-ma|Anh chị đi thẳng nhé.",
      "Осторо́жно, мно́го мотоци́клов!|ax-ta-RÓZH-na, MNÓ-ga ma-ta-TSỨK-laph|Cẩn thận, nhiều xe máy lắm!",
      "Хоро́шего о́тдыха!|kha-RÓ-she-va ÓĐ-đư-kha|Chúc anh chị nghỉ vui vẻ!",
      "Приходи́те ещё!|pri-kha-ĐÍ-ti yi-SHÓ|Lần sau lại đến nhé!"
    ],
    words: [
      "тури́ст|tu-RÍXT|khách du lịch", "пляж|plyash|bãi biển", "экску́рсия|ek-XKÚR-xi-ya|chuyến tham quan", "ка́рта|KÁR-ta|bản đồ", "такси́|tak-XÍ|taxi",
      "о́стров|ÓXT-raph|hòn đảo", "ры́нок|RỨ-nak|chợ", "мотоци́кл|ma-ta-TSỨKL|xe máy", "жара́|zha-RÁ|trời nóng", "краси́во|kra-XÍ-va|đẹp quá"
    ],
    gaps: [
      "Вам ___ Вьетна́м?|нра́вится|живёшь,рабо́таю|Anh chị có thích Việt Nam không?",
      "Иди́те ___.|пря́мо|впервы́е,вку́сно|Anh chị đi thẳng nhé.",
      "Я вам ___.|помогу́|отку́да,пляж|Tôi sẽ giúp anh chị.",
      "Хоро́шего ___!|о́тдыха|пляж,ещё|Chúc anh chị nghỉ vui vẻ!"
    ]
  },
  {
    id: "t07", icon: "🍜", title: "Ăn uống", goal: "Gọi món và tính tiền",
    tips: [{
      h: "“Tôi muốn…”", t: "<p>Nói “tôi muốn” rồi thêm món bạn thích.</p>",
      ex: ["Я хочу́ чай.|ya kha-CHÚ chai|Tôi muốn uống trà.", "Я хочу́ суп.|ya kha-CHÚ xup|Tôi muốn ăn súp.", "Я хочу́ есть.|ya kha-CHÚ yext|Tôi đói."]
    }, {
      h: "Có và không có", t: "<p>Hai từ ngắn này rất tiện khi gọi đồ uống.</p>",
      ex: ["без са́хара|bix XÁ-kha-ra|không đường", "с са́харом|x XÁ-kha-ram|có đường", "с молоко́м|x ma-la-KÓM|có sữa"]
    }],
    phrases: [
      "Я хочу́ ко́фе.|ya kha-CHÚ KÓ-phi|Tôi muốn uống cà phê.",
      "Мо́жно меню́?|MÓZH-na mi-NHÚ|Cho tôi xem thực đơn được không?",
      "Без са́хара, пожа́луйста.|bix XÁ-kha-ra, pa-ZHÁ-lux-ta|Không đường nhé.",
      "Не о́стро, пожа́луйста.|ni ÓXT-ra, pa-ZHÁ-lux-ta|Đừng làm cay nhé.",
      "О́чень вку́сно!|Ó-chinh PHKÚX-na|Rất ngon!",
      "Что вы посове́туете?|shto vư pa-xa-VYÉ-tu-yi-ti|Anh chị gợi ý món nào?",
      "Я не ем мя́со.|ya ni yem MYÁ-xa|Tôi không ăn thịt.",
      "Во́ду без льда, пожа́луйста.|VÓ-đu biz lđa, pa-ZHÁ-lux-ta|Cho tôi nước không đá.",
      "Прия́тного аппети́та!|pri-YÁT-na-va a-pi-TÍ-ta|Chúc ngon miệng!",
      "Счёт, пожа́луйста.|shot, pa-ZHÁ-lux-ta|Cho tôi tính tiền."
    ],
    words: [
      "чай|chai|trà", "ко́фе|KÓ-phi|cà phê", "вода́|va-ĐÁ|nước", "ры́ба|RỨ-ba|cá", "мя́со|MYÁ-xa|thịt",
      "рис|rix|cơm, gạo", "хлеб|khlyep|bánh mì", "суп|xup|món súp", "фру́кты|PHRÚK-tư|trái cây", "пи́во|PÍ-va|bia"
    ],
    gaps: [
      "Я ___ ко́фе.|хочу́|мо́жно,вку́сно|Tôi muốn uống cà phê.",
      "Без ___, пожа́луйста.|са́хара|вку́сно,счёт|Không đường nhé.",
      "Я не ___ мя́со.|ем|о́стро,счёт|Tôi không ăn thịt.",
      "Прия́тного ___!|аппети́та|са́хара,меню́|Chúc ngon miệng!"
    ]
  },
  {
    id: "t08", icon: "⏰", title: "Hẹn gặp", goal: "Hẹn giờ, báo bận và báo trễ",
    tips: [{
      h: "Nữ nói khác nam", t: "<p>Khi nói về mình, nữ thường có thêm âm <b>a</b> ở cuối từ.</p>",
      ex: ["Я занята́.|ya za-ni-TÁ|Tôi bận. (nữ nói)", "Я за́нят.|ya ZÁ-nit|Tôi bận. (nam nói)", "Я гото́ва.|ya ga-TÓ-va|Tôi sẵn sàng. (nữ nói)", "Я гото́в.|ya ga-TÓPH|Tôi sẵn sàng. (nam nói)"]
    }, {
      h: "Lúc mấy giờ", t: "<p>Đặt một âm <b>v</b> thật ngắn trước con số.</p>",
      ex: ["в пять|ph pyat|lúc năm giờ", "в семь|ph xyem|lúc bảy giờ", "в де́сять|v ĐYÉ-xit|lúc mười giờ"]
    }],
    phrases: [
      "Что ты де́лаешь за́втра?|shto tư ĐYÉ-la-yish ZÁPHT-ra|Ngày mai bạn làm gì?",
      "Дава́й встре́тимся!|đa-VÁI phxt-RYÉ-tim-xya|Mình gặp nhau nhé!",
      "Во ско́лько?|va XKÓL-ka|Lúc mấy giờ?",
      "В семь ве́чера.|ph xyem VYÉ-chi-ra|Lúc bảy giờ tối.",
      "Я сего́дня занята́.|ya xi-VÓĐ-nha za-ni-TÁ|Hôm nay tôi bận.",
      "Дава́й за́втра.|đa-VÁI ZÁPHT-ra|Để ngày mai nhé.",
      "Я немно́го опа́здываю.|ya nim-NÓ-ga a-PÁZ-đư-va-yu|Tôi đến trễ một chút.",
      "Подожди́, пожа́луйста.|pa-đazh-ĐÍ, pa-ZHÁ-lux-ta|Chờ tôi một chút nhé.",
      "Я уже́ здесь.|ya u-ZHÉ zđyex|Tôi đến nơi rồi.",
      "Уви́димся!|u-VÍ-đim-xya|Gặp lại sau nhé!"
    ],
    words: [
      "сего́дня|xi-VÓĐ-nha|hôm nay", "за́втра|ZÁPHT-ra|ngày mai", "вчера́|phchi-RÁ|hôm qua", "сейча́с|xi-CHÁX|bây giờ", "пото́м|pa-TÓM|sau đó",
      "у́тром|ÚT-ram|vào buổi sáng", "ве́чером|VYÉ-chi-ram|vào buổi tối", "час|chax|giờ, tiếng", "неде́ля|ni-ĐYÉ-lya|tuần", "выходно́й|vư-khađ-NÓI|ngày nghỉ"
    ],
    gaps: [
      "Дава́й ___!|встре́тимся|сего́дня,занята́|Mình gặp nhau nhé!",
      "Я сего́дня ___.|занята́|ве́чера,ско́лько|Hôm nay tôi bận.",
      "Во ___?|ско́лько|семь,за́втра|Lúc mấy giờ?",
      "Я немно́го ___.|опа́здываю|уви́димся,де́лаешь|Tôi đến trễ một chút."
    ]
  },
  {
    id: "t09", icon: "👨‍👩‍👧", title: "Gia đình và sở thích", goal: "Kể về người thân và điều mình thích",
    tips: [{
      h: "“Tôi có…”", t: "<p>Người Nga nói “ở chỗ tôi có…”. Hãy nhớ cả cụm.</p>",
      ex: ["У меня́ есть брат.|u mi-NHÁ yext brat|Tôi có một anh trai.", "У тебя́ есть сестра́?|u ti-BYÁ yext xixt-RÁ|Bạn có chị em gái không?", "У меня́ нет ко́шки.|u mi-NHÁ nhet KÓSH-ki|Tôi không có mèo."]
    }, {
      h: "Thích và không thích", t: "<p>Sau “tôi thích” có thể là đồ vật hoặc việc làm.</p>",
      ex: ["Я люблю́ му́зыку.|ya lyub-LYÚ MÚ-zư-ku|Tôi thích âm nhạc.", "Я люблю́ гото́вить.|ya lyub-LYÚ ga-TÓ-vit|Tôi thích nấu ăn.", "Я не люблю́ спорт.|ya ni lyub-LYÚ xport|Tôi không thích thể thao."]
    }],
    phrases: [
      "У меня́ есть сестра́.|u mi-NHÁ yext xixt-RÁ|Tôi có một chị gái.",
      "У тебя́ есть де́ти?|u ti-BYÁ yext ĐYÉ-ti|Bạn có con chưa?",
      "Э́то моя́ ма́ма.|É-ta ma-YÁ MÁ-ma|Đây là mẹ tôi.",
      "У меня́ больша́я семья́.|u mi-NHÁ bal-SHÁ-ya xi-MYÁ|Gia đình tôi đông người.",
      "Я живу́ с роди́телями.|ya zhư-VÚ x ra-ĐÍ-ti-li-mi|Tôi sống với bố mẹ.",
      "Что ты лю́бишь де́лать?|shto tư LYÚ-bish ĐYÉ-lat|Bạn thích làm gì?",
      "Я люблю́ гото́вить.|ya lyub-LYÚ ga-TÓ-vit|Tôi thích nấu ăn.",
      "Я не люблю́ ра́но встава́ть.|ya ni lyub-LYÚ RÁ-na phxta-VÁT|Tôi không thích dậy sớm.",
      "Я люблю́ гуля́ть у мо́ря.|ya lyub-LYÚ gu-LYÁT u MÓ-rya|Tôi thích đi dạo bên bờ biển.",
      "Ве́чером я отдыха́ю.|VYÉ-chi-ram ya ađ-đư-KHÁ-yu|Buổi tối tôi nghỉ ngơi."
    ],
    words: [
      "семья́|xi-MYÁ|gia đình", "ма́ма|MÁ-ma|mẹ", "па́па|PÁ-pa|bố", "сестра́|xixt-RÁ|chị gái, em gái", "брат|brat|anh trai, em trai",
      "де́ти|ĐYÉ-ti|con cái, trẻ em", "му́зыка|MÚ-zư-ka|âm nhạc", "спорт|xport|thể thao", "фильм|philm|bộ phim", "ко́шка|KÓSH-ka|con mèo"
    ],
    gaps: [
      "У меня́ ___ сестра́.|есть|люблю́,живу́|Tôi có một chị gái.",
      "Э́то ___ ма́ма.|моя́|меня́,люблю́|Đây là mẹ tôi.",
      "Я люблю́ ___.|гото́вить|лю́бишь,роди́телями|Tôi thích nấu ăn.",
      "Ве́чером я ___.|отдыха́ю|лю́бишь,де́ти|Buổi tối tôi nghỉ ngơi."
    ]
  },
  {
    id: "t10", icon: "💬", title: "Cảm xúc và tin nhắn", goal: "Nói mình vui, mệt, nhớ và nhắn tin",
    tips: [{
      h: "Nữ nói: tôi vui, tôi mệt", t: "<p>Nhớ thêm âm <b>a</b> ở cuối khi nữ nói về mình.</p>",
      ex: ["Я ра́да.|ya RÁ-đa|Tôi vui. (nữ nói)", "Я рад.|ya rat|Tôi vui. (nam nói)", "Я уста́ла.|ya ux-TÁ-la|Tôi mệt. (nữ nói)", "Я уста́л.|ya ux-TÁL|Tôi mệt. (nam nói)"]
    }, {
      h: "Hỏi thăm", t: "<p>Khi thấy bạn mình buồn, hãy hỏi một trong hai câu này.</p>",
      ex: ["Что случи́лось?|shto xlu-CHÍ-lax|Có chuyện gì vậy?", "Всё хорошо́?|phxyo kha-ra-SHÓ|Mọi chuyện ổn chứ?"]
    }],
    phrases: [
      "Я о́чень ра́да!|ya Ó-chinh RÁ-đa|Tôi rất vui!",
      "Я уста́ла.|ya ux-TÁ-la|Tôi mệt rồi.",
      "Я скуча́ю по тебе́.|ya xku-CHÁ-yu pa ti-BYÉ|Tôi nhớ bạn.",
      "Не волну́йся.|ni val-NÚI-xya|Đừng lo.",
      "Всё бу́дет хорошо́.|phxyo BÚ-đit kha-ra-SHÓ|Mọi chuyện sẽ ổn thôi.",
      "Напиши́ мне.|na-pi-SHỨ mnye|Nhắn tin cho tôi nhé.",
      "Позвони́ мне ве́чером.|paz-va-NÍ mnye VYÉ-chi-ram|Tối gọi cho tôi nhé.",
      "Как ты ду́маешь?|kak tư ĐÚ-ma-yish|Bạn nghĩ sao?",
      "Я ду́маю, да.|ya ĐÚ-ma-yu, đa|Tôi nghĩ là có.",
      "Ты молоде́ц!|tư ma-la-ĐYÉTS|Bạn giỏi lắm!"
    ],
    words: [
      "ра́дость|RÁ-đaxt|niềm vui", "любо́вь|lyu-BÓPH|tình yêu", "гру́стно|GRÚX-na|buồn", "смешно́|xmish-NÓ|buồn cười", "интере́сно|in-ti-RYÉX-na|thú vị",
      "сообще́ние|xa-ap-SHÉ-ni-ye|tin nhắn", "телефо́н|ti-li-PHÓN|điện thoại", "фо́то|PHÓ-ta|ảnh", "звоно́к|zva-NÓK|cuộc gọi", "пра́вда|PRÁV-đa|sự thật"
    ],
    gaps: [
      "Всё бу́дет ___.|хорошо́|ра́да,ве́чером|Mọi chuyện sẽ ổn thôi.",
      "___ мне ве́чером.|Позвони́|Скуча́ю,Ду́маешь|Tối gọi cho tôi nhé.",
      "Я ___ по тебе́.|скуча́ю|молоде́ц,ра́да|Tôi nhớ bạn.",
      "Как ты ___?|ду́маешь|ду́маю,ра́да|Bạn nghĩ sao?"
    ]
  },
  {
    id: "t11", icon: "🎒", title: "Đi Nga", goal: "Sân bay, khách sạn và hỏi đường",
    tips: [{
      h: "“… ở đâu?”", t: "<p>Bắt đầu bằng “ở đâu”, rồi nói nơi bạn cần tìm.</p>",
      ex: ["Где метро́?|gđye mit-RÓ|Tàu điện ngầm ở đâu?", "Где туале́т?|gđye tu-a-LYÉT|Nhà vệ sinh ở đâu?", "Где вы́ход?|gđye VỨ-khat|Lối ra ở đâu?"]
    }, {
      h: "Trái, phải, thẳng", t: "<p>Ba từ này đủ để hiểu người chỉ đường.</p>",
      ex: ["нале́во|na-LYÉ-va|rẽ trái", "напра́во|nap-RÁ-va|rẽ phải", "пря́мо|PRYÁ-ma|đi thẳng"]
    }],
    phrases: [
      "Где мой бага́ж?|gđye moi ba-GÁSH|Hành lý của tôi ở đâu?",
      "Вот мой па́спорт.|vot moi PÁX-part|Đây là hộ chiếu của tôi.",
      "Мне ну́жно такси́.|mnye NÚZH-na tak-XÍ|Tôi cần taxi.",
      "Я заброни́ровала но́мер.|ya zab-ra-NÍ-ra-va-la NÓ-mir|Tôi đã đặt phòng.",
      "Здесь есть вайфа́й?|zđyex yext vai-PHÁI|Ở đây có wifi không?",
      "Как дойти́ до метро́?|kak đai-TÍ đa mit-RÓ|Đi bộ đến tàu điện ngầm thế nào?",
      "Напра́во, пото́м нале́во.|nap-RÁ-va, pa-TÓM na-LYÉ-va|Rẽ phải, sau đó rẽ trái.",
      "Оди́н биле́т, пожа́луйста.|a-ĐÍN bi-LYÉT, pa-ZHÁ-lux-ta|Cho tôi một vé.",
      "Мне о́чень хо́лодно!|mnye Ó-chinh KHÓ-lađ-na|Tôi lạnh quá!",
      "Сфотографи́руйте меня́, пожа́луйста.|xpha-tag-ra-PHÍ-rui-ti mi-NHÁ, pa-ZHÁ-lux-ta|Chụp giúp tôi một tấm ảnh nhé."
    ],
    words: [
      "аэропо́рт|a-e-ra-PÓRT|sân bay", "самолёт|xa-ma-LYÓT|máy bay", "гости́ница|gax-TÍ-ni-tsa|khách sạn", "но́мер|NÓ-mir|phòng khách sạn", "па́спорт|PÁX-part|hộ chiếu",
      "биле́т|bi-LYÉT|vé", "метро́|mit-RÓ|tàu điện ngầm", "у́лица|Ú-li-tsa|đường phố", "зима́|zi-MÁ|mùa đông", "снег|xnyek|tuyết"
    ],
    gaps: [
      "Где мой ___?|бага́ж|хо́лодно,напра́во|Hành lý của tôi ở đâu?",
      "Мне ___ такси́.|ну́жно|хо́лодно,дойти́|Tôi cần taxi.",
      "Как ___ до метро́?|дойти́|биле́т,нале́во|Đi bộ đến tàu điện ngầm thế nào?",
      "Мне о́чень ___!|хо́лодно|биле́т,но́мер|Tôi lạnh quá!"
    ]
  },
  {
    id: "t12", icon: "🩺", title: "Cần giúp đỡ", goal: "Nói khi đau, bị lạc hoặc gặp chuyện",
    tips: [{
      h: "“Tôi bị đau…”", t: "<p>Giữ nguyên phần đầu, chỉ thay chỗ đau ở cuối câu.</p>",
      ex: ["У меня́ боли́т голова́.|u mi-NHÁ ba-LÍT ga-la-VÁ|Tôi đau đầu.", "У меня́ боли́т живо́т.|u mi-NHÁ ba-LÍT zhư-VÓT|Tôi đau bụng.", "У меня́ боли́т зуб.|u mi-NHÁ ba-LÍT zup|Tôi đau răng."]
    }, {
      h: "Khẩn cấp ở Nga", t: "<p>Gọi số <b>112</b> khi cần cấp cứu, cứu hỏa hoặc cảnh sát.</p>",
      ex: ["Помоги́те!|pa-ma-GHÍ-ti|Cứu tôi với!", "Вы́зовите врача́!|VỨ-za-vi-ti vra-CHÁ|Hãy gọi bác sĩ!"]
    }],
    phrases: [
      "Помоги́те, пожа́луйста!|pa-ma-GHÍ-ti, pa-ZHÁ-lux-ta|Làm ơn giúp tôi!",
      "Мне пло́хо.|mnye PLÓ-kha|Tôi thấy không khỏe.",
      "У меня́ боли́т голова́.|u mi-NHÁ ba-LÍT ga-la-VÁ|Tôi đau đầu.",
      "Где апте́ка?|gđye ap-TYÉ-ka|Nhà thuốc ở đâu?",
      "Вы́зовите врача́, пожа́луйста.|VỨ-za-vi-ti vra-CHÁ, pa-ZHÁ-lux-ta|Làm ơn gọi bác sĩ.",
      "Я заблуди́лась.|ya zab-lu-ĐÍ-lax|Tôi bị lạc đường.",
      "Я потеря́ла телефо́н.|ya pa-ti-RYÁ-la ti-li-PHÓN|Tôi làm mất điện thoại.",
      "У меня́ температу́ра.|u mi-NHÁ tim-pi-ra-TÚ-ra|Tôi bị sốt.",
      "Мне уже́ лу́чше.|mnye u-ZHÉ LÚCH-she|Tôi đỡ hơn rồi.",
      "Спаси́бо за по́мощь!|xpa-XÍ-ba za PÓ-mash|Cảm ơn đã giúp đỡ!"
    ],
    words: [
      "врач|vrach|bác sĩ", "апте́ка|ap-TYÉ-ka|nhà thuốc", "лека́рство|li-KÁR-xtva|thuốc", "больни́ца|bal-NÍ-tsa|bệnh viện", "по́мощь|PÓ-mash|sự giúp đỡ",
      "голова́|ga-la-VÁ|đầu", "живо́т|zhư-VÓT|bụng", "го́рло|GÓR-la|cổ họng", "зуб|zup|răng", "поли́ция|pa-LÍ-tsư-ya|cảnh sát"
    ],
    gaps: [
      "У меня́ ___ голова́.|боли́т|пло́хо,лу́чше|Tôi đau đầu.",
      "Где ___?|апте́ка|лу́чше,пло́хо|Nhà thuốc ở đâu?",
      "Я ___ телефо́н.|потеря́ла|заблуди́лась,боли́т|Tôi làm mất điện thoại.",
      "Спаси́бо за ___!|по́мощь|врача́,лу́чше|Cảm ơn đã giúp đỡ!"
    ]
  }
];
