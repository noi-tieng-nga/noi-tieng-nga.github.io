/* Курс «Счёт на русском». Устроен как course.js, прогресс у него свой. nums — «цифрами|словами|как прочитать|»: их слушают и набирают на клавишах, видят и говорят вслух.
   Файл numbers.js собирает tools/numbers.js из tools/numbers.src.js: там вместо чисел словами стоит только список ["1|оди́н|a-ĐÍN|", "2|два|đva|", "3|три|t-ri|"]. Править исходник, потом node tools/numbers.js и node tools/hint.js --fill. */
const NUMS = [
  {
    id: "n01", icon: "10", title: "Từ 1 đến 10", goal: "Nghe là bấm đúng số",
    tips: [{
      h: "Đọc theo nhịp", t: "<p>Đọc liền một hơi, vừa đọc vừa vỗ tay như đọc vè. Ba lần là miệng quen.</p>",
      ex: ["оди́н, два, три|a-ĐÍN, đva, t-ri|một, hai, ba", "четы́ре, пять, шесть|chi-TỨ-ri, pyat, shext|bốn, năm, sáu", "семь, во́семь|xyem, VÓ-xim|bảy, tám", "де́вять, де́сять|ĐYÉ-vit, ĐYÉ-xit|chín, mười"]
    }, {
      h: "Không có “cái, con, ly”", t: "<p>Tiếng Việt nói “một <b>con</b> cá”, “một <b>{ly~cốc}</b> trà”. Tiếng Nga bỏ hết mấy chữ đó, chỉ nói số rồi đến tên.</p><p>Riêng số 1 và số 2 đổi một chút theo đồ vật. Nói sai người ta vẫn hiểu.</p>",
      ex: ["оди́н чай|a-ĐÍN chai|một {ly~cốc} trà", "одна́ ры́ба|ađ-NÁ RỨ-ba|một con cá", "два биле́та|đva bi-LYÉ-ta|hai cái vé", "две ры́бы|đvye RỨ-bư|hai con cá"]
    }],
    words: ["оди́н|a-ĐÍN|một (1)", "два|đva|hai (2)", "три|t-ri|ba (3)", "четы́ре|chi-TỨ-ri|bốn (4)", "пять|pyat|năm (5)", "шесть|shext|sáu (6)", "семь|xyem|bảy (7)", "во́семь|VÓ-xim|tám (8)", "де́вять|ĐYÉ-vit|chín (9)", "де́сять|ĐYÉ-xit|mười (10)"],
    nums: ["1|оди́н|a-ĐÍN|", "2|два|đva|", "3|три|t-ri|", "4|четы́ре|chi-TỨ-ri|", "5|пять|pyat|", "6|шесть|shext|", "7|семь|xyem|", "8|во́семь|VÓ-xim|", "9|де́вять|ĐYÉ-vit|", "10|де́сять|ĐYÉ-xit|"],
    mission: "Lần tới lên cầu thang, hãy đếm từng bậc bằng tiếng Nga, từ một đến mười."
  },
  {
    id: "n02", icon: "20", title: "Từ 11 đến 20", goal: "Hiểu cách ghép số",
    tips: [{
      h: "11 là “một trên mười”", t: "<p>Tiếng Việt nói “mười một”, tiếng Nga nói ngược: số lẻ trước, rồi đến <b>na-tsat</b>, nghĩa là “trên mười”.</p><p>Vậy là chỉ cần nhớ các số từ 1 đến 9 và một cái đuôi.</p>",
      ex: ["оди́ннадцать|a-ĐÍ-na-tsat|mười một (11)", "трина́дцать|t-ri-NÁ-tsat|mười ba (13)", "пятна́дцать|pit-NÁ-tsat|mười lăm (15)"]
    }, {
      h: "Chỗ dễ nhầm", t: "<p>Số 12 và 19 nghe hơi giống nhau. Nghe thật kỹ âm đầu: <b>đv</b> là 12, <b>đi-v</b> là 19.</p>",
      ex: ["двена́дцать|đvi-NÁ-tsat|mười hai (12)", "девятна́дцать|đi-vit-NÁ-tsat|mười chín (19)"]
    }],
    words: ["оди́ннадцать|a-ĐÍ-na-tsat|mười một (11)", "двена́дцать|đvi-NÁ-tsat|mười hai (12)", "трина́дцать|t-ri-NÁ-tsat|mười ba (13)", "четы́рнадцать|chi-TỨR-na-tsat|mười bốn (14)", "пятна́дцать|pit-NÁ-tsat|mười lăm (15)", "шестна́дцать|shex-NÁ-tsat|mười sáu (16)", "семна́дцать|xim-NÁ-tsat|mười bảy (17)", "восемна́дцать|va-xim-NÁ-tsat|mười tám (18)", "девятна́дцать|đi-vit-NÁ-tsat|mười chín (19)", "два́дцать|ĐVÁ-tsat|hai mươi (20)"],
    nums: ["11|оди́ннадцать|a-ĐÍ-na-tsat|", "12|двена́дцать|đvi-NÁ-tsat|", "13|трина́дцать|t-ri-NÁ-tsat|", "14|четы́рнадцать|chi-TỨR-na-tsat|", "15|пятна́дцать|pit-NÁ-tsat|", "16|шестна́дцать|shex-NÁ-tsat|", "17|семна́дцать|xim-NÁ-tsat|", "18|восемна́дцать|va-xim-NÁ-tsat|", "19|девятна́дцать|đi-vit-NÁ-tsat|", "20|два́дцать|ĐVÁ-tsat|"],
    mission: "Đếm tiếp bậc cầu thang, lần này từ mười một đến hai mươi."
  },
  {
    id: "n03", icon: "99", title: "Từ 21 đến 99", goal: "Nói được mọi số có hai chữ số",
    tips: [{
      h: "Ghép y như tiếng Việt", t: "<p>21 là “hai mươi” + “một”. Dễ hơn tiếng Việt nữa: không có “mốt”, “tư”, “lăm”, số nào giữ nguyên số đó.</p>",
      ex: ["два́дцать оди́н|ĐVÁ-tsat a-ĐÍN|hai mươi mốt (21)", "три́дцать четы́ре|T-RÍ-tsat chi-TỨ-ri|ba mươi tư (34)", "пятьдеся́т пять|piđ-đi-XYÁT pyat|năm mươi lăm (55)"]
    }, {
      h: "Hai số lạ", t: "<p>Hầu hết số tròn chục đều nghe ra số gốc. Chỉ có <b>40</b> và <b>90</b> là khác hẳn, học thuộc riêng hai số này.</p>",
      ex: ["со́рок|XÓ-rak|bốn mươi (40)", "девяно́сто|đi-vi-NÓX-ta|chín mươi (90)"]
    }],
    words: ["три́дцать|T-RÍ-tsat|ba mươi (30)", "со́рок|XÓ-rak|bốn mươi (40)", "пятьдеся́т|piđ-đi-XYÁT|năm mươi (50)", "шестьдеся́т|shez-đđi-XYÁT|sáu mươi (60)", "се́мьдесят|XYÉM-đi-xit|bảy mươi (70)", "во́семьдесят|VÓ-xim-đi-xit|tám mươi (80)", "девяно́сто|đi-vi-NÓX-ta|chín mươi (90)", "два́дцать оди́н|ĐVÁ-tsat a-ĐÍN|hai mươi mốt (21)", "три́дцать пять|T-RÍ-tsat pyat|ba mươi lăm (35)", "со́рок семь|XÓ-rak xyem|bốn mươi bảy (47)"],
    nums: ["21|два́дцать оди́н|ĐVÁ-tsat a-ĐÍN|", "25|два́дцать пять|ĐVÁ-tsat pyat|", "30|три́дцать|T-RÍ-tsat|", "34|три́дцать четы́ре|T-RÍ-tsat chi-TỨ-ri|", "40|со́рок|XÓ-rak|", "47|со́рок семь|XÓ-rak xyem|", "50|пятьдеся́т|piđ-đi-XYÁT|", "56|пятьдеся́т шесть|piđ-đi-XYÁT shext|", "63|шестьдеся́т три|shez-đđi-XYÁT t-ri|", "70|се́мьдесят|XYÉM-đi-xit|", "78|се́мьдесят во́семь|XYÉM-đi-xit VÓ-xim|", "80|во́семьдесят|VÓ-xim-đi-xit|", "89|во́семьдесят де́вять|VÓ-xim-đi-xit ĐYÉ-vit|", "92|девяно́сто два|đi-vi-NÓX-ta đva|"],
    mission: "Ra đường, nhìn biển số xe và đọc to hai số cuối bằng tiếng Nga."
  },
  {
    id: "n04", icon: "999", title: "Hàng trăm", goal: "Đọc số nhà, số phòng, giá tiền rúp",
    tips: [{
      h: "Từ 100 đến 900", t: "<p>200, 300, 400 mỗi số một kiểu. Từ 500 trở lên thì dễ: số gốc + <b>XÓT</b>.</p>",
      ex: ["две́сти|ĐVYÉX-ti|hai trăm (200)", "три́ста|T-RÍX-ta|ba trăm (300)", "пятьсо́т|pit-XÓT|năm trăm (500)", "восемьсо́т|va-xim-XÓT|tám trăm (800)"]
    }, {
      h: "Không có chữ “{lẻ~linh}”", t: "<p>105 trong tiếng Việt là “một trăm {lẻ~linh} năm”. Tiếng Nga nói thẳng “trăm năm”.</p>",
      ex: ["сто пять|xto pyat|một trăm {lẻ~linh} năm (105)", "сто пятьдеся́т|xto piđ-đi-XYÁT|một trăm năm mươi (150)"]
    }],
    words: ["сто|xto|một trăm (100)", "две́сти|ĐVYÉX-ti|hai trăm (200)", "три́ста|T-RÍX-ta|ba trăm (300)", "четы́реста|chi-TỨ-rix-ta|bốn trăm (400)", "пятьсо́т|pit-XÓT|năm trăm (500)", "шестьсо́т|shi-XÓT|sáu trăm (600)", "семьсо́т|xim-XÓT|bảy trăm (700)", "восемьсо́т|va-xim-XÓT|tám trăm (800)", "девятьсо́т|đi-vit-XÓT|chín trăm (900)", "сто пятьдеся́т|xto piđ-đi-XYÁT|một trăm năm mươi (150)"],
    nums: ["105|сто пять|xto pyat|", "120|сто два́дцать|xto ĐVÁ-tsat|", "150|сто пятьдеся́т|xto piđ-đi-XYÁT|", "200|две́сти|ĐVYÉX-ti|", "250|две́сти пятьдеся́т|ĐVYÉX-ti piđ-đi-XYÁT|", "300|три́ста|T-RÍX-ta|", "340|три́ста со́рок|T-RÍX-ta XÓ-rak|", "400|четы́реста|chi-TỨ-rix-ta|", "500|пятьсо́т|pit-XÓT|", "550|пятьсо́т пятьдеся́т|pit-XÓT piđ-đi-XYÁT|", "600|шестьсо́т|shi-XÓT|", "750|семьсо́т пятьдеся́т|xim-XÓT piđ-đi-XYÁT|", "800|восемьсо́т|va-xim-XÓT|", "999|девятьсо́т девяно́сто де́вять|đi-vit-XÓT đi-vi-NÓX-ta ĐYÉ-vit|"],
    mission: "Trên đường về, chọn ba số nhà và đọc to bằng tiếng Nga."
  },
  {
    id: "n05", icon: "💵", title: "{Ngàn~Nghìn} và triệu", goal: "Gọi tên mọi tờ tiền Việt Nam",
    tips: [{
      h: "Ba kiểu nói chữ “{ngàn~nghìn}”", t: "<p>Sau 1: <b>TỨ-xi-cha</b>. Sau 2, 3, 4: <b>TỨ-xi-chi</b>. Từ 5 trở lên: <b>TỨ-xich</b>. Nói nhầm người Nga vẫn hiểu.</p>",
      ex: ["ты́сяча|TỨ-xi-cha|{một ngàn~một nghìn} (1.000)", "две ты́сячи|đvye TỨ-xi-chi|{hai ngàn~hai nghìn} (2.000)", "пять ты́сяч|pyat TỨ-xich|{năm ngàn~năm nghìn} (5.000)"]
    }, {
      h: "Nói giá tiền Việt cho khách Nga", t: "<p>Người Nga ở Việt Nam cũng nói gọn: “năm mươi {ngàn~nghìn}” là đủ, khỏi cần thêm chữ “đồng”.</p>",
      ex: ["пятьдеся́т ты́сяч|piđ-đi-XYÁT TỨ-xich|{năm mươi ngàn~năm mươi nghìn} (50.000)", "полмиллио́на|pal-mi-li-Ó-na|nửa triệu (500.000)"]
    }],
    words: ["ты́сяча|TỨ-xi-cha|{một ngàn~một nghìn} (1.000)", "две ты́сячи|đvye TỨ-xi-chi|{hai ngàn~hai nghìn} (2.000)", "пять ты́сяч|pyat TỨ-xich|{năm ngàn~năm nghìn} (5.000)", "де́сять ты́сяч|ĐYÉ-xit TỨ-xich|{mười ngàn~mười nghìn} (10.000)", "два́дцать ты́сяч|ĐVÁ-tsat TỨ-xich|{hai mươi ngàn~hai mươi nghìn} (20.000)", "пятьдеся́т ты́сяч|piđ-đi-XYÁT TỨ-xich|{năm mươi ngàn~năm mươi nghìn} (50.000)", "сто ты́сяч|xto TỨ-xich|{một trăm ngàn~một trăm nghìn} (100.000)", "две́сти ты́сяч|ĐVYÉX-ti TỨ-xich|{hai trăm ngàn~hai trăm nghìn} (200.000)", "пятьсо́т ты́сяч|pit-XÓT TỨ-xich|{năm trăm ngàn~năm trăm nghìn} (500.000)", "миллио́н|mi-li-ÓN|một triệu (1.000.000)"],
    nums: ["1000|ты́сяча|TỨ-xi-cha|", "2000|две ты́сячи|đvye TỨ-xi-chi|", "5000|пять ты́сяч|pyat TỨ-xich|", "10000|де́сять ты́сяч|ĐYÉ-xit TỨ-xich|", "15000|пятна́дцать ты́сяч|pit-NÁ-tsat TỨ-xich|", "20000|два́дцать ты́сяч|ĐVÁ-tsat TỨ-xich|", "35000|три́дцать пять ты́сяч|T-RÍ-tsat pyat TỨ-xich|", "50000|пятьдеся́т ты́сяч|piđ-đi-XYÁT TỨ-xich|", "70000|се́мьдесят ты́сяч|XYÉM-đi-xit TỨ-xich|", "100000|сто ты́сяч|xto TỨ-xich|", "120000|сто два́дцать ты́сяч|xto ĐVÁ-tsat TỨ-xich|", "200000|две́сти ты́сяч|ĐVYÉX-ti TỨ-xich|", "350000|три́ста пятьдеся́т ты́сяч|T-RÍX-ta piđ-đi-XYÁT TỨ-xich|", "500000|пятьсо́т ты́сяч|pit-XÓT TỨ-xich|", "1000000|миллио́н|mi-li-ÓN|", "2000000|два миллио́на|đva mi-li-Ó-na|"],
    mission: "Mở ví ra và gọi tên từng tờ tiền bằng tiếng Nga."
  },
  {
    id: "n06", icon: "🛒", title: "Mua bán và mặc cả", goal: "Nói giá, {thối tiền~trả lại tiền}, bớt giá",
    tips: [{
      h: "“Của anh chị là…”", t: "<p>Người bán nói <b>x vax</b> rồi đến số tiền. Người mua hỏi <b>XKÓL-ka x mi-NHÁ</b>: “tôi trả bao nhiêu”.</p>",
      ex: ["Ско́лько с меня́?|XKÓL-ka x mi-NHÁ|{Của tôi bao nhiêu vậy?~Của tôi hết bao nhiêu?}", "С вас сто ты́сяч.|x vax xto TỨ-xich|{Của anh chị một trăm ngàn.~Của anh chị một trăm nghìn ạ.}"]
    }, {
      h: "Mặc cả với khách Nga", t: "<p>Cứ cười và nói con số. Dùng chữ <b>za</b> trước giá: “lấy với giá…”.</p>",
      ex: ["Два за сто ты́сяч.|đva za xto TỨ-xich|{Hai cái một trăm ngàn.~Hai cái một trăm nghìn.}", "Дава́йте за две́сти.|đa-VÁI-ti za ĐVYÉX-ti|{Chốt hai trăm nha.~Chốt hai trăm nhé.}"]
    }],
    phrases: [
      "Ско́лько с меня́?|XKÓL-ka x mi-NHÁ|{Của tôi bao nhiêu vậy?~Của tôi hết bao nhiêu?}",
      "С вас сто два́дцать ты́сяч.|x vax xto ĐVÁ-tsat TỨ-xich|{Của anh chị một trăm hai mươi ngàn.~Của anh chị một trăm hai mươi nghìn ạ.}",
      "Пятьдеся́т ты́сяч за кило́.|piđ-đi-XYÁT TỨ-xich za ki-LÓ|{Năm mươi ngàn một ký.~Năm mươi nghìn một cân.}",
      "Два за сто ты́сяч.|đva za xto TỨ-xich|{Hai cái một trăm ngàn.~Hai cái một trăm nghìn.}",
      "Дава́йте за две́сти.|đa-VÁI-ti za ĐVYÉX-ti|{Chốt hai trăm nha.~Chốt hai trăm nhé.}",
      "Э́то сто́ит три́ста ты́сяч.|É-ta XTÓ-it T-RÍX-ta TỨ-xich|{Cái này ba trăm ngàn.~Cái này ba trăm nghìn.}",
      "У вас есть ме́лочь?|u vax yext MYÉ-lach|{Anh chị có tiền lẻ không?~Anh chị có tiền lẻ không ạ?}",
      "Ва́ша сда́ча — де́сять ты́сяч.|VÁ-sha ZĐÁ-cha — ĐYÉ-xit TỨ-xich|{Dạ, thối lại anh chị mười ngàn.~Trả lại anh chị mười nghìn ạ.}",
      "Ско́лько э́то в рубля́х?|XKÓL-ka É-ta v rub-LYÁKH|{Tính ra rúp là bao nhiêu?~Đổi ra rúp là bao nhiêu?}",
      "Для вас ски́дка де́сять проце́нтов.|đlya vax XKÍT-ka ĐYÉ-xit pra-TSÉN-taph|{Em bớt cho anh chị mười phần trăm.~Em giảm cho anh chị mười phần trăm ạ.}"
    ],
    words: ["кило́|ki-LÓ|{một ký~một cân}", "шту́ка|SHTÚ-ka|cái, chiếc", "дёшево|ĐYÓ-she-va|rẻ", "до́рого|ĐÓ-ra-ga|{mắc~đắt}", "ме́лочь|MYÉ-lach|tiền lẻ"],
    gaps: ["Ско́лько с ___?|меня́|ты́сяч,кило́", "Два ___ сто ты́сяч.|за|с,в", "Э́то ___ три́ста ты́сяч.|сто́ит|кило́,ме́лочь", "У вас есть ___?|ме́лочь|до́рого,сто"],
    react: ["Ско́лько с меня́?|С вас сто два́дцать ты́сяч.", "Khách đưa tờ năm trăm {ngàn~nghìn}, bạn không có tiền {thối~trả lại}.|У вас есть ме́лочь?", "Khách hỏi giá xoài.|Пятьдеся́т ты́сяч за кило́.", "Khách mặc cả mãi, bạn muốn chốt giá.|Дава́йте за две́сти."],
    nums: ["25000|два́дцать пять ты́сяч|ĐVÁ-tsat pyat TỨ-xich|", "30000|три́дцать ты́сяч|T-RÍ-tsat TỨ-xich|", "45000|со́рок пять ты́сяч|XÓ-rak pyat TỨ-xich|", "60000|шестьдеся́т ты́сяч|shez-đđi-XYÁT TỨ-xich|", "80000|во́семьдесят ты́сяч|VÓ-xim-đi-xit TỨ-xich|", "90000|девяно́сто ты́сяч|đi-vi-NÓX-ta TỨ-xich|", "110000|сто де́сять ты́сяч|xto ĐYÉ-xit TỨ-xich|", "130000|сто три́дцать ты́сяч|xto T-RÍ-tsat TỨ-xich|", "150000|сто пятьдеся́т ты́сяч|xto piđ-đi-XYÁT TỨ-xich|", "180000|сто во́семьдесят ты́сяч|xto VÓ-xim-đi-xit TỨ-xich|", "250000|две́сти пятьдеся́т ты́сяч|ĐVYÉX-ti piđ-đi-XYÁT TỨ-xich|", "300000|три́ста ты́сяч|T-RÍX-ta TỨ-xich|", "450000|четы́реста пятьдеся́т ты́сяч|chi-TỨ-rix-ta piđ-đi-XYÁT TỨ-xich|", "700000|семьсо́т ты́сяч|xim-XÓT TỨ-xich|"],
    mission: "Ra chợ, nghe giá nào thì nhẩm lại bằng tiếng Nga giá đó."
  },
  {
    id: "n07", icon: "⏰", title: "Giờ và số điện thoại", goal: "Hỏi giờ, cho số và ghi số",
    tips: [{
      h: "Giờ: nói y như đồng hồ điện tử", t: "<p>Người Nga có cách nói giờ riêng khá rắc rối. Cách dễ nhất, ai cũng hiểu: đọc giờ rồi đọc phút, như đồng hồ điện tử.</p>",
      ex: ["семь три́дцать|xyem T-RÍ-tsat|bảy giờ rưỡi (7:30)", "де́сять пятна́дцать|ĐYÉ-xit pit-NÁ-tsat|mười giờ mười lăm (10:15)"]
    }, {
      h: "Số điện thoại", t: "<p>Người Việt đọc từng số một. Người Nga hay gộp hai, ba số lại. Bạn cứ đọc từng số, chậm và rõ, họ vẫn ghi được.</p>",
      ex: ["ноль, де́вять, ноль|nol, ĐYÉ-vit, nol|không, chín, không (090)", "ноль, три, пять|nol, t-ri, pyat|không, ba, năm (035)"]
    }],
    phrases: [
      "Кото́рый час?|ka-TÓ-rưi chax|Mấy giờ rồi?",
      "Сейча́с три часа́.|xi-CHÁX t-ri cha-XÁ|Bây giờ là ba giờ.",
      "Сейча́с семь три́дцать.|xi-CHÁX xyem T-RÍ-tsat|Bây giờ là bảy giờ rưỡi.",
      "В де́вять утра́.|v ĐYÉ-vit ut-RÁ|Chín giờ sáng.",
      "Че́рез де́сять мину́т.|CHÉ-rix ĐYÉ-xit mi-NÚT|Mười phút nữa.",
      "Како́й у тебя́ но́мер?|ka-KÓI u ti-BYÁ NÓ-mir|Số của bạn là số mấy?",
      "Запиши́ мой но́мер.|za-pi-SHỨ moi NÓ-mir|{Lưu số mình nha.~Lưu số mình nhé.}",
      "Магази́н рабо́тает до десяти́.|ma-ga-ZÍN ra-BÓ-ta-yit đa đi-xi-TÍ|{Tiệm mở tới mười giờ.~Cửa hàng mở đến mười giờ.}",
      "Рейс в шесть со́рок.|ryeix ph shext XÓ-rak|Chuyến bay lúc sáu giờ bốn mươi.",
      "Мы откры́ты ка́ждый день.|mư at-KRỨ-tư KÁZH-đưi đyenh|{Tụi mình mở cửa mỗi ngày.~Bọn mình mở cửa hằng ngày.}"
    ],
    words: ["ноль|nol|số không (0)", "мину́та|mi-NÚ-ta|phút", "полчаса́|pal-cha-XÁ|nửa tiếng", "но́мер телефо́на|NÓ-mir ti-li-PHÓ-na|số điện thoại", "ка́ждый день|KÁZH-đưi đyenh|mỗi ngày"],
    gaps: ["Кото́рый ___?|час|день,но́мер", "Че́рез де́сять ___.|мину́т|но́мер,утра́", "Запиши́ мой ___.|но́мер|час,день", "В де́вять ___.|утра́|мину́т,час"],
    react: ["Кото́рый час?|Сейча́с семь три́дцать.", "Bạn muốn xin số điện thoại.|Како́й у тебя́ но́мер?", "Khách hỏi {tiệm~cửa hàng} mở đến mấy giờ.|Магази́н рабо́тает до десяти́.", "Bạn sắp tới nơi, còn mười phút.|Че́рез де́сять мину́т."],
    nums: ["7:30|семь три́дцать|xyem T-RÍ-tsat|", "9:15|де́вять пятна́дцать|ĐYÉ-vit pit-NÁ-tsat|", "10:45|де́сять со́рок пять|ĐYÉ-xit XÓ-rak pyat|", "12:20|двена́дцать два́дцать|đvi-NÁ-tsat ĐVÁ-tsat|", "6:40|шесть со́рок|shext XÓ-rak|", "090|ноль, де́вять, ноль|nol, ĐYÉ-vit, nol|", "035|ноль, три, пять|nol, t-ri, pyat|", "0918|ноль, де́вять, оди́н, во́семь|nol, ĐYÉ-vit, a-ĐÍN, VÓ-xim|", "0774|ноль, семь, семь, четы́ре|nol, xyem, xyem, chi-TỨ-ri|", "112|сто двена́дцать|xto đvi-NÁ-tsat|"],
    mission: "Hỏi bạn người Nga xem bên đó đang là mấy giờ.|Приве́т! Кото́рый час в Росси́и?|pri-VYÉT! ka-TÓ-rưi chax v ra-XÍ-i|Chào bạn! Bên Nga mấy giờ rồi?"
  },
  {
    id: "n08", icon: "🎂", title: "Tuổi, ngày và tầng", goal: "Nói tuổi, sinh nhật, đếm người",
    tips: [{
      h: "Tuổi", t: "<p>Người Nga nói “với mình, hai mươi lăm năm”. Số tận cùng là 1 thì dùng <b>got</b>, còn lại phần lớn dùng <b>lyet</b>.</p><p>Hỏi tuổi phụ nữ Nga khi mới quen thì hơi bất lịch sự, khác với mình hỏi để xưng hô.</p>",
      ex: ["Мне два́дцать пять лет.|mnye ĐVÁ-tsat pyat lyet|Mình hai mươi lăm tuổi.", "Мне три́дцать оди́н год.|mnye T-RÍ-tsat a-ĐÍN got|Mình ba mươi mốt tuổi."]
    }, {
      h: "{Lầu mấy?~Tầng mấy?}", t: "{<p>Người Nga đếm từ mặt đất: tầng trệt của mình là <b>tầng một</b> của họ. Vậy lầu một là “tầng hai”.</p>~<p>Người Nga đếm tầng giống miền Bắc: tầng sát đất là <b>tầng một</b>.</p>}",
      ex: ["пе́рвый эта́ж|PYÉR-vưi e-TÁSH|{tầng trệt~tầng một}", "второ́й эта́ж|phta-RÓI e-TÁSH|{lầu một~tầng hai}"]
    }],
    phrases: [
      "Ско́лько тебе́ лет?|XKÓL-ka ti-BYÉ lyet|Bạn bao nhiêu tuổi?",
      "Мне два́дцать пять лет.|mnye ĐVÁ-tsat pyat lyet|Mình hai mươi lăm tuổi.",
      "Мне три́дцать оди́н год.|mnye T-RÍ-tsat a-ĐÍN got|Mình ba mươi mốt tuổi.",
      "Нас пять челове́к.|nax pyat chi-la-VYÉK|{Tụi mình có năm người.~Bọn mình có năm người.}",
      "Когда́ твой день рожде́ния?|kag-ĐÁ tvoi đyenh razh-ĐYÉ-ni-ya|{Sinh nhật bạn ngày mấy?~Sinh nhật bạn là ngày nào?}",
      "Пя́того ма́я.|PYÁ-ta-va MÁ-ya|{Mùng năm tháng năm.~Mồng năm tháng năm.}",
      "Э́то второ́й эта́ж.|É-ta phta-RÓI e-TÁSH|{Đây là lầu một.~Đây là tầng hai.}",
      "Я здесь три дня.|ya zđyex t-ri đnha|Mình ở đây ba ngày rồi.",
      "Сто́лик на двои́х, пожа́луйста.|XTÓ-lik na đva-ÍKH, pa-ZHÁ-lux-ta|{Cho mình bàn hai người nha.~Cho mình bàn hai người nhé.}",
      "Э́то мой пе́рвый раз.|É-ta moi PYÉR-vưi rax|Đây là lần đầu của mình."
    ],
    words: ["пе́рвый|PYÉR-vưi|thứ nhất, đầu tiên", "второ́й|phta-RÓI|thứ hai (số 2)", "тре́тий|T-RYÉ-ti|thứ ba (số 3)", "ме́сяц|MYÉ-xits|tháng", "челове́к|chi-la-VYÉK|người"],
    gaps: ["Ско́лько тебе́ ___?|лет|день,раз", "Нас пять ___.|челове́к|лет,эта́ж", "Э́то второ́й ___.|эта́ж|лет,дня", "Мне три́дцать оди́н ___.|год|лет,раз"],
    react: ["Quán hỏi nhóm bạn có mấy người.|Нас пять челове́к.", "Hai người vào nhà hàng, bạn xin bàn.|Сто́лик на двои́х, пожа́луйста.", "Bạn muốn biết sinh nhật của người kia.|Когда́ твой день рожде́ния?", "Bạn chưa từng đến đây.|Э́то мой пе́рвый раз."],
    nums: ["18|восемна́дцать|va-xim-NÁ-tsat|", "21|два́дцать оди́н|ĐVÁ-tsat a-ĐÍN|", "24|два́дцать четы́ре|ĐVÁ-tsat chi-TỨ-ri|", "27|два́дцать семь|ĐVÁ-tsat xyem|", "29|два́дцать де́вять|ĐVÁ-tsat ĐYÉ-vit|", "31|три́дцать оди́н|T-RÍ-tsat a-ĐÍN|", "33|три́дцать три|T-RÍ-tsat t-ri|", "38|три́дцать во́семь|T-RÍ-tsat VÓ-xim|", "42|со́рок два|XÓ-rak đva|", "45|со́рок пять|XÓ-rak pyat|", "52|пятьдеся́т два|piđ-đi-XYÁT đva|", "60|шестьдеся́т|shez-đđi-XYÁT|", "65|шестьдеся́т пять|shez-đđi-XYÁT pyat|", "77|се́мьдесят семь|XYÉM-đi-xit xyem|"],
    mission: "Hỏi sinh nhật một người bạn Nga và ghi vào lịch.|Когда́ твой день рожде́ния?|kag-ĐÁ tvoi đyenh razh-ĐYÉ-ni-ya|{Sinh nhật bạn ngày mấy?~Sinh nhật bạn là ngày nào?}"
  }
];
