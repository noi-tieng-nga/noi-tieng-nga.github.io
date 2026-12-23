/* Диалоги. Герой: face — портрет в img, v — голос записи (s — Светлана, k — она же чуть ниже, m — мужской), vi — имя по-вьетнамски.
   Реплика: «герой|русский с ударением|как прочитать|по-вьетнамски». Вопрос по-вьетнамски: «вопрос|верно|неверно / неверно». */
const CAST = {
  "Линь": { face: "vi-f", v: "s", vi: "Linh" },
  "Антон": { face: "en-m", v: "m", vi: "Anton" },
  "Катя": { face: "en-f", v: "k", vi: "Katya" }
};
const STORIES = {
  t01: {
    title: "Buổi gặp đầu tiên",
    lines: [
      "Антон|Приве́т! Как тебя́ зову́т?|pri-VYÉT! kak ti-BYÁ za-VÚT|Xin chào! Bạn tên là gì?",
      "Линь|Приве́т! Меня́ зову́т Линь. А тебя́?|pri-VYÉT! mi-NHÁ za-VÚT Linh. a ti-BYÁ|Xin chào! Tôi tên là Linh. Còn bạn?",
      "Антон|Меня́ зову́т Анто́н. О́чень прия́тно!|mi-NHÁ za-VÚT an-TÓN. Ó-chinh pri-YÁT-na|Tôi tên là Anton. Rất vui được gặp bạn!",
      "Линь|О́чень прия́тно! Как дела́?|Ó-chinh pri-YÁT-na! kak đi-LÁ|Rất vui được gặp bạn! Bạn khỏe không?",
      "Антон|Хорошо́, спаси́бо. А у тебя́?|kha-ra-SHÓ, xpa-XÍ-ba. a u ti-BYÁ|Khỏe, cảm ơn. Còn bạn thì sao?",
      "Линь|Хорошо́, спаси́бо!|kha-ra-SHÓ, xpa-XÍ-ba|Khỏe, cảm ơn!",
      "Антон|Пока́, Линь!|pa-KÁ, Linh|Tạm biệt Linh!",
      "Линь|Пока́! До за́втра!|pa-KÁ! đa ZÁPHT-ra|Tạm biệt! Hẹn mai gặp lại!"
    ],
    q: [
      "Người nói chuyện với Linh tên là gì?|Anton|Katya / Ivan",
      "Khi nào hai người gặp lại?|Ngày mai|Tối nay / Tuần sau"
    ]
  },
  t02: {
    title: "Món này là gì?",
    lines: [
      "Катя|Э́то борщ.|É-ta borsh|Đây là món borsch.",
      "Линь|Я не понима́ю. Ещё раз, пожа́луйста.|ya ni pa-ni-MÁ-yu. yi-SHÓ rax, pa-ZHÁ-lux-ta|Tôi không hiểu. Xin nói lại lần nữa.",
      "Катя|Борщ.|borsh|Borsch.",
      "Линь|Что э́то зна́чит?|shto É-ta ZNÁ-chit|Cái này nghĩa là gì?",
      "Катя|Э́то суп. Ру́сский суп.|É-ta xup. RÚX-ki xup|Đây là món súp. Súp Nga.",
      "Линь|Тепе́рь поня́тно! А как э́то по-ру́сски?|ti-PYÉR pa-NHÁT-na! a kak É-ta pa-RÚX-ki|Giờ thì hiểu rồi! Còn cái này tiếng Nga nói thế nào?",
      "Катя|Э́то хлеб.|É-ta khlyep|Đây là bánh mì.",
      "Линь|Хлеб. Спаси́бо, Ка́тя!|khlyep. xpa-XÍ-ba, KÁ-tya|Bánh mì. Cảm ơn Katya!"
    ],
    q: [
      "Borsch là gì?|Món súp Nga|Bánh mì / Trà",
      "Lúc đầu Linh có hiểu không?|Không hiểu|Hiểu hết / Hiểu một chút"
    ]
  },
  t03: {
    title: "Bạn từ đâu đến?",
    lines: [
      "Антон|Отку́да ты, Линь?|at-KÚ-đa tư, Linh|Bạn từ đâu đến, Linh?",
      "Линь|Я из Вьетна́ма. А ты?|ya iz vyet-NÁ-ma. a tư|Tôi đến từ Việt Nam. Còn bạn?",
      "Антон|Я из Росси́и. Кем ты рабо́таешь?|ya iz ra-XÍ-i. kyem tư ra-BÓ-ta-yish|Tôi đến từ Nga. Bạn làm nghề gì?",
      "Линь|Я рабо́таю в магази́не. Я мно́го рабо́таю!|ya ra-BÓ-ta-yu v ma-ga-ZÍ-ni. ya MNÓ-ga ra-BÓ-ta-yu|Tôi làm việc ở cửa hàng. Tôi làm việc nhiều lắm!",
      "Антон|Ты хорошо́ говори́шь по-ру́сски!|tư kha-ra-SHÓ ga-va-RÍSH pa-RÚX-ki|Bạn nói tiếng Nga tốt lắm!",
      "Линь|Спаси́бо! Я немно́го говорю́.|xpa-XÍ-ba! ya nim-NÓ-ga ga-va-RYÚ|Cảm ơn! Tôi nói được một chút.",
      "Антон|А мне нра́вится Вьетна́м. Здесь мо́ре!|a mnye NRÁ-vi-tsa vyet-NÁM. zđyex MÓ-ri|Còn tôi thì thích Việt Nam. Ở đây có biển!",
      "Линь|А мне нра́вится Росси́я!|a mnye NRÁ-vi-tsa ra-XÍ-ya|Còn tôi thì thích nước Nga!"
    ],
    q: [
      "Anton đến từ đâu?|Nga|Việt Nam / Mỹ",
      "Linh làm việc ở đâu?|Ở cửa hàng|Ở khách sạn / Ở trường học",
      "Anton thích gì ở Việt Nam?|Biển|Núi / Đồ ăn"
    ]
  },
  t04: {
    title: "Mua xoài",
    lines: [
      "Катя|Ско́лько сто́ит ма́нго?|XKÓL-ka XTÓ-it MÁN-ga|Xoài giá bao nhiêu?",
      "Линь|Сто рубле́й.|xto rub-LYÉI|Một trăm rúp.",
      "Катя|Э́то до́рого! А мо́жно деше́вле?|É-ta ĐÓ-ra-ga! a MÓZH-na đi-SHÉV-li|Đắt quá! Bớt một chút được không?",
      "Линь|Хорошо́! Два ма́нго, сто пятьдеся́т рубле́й.|kha-ra-SHÓ! đva MÁN-ga, xto piđ-đi-XYÁT rub-LYÉI|Được! Hai quả xoài, một trăm năm mươi rúp.",
      "Катя|Хорошо́, я беру́. Мо́жно ка́ртой?|kha-ra-SHÓ, ya bi-RÚ. MÓZH-na KÁR-tai|Được, tôi lấy. Trả bằng thẻ được không?",
      "Линь|То́лько нали́чные.|TÓL-ka na-LÍCH-nư-ye|Chỉ nhận tiền mặt.",
      "Катя|Вот де́ньги.|vot ĐYÉNH-ghi|Tiền đây.",
      "Линь|Спаси́бо! Вот сда́ча.|xpa-XÍ-ba! vot ZĐÁ-cha|Cảm ơn! Đây là tiền thối lại."
    ],
    q: [
      "Katya mua gì?|Xoài|Cá / Trà",
      "Katya trả tiền thế nào?|Tiền mặt|Bằng thẻ / Chuyển khoản"
    ]
  },
  t05: {
    title: "Ở cửa hàng quần áo",
    lines: [
      "Линь|Здра́вствуйте! Вам помо́чь?|ZĐRÁX-tvui-ti! vam pa-MÓCH|Xin chào! Anh cần giúp gì không?",
      "Антон|Здра́вствуйте! Ско́лько сто́ит футбо́лка?|ZĐRÁX-tvui-ti! XKÓL-ka XTÓ-it phuđ-BÓL-ka|Xin chào! Áo thun giá bao nhiêu?",
      "Линь|Пятьсо́т рубле́й. Сего́дня ски́дка!|pit-XÓT rub-LYÉI. xi-VÓĐ-nha XKÍT-ka|Năm trăm rúp. Hôm nay có giảm giá!",
      "Антон|А есть друго́й цвет?|a yext đru-GÓI tsvyet|Có màu khác không?",
      "Линь|Есть чёрный и бе́лый. Како́й разме́р?|yext CHÓR-nưi i BYÉ-lưi. ka-KÓI raz-MYÉR|Có màu đen và màu trắng. Anh mặc cỡ nào?",
      "Антон|Большо́й. Чёрный, пожа́луйста.|bal-SHÓI. CHÓR-nưi, pa-ZHÁ-lux-ta|Cỡ lớn. Cho tôi màu đen.",
      "Линь|Посмотри́те, пожа́луйста. Вам о́чень идёт!|pax-mat-RÍ-ti, pa-ZHÁ-lux-ta. vam Ó-chinh i-ĐYÓT|Mời anh xem. Rất hợp với anh!",
      "Антон|Хорошо́, я беру́!|kha-ra-SHÓ, ya bi-RÚ|Được, tôi lấy!",
      "Линь|Спаси́бо за поку́пку!|xpa-XÍ-ba za pa-KÚP-ku|Cảm ơn anh đã mua hàng!"
    ],
    q: [
      "Anton mua áo màu gì?|Màu đen|Màu trắng / Màu đỏ",
      "Hôm nay cửa hàng có gì?|Giảm giá|Quà tặng / Hàng mới"
    ]
  },
  t06: {
    title: "Bãi biển ở đâu?",
    lines: [
      "Линь|Здра́вствуйте! Отку́да вы?|ZĐRÁX-tvui-ti! at-KÚ-đa vư|Xin chào! Chị từ đâu đến?",
      "Катя|Я из Росси́и, из Москвы́.|ya iz ra-XÍ-i, iz max-KVỨ|Tôi đến từ Nga, từ Mát-xcơ-va.",
      "Линь|Вы здесь впервы́е? Вам нра́вится Вьетна́м?|vư zđyex ph-pir-VỨ-ye? vam NRÁ-vi-tsa vyet-NÁM|Chị đến đây lần đầu à? Chị có thích Việt Nam không?",
      "Катя|О́чень! Здесь краси́во. А где пляж?|Ó-chinh! zđyex kra-XÍ-va. a gđye plyash|Rất thích! Ở đây đẹp quá. Bãi biển ở đâu?",
      "Линь|Пляж недалеко́. Иди́те пря́мо.|plyash ni-đa-li-KÓ. i-ĐÍ-ti PRYÁ-ma|Bãi biển không xa. Chị đi thẳng nhé.",
      "Катя|Спаси́бо! А что э́то?|xpa-XÍ-ba! a shto É-ta|Cảm ơn! Còn đây là cái gì?",
      "Линь|Э́то ма́нго. Попро́буйте, э́то вку́сно!|É-ta MÁN-ga. pap-RÓ-bui-ti, É-ta PHKÚX-na|Đây là xoài. Thử đi, ngon lắm!",
      "Катя|О́чень вку́сно! Спаси́бо!|Ó-chinh PHKÚX-na! xpa-XÍ-ba|Rất ngon! Cảm ơn!",
      "Линь|Хоро́шего о́тдыха! Приходи́те ещё!|kha-RÓ-she-va ÓĐ-đư-kha! pri-kha-ĐÍ-ti yi-SHÓ|Chúc chị nghỉ vui vẻ! Lần sau lại đến nhé!"
    ],
    q: [
      "Katya đến từ đâu?|Mát-xcơ-va|Hà Nội / Paris",
      "Đi ra bãi biển thế nào?|Đi thẳng|Rẽ trái / Đi taxi"
    ]
  },
  t07: {
    title: "Ở quán ăn",
    lines: [
      "Антон|Линь, что ты хо́чешь?|Linh, shto tư KHÓ-chish|Linh, bạn muốn gì?",
      "Линь|Я хочу́ суп. А ты?|ya kha-CHÚ xup. a tư|Tôi muốn ăn súp. Còn bạn?",
      "Антон|Я хочу́ ры́бу и рис.|ya kha-CHÚ RỨ-bu i rix|Tôi muốn ăn cá và cơm.",
      "Линь|А чай?|a chai|Còn trà thì sao?",
      "Антон|Да, чай без са́хара.|đa, chai bix XÁ-kha-ra|Có, trà không đường.",
      "Линь|Хорошо́. Прия́тного аппети́та!|kha-ra-SHÓ. pri-YÁT-na-va a-pi-TÍ-ta|Được. Chúc ngon miệng!",
      "Антон|О́чень вку́сно! Не о́стро.|Ó-chinh PHKÚX-na! ni ÓXT-ra|Rất ngon! Không cay.",
      "Линь|Да! Счёт, пожа́луйста.|đa! shot, pa-ZHÁ-lux-ta|Vâng! Cho tôi tính tiền."
    ],
    q: [
      "Linh ăn gì?|Súp|Cá / Thịt",
      "Anton uống trà thế nào?|Không đường|Có đường / Có sữa"
    ]
  },
  t08: {
    title: "Hẹn gặp ở quán cà phê",
    lines: [
      "Антон|Приве́т! Что ты де́лаешь сего́дня?|pri-VYÉT! shto tư ĐYÉ-la-yish xi-VÓĐ-nha|Xin chào! Hôm nay bạn làm gì?",
      "Линь|Я сего́дня занята́. Я рабо́таю.|ya xi-VÓĐ-nha za-ni-TÁ. ya ra-BÓ-ta-yu|Hôm nay tôi bận. Tôi làm việc.",
      "Антон|А за́втра? Дава́й встре́тимся!|a ZÁPHT-ra? đa-VÁI phxt-RYÉ-tim-xya|Còn ngày mai? Mình gặp nhau nhé!",
      "Линь|Хорошо́! Во ско́лько?|kha-ra-SHÓ! va XKÓL-ka|Được! Lúc mấy giờ?",
      "Антон|В семь ве́чера, в кафе́.|ph xyem VYÉ-chi-ra, ph ka-PHÉ|Lúc bảy giờ tối, ở quán cà phê.",
      "Линь|Хорошо́. Уви́димся!|kha-ra-SHÓ. u-VÍ-đim-xya|Được. Gặp lại sau nhé!",
      "Антон|Линь, где ты? Я уже́ здесь.|Linh, gđye tư? ya u-ZHÉ zđyex|Linh, bạn ở đâu? Tôi đến nơi rồi.",
      "Линь|Я немно́го опа́здываю. Подожди́, пожа́луйста!|ya nim-NÓ-ga a-PÁZ-đư-va-yu. pa-đazh-ĐÍ, pa-ZHÁ-lux-ta|Tôi đến trễ một chút. Chờ tôi nhé!"
    ],
    q: [
      "Hôm nay Linh thế nào?|Bận|Rảnh / Ốm",
      "Hai người hẹn lúc mấy giờ?|Bảy giờ tối|Ba giờ chiều / Chín giờ sáng"
    ]
  },
  t09: {
    title: "Xem ảnh gia đình",
    lines: [
      "Катя|Линь, кто э́то?|Linh, kto É-ta|Linh, đây là ai?",
      "Линь|Э́то моя́ ма́ма. А э́то моя́ сестра́.|É-ta ma-YÁ MÁ-ma. a É-ta ma-YÁ xixt-RÁ|Đây là mẹ tôi. Còn đây là chị gái tôi.",
      "Катя|У тебя́ больша́я семья́?|u ti-BYÁ bal-SHÁ-ya xi-MYÁ|Gia đình bạn đông người không?",
      "Линь|Да! У меня́ есть брат и сестра́. А у тебя́?|đa! u mi-NHÁ yext brat i xixt-RÁ. a u ti-BYÁ|Có! Tôi có một anh trai và một chị gái. Còn bạn?",
      "Катя|У меня́ есть ко́шка!|u mi-NHÁ yext KÓSH-ka|Tôi có một con mèo!",
      "Линь|Что ты лю́бишь де́лать?|shto tư LYÚ-bish ĐYÉ-lat|Bạn thích làm gì?",
      "Катя|Я люблю́ спорт и му́зыку.|ya lyub-LYÚ xport i MÚ-zư-ku|Tôi thích thể thao và âm nhạc.",
      "Линь|А я люблю́ гото́вить и гуля́ть у мо́ря.|a ya lyub-LYÚ ga-TÓ-vit i gu-LYÁT u MÓ-rya|Còn tôi thích nấu ăn và đi dạo bên bờ biển."
    ],
    q: [
      "Katya có gì?|Một con mèo|Một con chó / Một em trai",
      "Linh thích làm gì?|Nấu ăn|Chơi thể thao / Xem phim"
    ]
  },
  t10: {
    title: "Nhắn tin buổi tối",
    lines: [
      "Антон|Приве́т, Линь! Как дела́?|pri-VYÉT, Linh! kak đi-LÁ|Xin chào Linh! Bạn khỏe không?",
      "Линь|Приве́т! Я уста́ла. Я мно́го рабо́таю.|pri-VYÉT! ya ux-TÁ-la. ya MNÓ-ga ra-BÓ-ta-yu|Xin chào! Tôi mệt rồi. Tôi làm việc nhiều.",
      "Антон|Не волну́йся. Всё бу́дет хорошо́!|ni val-NÚI-xya. phxyo BÚ-đit kha-ra-SHÓ|Đừng lo. Mọi chuyện sẽ ổn thôi!",
      "Линь|Спаси́бо за сообще́ние!|xpa-XÍ-ba za xa-ap-SHÉ-ni-ye|Cảm ơn tin nhắn của bạn!",
      "Антон|Я скуча́ю по тебе́.|ya xku-CHÁ-yu pa ti-BYÉ|Tôi nhớ bạn.",
      "Линь|Я то́же скуча́ю. Позвони́ мне ве́чером.|ya TÓ-zhe xku-CHÁ-yu. paz-va-NÍ mnye VYÉ-chi-ram|Tôi cũng nhớ bạn. Tối gọi cho tôi nhé.",
      "Антон|Хорошо́, я позвоню́!|kha-ra-SHÓ, ya paz-va-NHÚ|Được, tôi sẽ gọi!",
      "Линь|Я о́чень ра́да! До ве́чера!|ya Ó-chinh RÁ-đa! đa VYÉ-chi-ra|Tôi rất vui! Hẹn gặp lại buổi tối!"
    ],
    q: [
      "Vì sao Linh mệt?|Làm việc nhiều|Ngủ ít / Bị ốm",
      "Buổi tối Anton sẽ làm gì?|Gọi điện cho Linh|Đi làm / Xem phim"
    ]
  },
  t11: {
    title: "Ở khách sạn",
    lines: [
      "Линь|Здра́вствуйте! Я заброни́ровала но́мер.|ZĐRÁX-tvui-ti! ya zab-ra-NÍ-ra-va-la NÓ-mir|Xin chào! Tôi đã đặt phòng.",
      "Катя|Здра́вствуйте! Ваш па́спорт, пожа́луйста.|ZĐRÁX-tvui-ti! vash PÁX-part, pa-ZHÁ-lux-ta|Xin chào! Cho tôi xem hộ chiếu của chị.",
      "Линь|Вот мой па́спорт. Здесь есть вайфа́й?|vot moi PÁX-part. zđyex yext vai-PHÁI|Đây là hộ chiếu của tôi. Ở đây có wifi không?",
      "Катя|Да, есть. Вот ключ.|đa, yext. vot klyuch|Vâng, có. Chìa khóa đây.",
      "Линь|Спаси́бо! Как дойти́ до метро́?|xpa-XÍ-ba! kak đai-TÍ đa mit-RÓ|Cảm ơn! Đi bộ đến tàu điện ngầm thế nào?",
      "Катя|Иди́те пря́мо, пото́м напра́во.|i-ĐÍ-ti PRYÁ-ma, pa-TÓM nap-RÁ-va|Chị đi thẳng, sau đó rẽ phải.",
      "Линь|Мне о́чень хо́лодно!|mnye Ó-chinh KHÓ-lađ-na|Tôi lạnh quá!",
      "Катя|Да, здесь зима́! Хоти́те чай?|đa, zđyex zi-MÁ! kha-TÍ-ti chai|Vâng, ở đây là mùa đông! Chị muốn uống trà không?",
      "Линь|Да, пожа́луйста!|đa, pa-ZHÁ-lux-ta|Vâng, cho tôi trà!"
    ],
    q: [
      "Linh đang ở đâu?|Ở khách sạn|Ở sân bay / Ở nhà hàng",
      "Bây giờ là mùa nào?|Mùa đông|Mùa hè / Mùa thu"
    ]
  },
  t12: {
    title: "Cuộc nói chuyện lớn",
    lines: [
      "Линь|Здра́вствуйте! Помоги́те, пожа́луйста!|ZĐRÁX-tvui-ti! pa-ma-GHÍ-ti, pa-ZHÁ-lux-ta|Xin chào! Làm ơn giúp tôi!",
      "Антон|Здра́вствуйте! Что случи́лось?|ZĐRÁX-tvui-ti! shto xlu-CHÍ-lax|Xin chào! Có chuyện gì vậy?",
      "Линь|Я заблуди́лась. Где гости́ница?|ya zab-lu-ĐÍ-lax. gđye gax-TÍ-ni-tsa|Tôi bị lạc đường. Khách sạn ở đâu?",
      "Антон|Недалеко́. Иди́те пря́мо, пото́м напра́во.|ni-đa-li-KÓ. i-ĐÍ-ti PRYÁ-ma, pa-TÓM nap-RÁ-va|Không xa. Chị đi thẳng, sau đó rẽ phải.",
      "Линь|А где апте́ка? У меня́ боли́т голова́.|a gđye ap-TYÉ-ka? u mi-NHÁ ba-LÍT ga-la-VÁ|Còn nhà thuốc ở đâu? Tôi đau đầu.",
      "Антон|Апте́ка здесь. Я вам помогу́.|ap-TYÉ-ka zđyex. ya vam pa-ma-GÚ|Nhà thuốc ở đây. Tôi sẽ giúp chị.",
      "Линь|Спаси́бо за по́мощь! Мне уже́ лу́чше.|xpa-XÍ-ba za PÓ-mash! mnye u-ZHÉ LÚCH-she|Cảm ơn đã giúp đỡ! Tôi đỡ hơn rồi.",
      "Антон|Вы хорошо́ говори́те по-ру́сски! Отку́да вы?|vư kha-ra-SHÓ ga-va-RÍ-ti pa-RÚX-ki! at-KÚ-đa vư|Chị nói tiếng Nga tốt lắm! Chị từ đâu đến?",
      "Линь|Я из Вьетна́ма. Меня́ зову́т Линь.|ya iz vyet-NÁ-ma. mi-NHÁ za-VÚT Linh|Tôi đến từ Việt Nam. Tôi tên là Linh.",
      "Антон|А меня́ зову́т Анто́н. О́чень прия́тно!|a mi-NHÁ za-VÚT an-TÓN. Ó-chinh pri-YÁT-na|Còn tôi tên là Anton. Rất vui được gặp chị!",
      "Линь|О́чень прия́тно! Я учу́ ру́сский.|Ó-chinh pri-YÁT-na! ya u-CHÚ RÚX-ki|Rất vui được gặp anh! Tôi đang học tiếng Nga.",
      "Антон|Вы молоде́ц!|vư ma-la-ĐYÉTS|Chị giỏi lắm!"
    ],
    q: [
      "Linh gặp chuyện gì?|Bị lạc đường|Mất điện thoại / Trễ máy bay",
      "Linh đau ở đâu?|Đau đầu|Đau bụng / Đau răng",
      "Anton khen Linh điều gì?|Nói tiếng Nga tốt|Nấu ăn ngon / Đến đúng giờ"
    ]
  }
};
