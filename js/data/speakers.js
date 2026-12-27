/* Who says each line of dialogue. One letter per line that opens with a quotation mark, level by level;
 * names: [German, English, Chinese, Vietnamese]. "-" = several people at once. */
window.LS = window.LS || {};
LS.SPEAKERS = {
 "cafe": {
  "names": {
   "M": ["Mira", "Mira", "小雨", "Tiểu Vũ"],
   "T": ["Theo", "Theo", "阿哲", "A Triết"],
   "t": ["Barista", "Barista", "店员", "Nhân viên"]
  },
  "de": {
   "A1": "tMtMttTMMT",
   "A2": "tMtMtMtMttTMTMT",
   "B1": "MtMttMtMttTMTMT",
   "B2": "tMttMtMtMTMTMT",
   "C1": "tMttMttMTMTMT",
   "C2": "tMttMttMTTM"
  },
  "zh": {
   "A1": "tMtMttTMMT",
   "A2": "tMtMtMttTMTMT",
   "B1": "MtMttMtMtTMTT",
   "B2": "tMttMtMtMTMTMT",
   "C1": "tMttMttMTMTMT",
   "C2": "tMttMttMTTM"
  }
 },
 "markt": {
  "names": {
   "L": ["Leo", "Leo", "乐乐", "Lạc Lạc"],
   "F": ["Frau Lindner", "Mrs. Lindner", "林奶奶", "Bà Lâm"],
   "O": ["Obststand", "Fruit seller", "卖水果的", "Người bán trái cây"],
   "H": ["Honigverkäufer", "Honey seller", "卖蜂蜜的", "Người bán mật ong"]
  },
  "de": {
   "A1": "LFLOLH",
   "A2": "LFLOLOH",
   "B1": "LOLOLH",
   "B2": "LFLOOLLH",
   "C1": "LLOLOLLH",
   "C2": "LFLOLOL"
  },
  "zh": {
   "A1": "LFLOLH",
   "A2": "LFLOLO",
   "B1": "LOLOLH",
   "B2": "LFLOOLLH",
   "C1": "LLOLOLLH",
   "C2": "LFLOLOL"
  }
 },
 "bus": {
  "names": {
   "S": ["Sami", "Sami", "小山", "Tiểu Sơn"],
   "A": ["Alter Mann", "Old man", "老爷爷", "Ông cụ"],
   "D": ["Fahrerin", "Driver", "司机", "Bác tài"]
  },
  "de": {
   "A1": "SASSDSD",
   "A2": "SASSDSDSDDD",
   "B1": "SASADSDSDDD",
   "B2": "SASDSDD",
   "C1": "SSDSDD",
   "C2": "SASDSDDD"
  },
  "zh": {
   "A1": "SASSDSD",
   "A2": "SASASDSDSDSDDD",
   "B1": "SASDSDSDSDDD",
   "B2": "SADSDSD",
   "C1": "SSDSDD",
   "C2": "SASDSDDD"
  }
 },
 "zimmer": {
  "names": {
   "E": ["Elena", "Elena", "苏晴", "Tô Tình"],
   "W": ["Wirtin", "Landlady", "老板娘", "Bà chủ"]
  },
  "de": {
   "A1": "EWEWEWE",
   "A2": "EWEWEWEWWE",
   "B1": "EWEWEWEWWE",
   "B2": "WEWEWEWE",
   "C1": "EWEWEWEW",
   "C2": "WEWEWEWE"
  },
  "zh": {
   "A1": "EWEWEWWE",
   "A2": "EWEWEWEWW",
   "B1": "EWEWEWEWWE",
   "B2": "WEWEWEWE",
   "C1": "EWEWEWEW",
   "C2": "WEWEWEWE"
  }
 },
 "suppe": {
  "names": {
   "N": ["Nora", "Nora", "小诺", "Tiểu Nặc"],
   "P": ["Apotheker", "Pharmacist", "药剂师", "Dược sĩ"],
   "Y": ["Herr Yilmaz", "Mr. Yilmaz", "王叔叔", "Chú Vương"]
  },
  "de": {
   "A1": "PNPNPYNN",
   "A2": "PNPNPNPYNY",
   "B1": "PNPNPNPYNY",
   "B2": "PNPNPYY",
   "C1": "PNPNPYNY",
   "C2": "PYNY"
  },
  "zh": {
   "A1": "PNPNPYNN",
   "A2": "PNPNPNPYNY",
   "B1": "PNPNPNPYNY",
   "B2": "PNPNPYY",
   "C1": "PNPNPYNY",
   "C2": "PYNY"
  }
 },
 "paket": {
  "names": {
   "L": ["Linh", "Linh", "阿玲", "Linh"],
   "B": ["Postbeamter", "Postal clerk", "工作人员", "Nhân viên bưu điện"],
   "G": ["Oma", "Grandma", "外婆", "Bà ngoại"]
  },
  "de": {
   "A1": "LBLLBLBG",
   "A2": "BLBLBBG",
   "B1": "BLBLBBG",
   "B2": "LBLBBLBG",
   "C1": "LBLBBG",
   "C2": "LBLBBGG"
  },
  "zh": {
   "A1": "LBLLBLBG",
   "A2": "BLBLBBG",
   "B1": "BLBLBBG",
   "B2": "LBLBBLBG",
   "C1": "LBLBBG",
   "C2": "LBLBBGG"
  }
 },
 "geburtstag": {
  "names": {
   "J": ["Jonas", "Jonas", "小杰", "Tiểu Kiệt"],
   "G": ["Greta", "Greta", "方奶奶", "Bà Phương"],
   "M": ["Nachbar", "Neighbour", "邻居", "Chú hàng xóm"]
  },
  "de": {
   "A1": "GJGMJMJM",
   "A2": "JGJGMJMJM",
   "B1": "JGJGMJMJMJMG",
   "B2": "JGJGMJMJJG",
   "C1": "JGJGMJG",
   "C2": "JGJGMG"
  },
  "zh": {
   "A1": "GJGMJMJM",
   "A2": "JGJGMJMJM",
   "B1": "JGJGMJMJMJMG",
   "B2": "JGJGMJMJJG",
   "C1": "JGJGMJG",
   "C2": "JGJGMG"
  }
 },
 "telefon": {
  "names": {
   "A": ["Aiko", "Aiko", "小安", "Tiểu An"],
   "R": ["Restaurant", "Restaurant", "饭店", "Nhà hàng"],
   "O": ["Oma", "Grandma", "奶奶", "Bà nội"]
  },
  "de": {
   "A1": "RARARARARARO",
   "A2": "RARARAARAO",
   "B1": "RARARARAARARA",
   "B2": "RARARAOAO",
   "C1": "RARARAO",
   "C2": "RARARARO"
  },
  "zh": {
   "A1": "RARARARARARO",
   "A2": "RARARAARA",
   "B1": "RARARARAARRARA",
   "B2": "RARARAOAO",
   "C1": "RARARAO",
   "C2": "RARARARO"
  }
 },
 "schale": {
  "names": {
   "L": ["Lena", "Lena", "小月", "Tiểu Nguyệt"],
   "B": ["Herr Baum", "Mr. Baum", "陈老师", "Thầy Trần"]
  },
  "de": {
   "A1": "LBLBB",
   "A2": "LBLBLBLB",
   "B1": "LBLBLBLLB",
   "B2": "LBLBLBLBBLB",
   "C1": "LBLBLBLBLB",
   "C2": "BLBLBBLB"
  },
  "zh": {
   "A1": "LBLBB",
   "A2": "LBLBLBLB",
   "B1": "LBLBLBLLB",
   "B2": "LBLBLBLBBLB",
   "C1": "LBLBLBLBLB",
   "C2": "BLBLBBLB"
  }
 },
 "chor": {
  "names": {
   "H": ["Herr Brandt", "Mr. Brandt", "老周", "Ông Châu"],
   "A": ["Amira", "Amira", "小敏", "Tiểu Mẫn"],
   "S": ["Studentin", "Student", "大学生", "Sinh viên"],
   "E": ["Der Älteste", "The eldest", "老人", "Cụ lớn tuổi nhất"]
  },
  "de": {
   "A1": "HAAHAHAH",
   "A2": "AAHASHSAH",
   "B1": "AHAHASHSHHA",
   "B2": "AAHASHSHSH",
   "C1": "AHASSH",
   "C2": "AHASE"
  },
  "zh": {
   "A1": "HAAHAHAH",
   "A2": "AAHASHSHHAH",
   "B1": "AHAHASHSHHA",
   "B2": "AAHASHSHSH",
   "C1": "AHASSH",
   "C2": "AHASE"
  }
 },
 "dachgarten": {
  "names": {
   "P": ["Paula", "Paula", "小禾", "Tiểu Hòa"],
   "K": ["Herr Kaya", "Mr. Kaya", "郑爷爷", "Ông Trịnh"],
   "Z": ["Zettel", "Note", "纸条", "Tờ giấy"]
  },
  "de": {
   "A1": "PKPK",
   "A2": "KPK",
   "B1": "PPK",
   "B2": "ZZZPKP",
   "C1": "ZPZKPK",
   "C2": "PK"
  },
  "zh": {
   "A1": "PKPK",
   "A2": "KPK",
   "B1": "PPK",
   "B2": "ZZZPKP",
   "C1": "ZPZKPK",
   "C2": "PK"
  }
 },
 "laeufer": {
  "names": {
   "M": ["Mai", "Mai", "小梅", "Tiểu Mai"],
   "B": ["Ben", "Ben", "阿斌", "A Bân"],
   "G": ["Gruppe", "Group", "大家", "Cả nhóm"],
   "N": ["Neuer", "Newcomer", "新来的", "Người mới"]
  },
  "de": {
   "A1": "BMMBM",
   "A2": "BMM",
   "B1": "MBMMBM",
   "B2": "MBMBMGM",
   "C1": "MBMBMBNM",
   "C2": "BMMBNM"
  },
  "zh": {
   "A1": "MBMMBM",
   "A2": "BMM",
   "B1": "MBMMBM",
   "B2": "MBMBMGM",
   "C1": "MBMBMBNM",
   "C2": "BMMBNM"
  }
 },
 "koffer": {
  "names": {
   "C": ["Clara", "Clara", "小夏", "Tiểu Hạ"],
   "F": ["Flughafen", "Airport", "机场", "Sân bay"],
   "W": ["Herr Winter", "Mr. Winter", "许爷爷", "Ông Hứa"],
   "X": ["Mutter", "Mother", "妈妈", "Mẹ"]
  },
  "de": {
   "A1": "CFCFWW",
   "A2": "CCFCFCFCW",
   "B1": "FCFCCWC",
   "B2": "CFCFCFCWC",
   "C1": "CFCFWCW",
   "C2": "CFCFWCW"
  },
  "zh": {
   "A1": "CCFCFCWCWC",
   "A2": "CCFCFCFWC",
   "B1": "FCFCCWC",
   "B2": "XFCFCFWCWCW",
   "C1": "CFCFCW",
   "C2": "CFCFWCW"
  }
 },
 "nachtzug": {
  "names": {
   "I": ["Ida", "Ida", "小艾", "Tiểu Ngải"],
   "K": ["Karim", "Karim", "小凯", "Tiểu Khải"],
   "k": ["Junger Mann", "Young man", "年轻人", "Chàng trai"],
   "D": ["Alte Dame", "Old lady", "陈阿姨", "Dì Trần"]
  },
  "de": {
   "A1": "IkDIDKII",
   "A2": "IkDIDKDII",
   "B1": "IkDIDKIKK",
   "B2": "IkIDDKDIDI",
   "C1": "IkIDIDIDDI",
   "C2": "IDKDKI"
  },
  "zh": {
   "A1": "IkIKDIDIDI",
   "A2": "IkIkIDIDKIKID",
   "B1": "IkDIDKIKK",
   "B2": "IKIKIDIDIDK",
   "C1": "IK-IDKIID",
   "C2": "IDKDKI"
  }
 },
 "karte": {
  "names": {
   "T": ["Tom", "Tom", "阿明", "A Minh"],
   "B": ["Ben", "Ben", "小伟", "Tiểu Vĩ"],
   "W": ["Bäckerin", "Baker", "老板娘", "Bà chủ"]
  },
  "de": {
   "A1": "TBBTTB",
   "A2": "TBTBBWBT",
   "B1": "TBTBTWB",
   "B2": "TBTBBTTBTB",
   "C1": "BTTTBWTB",
   "C2": "BTTBTWTBT"
  },
  "zh": {
   "A1": "TBBTBWTB",
   "A2": "TBTBBTBBWTBT",
   "B1": "TBTBTWB",
   "B2": "TBTBTWBT",
   "C1": "BTBTBBWBT",
   "C2": "BTTBTWTBT"
  }
 },
 "foto": {
  "names": {
   "S": ["Sofia", "Sofia", "思思", "Tư Tư"],
   "H": ["Hanna", "Hanna", "何姐", "Chị Hà"],
   "h": ["Frau", "Woman", "大姐", "Người phụ nữ"]
  },
  "de": {
   "A1": "ShShhSHh",
   "A2": "ShShhShHSH",
   "B1": "ShhShShSH",
   "B2": "ShShhShSHHS",
   "C1": "SShSHS",
   "C2": "hhhShSH"
  },
  "zh": {
   "A1": "ShSHSHHSH",
   "A2": "ShShShShSHS",
   "B1": "ShhShSHSH",
   "B2": "SShShShHSHSH",
   "C1": "SShSHSHH",
   "C2": "hhShSH"
  }
 }
};
