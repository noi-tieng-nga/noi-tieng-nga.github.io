/* Диалоги. Герой: face — портрет в img, v — голос записи (s — Светлана, k — она же чуть ниже, m — мужской), vi — имя по-вьетнамски.
   Реплика: «герой|русский с ударением|как прочитать|по-вьетнамски». Вопрос по-вьетнамски: «вопрос|верно|неверно / неверно». {слева~справа} — южный и северный говор. */
const CAST = {
  "Линь": { face: "vi-f", v: "s", vi: "Linh" },
  "Антон": { face: "en-m", v: "m", vi: "Anton" },
  "Катя": { face: "en-f", v: "k", vi: "Katya" }
};
const STORIES = {
  t01: {
    title: "Buổi gặp đầu tiên",
    lines: [
      "Антон|Приве́т! Как тебя́ зову́т?|pri-VYÉT! kak ti-BYÁ za-VÚT|{Chào bạn! Bạn tên gì?~Chào bạn! Bạn tên là gì?}",
      "Линь|Приве́т! Меня́ зову́т Линь. А тебя́?|pri-VYÉT! mi-NHÁ za-VÚT Linh. a ti-BYÁ|{Chào bạn! Mình tên Linh. Còn bạn?~Chào bạn! Mình tên là Linh. Còn bạn?}",
      "Антон|Меня́ зову́т Анто́н. О́чень прия́тно!|mi-NHÁ za-VÚT an-TÓN. Ó-chinh pri-YÁT-na|{Mình tên Anton. Rất vui được quen bạn!~Mình tên là Anton. Rất vui được làm quen với bạn!}",
      "Линь|О́чень прия́тно! Как дела́?|Ó-chinh pri-YÁT-na! kak đi-LÁ|Mình cũng rất vui! Bạn khỏe không?",
      "Антон|Хорошо́, спаси́бо. А у тебя́?|kha-ra-SHÓ, xpa-XÍ-ba. a u ti-BYÁ|Mình khỏe, cảm ơn. Còn bạn thì sao?",
      "Линь|Хорошо́, спаси́бо!|kha-ra-SHÓ, xpa-XÍ-ba|{Mình khỏe, cảm ơn nha!~Mình khỏe, cảm ơn nhé!}",
      "Антон|Пока́, Линь!|pa-KÁ, Linh|{Tạm biệt Linh nha!~Tạm biệt Linh nhé!}",
      "Линь|Пока́! До за́втра!|pa-KÁ! đa ZÁPHT-ra|{Tạm biệt! Mai gặp lại nha!~Tạm biệt! Mai gặp lại nhé!}"
    ],
    q: [
      "Người nói chuyện với Linh tên {~là }gì?|Anton|Katya / Ivan",
      "Khi nào hai người gặp lại?|Ngày mai|Tối nay / Tuần sau"
    ]
  },
  t02: {
    title: "Món này là gì?",
    lines: [
      "Катя|Э́то борщ.|É-ta borsh|Đây là món borsch.",
      "Линь|Я не понима́ю. Ещё раз, пожа́луйста.|ya ni pa-ni-MÁ-yu. yi-SHÓ rax, pa-ZHÁ-lux-ta|{Mình không hiểu. Bạn nói lại lần nữa nha.~Mình không hiểu. Bạn nói lại lần nữa nhé.}",
      "Катя|Борщ.|borsh|Borsch.",
      "Линь|Что э́то зна́чит?|shto É-ta ZNÁ-chit|Cái này nghĩa là gì?",
      "Катя|Э́то суп. Ру́сский суп.|É-ta xup. RÚX-ki xup|Đây là món súp. Súp Nga.",
      "Линь|Тепе́рь поня́тно! А как э́то по-ру́сски?|ti-PYÉR pa-NHÁT-na! a kak É-ta pa-RÚX-ki|{Giờ mình hiểu rồi! Còn cái này tiếng Nga nói sao?~Bây giờ mình hiểu rồi! Còn cái này tiếng Nga nói thế nào?}",
      "Катя|Э́то хлеб.|É-ta khlyep|Đây là bánh mì.",
      "Линь|Хлеб. Спаси́бо, Ка́тя!|khlyep. xpa-XÍ-ba, KÁ-tya|{Bánh mì. Cảm ơn Katya nha!~Bánh mì. Cảm ơn Katya nhé!}"
    ],
    q: [
      "Borsch là gì?|Món súp Nga|Bánh mì / Trà",
      "Lúc đầu Linh có hiểu không?|Không hiểu|Hiểu hết / Hiểu một chút"
    ]
  },
  t03: {
    title: "Bạn từ đâu {tới~đến}?",
    lines: [
      "Антон|Отку́да ты, Линь?|at-KÚ-đa tư, Linh|{Linh ơi, bạn từ đâu tới?~Linh ơi, bạn từ đâu đến?}",
      "Линь|Я из Вьетна́ма. А ты?|ya iz vyet-NÁ-ma. a tư|Mình đến từ Việt Nam. Còn bạn?",
      "Антон|Я из Росси́и. Кем ты рабо́таешь?|ya iz ra-XÍ-i. kyem tư ra-BÓ-ta-yish|Mình đến từ Nga. Bạn làm nghề gì?",
      "Линь|Я рабо́таю в магази́не. Я мно́го рабо́таю!|ya ra-BÓ-ta-yu v ma-ga-ZÍ-ni. ya MNÓ-ga ra-BÓ-ta-yu|Mình làm ở cửa hàng. Mình làm việc nhiều lắm!",
      "Антон|Ты хорошо́ говори́шь по-ру́сски!|tư kha-ra-SHÓ ga-va-RÍSH pa-RÚX-ki|Bạn nói tiếng Nga giỏi quá!",
      "Линь|Спаси́бо! Я немно́го говорю́.|xpa-XÍ-ba! ya nim-NÓ-ga ga-va-RYÚ|{Cảm ơn! Mình nói được chút xíu thôi.~Cảm ơn! Mình chỉ nói được một chút thôi.}",
      "Антон|А мне нра́вится Вьетна́м. Здесь мо́ре!|a mnye NRÁ-vi-tsa vyet-NÁM. zđyex MÓ-ri|Còn mình thì thích Việt Nam. Ở đây có biển!",
      "Линь|А мне нра́вится Росси́я!|a mnye NRÁ-vi-tsa ra-XÍ-ya|Còn mình thì thích nước Nga!"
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
      "Катя|Ско́лько сто́ит ма́нго?|XKÓL-ka XTÓ-it MÁN-ga|{Xoài bao nhiêu vậy bạn?~Xoài bao nhiêu tiền hả bạn?}",
      "Линь|Сто рубле́й.|xto rub-LYÉI|Một trăm rúp.",
      "Катя|Э́то до́рого! А мо́жно деше́вле?|É-ta ĐÓ-ra-ga! a MÓZH-na đi-SHÉV-li|{Mắc quá! Bớt chút được không?~Đắt quá! Bớt một chút được không?}",
      "Линь|Хорошо́! Два ма́нго, сто пятьдеся́т рубле́й.|kha-ra-SHÓ! đva MÁN-ga, xto piđ-đi-XYÁT rub-LYÉI|{Được! Hai trái xoài một trăm năm mươi rúp.~Được! Hai quả xoài một trăm năm mươi rúp.}",
      "Катя|Хорошо́, я беру́. Мо́жно ка́ртой?|kha-ra-SHÓ, ya bi-RÚ. MÓZH-na KÁR-tai|Được, mình lấy. Quẹt thẻ được không?",
      "Линь|То́лько нали́чные.|TÓL-ka na-LÍCH-nư-ye|Chỉ nhận tiền mặt thôi.",
      "Катя|Вот де́ньги.|vot ĐYÉNH-ghi|{Tiền đây nha.~Tiền đây nhé.}",
      "Линь|Спаси́бо! Вот сда́ча.|xpa-XÍ-ba! vot ZĐÁ-cha|{Cảm ơn bạn! Tiền thối đây.~Cảm ơn bạn! Tiền trả lại đây.}"
    ],
    q: [
      "Katya mua gì?|Xoài|Cá / Trà",
      "Katya trả tiền thế nào?|Tiền mặt|Quẹt thẻ / Chuyển khoản"
    ]
  },
  t05: {
    title: "Ở {tiệm~cửa hàng} quần áo",
    lines: [
      "Линь|Здра́вствуйте! Вам помо́чь?|ZĐRÁX-tvui-ti! vam pa-MÓCH|{Dạ, chào anh! Anh cần em giúp gì không?~Em chào anh ạ! Anh cần em giúp gì không ạ?}",
      "Антон|Здра́вствуйте! Ско́лько сто́ит футбо́лка?|ZĐRÁX-tvui-ti! XKÓL-ka XTÓ-it phuđ-BÓL-ka|{Chào em! Áo thun này bao nhiêu vậy?~Chào em! Áo phông này bao nhiêu tiền?}",
      "Линь|Пятьсо́т рубле́й. Сего́дня ски́дка!|pit-XÓT rub-LYÉI. xi-VÓĐ-nha XKÍT-ka|{Dạ, năm trăm rúp. Hôm nay có giảm giá!~Năm trăm rúp ạ. Hôm nay có giảm giá!}",
      "Антон|А есть друго́й цвет?|a yext đru-GÓI tsvyet|Có màu khác không em?",
      "Линь|Есть чёрный и бе́лый. Како́й разме́р?|yext CHÓR-nưi i BYÉ-lưi. ka-KÓI raz-MYÉR|{Dạ, có màu đen và màu trắng. Anh mặc size nào?~Có màu đen và màu trắng ạ. Anh mặc cỡ nào ạ?}",
      "Антон|Большо́й. Чёрный, пожа́луйста.|bal-SHÓI. CHÓR-nưi, pa-ZHÁ-lux-ta|{Size lớn. Lấy cho anh màu đen nha.~Cỡ to. Lấy cho anh màu đen nhé.}",
      "Линь|Посмотри́те, пожа́луйста. Вам о́чень идёт!|pax-mat-RÍ-ti, pa-ZHÁ-lux-ta. vam Ó-chinh i-ĐYÓT|{Mời anh coi thử. Anh mặc hợp lắm!~Mời anh xem thử ạ. Anh mặc hợp lắm!}",
      "Антон|Хорошо́, я беру́!|kha-ra-SHÓ, ya bi-RÚ|Được, anh lấy cái này!",
      "Линь|Спаси́бо за поку́пку!|xpa-XÍ-ba za pa-KÚP-ku|{Cảm ơn anh đã ủng hộ!~Cảm ơn anh đã mua hàng ạ!}"
    ],
    q: [
      "Anton mua áo màu gì?|Màu đen|Màu trắng / Màu đỏ",
      "Hôm nay {tiệm~cửa hàng} có gì?|Giảm giá|Quà tặng / Hàng mới"
    ]
  },
  t06: {
    title: "Bãi biển ở đâu?",
    lines: [
      "Линь|Здра́вствуйте! Отку́да вы?|ZĐRÁX-tvui-ti! at-KÚ-đa vư|{Dạ, chào chị! Chị từ đâu tới?~Em chào chị ạ! Chị từ đâu đến ạ?}",
      "Катя|Я из Росси́и, из Москвы́.|ya iz ra-XÍ-i, iz max-KVỨ|{Chị từ Nga, ở Mát-xcơ-va tới.~Chị đến từ Nga, từ Mát-xcơ-va.}",
      "Линь|Вы здесь впервы́е? Вам нра́вится Вьетна́м?|vư zđyex ph-pir-VỨ-ye? vam NRÁ-vi-tsa vyet-NÁM|{Chị tới đây lần đầu hả? Chị có thích Việt Nam không?~Chị đến đây lần đầu à? Chị có thích Việt Nam không ạ?}",
      "Катя|О́чень! Здесь краси́во. А где пляж?|Ó-chinh! zđyex kra-XÍ-va. a gđye plyash|Thích lắm! Ở đây đẹp quá. Còn bãi biển ở đâu em?",
      "Линь|Пляж недалеко́. Иди́те пря́мо.|plyash ni-đa-li-KÓ. i-ĐÍ-ti PRYÁ-ma|{Bãi biển gần đây thôi. Chị đi thẳng nha.~Bãi biển gần đây thôi ạ. Chị đi thẳng nhé.}",
      "Катя|Спаси́бо! А что э́то?|xpa-XÍ-ba! a shto É-ta|Cảm ơn em! Còn cái này là gì?",
      "Линь|Э́то ма́нго. Попро́буйте, э́то вку́сно!|É-ta MÁN-ga. pap-RÓ-bui-ti, É-ta PHKÚX-na|{Dạ, đây là xoài. Chị ăn thử đi, ngon lắm!~Đây là xoài ạ. Chị ăn thử đi, ngon lắm!}",
      "Катя|О́чень вку́сно! Спаси́бо!|Ó-chinh PHKÚX-na! xpa-XÍ-ba|{Ngon quá trời! Cảm ơn em nha!~Ngon lắm! Cảm ơn em nhé!}",
      "Линь|Хоро́шего о́тдыха! Приходи́те ещё!|kha-RÓ-she-va ÓĐ-đư-kha! pri-kha-ĐÍ-ti yi-SHÓ|{Chúc chị đi chơi vui! Bữa sau ghé nữa nha!~Chúc chị đi nghỉ vui vẻ! Lần sau lại ghé nhé!}"
    ],
    q: [
      "Katya đến từ đâu?|Mát-xcơ-va|Hà Nội / Paris",
      "Đi ra bãi biển thế nào?|Đi thẳng|{Quẹo~Rẽ} trái / Đi taxi"
    ]
  },
  t07: {
    title: "Ở quán ăn",
    lines: [
      "Антон|Линь, что ты хо́чешь?|Linh, shto tư KHÓ-chish|Linh ơi, bạn muốn ăn gì?",
      "Линь|Я хочу́ суп. А ты?|ya kha-CHÚ xup. a tư|Mình muốn ăn súp. Còn bạn?",
      "Антон|Я хочу́ ры́бу и рис.|ya kha-CHÚ RỨ-bu i rix|Mình muốn ăn cá với cơm.",
      "Линь|А чай?|a chai|{Uống trà không?~Có uống trà không?}",
      "Антон|Да, чай без са́хара.|đa, chai bix XÁ-kha-ra|Có, trà không đường.",
      "Линь|Хорошо́. Прия́тного аппети́та!|kha-ra-SHÓ. pri-YÁT-na-va a-pi-TÍ-ta|{Ok. Ăn ngon miệng nha!~Ok. Chúc ngon miệng nhé!}",
      "Антон|О́чень вку́сно! Не о́стро.|Ó-chinh PHKÚX-na! ni ÓXT-ra|{Ngon quá trời! Không cay.~Ngon lắm! Không cay.}",
      "Линь|Да! Счёт, пожа́луйста.|đa! shot, pa-ZHÁ-lux-ta|{Ừ! Tính tiền giùm mình nha.~Ừ! Tính tiền giúp mình nhé.}"
    ],
    q: [
      "Linh ăn gì?|Súp|Cá / Thịt",
      "Anton uống trà thế nào?|Không đường|Có đường / Có sữa"
    ]
  },
  t08: {
    title: "Hẹn ở quán cà phê",
    lines: [
      "Антон|Приве́т! Что ты де́лаешь сего́дня?|pri-VYÉT! shto tư ĐYÉ-la-yish xi-VÓĐ-nha|Chào bạn! Hôm nay bạn làm gì?",
      "Линь|Я сего́дня занята́. Я рабо́таю.|ya xi-VÓĐ-nha za-ni-TÁ. ya ra-BÓ-ta-yu|Hôm nay mình bận rồi. Mình phải làm việc.",
      "Антон|А за́втра? Дава́й встре́тимся!|a ZÁPHT-ra? đa-VÁI phxt-RYÉ-tim-xya|{Còn ngày mai? Mình gặp nhau đi!~Còn ngày mai? Mình gặp nhau nhé!}",
      "Линь|Хорошо́! Во ско́лько?|kha-ra-SHÓ! va XKÓL-ka|{Được! Mấy giờ vậy?~Được! Mấy giờ thế?}",
      "Антон|В семь ве́чера, в кафе́.|ph xyem VYÉ-chi-ra, ph ka-PHÉ|Bảy giờ tối, ở quán cà phê.",
      "Линь|Хорошо́. Уви́димся!|kha-ra-SHÓ. u-VÍ-đim-xya|{Ok. Gặp sau nha!~Ok. Gặp lại sau nhé!}",
      "Антон|Линь, где ты? Я уже́ здесь.|Linh, gđye tư? ya u-ZHÉ zđyex|{Linh ơi, bạn ở đâu? Mình tới rồi.~Linh ơi, bạn ở đâu? Mình đến rồi.}",
      "Линь|Я немно́го опа́здываю. Подожди́, пожа́луйста!|ya nim-NÓ-ga a-PÁZ-đư-va-yu. pa-đazh-ĐÍ, pa-ZHÁ-lux-ta|{Mình tới trễ chút xíu. Chờ mình chút nha!~Mình đến muộn một chút. Chờ mình một chút nhé!}"
    ],
    q: [
      "Hôm nay Linh thế nào?|Bận|Rảnh / {Bị bệnh~Bị ốm}",
      "Hai người hẹn lúc mấy giờ?|Bảy giờ tối|Ba giờ chiều / Chín giờ sáng"
    ]
  },
  t09: {
    title: "Xem {hình~ảnh} gia đình",
    lines: [
      "Катя|Линь, кто э́то?|Linh, kto É-ta|{Linh ơi, ai đây?~Linh ơi, đây là ai?}",
      "Линь|Э́то моя́ ма́ма. А э́то моя́ сестра́.|É-ta ma-YÁ MÁ-ma. a É-ta ma-YÁ xixt-RÁ|Đây là mẹ mình. Còn đây là chị gái mình.",
      "Катя|У тебя́ больша́я семья́?|u ti-BYÁ bal-SHÁ-ya xi-MYÁ|Nhà bạn có đông người không?",
      "Линь|Да! У меня́ есть брат и сестра́. А у тебя́?|đa! u mi-NHÁ yext brat i xixt-RÁ. a u ti-BYÁ|Có! Mình có một anh trai và một chị gái. Còn bạn?",
      "Катя|У меня́ есть ко́шка!|u mi-NHÁ yext KÓSH-ka|Mình có một con mèo!",
      "Линь|Что ты лю́бишь де́лать?|shto tư LYÚ-bish ĐYÉ-lat|Bạn thích làm gì?",
      "Катя|Я люблю́ спорт и му́зыку.|ya lyub-LYÚ xport i MÚ-zư-ku|Mình thích thể thao và âm nhạc.",
      "Линь|А я люблю́ гото́вить и гуля́ть у мо́ря.|a ya lyub-LYÚ ga-TÓ-vit i gu-LYÁT u MÓ-rya|{Còn mình thích nấu ăn với đi dạo biển.~Còn mình thích nấu ăn và đi dạo ven biển.}"
    ],
    q: [
      "Katya nuôi con gì?|Mèo|Chó / Cá",
      "Linh thích làm gì?|Nấu ăn|Chơi thể thao / Xem phim"
    ]
  },
  t10: {
    title: "Nhắn tin buổi tối",
    lines: [
      "Антон|Приве́т, Линь! Как дела́?|pri-VYÉT, Linh! kak đi-LÁ|Chào Linh! Bạn khỏe không?",
      "Линь|Приве́т! Я уста́ла. Я мно́го рабо́таю.|pri-VYÉT! ya ux-TÁ-la. ya MNÓ-ga ra-BÓ-ta-yu|Chào bạn! Mình mệt rồi. Mình làm việc nhiều quá.",
      "Антон|Не волну́йся. Всё бу́дет хорошо́!|ni val-NÚI-xya. phxyo BÚ-đit kha-ra-SHÓ|{Đừng lo nha. Rồi sẽ ổn thôi mà!~Đừng lo nhé. Mọi chuyện rồi sẽ ổn thôi!}",
      "Линь|Спаси́бо за сообще́ние!|xpa-XÍ-ba za xa-ap-SHÉ-ni-ye|{Cảm ơn bạn đã nhắn tin nha!~Cảm ơn bạn đã nhắn tin nhé!}",
      "Антон|Я скуча́ю по тебе́.|ya xku-CHÁ-yu pa ti-BYÉ|Mình nhớ bạn.",
      "Линь|Я то́же скуча́ю. Позвони́ мне ве́чером.|ya TÓ-zhe xku-CHÁ-yu. paz-va-NÍ mnye VYÉ-chi-ram|{Mình cũng nhớ bạn. Tối gọi mình nha.~Mình cũng nhớ bạn. Tối gọi cho mình nhé.}",
      "Антон|Хорошо́, я позвоню́!|kha-ra-SHÓ, ya paz-va-NHÚ|Ok, mình sẽ gọi!",
      "Линь|Я о́чень ра́да! До ве́чера!|ya Ó-chinh RÁ-đa! đa VYÉ-chi-ra|{Mình vui lắm! Tối nói chuyện nha!~Mình vui lắm! Tối nói chuyện nhé!}"
    ],
    q: [
      "Vì sao Linh mệt?|Làm việc nhiều|Ngủ ít / {Bị bệnh~Bị ốm}",
      "Buổi tối Anton sẽ làm gì?|Gọi điện cho Linh|Đi làm / Xem phim"
    ]
  },
  t11: {
    title: "Ở khách sạn",
    lines: [
      "Линь|Здра́вствуйте! Я заброни́ровала но́мер.|ZĐRÁX-tvui-ti! ya zab-ra-NÍ-ra-va-la NÓ-mir|Chào chị! Tôi đã đặt phòng rồi.",
      "Катя|Здра́вствуйте! Ваш па́спорт, пожа́луйста.|ZĐRÁX-tvui-ti! vash PÁX-part, pa-ZHÁ-lux-ta|{Dạ, chào chị! Cho em xin hộ chiếu của chị.~Em chào chị ạ! Cho em xin hộ chiếu của chị ạ.}",
      "Линь|Вот мой па́спорт. Здесь есть вайфа́й?|vot moi PÁX-part. zđyex yext vai-PHÁI|Hộ chiếu của tôi đây. Ở đây có wifi không?",
      "Катя|Да, есть. Вот ключ.|đa, yext. vot klyuch|{Dạ có. Chìa khóa của chị đây.~Có ạ. Chìa khóa của chị đây ạ.}",
      "Линь|Спаси́бо! Как дойти́ до метро́?|xpa-XÍ-ba! kak đai-TÍ đa mit-RÓ|{Cảm ơn! Đi bộ tới ga metro đi đường nào?~Cảm ơn! Đi bộ đến ga metro đi đường nào?}",
      "Катя|Иди́те пря́мо, пото́м напра́во.|i-ĐÍ-ti PRYÁ-ma, pa-TÓM nap-RÁ-va|{Chị đi thẳng, rồi quẹo phải.~Chị đi thẳng, rồi rẽ phải ạ.}",
      "Линь|Мне о́чень хо́лодно!|mnye Ó-chinh KHÓ-lađ-na|Tôi lạnh quá!",
      "Катя|Да, здесь зима́! Хоти́те чай?|đa, zđyex zi-MÁ! kha-TÍ-ti chai|{Dạ, ở đây đang mùa đông! Chị uống trà không?~Vâng, ở đây đang mùa đông! Chị uống trà không ạ?}",
      "Линь|Да, пожа́луйста!|đa, pa-ZHÁ-lux-ta|{Có, cho tôi xin một ly!~Có, cho tôi xin một cốc!}"
    ],
    q: [
      "Linh đang ở đâu?|Ở khách sạn|Ở sân bay / Ở nhà hàng",
      "Bây giờ là mùa nào?|Mùa đông|Mùa hè / Mùa thu"
    ]
  },
  t12: {
    title: "Cuộc trò chuyện dài",
    lines: [
      "Линь|Здра́вствуйте! Помоги́те, пожа́луйста!|ZĐRÁX-tvui-ti! pa-ma-GHÍ-ti, pa-ZHÁ-lux-ta|Chào anh! Làm ơn giúp tôi với!",
      "Антон|Здра́вствуйте! Что случи́лось?|ZĐRÁX-tvui-ti! shto xlu-CHÍ-lax|{Chào chị! Có chuyện gì vậy?~Chào chị! Có chuyện gì thế?}",
      "Линь|Я заблуди́лась. Где гости́ница?|ya zab-lu-ĐÍ-lax. gđye gax-TÍ-ni-tsa|Tôi bị lạc đường. Khách sạn ở đâu?",
      "Антон|Недалеко́. Иди́те пря́мо, пото́м напра́во.|ni-đa-li-KÓ. i-ĐÍ-ti PRYÁ-ma, pa-TÓM nap-RÁ-va|{Gần đây thôi. Chị đi thẳng, rồi quẹo phải.~Gần đây thôi. Chị đi thẳng, rồi rẽ phải.}",
      "Линь|А где апте́ка? У меня́ боли́т голова́.|a gđye ap-TYÉ-ka? u mi-NHÁ ba-LÍT ga-la-VÁ|{Còn tiệm thuốc tây ở đâu? Tôi nhức đầu.~Còn hiệu thuốc ở đâu? Tôi đau đầu.}",
      "Антон|Апте́ка здесь. Я вам помогу́.|ap-TYÉ-ka zđyex. ya vam pa-ma-GÚ|{Tiệm thuốc ở đây nè. Để tôi giúp chị.~Hiệu thuốc ở đây này. Để tôi giúp chị.}",
      "Линь|Спаси́бо за по́мощь! Мне уже́ лу́чше.|xpa-XÍ-ba za PÓ-mash! mnye u-ZHÉ LÚCH-she|{Cảm ơn anh đã giúp! Tôi đỡ rồi.~Cảm ơn anh đã giúp! Tôi đỡ hơn rồi.}",
      "Антон|Вы хорошо́ говори́те по-ру́сски! Отку́да вы?|vư kha-ra-SHÓ ga-va-RÍ-ti pa-RÚX-ki! at-KÚ-đa vư|{Chị nói tiếng Nga giỏi quá! Chị từ đâu tới?~Chị nói tiếng Nga giỏi quá! Chị từ đâu đến?}",
      "Линь|Я из Вьетна́ма. Меня́ зову́т Линь.|ya iz vyet-NÁ-ma. mi-NHÁ za-VÚT Linh|{Tôi đến từ Việt Nam. Tôi tên Linh.~Tôi đến từ Việt Nam. Tôi tên là Linh.}",
      "Антон|А меня́ зову́т Анто́н. О́чень прия́тно!|a mi-NHÁ za-VÚT an-TÓN. Ó-chinh pri-YÁT-na|{Còn tôi tên Anton. Rất vui được quen chị!~Còn tôi tên là Anton. Rất vui được làm quen với chị!}",
      "Линь|О́чень прия́тно! Я учу́ ру́сский.|Ó-chinh pri-YÁT-na! ya u-CHÚ RÚX-ki|Tôi cũng rất vui! Tôi đang học tiếng Nga.",
      "Антон|Вы молоде́ц!|vư ma-la-ĐYÉTS|{Chị giỏi quá!~Chị giỏi lắm!}"
    ],
    q: [
      "Linh gặp chuyện gì?|Bị lạc đường|Mất điện thoại / {Trễ máy bay~Muộn máy bay}",
      "Linh đau ở đâu?|Đau đầu|Đau bụng / Đau răng",
      "Anton khen Linh điều gì?|Nói tiếng Nga giỏi|Nấu ăn ngon / Đến đúng giờ"
    ]
  },

  // курс «Счёт на русском»
  n06: {
    title: "Mặc cả ở chợ",
    lines: [
      "Катя|Здра́вствуйте! Ско́лько сто́ит ма́нго?|ZĐRÁX-tvui-ti! XKÓL-ka XTÓ-it MÁN-ga|{Chào em! Xoài bao nhiêu vậy?~Chào em! Xoài bao nhiêu tiền?}",
      "Линь|Пятьдеся́т ты́сяч за кило́.|piđ-đi-XYÁT TỨ-xich za ki-LÓ|{Dạ, năm mươi ngàn một ký.~Năm mươi nghìn một cân ạ.}",
      "Катя|Э́то до́рого! А два кило́?|É-ta ĐÓ-ra-ga! a đva ki-LÓ|{Mắc quá! Còn hai ký thì sao?~Đắt quá! Còn hai cân thì sao?}",
      "Линь|Два кило́ за девяно́сто ты́сяч.|đva ki-LÓ za đi-vi-NÓX-ta TỨ-xich|{Hai ký thì chín mươi ngàn.~Hai cân thì chín mươi nghìn ạ.}",
      "Катя|Дава́йте за во́семьдесят!|đa-VÁI-ti za VÓ-xim-đi-xit|{Tám mươi nha!~Tám mươi nhé!}",
      "Линь|Хорошо́, во́семьдесят ты́сяч.|kha-ra-SHÓ, VÓ-xim-đi-xit TỨ-xich|{Dạ được, tám mươi ngàn.~Được ạ, tám mươi nghìn.}",
      "Катя|Вот сто ты́сяч.|vot xto TỨ-xich|{Đây, một trăm ngàn.~Đây, một trăm nghìn.}",
      "Линь|Ва́ша сда́ча — два́дцать ты́сяч. Спаси́бо!|VÁ-sha ZĐÁ-cha — ĐVÁ-tsat TỨ-xich. xpa-XÍ-ba|{Dạ, thối lại chị hai mươi ngàn. Cảm ơn chị!~Trả lại chị hai mươi nghìn ạ. Cảm ơn chị!}"
    ],
    q: [
      "Lúc đầu xoài giá bao nhiêu một {ký~cân}?|50.000|80.000 / 90.000",
      "Katya mua mấy {ký~cân}?|Hai|Một / Ba",
      "Cuối cùng Katya trả bao nhiêu?|80.000|90.000 / 100.000"
    ]
  },
  n07: {
    title: "Cho mình số điện thoại",
    lines: [
      "Катя|Линь, кото́рый час?|Linh, ka-TÓ-rưi chax|Linh ơi, mấy giờ rồi?",
      "Линь|Сейча́с семь три́дцать.|xi-CHÁX xyem T-RÍ-tsat|Bây giờ là bảy giờ rưỡi.",
      "Катя|Я опа́здываю! Како́й у тебя́ но́мер?|ya a-PÁZ-đư-va-yu! ka-KÓI u ti-BYÁ NÓ-mir|{Mình trễ rồi! Số của bạn là số mấy?~Mình muộn rồi! Số của bạn là số mấy?}",
      "Линь|Запиши́: ноль, де́вять, ноль.|za-pi-SHỨ: nol, ĐYÉ-vit, nol|{Bạn lưu nha: không, chín, không.~Bạn lưu nhé: không, chín, không.}",
      "Катя|Ноль, де́вять, ноль. А да́льше?|nol, ĐYÉ-vit, nol. a ĐÁL-she|{Không, chín, không. Rồi sao nữa?~Không, chín, không. Tiếp theo là gì?}",
      "Линь|Пять, два, семь, во́семь.|pyat, đva, xyem, VÓ-xim|Năm, hai, bảy, tám.",
      "Катя|Спаси́бо! Я позвоню́ в де́вять ве́чера.|xpa-XÍ-ba! ya paz-va-NHÚ v ĐYÉ-vit VYÉ-chi-ra|{Cảm ơn nha! Chín giờ tối mình gọi.~Cảm ơn nhé! Chín giờ tối mình gọi.}",
      "Линь|Хорошо́. До ве́чера!|kha-ra-SHÓ. đa VYÉ-chi-ra|{Ok. Tối nói chuyện nha!~Ok. Tối nói chuyện nhé!}"
    ],
    q: [
      "Bây giờ là mấy giờ?|7:30|7:15 / 9:00",
      "Ba số đầu của Linh là gì?|090|035 / 091",
      "Katya sẽ gọi lúc mấy giờ?|Chín giờ tối|Bảy giờ sáng / Tám giờ tối"
    ]
  }
};
