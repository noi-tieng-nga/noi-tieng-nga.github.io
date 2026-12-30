/* Курс. Фраза, слово и пример: «русский с ударением|как прочитать|по-вьетнамски». Пропуск: «Я ___ ко́фе.|хочу́|хо́чет,хотя́т» (перевод берётся у такой же фразы темы).
   {слева~справа} — говор: слева южный (Нячанг, Сайгон), справа северный (Ханой). Выбирает ученица, разбирает VI() в text.js.
   Подсказку «как прочитать» руками не писать: оставить между чертами пусто и запустить node tools/hint.js --fill.
   Буква: «Вв|как звучит|с чем путают|пример|как прочитать|перевод», read — слова, которые уже можно прочитать самой, signs — вывески из этих же букв.
   ear — тренировка слуха, пара «слово|как|перевод / слово|как|перевод»; react — «что случилось или что сказал русский|ответ, фраза этой темы»;
   mission — «дело в жизни|сообщение русскому другу|как прочитать|перевод». */
/* Мужчина говорит о себе иначе. Курс написан в женском роде, а здесь пары «она|он|как прочитать её|как прочитать его».
   asMan() подставляет их во фразы, пропуски и быстрые ответы, если в профиле путник. Диалоги не меняются: там о себе говорит Линь. */
const MALE = ["занята́|за́нят|za-ni-TÁ|ZÁ-nit", "ра́да|рад|RÁ-đa|rat", "уста́ла|уста́л|ux-TÁ-la|ux-TÁL", "заброни́ровала|заброни́ровал|zab-ra-NÍ-ra-va-la|zab-ra-NÍ-ra-val",
  "заблуди́лась|заблуди́лся|zab-lu-ĐÍ-lax|zab-lu-ĐÍL-xya", "потеря́ла|потеря́л|pa-ti-RYÁ-la|pa-ti-RYÁL"].map(s => s.split("|"));
const manly = s => MALE.reduce((t, [she, he, h1, h2]) => t.split(she).join(he).split(h1).join(h2), s);
const asMan = u => ({ ...u, ...Object.fromEntries(["phrases", "gaps", "react"].filter(k => u[k]).map(k => [k, u[k].map(manly)])) });
/* Кнопка «Нужна помощь»: телефоны «номер|кто ответит» и фразы, слово в слово из темы или из её объяснений */
const SOS = {
  where: "Gọi ở Nga", tel: ["112|Cấp cứu, cứu hỏa, cảnh sát"],
  say: ["Помоги́те, пожа́луйста!", "Вы́зовите врача́, пожа́луйста.", "Мне пло́хо.", "Где апте́ка?", "У меня́ боли́т голова́.", "Я заблуди́лась.", "Я потеря́ла телефо́н.", "Я не понима́ю."]
};
const COURSE = [
  {
    id: "t01", icon: "👋", title: "Làm quen", goal: "Chào hỏi và nói tên mình",
    tips: [{
      h: "Cách đọc", t: "<p>Dưới mỗi câu tiếng Nga có dòng ghi cách đọc theo kiểu Việt. Chỗ <b>VIẾT HOA</b> là chỗ nhấn: đọc mạnh và hơi dài, nghe gần như có <b>dấu sắc</b>. Mỗi từ chỉ nhấn một chỗ.</p><p><b>z</b> như trong “zoo”, <b>sh</b> như trong “she”, <b>zh</b> giống sh nhưng rung cổ họng, <b>y</b> lướt thật nhanh.</p>",
      ex: ["приве́т|pri-VYÉT|chào bạn", "спаси́бо|xpa-XÍ-ba|cảm ơn", "пожа́луйста|pa-ZHÁ-lux-ta|làm ơn; không có gì"]
    }, {
      h: "{Người miền Nam để ý nha~Người miền Bắc chú ý nhé}", t: "{<p>Chữ <b>v</b>: cắn nhẹ môi dưới, đừng đọc thành “d”.</p><p>Cuối từ, <b>n</b> khác “ng” và <b>t</b> khác “c”: đầu lưỡi phải chạm răng trên.</p><p><b>sh</b> thì chu môi, khác hẳn <b>x</b>.</p>~<p>Chữ <b>r</b>: rung đầu lưỡi, đừng đọc thành “d” hay “gi”.</p><p><b>l</b> và <b>n</b> phải thật rõ, nhất là ở cuối từ.</p><p><b>sh</b> thì chu môi, khác hẳn <b>x</b>.</p>}",
      ex: ["ве́чер|VYÉ-chir|buổi tối", "до́брый|ĐÓB-rưi|tốt bụng", "хорошо́|kha-ra-SHÓ|tốt, được"]
    }, {
      h: "Hai lời chào", t: "<p>Bạn bè thì chào ngắn gọn, thân mật. Người lạ và người lớn tuổi thì chào lịch sự.</p><p>Câu lịch sự hơi khó đọc: cứ nghe rồi nhắc lại chậm từng phần.</p>",
      ex: ["Приве́т!|pri-VYÉT|Chào bạn! (thân mật)", "Здра́вствуйте!|ZĐRÁX-tvui-ti|{Dạ, chào anh chị!~Em chào anh chị ạ!} (lịch sự)"]
    }],
    letters: {
      h: "Năm chữ quen thuộc", t: "<p>Năm chữ này viết và đọc gần giống tiếng Việt. Riêng chữ <b>O</b>: chỗ không nhấn thì đọc như <b>a</b>.</p>",
      list: ["Аа|a|o,e|да|đa|{dạ, có~vâng, có}", "Оо|o|a,u|кот|kot|con mèo", "Кк|k|r,h|как|kak|{làm sao~thế nào}", "Мм|m|n,v|ма́ма|MÁ-ma|{mẹ, má~mẹ}", "Тт|t|r,l|ты|tư|bạn"],
      read: ["ма́ма|MÁ-ma|{mẹ, má~mẹ}", "кот|kot|con mèo", "там|tam|ở đó", "кто|kto|ai", "кака́о|ka-KÁ-o|ca cao"]
    },
    ear: {
      h: "x hay sh?", t: "<p>Hai âm này rất gần nhau, nhưng nhầm là ra từ khác.</p><p><b>x</b>: môi cười, hơi đi thẳng. <b>sh</b>: chu môi ra trước, đầu lưỡi cong lên, như khi bạn nói “suỵt!”.</p>",
      pairs: ["кры́са|KRỨ-xa|con chuột / кры́ша|KRỨ-sha|mái nhà", "ка́сса|KÁ-xa|quầy tính tiền / ка́ша|KÁ-sha|cháo", "ми́ска|MÍX-ka|{cái tô~cái bát} / ми́шка|MÍSH-ka|gấu bông", "нос|nox|cái mũi / нож|nosh|con dao"]
    },
    phrases: [
      "Приве́т!|pri-VYÉT|Chào bạn!",
      "Как дела́?|kak đi-LÁ|Bạn khỏe không?",
      "Хорошо́, спаси́бо.|kha-ra-SHÓ, xpa-XÍ-ba|{Mình khỏe, cảm ơn nha.~Mình khỏe, cảm ơn nhé.}",
      "А у тебя́?|a u ti-BYÁ|Còn bạn thì sao?",
      "Пока́!|pa-KÁ|{Tạm biệt nha!~Tạm biệt nhé!}",
      "Меня́ зову́т Линь.|mi-NHÁ za-VÚT Linh|{Mình tên Linh.~Mình tên là Linh.}",
      "Как тебя́ зову́т?|kak ti-BYÁ za-VÚT|{Bạn tên gì?~Bạn tên là gì?}",
      "О́чень прия́тно!|Ó-chinh pri-YÁT-na|{Rất vui được quen bạn!~Rất vui được làm quen với bạn!}",
      "Здра́вствуйте!|ZĐRÁX-tvui-ti|{Dạ, chào anh chị!~Em chào anh chị ạ!}",
      "До за́втра!|đa ZÁPHT-ra|{Mai gặp lại nha!~Mai gặp lại nhé!}"
    ],
    words: [
      "да|đa|{dạ, có~vâng, có}", "нет|nhet|không", "я|ya|mình, tôi", "ты|tư|bạn", "и́мя|Í-mya|tên",
      "друг|đruk|người bạn (nam)", "подру́га|pađ-RÚ-ga|người bạn (nữ)", "у́тро|ÚT-ra|buổi sáng", "день|đyenh|ngày", "ве́чер|VYÉ-chir|buổi tối"
    ],
    gaps: ["Как тебя́ ___?|зову́т|дела́,пока́", "___ зову́т Линь.|Меня́|Я,Ты", "О́чень ___!|прия́тно|зову́т,дела́", "До ___!|за́втра|у́тро,спаси́бо"],
    react: ["Как дела́?|Хорошо́, спаси́бо.", "Как тебя́ зову́т?|Меня́ зову́т Линь.", "Bạn gặp một người lớn tuổi mà bạn chưa quen.|Здра́вствуйте!", "Bạn vừa làm quen với một người Nga.|О́чень прия́тно!"],
    mission: "Gửi lời chào đầu tiên bằng tiếng Nga cho một người bạn Nga.|Приве́т! Как дела́?|pri-VYÉT! kak đi-LÁ|Chào bạn! Bạn khỏe không?"
  },
  {
    id: "t02", icon: "❓", title: "Mình không hiểu", goal: "Hỏi lại khi nghe chưa kịp",
    tips: [{
      h: "Nói “không”", t: "<p>Thêm một từ rất ngắn, đọc là <b>ni</b>, ngay trước động từ. Giống hệt chữ “không” trong “không hiểu”.</p>",
      ex: ["Я понима́ю.|ya pa-ni-MÁ-yu|Mình hiểu.", "Я не понима́ю.|ya ni pa-ni-MÁ-yu|Mình không hiểu."]
    }, {
      h: "Không cần chữ “là”", t: "<p>Tiếng Nga nói thẳng: “cái này” + tên đồ vật. Hỏi cũng vậy.</p>",
      ex: ["Э́то чай.|É-ta chai|Đây là trà.", "Что э́то?|shto É-ta|{Cái này là cái gì?~Cái này là gì?}"]
    }],
    letters: {
      h: "Bảy chữ dễ nhầm", t: "<p>Những chữ này nhìn giống chữ Việt nhưng đọc <b>khác hẳn</b>. Coi chừng bị lừa!</p>",
      list: ["Вв|v|b,x|вопро́с|vap-RÓX|câu hỏi", "Ее|ye|e,i|нет|nhet|không", "Нн|n|h,m|не|ni|không", "Рр|r|p,b|раз|rax|lần", "Сс|x|k,t|суп|xup|món súp", "Уу|u|y,v|у́тро|ÚT-ra|buổi sáng", "Хх|kh|x,k|хорошо́|kha-ra-SHÓ|tốt, được"],
      read: ["нет|nhet|không", "мо́ре|MÓ-ri|biển", "метро́|mit-RÓ|tàu điện ngầm (metro)", "са́хар|XÁ-khar|đường (để ăn)", "рестора́н|rix-ta-RÁN|nhà hàng", "Москва́|max-KVÁ|Mát-xcơ-va"],
      signs: ["рестора́н|rix-ta-RÁN|nhà hàng", "ка́сса|KÁ-xa|quầy tính tiền", "метро́|mit-RÓ|tàu điện ngầm (metro)"]
    },
    ear: {
      h: "Đừng bỏ âm cuối", t: "<p>Tiếng Việt nói âm cuối rất nhẹ. Tiếng Nga thì phải nghe rõ đến tận chữ cuối cùng.</p><p>{Nhất là <b>t</b> và <b>k</b>: “t” thì lưỡi chạm răng, “k” thì cổ họng chặn lại.~Nhất là <b>l</b> ở cuối: đầu lưỡi giữ ở răng trên, đừng đọc thành “n”.}</p>",
      pairs: ["стол|xtol|cái bàn / сто|xto|một trăm", "брат|brat|anh trai, em trai / брак|brak|hôn nhân", "сок|xok|nước ép / сон|xon|giấc ngủ", "час|chax|giờ, tiếng / чай|chai|trà"]
    },
    phrases: [
      "Я не понима́ю.|ya ni pa-ni-MÁ-yu|Mình không hiểu.",
      "Ещё раз, пожа́луйста.|yi-SHÓ rax, pa-ZHÁ-lux-ta|{Bạn nói lại lần nữa nha.~Bạn nói lại lần nữa nhé.}",
      "Ме́дленнее, пожа́луйста.|MYÉĐ-li-ni-ye, pa-ZHÁ-lux-ta|{Bạn nói chậm lại chút nha.~Bạn nói chậm hơn một chút nhé.}",
      "Что э́то?|shto É-ta|{Cái này là cái gì?~Cái này là gì?}",
      "Тепе́рь поня́тно!|ti-PYÉR pa-NHÁT-na|{Giờ mình hiểu rồi!~Bây giờ mình hiểu rồi!}",
      "Что э́то зна́чит?|shto É-ta ZNÁ-chit|Cái này nghĩa là gì?",
      "Как э́то по-ру́сски?|kak É-ta pa-RÚX-ki|{Cái này tiếng Nga nói sao?~Cái này tiếng Nga nói thế nào?}",
      "Я не зна́ю.|ya ni ZNÁ-yu|Mình không biết.",
      "Мину́ту, пожа́луйста.|mi-NÚ-tu, pa-ZHÁ-lux-ta|{Đợi mình một phút nha.~Đợi mình một phút nhé.}",
      "Я учу́ ру́сский.|ya u-CHÚ RÚX-ki|Mình đang học tiếng Nga."
    ],
    words: [
      "что|shto|cái gì", "кто|kto|ai", "как|kak|{làm sao~thế nào}", "э́то|É-ta|cái này, đây", "сло́во|XLÓ-va|từ",
      "вопро́с|vap-RÓX|câu hỏi", "отве́т|at-VYÉT|câu trả lời", "ме́дленно|MYÉĐ-li-na|chậm", "бы́стро|BỨXT-ra|nhanh", "поня́тно|pa-NHÁT-na|hiểu rồi"
    ],
    gaps: ["Я не ___.|понима́ю|поня́тно,ру́сский", "Что э́то ___?|зна́чит|зна́ю,учу́", "Как э́то ___?|по-ру́сски|ру́сский,сло́во", "Ещё ___, пожа́луйста.|раз|что,как"],
    react: ["Người Nga nói nhanh quá.|Ме́дленнее, пожа́луйста.", "Bạn nghe mà không hiểu gì hết.|Я не понима́ю.", "Bạn thấy một món rất lạ.|Что э́то?", "Bạn chưa nghe kịp, muốn nghe lại.|Ещё раз, пожа́луйста."],
    mission: "Thấy từ tiếng Nga nào lạ thì gửi cho bạn người Nga và hỏi nghĩa.|Приве́т! Что э́то зна́чит?|pri-VYÉT! shto É-ta ZNÁ-chit|Chào bạn! Cái này nghĩa là gì?"
  },
  {
    id: "t03", icon: "🙋", title: "Kể về mình", goal: "Nói mình ở đâu, làm nghề gì",
    tips: [{
      h: "Một chữ “ya” cho tất cả", t: "<p>Tiếng Việt có mình, tôi, em, anh, chị, con… Tiếng Nga chỉ có một chữ <b>ya</b>. Khỏi lo xưng hô sai!</p><p>Trong khóa học này, nói với bạn bè thì ghi là “mình”, nói với khách thì ghi là “em”. Tiếng Nga vẫn là <b>ya</b>.</p>",
      ex: ["Я из Вьетна́ма.|ya iz vyet-NÁ-ma|Mình đến từ Việt Nam.", "Я вам помогу́.|ya vam pa-ma-GÚ|Để em giúp anh chị."]
    }, {
      h: "“Mình” và “bạn” đổi đuôi từ", t: "<p>Nói về <b>mình</b>: động từ thường kết thúc bằng âm <b>u</b>. Nói với <b>bạn</b>: kết thúc bằng âm <b>sh</b>.</p>",
      ex: ["я рабо́таю|ya ra-BÓ-ta-yu|mình làm việc", "ты рабо́таешь|tư ra-BÓ-ta-yish|bạn làm việc", "я живу́|ya zhư-VÚ|mình sống", "ты живёшь|tư zhư-VYÓSH|bạn sống"]
    }, {
      h: "Tên nước cũng đổi đuôi", t: "<p>Chưa cần học quy tắc. Cứ nhớ cả cụm như nhớ một câu hát.</p>",
      ex: ["Вьетна́м|vyet-NÁM|Việt Nam", "из Вьетна́ма|iz vyet-NÁ-ma|từ Việt Nam", "во Вьетна́ме|va vyet-NÁ-mi|ở Việt Nam"]
    }],
    letters: {
      h: "Tám chữ mới", t: "<p>Hình thì lạ nhưng âm rất quen. Mỗi chữ chỉ có một cách đọc chính.</p>",
      list: ["Бб|b|v,p|спаси́бо|xpa-XÍ-ba|cảm ơn", "Гг|g|r,t|го́род|GÓ-rat|thành phố", "Дд|đ|l,a|дом|đom|nhà", "Зз|z|e,b|зову́т|za-VÚT|(người ta) gọi", "Ии|i|n,u|и́мя|Í-mya|tên", "Лл|l|n,p|сло́во|XLÓ-va|từ", "Пп|p|n,l|приве́т|pri-VYÉT|chào bạn", "Яя|ya|r,i|я|ya|mình, tôi"],
      read: ["вода́|va-ĐÁ|nước", "кни́га|KNÍ-ga|sách", "рабо́та|ra-BÓ-ta|công việc", "пого́да|pa-GÓ-đa|thời tiết", "магази́н|ma-ga-ZÍN|cửa hàng", "Росси́я|ra-XÍ-ya|nước Nga"],
      signs: ["апте́ка|ap-TYÉ-ka|{tiệm thuốc tây~hiệu thuốc}", "магази́н|ma-ga-ZÍN|cửa hàng", "туале́т|tu-a-LYÉT|nhà vệ sinh", "прока́т|pra-KÁT|cho thuê (xe máy, đồ biển)", "ски́дка|XKÍT-ka|giảm giá", "вход|phkhot|lối vào"]
    },
    ear: {
      h: "Hai phụ âm đi liền", t: "<p>Tiếng Nga hay có hai, ba phụ âm đứng cạnh nhau. Người Việt mình hay nuốt mất một âm.</p><p>Mẹo: đọc chậm từng âm, rồi nối lại nhanh dần. Đừng chèn “ơ” vào giữa.</p>",
      pairs: ["гроза́|gra-ZÁ|cơn dông / ро́за|RÓ-za|hoa hồng", "крот|krot|con chuột chũi / рот|rot|cái miệng", "скот|xkot|gia súc / кот|kot|con mèo", "склад|xklat|nhà kho / клад|klat|kho báu"]
    },
    phrases: [
      "Я из Вьетна́ма.|ya iz vyet-NÁ-ma|Mình đến từ Việt Nam.",
      "Отку́да ты?|at-KÚ-đa tư|{Bạn từ đâu tới?~Bạn từ đâu đến?}",
      "Я живу́ во Вьетна́ме.|ya zhư-VÚ va vyet-NÁ-mi|Mình sống ở Việt Nam.",
      "Где ты живёшь?|gđye tư zhư-VYÓSH|Bạn sống ở đâu?",
      "Я мно́го рабо́таю.|ya MNÓ-ga ra-BÓ-ta-yu|Mình làm việc nhiều lắm.",
      "Кем ты рабо́таешь?|kyem tư ra-BÓ-ta-yish|Bạn làm nghề gì?",
      "Я рабо́таю в магази́не.|ya ra-BÓ-ta-yu v ma-ga-ZÍ-ni|Mình làm ở cửa hàng.",
      "Я немно́го говорю́ по-ру́сски.|ya nim-NÓ-ga ga-va-RYÚ pa-RÚX-ki|{Mình nói được chút xíu tiếng Nga.~Mình nói được một chút tiếng Nga.}",
      "Ты говори́шь по-англи́йски?|tư ga-va-RÍSH pa-an-GLÍX-ki|Bạn nói được tiếng Anh không?",
      "Мне нра́вится Росси́я.|mnye NRÁ-vi-tsa ra-XÍ-ya|Mình thích nước Nga."
    ],
    words: [
      "Вьетна́м|vyet-NÁM|Việt Nam", "Росси́я|ra-XÍ-ya|nước Nga", "го́род|GÓ-rat|thành phố", "дом|đom|nhà", "рабо́та|ra-BÓ-ta|công việc",
      "магази́н|ma-ga-ZÍN|cửa hàng", "мо́ре|MÓ-ri|biển", "здесь|zđyex|ở đây", "там|tam|ở đó", "немно́го|nim-NÓ-ga|{chút xíu~một chút}"
    ],
    gaps: ["Я ___ Вьетна́ма.|из|во,не", "Где ты ___?|живёшь|живу́,рабо́таю", "Я ___ в магази́не.|рабо́таю|рабо́таешь,живёшь", "Я немно́го ___ по-ру́сски.|говорю́|говори́шь,живу́", "Мне ___ Росси́я.|нра́вится|говорю́,живу́"],
    react: ["Отку́да ты?|Я из Вьетна́ма.", "Где ты живёшь?|Я живу́ во Вьетна́ме.", "Кем ты рабо́таешь?|Я рабо́таю в магази́не.", "Bạn muốn biết người kia nói được tiếng Anh không.|Ты говори́шь по-англи́йски?"],
    mission: "Kể cho bạn người Nga biết bạn sống ở đâu, rồi hỏi lại.|Я живу́ во Вьетна́ме. А ты?|ya zhư-VÚ va vyet-NÁ-mi. a tư|Mình sống ở Việt Nam. Còn bạn?"
  },
  {
    id: "t04", icon: "💵", title: "Giá cả", goal: "Hỏi giá, trả giá và trả tiền",
    tips: [{
      h: "Hỏi giá", t: "<p>Nói “bao nhiêu tiền” rồi thêm tên món đồ. Không biết tên thì chỉ tay vào món đó và dùng câu có sẵn.</p>",
      ex: ["Ско́лько сто́ит?|XKÓL-ka XTÓ-it|Bao nhiêu tiền?", "Ско́лько сто́ит чай?|XKÓL-ka XTÓ-it chai|Trà bao nhiêu tiền?"]
    }, {
      h: "Đếm tiền rúp", t: "<p>Chữ “rúp” đổi đuôi theo con số. Nói sai đuôi người Nga vẫn hiểu, cứ mạnh dạn nói.</p><p>Muốn đếm thật giỏi, bấm <b>Đếm số</b> ở màn hình chính.</p>",
      ex: ["оди́н рубль|a-ĐÍN rubl|một rúp", "два рубля́|đva rub-LYÁ|hai rúp", "пять рубле́й|pyat rub-LYÉI|năm rúp", "сто рубле́й|xto rub-LYÉI|một trăm rúp"]
    }],
    letters: {
      h: "Bảy chữ tiếp theo", t: "<p>Có một chữ <b>không đọc</b>: nó chỉ làm âm đứng trước mềm đi, như lướt thêm một chữ “i” thật nhẹ.</p>",
      list: ["Жж|zh|x,k|живу́|zhư-VÚ|mình sống", "Йй|i|n,u|мой|moi|của mình", "Чч|ch|u,h|чай|chai|trà", "Шш|sh|m,e|хорошо́|kha-ra-SHÓ|tốt, được", "Ыы|ư|b,i|вы|vư|anh, chị", "Ьь|(không đọc)|b,v|день|đyenh|ngày", "Ээ|e|c,x|э́то|É-ta|cái này, đây"],
      read: ["чай|chai|trà", "хорошо́|kha-ra-SHÓ|tốt, được", "день|đyenh|ngày", "ры́ба|RỨ-ba|cá", "шокола́д|sha-ka-LÁT|sô-cô-la", "нож|nosh|con dao"],
      signs: ["масса́ж|ma-XÁSH|mát-xa", "же́мчуг|ZHÉM-chuk|ngọc trai", "сувени́ры|xu-vi-NÍ-rư|quà lưu niệm", "экску́рсии|ek-XKÚR-xi-i|tour tham quan", "морепроду́кты|ma-rip-ra-ĐÚK-tư|hải sản", "вы́ход|VỨ-khat|lối ra"]
    },
    ear: {
      h: "“ư” hay “i”?", t: "<p>Tiếng Việt có sẵn cả hai âm này nên bạn lợi thế hơn người Âu nhiều. Chỉ cần đừng đọc “ư” thành “i”.</p><p>Trước chữ “i”, phụ âm tiếng Nga mềm đi, như có “y” lướt qua.</p>",
      pairs: ["был|bưl|đã ở (đó) / бил|bil|đã đánh", "мы́шка|MỨSH-ka|con chuột nhỏ / ми́шка|MÍSH-ka|gấu bông", "мы́ло|MỨ-la|xà phòng / ми́ло|MÍ-la|dễ thương", "быть|bưt|thì, là, ở / бить|bit|đánh"]
    },
    phrases: [
      "Ско́лько э́то сто́ит?|XKÓL-ka É-ta XTÓ-it|{Cái này bao nhiêu vậy?~Cái này bao nhiêu tiền?}",
      "Э́то до́рого.|É-ta ĐÓ-ra-ga|{Mắc quá.~Đắt quá.}",
      "А мо́жно деше́вле?|a MÓZH-na đi-SHÉV-li|{Bớt chút được không?~Bớt một chút được không?}",
      "Сто рубле́й.|xto rub-LYÉI|Một trăm rúp.",
      "Хорошо́, я беру́.|kha-ra-SHÓ, ya bi-RÚ|Được, mình lấy cái này.",
      "Мо́жно ка́ртой?|MÓZH-na KÁR-tai|Quẹt thẻ được không?",
      "То́лько нали́чные.|TÓL-ka na-LÍCH-nư-ye|{Dạ, chỉ nhận tiền mặt thôi.~Chỉ nhận tiền mặt thôi ạ.}",
      "Вот де́ньги.|vot ĐYÉNH-ghi|{Tiền đây nha.~Tiền đây nhé.}",
      "Вот сда́ча.|vot ZĐÁ-cha|{Dạ, tiền thối đây.~Tiền trả lại đây ạ.}",
      "Да́йте два, пожа́луйста.|ĐÁI-ti đva, pa-ZHÁ-lux-ta|{Cho mình hai cái nha.~Cho mình hai cái nhé.}"
    ],
    words: [
      "оди́н|a-ĐÍN|một (1)", "два|đva|hai (2)", "три|t-ri|ba (3)", "четы́ре|chi-TỨ-ri|bốn (4)", "пять|pyat|năm (5)",
      "де́сять|ĐYÉ-xit|mười (10)", "сто|xto|một trăm (100)", "ты́сяча|TỨ-xi-cha|{một ngàn~một nghìn} (1.000)", "рубль|rubl|đồng rúp", "де́ньги|ĐYÉNH-ghi|tiền"
    ],
    gaps: ["Ско́лько э́то ___?|сто́ит|до́рого,беру́", "Мо́жно ___?|ка́ртой|рубле́й,беру́", "Вот ___.|де́ньги|сто́ит,мо́жно", "Хорошо́, я ___.|беру́|сто́ит,сда́ча"],
    react: ["Ско́лько э́то сто́ит?|Сто рубле́й.", "Мо́жно ка́ртой?|То́лько нали́чные.", "Người bán nói giá cao quá.|Э́то до́рого.", "Bạn muốn trả giá.|А мо́жно деше́вле?"],
    mission: "Gửi {hình~ảnh} một món đồ hay cho bạn người Nga và hỏi giá bên đó.|Ско́лько э́то сто́ит в Росси́и?|XKÓL-ka É-ta XTÓ-it v ra-XÍ-i|Cái này ở Nga bao nhiêu tiền?"
  },
  {
    id: "t05", icon: "🛍", title: "Bán hàng", goal: "Chào khách và giúp khách chọn đồ",
    tips: [{
      h: "Thân mật và lịch sự", t: "<p>Tiếng Nga chỉ có <b>hai cách gọi</b> người đối diện. Bạn bè, trẻ em: từ thứ nhất. Khách hàng, người lớn tuổi, người lạ: từ thứ hai.</p>",
      ex: ["ты|tư|bạn, em (thân mật)", "вы|vư|anh, chị, cô, chú (lịch sự)", "Приве́т!|pri-VYÉT|Chào bạn! (thân mật)", "Здра́вствуйте!|ZĐRÁX-tvui-ti|{Dạ, chào anh chị!~Em chào anh chị ạ!} (lịch sự)"]
    }, {
      h: "Đuôi “ti” là đuôi lễ phép", t: "<p>Thêm <b>ti</b> vào cuối động từ là câu nói lễ phép ngay, giống như mình thêm {“dạ”~“ạ”}.</p>",
      ex: ["посмотри́|pax-mat-RÍ|{coi nè~xem này} (thân mật)", "посмотри́те|pax-mat-RÍ-ti|{mời anh chị coi~mời anh chị xem ạ} (lịch sự)"]
    }],
    letters: {
      h: "Sáu chữ cuối cùng", t: "<p>Học xong bài này là bạn biết đủ <b>33 chữ</b> tiếng Nga!</p>",
      list: ["Ёё|yo|e,i|ещё|yi-SHÓ|nữa", "Фф|ph|o,q|фо́то|PHÓ-ta|{tấm hình~tấm ảnh}", "Цц|ts|u,h|цена́|tse-NÁ|giá", "Щщ|sh|m,u|борщ|borsh|súp borsch", "Ъъ|(không đọc)|b,v|подъе́зд|pa-ĐYÉXT|cửa vào tòa nhà", "Юю|yu|o,h|люблю́|lyub-LYÚ|mình yêu, mình thích"],
      read: ["ко́фе|KÓ-phi|cà phê", "борщ|borsh|súp borsch", "телефо́н|ti-li-PHÓN|điện thoại", "центр|tsentr|trung tâm", "ключ|klyuch|chìa khóa", "самолёт|xa-ma-LYÓT|máy bay"],
      signs: ["кафе́|ka-PHÉ|quán cà phê", "фру́кты|PHRÚK-tư|{trái cây~hoa quả}", "обме́н валю́ты|ab-MYÉN va-LYÚ-tư|đổi tiền", "оде́жда|a-ĐYÉZH-đa|quần áo", "цветы́|tsvi-TỨ|hoa tươi", "свобо́дные номера́|xva-BÓĐ-nư-ye na-mi-RÁ|còn phòng trống"]
    },
    ear: {
      h: "Nghe rõ “ch” và “t”", t: "<p>Trước “i” và “y”, chữ <b>t</b> tiếng Nga mềm đi nên nghe gần như <b>ch</b>. Đó là chỗ người Việt hay nhầm.</p><p><b>t</b>: đầu lưỡi bật khỏi răng. <b>ch</b>: hơi xì ra ngắn, gọn.</p>",
      pairs: ["ве́чер|VYÉ-chir|buổi tối / ве́тер|VYÉ-tir|gió", "печь|pyech|nướng bánh / петь|pyet|hát", "то́чка|TÓCH-ka|dấu chấm / тётка|TYÓT-ka|bà cô", "плащ|plash|áo mưa / плач|plach|tiếng khóc"]
    },
    phrases: [
      "До́брое у́тро!|ĐÓB-ra-ye ÚT-ra|Chào buổi sáng!",
      "Вам помо́чь?|vam pa-MÓCH|{Anh chị cần em giúp gì không?~Anh chị cần em giúp gì không ạ?}",
      "Посмотри́те, пожа́луйста.|pax-mat-RÍ-ti, pa-ZHÁ-lux-ta|{Mời anh chị coi thử.~Mời anh chị xem thử ạ.}",
      "Како́й разме́р?|ka-KÓI raz-MYÉR|{Anh chị mặc size nào?~Anh chị mặc cỡ nào ạ?}",
      "Есть друго́й цвет.|yext đru-GÓI tsvyet|{Dạ, có màu khác nữa.~Có màu khác nữa ạ.}",
      "О́чень хоро́шее ка́чество.|Ó-chinh kha-RÓ-she-ye KÁ-chix-tva|{Hàng này tốt lắm.~Hàng này chất lượng rất tốt ạ.}",
      "Сего́дня ски́дка.|xi-VÓĐ-nha XKÍT-ka|{Hôm nay có giảm giá.~Hôm nay có giảm giá ạ.}",
      "Вам о́чень идёт!|vam Ó-chinh i-ĐYÓT|Anh chị mặc hợp lắm!",
      "Что́-нибудь ещё?|SHTÓ-ni-but yi-SHÓ|{Anh chị lấy gì nữa không?~Anh chị lấy gì nữa không ạ?}",
      "Спаси́бо за поку́пку!|xpa-XÍ-ba za pa-KÚP-ku|{Cảm ơn anh chị đã ủng hộ!~Cảm ơn anh chị đã mua hàng ạ!}"
    ],
    words: [
      "разме́р|raz-MYÉR|{size, cỡ~cỡ, size}", "цвет|tsvyet|màu", "ски́дка|XKÍT-ka|giảm giá", "большо́й|bal-SHÓI|{lớn, bự~to, lớn}", "ма́ленький|MÁ-linh-ki|nhỏ",
      "но́вый|NÓ-vưi|mới", "краси́вый|kra-XÍ-vưi|đẹp", "бе́лый|BYÉ-lưi|màu trắng", "чёрный|CHÓR-nưi|màu đen", "покупа́тель|pa-ku-PÁ-til|khách hàng"
    ],
    gaps: ["Вам ___?|помо́чь|разме́р,цвет", "Есть друго́й ___.|цвет|ски́дка,посмотри́те", "Сего́дня ___.|ски́дка|разме́р,друго́й", "Спаси́бо за ___!|поку́пку|ски́дка,помо́чь"],
    react: ["Sáng sớm, khách đầu tiên bước vào {tiệm~cửa hàng}.|До́брое у́тро!", "Khách đứng nhìn quanh, chưa biết chọn gì.|Вам помо́чь?", "Khách mặc thử áo, rất đẹp.|Вам о́чень идёт!", "Khách trả tiền xong.|Спаси́бо за поку́пку!"],
    mission: "Lần tới gặp khách Nga, hãy chào trước một câu. Còn hôm nay, gửi {hình~ảnh} một món đồ cho bạn người Nga.|Посмотри́, э́то краси́во?|pax-mat-RÍ, É-ta kra-XÍ-va|{Coi nè, cái này đẹp không?~Xem này, cái này có đẹp không?}"
  },
  {
    id: "t06", icon: "🗺", title: "Khách du lịch", goal: "Bắt chuyện và chỉ đường cho khách Nga",
    tips: [{
      h: "Hỏi bằng giọng nói", t: "<p>Tiếng Nga không có chữ “không” ở cuối câu hỏi. Từ ngữ giữ nguyên, chỉ cần <b>lên giọng thật cao ở từ quan trọng</b>, rồi hạ xuống.</p>",
      ex: ["Вам нра́вится Вьетна́м.|vam NRÁ-vi-tsa vyet-NÁM|Anh chị thích Việt Nam.", "Вам нра́вится Вьетна́м?|vam NRÁ-vi-tsa vyet-NÁM|Anh chị có thích Việt Nam không?"]
    }, {
      h: "Mời thử và nhắc nhở", t: "<p>Thêm <b>ni</b> phía trước thì thành “đừng”.</p>",
      ex: ["Попро́буйте!|pap-RÓ-bui-ti|{Anh chị thử đi!~Anh chị thử xem!}", "Не забу́дьте!|ni za-BÚT-ti|{Đừng quên nha!~Đừng quên nhé!}"]
    }],
    ear: {
      h: "“ts” và “zh”", t: "<p><b>ts</b> là “t” và “x” dính liền thành một âm, đừng bỏ “t”.</p><p><b>zh</b> là “sh” có rung cổ họng: đặt tay lên cổ, thấy rung là đúng.</p>",
      pairs: ["цвет|tsvyet|màu / свет|xvyet|ánh sáng", "цена́|tse-NÁ|giá / стена́|xti-NÁ|bức tường", "жить|zhưt|sống / шить|shưt|may vá", "жар|zhar|hơi nóng / шар|shar|quả bóng bay"]
    },
    phrases: [
      "Отку́да вы?|at-KÚ-đa vư|{Anh chị từ đâu tới?~Anh chị từ đâu đến ạ?}",
      "Вам нра́вится Вьетна́м?|vam NRÁ-vi-tsa vyet-NÁM|Anh chị có thích Việt Nam không?",
      "Вы здесь впервы́е?|vư zđyex ph-pir-VỨ-ye|{Anh chị tới đây lần đầu hả?~Anh chị đến đây lần đầu à?}",
      "Я вам помогу́.|ya vam pa-ma-GÚ|Để em giúp anh chị.",
      "Попро́буйте, э́то вку́сно!|pap-RÓ-bui-ti, É-ta PHKÚX-na|{Anh chị ăn thử đi, ngon lắm!~Anh chị ăn thử đi, ngon lắm ạ!}",
      "Пляж недалеко́.|plyash ni-đa-li-KÓ|{Bãi biển gần đây thôi.~Bãi biển gần đây thôi ạ.}",
      "Иди́те пря́мо.|i-ĐÍ-ti PRYÁ-ma|{Anh chị đi thẳng nha.~Anh chị đi thẳng nhé.}",
      "Осторо́жно, мно́го мотоци́клов!|ax-ta-RÓZH-na, MNÓ-ga ma-ta-TSỨK-laph|{Cẩn thận nha, xe máy nhiều lắm!~Cẩn thận nhé, nhiều xe máy lắm!}",
      "Хоро́шего о́тдыха!|kha-RÓ-she-va ÓĐ-đư-kha|{Chúc anh chị đi chơi vui!~Chúc anh chị đi nghỉ vui vẻ!}",
      "Приходи́те ещё!|pri-kha-ĐÍ-ti yi-SHÓ|{Bữa sau ghé nữa nha!~Lần sau lại ghé nhé!}"
    ],
    words: [
      "тури́ст|tu-RÍXT|khách du lịch", "пляж|plyash|bãi biển", "экску́рсия|ek-XKÚR-xi-ya|chuyến tham quan", "ка́рта|KÁR-ta|bản đồ, thẻ", "такси́|tak-XÍ|taxi",
      "о́стров|ÓXT-raph|hòn đảo", "ры́нок|RỨ-nak|chợ", "мотоци́кл|ma-ta-TSỨKL|xe máy", "жара́|zha-RÁ|trời nóng", "краси́во|kra-XÍ-va|đẹp quá"
    ],
    gaps: ["Вам ___ Вьетна́м?|нра́вится|живёшь,рабо́таю", "Иди́те ___.|пря́мо|впервы́е,вку́сно", "Я вам ___.|помогу́|отку́да,пляж", "Хоро́шего ___!|о́тдыха|пляж,ещё"],
    react: ["Bạn thấy khách Nga và muốn bắt chuyện.|Отку́да вы?", "Khách sắp qua đường, xe chạy rất đông.|Осторо́жно, мно́го мотоци́клов!", "Bạn mời khách ăn thử {trái cây~hoa quả}.|Попро́буйте, э́то вку́сно!", "Khách chào ra về.|Приходи́те ещё!"],
    mission: "Gửi cho bạn người Nga một tấm {hình~ảnh} đẹp chỗ bạn ở.|Э́то Вьетна́м. Здесь краси́во!|É-ta vyet-NÁM. zđyex kra-XÍ-va|Đây là Việt Nam. Ở đây đẹp lắm!"
  },
  {
    id: "t07", icon: "🍜", title: "Ăn uống", goal: "Gọi món và tính tiền",
    tips: [{
      h: "“Mình muốn…”", t: "<p>Nói “mình muốn” rồi thêm món bạn thích. Không cần nói “ăn” hay “uống”.</p>",
      ex: ["Я хочу́ чай.|ya kha-CHÚ chai|Mình muốn uống trà.", "Я хочу́ суп.|ya kha-CHÚ xup|Mình muốn ăn súp.", "Я хочу́ есть.|ya kha-CHÚ yext|Mình đói bụng."]
    }, {
      h: "Có và không có", t: "<p>Hai từ ngắn này rất tiện khi gọi đồ uống.</p>",
      ex: ["без са́хара|bix XÁ-kha-ra|không đường", "с са́харом|x XÁ-kha-ram|có đường", "с молоко́м|x ma-la-KÓM|có sữa"]
    }],
    ear: {
      h: "Âm cứng và âm mềm", t: "<p>Âm mềm: vừa đọc phụ âm vừa nâng lưỡi lên như sắp nói “i”. Tiếng Việt không có cặp này nên lúc đầu nghe y hệt nhau.</p><p>Nghe nhiều lần, tai sẽ tự bắt được. Sai cũng không sao.</p>",
      pairs: ["брат|brat|anh trai, em trai / брать|brat|lấy", "лук|luk|hành / люк|lyuk|nắp cống", "ел|yel|đã ăn / ель|yel|cây thông", "у́гол|Ú-gal|góc / у́голь|Ú-gal|than"]
    },
    phrases: [
      "Я хочу́ ко́фе.|ya kha-CHÚ KÓ-phi|Mình muốn uống cà phê.",
      "Мо́жно меню́?|MÓZH-na mi-NHÚ|{Cho mình coi menu nha.~Cho mình xem thực đơn nhé.}",
      "Без са́хара, пожа́луйста.|bix XÁ-kha-ra, pa-ZHÁ-lux-ta|{Không đường nha.~Không đường nhé.}",
      "Не о́стро, пожа́луйста.|ni ÓXT-ra, pa-ZHÁ-lux-ta|{Đừng làm cay nha.~Đừng cho cay nhé.}",
      "О́чень вку́сно!|Ó-chinh PHKÚX-na|{Ngon quá trời!~Ngon lắm!}",
      "Что вы посове́туете?|shto vư pa-xa-VYÉ-tu-yi-ti|{Món nào ngon, chỉ mình với?~Món nào ngon, gợi ý giúp mình với?}",
      "Я не ем мя́со.|ya ni yem MYÁ-xa|Mình không ăn thịt.",
      "Во́ду без льда, пожа́луйста.|VÓ-đu biz lđa, pa-ZHÁ-lux-ta|{Cho mình nước không đá nha.~Cho mình nước không đá nhé.}",
      "Прия́тного аппети́та!|pri-YÁT-na-va a-pi-TÍ-ta|{Ăn ngon miệng nha!~Chúc ngon miệng nhé!}",
      "Счёт, пожа́луйста.|shot, pa-ZHÁ-lux-ta|{Tính tiền giùm mình nha.~Tính tiền giúp mình nhé.}"
    ],
    words: [
      "чай|chai|trà", "ко́фе|KÓ-phi|cà phê", "вода́|va-ĐÁ|nước", "ры́ба|RỨ-ba|cá", "мя́со|MYÁ-xa|thịt",
      "рис|rix|cơm, gạo", "хлеб|khlyep|bánh mì", "суп|xup|món súp", "фру́кты|PHRÚK-tư|{trái cây~hoa quả}", "пи́во|PÍ-va|bia"
    ],
    gaps: ["Я ___ ко́фе.|хочу́|мо́жно,вку́сно", "Без ___, пожа́луйста.|са́хара|вку́сно,счёт", "Я не ___ мя́со.|ем|о́стро,счёт", "Прия́тного ___!|аппети́та|са́хара,меню́"],
    react: ["Bạn vừa ngồi xuống bàn trong quán.|Мо́жно меню́?", "Bạn không ăn cay được.|Не о́стро, пожа́луйста.", "Đồ ăn vừa dọn ra cho cả bàn.|Прия́тного аппети́та!", "Ăn xong, bạn muốn trả tiền.|Счёт, пожа́луйста."],
    mission: "{Chụp hình~Chụp ảnh} món bạn ăn hôm nay và gửi cho bạn người Nga.|Э́то о́чень вку́сно!|É-ta Ó-chinh PHKÚX-na|{Món này ngon lắm nha!~Món này ngon lắm!}"
  },
  {
    id: "t08", icon: "⏰", title: "Hẹn gặp", goal: "Hẹn giờ, báo bận và báo {trễ~muộn}",
    tips: [{
      h: "Nữ nói khác nam", t: "<p>Khi nói về mình, nữ thường có thêm âm <b>a</b> ở cuối từ.</p>",
      ex: ["Я занята́.|ya za-ni-TÁ|Mình bận. (nữ nói)", "Я за́нят.|ya ZÁ-nit|Mình bận. (nam nói)", "Я гото́ва.|ya ga-TÓ-va|Mình xong rồi. (nữ nói)", "Я гото́в.|ya ga-TÓPH|Mình xong rồi. (nam nói)"]
    }, {
      h: "Lúc mấy giờ", t: "<p>Đặt một âm <b>v</b> thật ngắn trước con số. Có khi nó nghe như <b>ph</b>.</p>",
      ex: ["в пять|ph pyat|lúc năm giờ", "в семь|ph xyem|lúc bảy giờ", "в де́сять|v ĐYÉ-xit|lúc mười giờ"]
    }],
    ear: {
      h: "l hay n?", t: "<p>{Ở đầu từ thì dễ, nhưng ở cuối từ người Việt mình hay đọc <b>l</b> thành <b>n</b>.~Nhiều vùng ở miền Bắc hay lẫn hai âm này, còn ở cuối từ thì <b>l</b> dễ thành <b>n</b>.}</p><p><b>l</b>: hơi đi hai bên lưỡi. <b>n</b>: hơi đi qua mũi. Thử bịt mũi: đọc “l” vẫn được, đọc “n” thì tắc.</p>",
      pairs: ["лет|lyet|năm (tuổi) / нет|nhet|không", "ло́жка|LÓSH-ka|{cái muỗng~cái thìa} / но́жка|NÓSH-ka|bàn chân nhỏ", "ложь|losh|lời nói dối / нож|nosh|con dao", "сло́во|XLÓ-va|từ / сно́ва|XNÓ-va|lại lần nữa"]
    },
    phrases: [
      "Что ты де́лаешь за́втра?|shto tư ĐYÉ-la-yish ZÁPHT-ra|Mai bạn làm gì?",
      "Дава́й встре́тимся!|đa-VÁI phxt-RYÉ-tim-xya|{Mình gặp nhau đi!~Mình gặp nhau nhé!}",
      "Во ско́лько?|va XKÓL-ka|{Mấy giờ vậy?~Mấy giờ thế?}",
      "В семь ве́чера.|ph xyem VYÉ-chi-ra|Bảy giờ tối.",
      "Я сего́дня занята́.|ya xi-VÓĐ-nha za-ni-TÁ|Hôm nay mình bận rồi.",
      "Дава́й за́втра.|đa-VÁI ZÁPHT-ra|{Để mai nha.~Để mai nhé.}",
      "Я немно́го опа́здываю.|ya nim-NÓ-ga a-PÁZ-đư-va-yu|{Mình tới trễ chút xíu.~Mình đến muộn một chút.}",
      "Подожди́, пожа́луйста.|pa-đazh-ĐÍ, pa-ZHÁ-lux-ta|{Chờ mình chút nha.~Chờ mình một chút nhé.}",
      "Я уже́ здесь.|ya u-ZHÉ zđyex|{Mình tới rồi.~Mình đến rồi.}",
      "Уви́димся!|u-VÍ-đim-xya|{Gặp sau nha!~Gặp lại sau nhé!}"
    ],
    words: [
      "сего́дня|xi-VÓĐ-nha|hôm nay", "за́втра|ZÁPHT-ra|ngày mai", "вчера́|phchi-RÁ|hôm qua", "сейча́с|xi-CHÁX|bây giờ", "пото́м|pa-TÓM|sau đó, lát nữa",
      "у́тром|ÚT-ram|vào buổi sáng", "ве́чером|VYÉ-chi-ram|vào buổi tối", "час|chax|giờ, tiếng", "неде́ля|ni-ĐYÉ-lya|tuần", "выходно́й|vư-khađ-NÓI|ngày nghỉ"
    ],
    gaps: ["Дава́й ___!|встре́тимся|сего́дня,занята́", "Я сего́дня ___.|занята́|ве́чера,ско́лько", "Во ___?|ско́лько|семь,за́втра", "Я немно́го ___.|опа́здываю|уви́димся,де́лаешь"],
    react: ["Дава́й встре́тимся!|Во ско́лько?", "Во ско́лько?|В семь ве́чера.", "Bạn kẹt xe, sắp {trễ~muộn} hẹn.|Я немно́го опа́здываю.", "Bạn đã đứng ở chỗ hẹn.|Я уже́ здесь."],
    mission: "Rủ bạn người Nga gọi điện hoặc đi chơi.|Приве́т! Что ты де́лаешь за́втра?|pri-VYÉT! shto tư ĐYÉ-la-yish ZÁPHT-ra|Chào bạn! Mai bạn làm gì?"
  },
  {
    id: "t09", icon: "👨‍👩‍👧", title: "Gia đình và sở thích", goal: "Kể về người thân và điều mình thích",
    tips: [{
      h: "“Mình có…”", t: "<p>Người Nga nói “ở chỗ mình có…”. Cứ nhớ cả cụm.</p>",
      ex: ["У меня́ есть брат.|u mi-NHÁ yext brat|Mình có một anh trai.", "У тебя́ есть сестра́?|u ti-BYÁ yext xixt-RÁ|Bạn có chị em gái không?", "У меня́ нет ко́шки.|u mi-NHÁ nhet KÓSH-ki|Mình không nuôi mèo."]
    }, {
      h: "Anh hay em? Chị hay em?", t: "<p>Tiếng Nga không phân biệt: <b>brat</b> là cả anh trai lẫn em trai, <b>xixt-RÁ</b> là cả chị gái lẫn em gái.</p><p>Muốn nói rõ thì thêm “lớn” hoặc “nhỏ”.</p>",
      ex: ["ста́ршая сестра́|XTÁR-sha-ya xixt-RÁ|chị gái", "мла́дший брат|MLÁT-shư brat|em trai"]
    }, {
      h: "Thích và không thích", t: "<p>Sau “mình thích” có thể là đồ vật hoặc việc làm.</p>",
      ex: ["Я люблю́ му́зыку.|ya lyub-LYÚ MÚ-zư-ku|Mình thích âm nhạc.", "Я люблю́ гото́вить.|ya lyub-LYÚ ga-TÓ-vit|Mình thích nấu ăn.", "Я не люблю́ спорт.|ya ni lyub-LYÚ xport|Mình không thích thể thao."]
    }],
    ear: {
      h: "Rung cổ hay không rung?", t: "<p><b>b, đ, g</b> thì cổ họng rung. <b>p, t, k</b> thì không rung, và cũng không bật hơi mạnh.</p><p>Chữ <b>p</b> ở đầu từ: mím môi rồi mở ra nhẹ, đừng đọc thành “b”.</p>",
      pairs: ["по́чка|PÓCH-ka|quả thận / бо́чка|BÓCH-ka|cái thùng", "то́чка|TÓCH-ka|dấu chấm / до́чка|ĐÓCH-ka|con gái", "кость|koxt|khúc xương / гость|goxt|khách", "кот|kot|con mèo / год|got|năm"]
    },
    phrases: [
      "У меня́ есть сестра́.|u mi-NHÁ yext xixt-RÁ|Mình có một chị gái.",
      "У тебя́ есть де́ти?|u ti-BYÁ yext ĐYÉ-ti|Bạn có con chưa?",
      "Э́то моя́ ма́ма.|É-ta ma-YÁ MÁ-ma|Đây là mẹ mình.",
      "У меня́ больша́я семья́.|u mi-NHÁ bal-SHÁ-ya xi-MYÁ|Nhà mình đông người lắm.",
      "Я живу́ с роди́телями.|ya zhư-VÚ x ra-ĐÍ-ti-li-mi|{Mình sống với ba mẹ.~Mình sống với bố mẹ.}",
      "Что ты лю́бишь де́лать?|shto tư LYÚ-bish ĐYÉ-lat|Bạn thích làm gì?",
      "Я люблю́ гото́вить.|ya lyub-LYÚ ga-TÓ-vit|Mình thích nấu ăn.",
      "Я не люблю́ ра́но встава́ть.|ya ni lyub-LYÚ RÁ-na phxta-VÁT|Mình không thích dậy sớm.",
      "Я люблю́ гуля́ть у мо́ря.|ya lyub-LYÚ gu-LYÁT u MÓ-rya|{Mình thích đi dạo biển.~Mình thích đi dạo ven biển.}",
      "Ве́чером я отдыха́ю.|VYÉ-chi-ram ya ađ-đư-KHÁ-yu|Buổi tối mình nghỉ ngơi."
    ],
    words: [
      "семья́|xi-MYÁ|gia đình", "ма́ма|MÁ-ma|{mẹ, má~mẹ}", "па́па|PÁ-pa|{ba~bố}", "сестра́|xixt-RÁ|chị gái, em gái", "брат|brat|anh trai, em trai",
      "де́ти|ĐYÉ-ti|con cái, trẻ em", "му́зыка|MÚ-zư-ka|âm nhạc", "спорт|xport|thể thao", "фильм|philm|phim", "ко́шка|KÓSH-ka|con mèo"
    ],
    gaps: ["У меня́ ___ сестра́.|есть|люблю́,живу́", "Э́то ___ ма́ма.|моя́|меня́,люблю́", "Я люблю́ ___.|гото́вить|лю́бишь,роди́телями", "Ве́чером я ___.|отдыха́ю|лю́бишь,де́ти"],
    react: ["Что ты лю́бишь де́лать?|Я люблю́ гото́вить.", "Bạn cho xem {hình~ảnh} mẹ.|Э́то моя́ ма́ма.", "Bạn muốn biết người kia có con chưa.|У тебя́ есть де́ти?", "Người kia hỏi buổi tối bạn làm gì.|Ве́чером я отдыха́ю."],
    mission: "Gửi {hình~ảnh} gia đình bạn cho một người bạn Nga.|Э́то моя́ семья́!|É-ta ma-YÁ xi-MYÁ|Đây là gia đình mình!"
  },
  {
    id: "t10", icon: "💬", title: "Cảm xúc và tin nhắn", goal: "Nói mình vui, mệt, nhớ và nhắn tin",
    tips: [{
      h: "Nữ nói: mình vui, mình mệt", t: "<p>Nhớ thêm âm <b>a</b> ở cuối khi nữ nói về mình.</p>",
      ex: ["Я ра́да.|ya RÁ-đa|Mình vui. (nữ nói)", "Я рад.|ya rat|Mình vui. (nam nói)", "Я уста́ла.|ya ux-TÁ-la|Mình mệt. (nữ nói)", "Я уста́л.|ya ux-TÁL|Mình mệt. (nam nói)"]
    }, {
      h: "Hỏi thăm", t: "<p>Thấy bạn mình buồn, hãy hỏi một trong hai câu này.</p>",
      ex: ["Что случи́лось?|shto xlu-CHÍ-lax|{Có chuyện gì vậy?~Có chuyện gì thế?}", "Всё хорошо́?|phxyo kha-ra-SHÓ|{Ổn không đó?~Mọi chuyện ổn chứ?}"]
    }],
    ear: {
      h: "{Đừng đọc “v” thành “d”~Phân biệt “ph”, “p”, “kh”}", t: "{<p>Người miền Nam mình quen đọc “v” như “d”. Tiếng Nga thì <b>v</b> và <b>y</b> làm ra hai từ khác nhau.</p><p><b>v</b>: răng trên chạm môi dưới, rung nhẹ.</p>~<p><b>ph</b>: răng trên chạm môi dưới. <b>p</b>: hai môi mím lại. <b>v</b>: giống ph nhưng rung cổ họng.</p>}<p><b>kh</b> là hơi cọ trong cổ, <b>k</b> và <b>g</b> thì chặn hẳn rồi bật ra.</p>",
      pairs: ["весть|vyext|tin tức / есть|yext|có", "ва́за|VÁ-za|bình hoa / фа́за|PHÁ-za|pha, giai đoạn", "форт|phort|pháo đài / порт|port|cảng", "хо́лод|KHÓ-lat|cái lạnh / го́лод|GÓ-lat|cơn đói"]
    },
    phrases: [
      "Я о́чень ра́да!|ya Ó-chinh RÁ-đa|Mình vui lắm!",
      "Я уста́ла.|ya ux-TÁ-la|Mình mệt rồi.",
      "Я скуча́ю по тебе́.|ya xku-CHÁ-yu pa ti-BYÉ|Mình nhớ bạn.",
      "Не волну́йся.|ni val-NÚI-xya|{Đừng lo nha.~Đừng lo nhé.}",
      "Всё бу́дет хорошо́.|phxyo BÚ-đit kha-ra-SHÓ|{Rồi sẽ ổn thôi mà.~Mọi chuyện rồi sẽ ổn thôi.}",
      "Напиши́ мне.|na-pi-SHỨ mnye|{Nhắn tin cho mình nha.~Nhắn tin cho mình nhé.}",
      "Позвони́ мне ве́чером.|paz-va-NÍ mnye VYÉ-chi-ram|{Tối gọi mình nha.~Tối gọi cho mình nhé.}",
      "Как ты ду́маешь?|kak tư ĐÚ-ma-yish|{Bạn thấy sao?~Bạn nghĩ sao?}",
      "Я ду́маю, да.|ya ĐÚ-ma-yu, đa|Mình nghĩ là có.",
      "Ты молоде́ц!|tư ma-la-ĐYÉTS|{Bạn giỏi quá!~Bạn giỏi lắm!}"
    ],
    words: [
      "ра́дость|RÁ-đaxt|niềm vui", "любо́вь|lyu-BÓPH|tình yêu", "гру́стно|GRÚX-na|buồn", "смешно́|xmish-NÓ|{mắc cười~buồn cười}", "интере́сно|in-ti-RYÉX-na|thú vị",
      "сообще́ние|xa-ap-SHÉ-ni-ye|tin nhắn", "телефо́н|ti-li-PHÓN|điện thoại", "фо́то|PHÓ-ta|{tấm hình~tấm ảnh}", "звоно́к|zva-NÓK|cuộc gọi", "пра́вда|PRÁV-đa|sự thật"
    ],
    gaps: ["Всё бу́дет ___.|хорошо́|ра́да,ве́чером", "___ мне ве́чером.|Позвони́|Скуча́ю,Ду́маешь", "Я ___ по тебе́.|скуча́ю|молоде́ц,ра́да", "Как ты ___?|ду́маешь|ду́маю,ра́да"],
    react: ["Как ты ду́маешь?|Я ду́маю, да.", "Bạn của bạn đang lo lắng.|Не волну́йся.", "Bạn của bạn vừa {thi đậu~thi đỗ}.|Ты молоде́ц!", "Lâu rồi không gặp, bạn nhắn một câu.|Я скуча́ю по тебе́."],
    mission: "Nhắn cho người bạn Nga mà lâu rồi bạn chưa hỏi thăm.|Приве́т! Всё хорошо́?|pri-VYÉT! phxyo kha-ra-SHÓ|{Chào bạn! Ổn không đó?~Chào bạn! Mọi chuyện ổn chứ?}"
  },
  {
    id: "t11", icon: "🎒", title: "Đi Nga", goal: "Sân bay, khách sạn và hỏi đường",
    tips: [{
      h: "“… ở đâu?”", t: "<p>Ngược với tiếng Việt: chữ “ở đâu” đứng <b>trước</b>, rồi mới đến nơi bạn cần tìm.</p>",
      ex: ["Где метро́?|gđye mit-RÓ|Tàu điện ngầm ở đâu?", "Где туале́т?|gđye tu-a-LYÉT|Nhà vệ sinh ở đâu?", "Где вы́ход?|gđye VỨ-khat|Lối ra ở đâu?"]
    }, {
      h: "Trái, phải, thẳng", t: "<p>Ba từ này đủ để hiểu người chỉ đường.</p>",
      ex: ["нале́во|na-LYÉ-va|{quẹo trái~rẽ trái}", "напра́во|nap-RÁ-va|{quẹo phải~rẽ phải}", "пря́мо|PRYÁ-ma|đi thẳng"]
    }],
    ear: {
      h: "Hỏi hay kể?", t: "<p>Hai câu giống hệt nhau từng chữ, chỉ khác <b>giọng</b>. Người Việt quen nghe các dấu thanh nên phần này là thế mạnh của bạn.</p><p>Giọng <b>vút lên</b> ở từ quan trọng: câu hỏi. Giọng <b>đi xuống</b>: câu kể.</p>",
      pairs: ["Э́то метро́.|É-ta mit-RÓ|Đây là tàu điện ngầm. / Э́то метро́?|É-ta mit-RÓ|Đây là tàu điện ngầm hả?", "Э́то такси́.|É-ta tak-XÍ|Đây là taxi. / Э́то такси́?|É-ta tak-XÍ|Đây là taxi hả?", "Он там.|on tam|Anh ấy ở đó. / Он там?|on tam|Anh ấy ở đó hả?", "Э́то вода́.|É-ta va-ĐÁ|Đây là nước. / Э́то вода́?|É-ta va-ĐÁ|Đây là nước hả?"]
    },
    phrases: [
      "Где мой бага́ж?|gđye moi ba-GÁSH|Hành lý của tôi ở đâu?",
      "Вот мой па́спорт.|vot moi PÁX-part|Hộ chiếu của tôi đây.",
      "Мне ну́жно такси́.|mnye NÚZH-na tak-XÍ|Tôi cần một chiếc taxi.",
      "Я заброни́ровала но́мер.|ya zab-ra-NÍ-ra-va-la NÓ-mir|Tôi đã đặt phòng rồi.",
      "Здесь есть вайфа́й?|zđyex yext vai-PHÁI|Ở đây có wifi không?",
      "Как дойти́ до метро́?|kak đai-TÍ đa mit-RÓ|{Đi bộ tới ga metro đi đường nào?~Đi bộ đến ga metro đi đường nào?}",
      "Напра́во, пото́м нале́во.|nap-RÁ-va, pa-TÓM na-LYÉ-va|{Quẹo phải, rồi quẹo trái.~Rẽ phải, rồi rẽ trái.}",
      "Оди́н биле́т, пожа́луйста.|a-ĐÍN bi-LYÉT, pa-ZHÁ-lux-ta|Cho tôi một vé.",
      "Мне о́чень хо́лодно!|mnye Ó-chinh KHÓ-lađ-na|Tôi lạnh quá!",
      "Сфотографи́руйте меня́, пожа́луйста.|xpha-tag-ra-PHÍ-rui-ti mi-NHÁ, pa-ZHÁ-lux-ta|{Chụp giùm tôi tấm hình nha.~Chụp giúp tôi tấm ảnh nhé.}"
    ],
    words: [
      "аэропо́рт|a-e-ra-PÓRT|sân bay", "самолёт|xa-ma-LYÓT|máy bay", "гости́ница|gax-TÍ-ni-tsa|khách sạn", "но́мер|NÓ-mir|phòng khách sạn", "па́спорт|PÁX-part|hộ chiếu",
      "биле́т|bi-LYÉT|vé", "метро́|mit-RÓ|tàu điện ngầm (metro)", "у́лица|Ú-li-tsa|con đường, phố", "зима́|zi-MÁ|mùa đông", "снег|xnyek|tuyết"
    ],
    gaps: ["Где мой ___?|бага́ж|хо́лодно,напра́во", "Мне ___ такси́.|ну́жно|хо́лодно,дойти́", "Как ___ до метро́?|дойти́|биле́т,нале́во", "Мне о́чень ___!|хо́лодно|биле́т,но́мер"],
    react: ["Ở sân bay, bạn chờ hoài mà không thấy vali.|Где мой бага́ж?", "Lễ tân hỏi giấy tờ của bạn.|Вот мой па́спорт.", "Tuyết đang rơi, bạn run cầm cập.|Мне о́чень хо́лодно!", "Bạn muốn có một tấm {hình~ảnh} ở Quảng trường Đỏ.|Сфотографи́руйте меня́, пожа́луйста."],
    mission: "Hỏi bạn người Nga xem bên đó bây giờ có lạnh không.|Приве́т! В Росси́и сейча́с хо́лодно?|pri-VYÉT! v ra-XÍ-i xi-CHÁX KHÓ-lađ-na|Chào bạn! Ở Nga bây giờ có lạnh không?"
  },
  {
    id: "t12", icon: "🩺", title: "Cần giúp đỡ", goal: "Nói khi đau, bị lạc hoặc gặp chuyện",
    tips: [{
      h: "“Tôi bị đau…”", t: "<p>Giữ nguyên phần đầu, chỉ thay chỗ đau ở cuối câu.</p>",
      ex: ["У меня́ боли́т голова́.|u mi-NHÁ ba-LÍT ga-la-VÁ|{Tôi nhức đầu.~Tôi đau đầu.}", "У меня́ боли́т живо́т.|u mi-NHÁ ba-LÍT zhư-VÓT|Tôi đau bụng.", "У меня́ боли́т зуб.|u mi-NHÁ ba-LÍT zup|{Tôi nhức răng.~Tôi đau răng.}"]
    }, {
      h: "Khẩn cấp ở Nga", t: "<p>Gọi số <b>112</b> khi cần cấp cứu, cứu hỏa hoặc cảnh sát.</p>",
      ex: ["Помоги́те!|pa-ma-GHÍ-ti|Cứu tôi với!", "Вы́зовите врача́!|VỨ-za-vi-ti vra-CHÁ|{Kêu bác sĩ giùm tôi!~Gọi bác sĩ giúp tôi!}"]
    }],
    phrases: [
      "Помоги́те, пожа́луйста!|pa-ma-GHÍ-ti, pa-ZHÁ-lux-ta|Làm ơn giúp tôi với!",
      "Мне пло́хо.|mnye PLÓ-kha|{Tôi thấy mệt trong người.~Tôi thấy khó chịu trong người.}",
      "У меня́ боли́т голова́.|u mi-NHÁ ba-LÍT ga-la-VÁ|{Tôi nhức đầu.~Tôi đau đầu.}",
      "Где апте́ка?|gđye ap-TYÉ-ka|{Tiệm thuốc tây ở đâu?~Hiệu thuốc ở đâu?}",
      "Вы́зовите врача́, пожа́луйста.|VỨ-za-vi-ti vra-CHÁ, pa-ZHÁ-lux-ta|{Làm ơn kêu bác sĩ giùm tôi.~Làm ơn gọi bác sĩ giúp tôi.}",
      "Я заблуди́лась.|ya zab-lu-ĐÍ-lax|Tôi bị lạc đường.",
      "Я потеря́ла телефо́н.|ya pa-ti-RYÁ-la ti-li-PHÓN|Tôi bị mất điện thoại.",
      "У меня́ температу́ра.|u mi-NHÁ tim-pi-ra-TÚ-ra|Tôi bị sốt.",
      "Мне уже́ лу́чше.|mnye u-ZHÉ LÚCH-she|{Tôi đỡ rồi.~Tôi đỡ hơn rồi.}",
      "Спаси́бо за по́мощь!|xpa-XÍ-ba za PÓ-mash|Cảm ơn đã giúp tôi!"
    ],
    words: [
      "врач|vrach|bác sĩ", "апте́ка|ap-TYÉ-ka|{tiệm thuốc tây~hiệu thuốc}", "лека́рство|li-KÁR-xtva|thuốc", "больни́ца|bal-NÍ-tsa|bệnh viện", "по́мощь|PÓ-mash|sự giúp đỡ",
      "голова́|ga-la-VÁ|cái đầu", "живо́т|zhư-VÓT|cái bụng", "го́рло|GÓR-la|cổ họng", "зуб|zup|cái răng", "поли́ция|pa-LÍ-tsư-ya|{công an, cảnh sát~cảnh sát}"
    ],
    gaps: ["У меня́ ___ голова́.|боли́т|пло́хо,лу́чше", "Где ___?|апте́ка|лу́чше,пло́хо", "Я ___ телефо́н.|потеря́ла|заблуди́лась,боли́т", "Спаси́бо за ___!|по́мощь|врача́,лу́чше"],
    react: ["Bạn đi hoài mà không thấy khách sạn đâu.|Я заблуди́лась.", "Bạn cần mua thuốc.|Где апте́ка?", "Bác sĩ hỏi bạn bị sao.|У меня́ боли́т голова́.", "Có người vừa giúp bạn.|Спаси́бо за по́мощь!"],
    mission: "Gửi tin nhắn thoại cho bạn người Nga, nói liền một hơi, không nhìn chữ.|Я учу́ ру́сский. Я немно́го говорю́ по-ру́сски!|ya u-CHÚ RÚX-ki. ya nim-NÓ-ga ga-va-RYÚ pa-RÚX-ki|{Mình đang học tiếng Nga. Mình nói được chút xíu rồi!~Mình đang học tiếng Nga. Mình nói được một chút rồi!}"
  }
];
// мостик к памяти: показывается на карточке нового слова или фразы. Ключ — русский без ударений и знаков, маленькими буквами
const MEMO = {
  "да": "Nhìn “đa” là nhớ ngay chữ “dạ”.",
  "меня зовут линь": "Nghĩa đen: “người ta gọi mình là Linh”. Thay tên bạn vào là xong.",
  "дом": "Nhớ con đom đóm: đom đóm bay về nhà.",
  "чай": "Đọc như “chai”: một chai trà.",
  "как дела": "Người Nga hỏi câu này suốt ngày, như mình hỏi “ăn cơm chưa?”.",
  "пока": "Chỉ dùng với bạn bè. Với khách thì nói: đa xvi-ĐÁ-ni-ya.",
  "рис": "Gần giống “rice” trong tiếng Anh.",
  "кофе": "Gần giống “cà phê”, chỉ khác là nhấn ở đầu.",
  "суп": "Đọc như “súp” mà không có dấu.",
  "такси": "Giống “taxi”, nhấn ở cuối.",
  "вам очень идет": "Nghĩa đen: “nó đi rất hợp với anh chị”.",
  "сколько это стоит": "Vừa chỉ tay vào món đồ vừa nói câu này là đủ.",
  "привет": "Chỉ dùng với bạn bè. Với người lạ và người lớn tuổi thì nói: ZĐRÁX-tvui-ti.",
  "у меня болит голова": "Nghĩa đen: “ở chỗ tôi, cái đầu đau”.",
  "ты молодец": "Người Nga khen câu này rất nhiều, khen cả nam lẫn nữ."
};
