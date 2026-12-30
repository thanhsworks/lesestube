/* Vietnamese interface.
 * The app's screens are written in English. When words are explained in Vietnamese
 * (the Vietnamese → Chinese edition), this file swaps the visible English for natural
 * Vietnamese: text, tooltips, labels and placeholders. Story text, the learning
 * language and anything marked translate="no" are never touched.
 * Switching back to English restores the original wording. */
(() => {
  const LANG = {
    Chinese: 'tiếng Trung', German: 'tiếng Đức', English: 'tiếng Anh', Vietnamese: 'tiếng Việt',
    French: 'tiếng Pháp', Spanish: 'tiếng Tây Ban Nha', Italian: 'tiếng Ý', Japanese: 'tiếng Nhật',
  };
  const lang = (n) => LANG[n] || n;

  const VI = {
    // header, tabs, home
    'Stories': 'Truyện', 'My words': 'Từ của tôi', 'Add a book': 'Thêm sách', 'Settings': 'Cài đặt',
    'Main': 'Điều hướng chính', 'Lesestube home': 'Trang chủ Lesestube',
    'I want to learn': 'Tôi muốn học', 'Soon': 'Sắp có', 'Coming soon': 'Sắp có',
    'Learn by reading what you like ❤️ Choose a story, or add your own book.': 'Học bằng cách đọc những gì bạn thích ❤️ Chọn một câu chuyện, hoặc thêm sách của riêng bạn.',
    'Start reading': 'Bắt đầu đọc', 'Your level': 'Trình độ của bạn', 'Your reading level': 'Trình độ đọc của bạn',
    'Language to learn': 'Ngôn ngữ muốn học',
    'Just starting': 'Mới bắt đầu', 'Basics': 'Cơ bản', 'Getting comfortable': 'Bắt đầu quen', 'Confident': 'Tự tin', 'Advanced': 'Nâng cao', 'Near-native': 'Gần như người bản xứ',
    'I know a few words and short phrases.': 'Tôi biết vài từ và vài cụm từ ngắn.',
    'I understand simple sentences about everyday things.': 'Tôi hiểu những câu đơn giản về chuyện thường ngày.',
    'I can follow a simple story if it is clearly told.': 'Tôi theo kịp một câu chuyện đơn giản nếu được kể rõ ràng.',
    'I read most texts, with a few unknown words.': 'Tôi đọc được hầu hết các bài, chỉ vướng vài từ lạ.',
    'I read long, complex texts and enjoy rich language.': 'Tôi đọc được bài dài, phức tạp và thích ngôn từ phong phú.',
    'I read literary texts with ease.': 'Tôi đọc văn chương một cách dễ dàng.',
    'An open storybook with its pages turning': 'Một cuốn truyện đang mở, các trang lần lượt lật',
    'Choose what you like': 'Chọn điều bạn thích', 'A story below, or your own book: photograph or upload it.': 'Một truyện bên dưới, hoặc sách của bạn: chụp ảnh hay tải tệp lên.',
    'Read at your level': 'Đọc đúng trình độ', 'Every story comes in six levels. Switch from A1 to C2 any time.': 'Mỗi truyện có sáu trình độ. Bạn đổi từ A1 đến C2 lúc nào cũng được.',
    'Tap a word': 'Chạm vào một từ', 'See its meaning, hear it, and save it to your words.': 'Xem nghĩa, nghe phát âm và lưu vào sổ từ của bạn.',
    'What do you feel like reading?': 'Hôm nay bạn muốn đọc gì?', 'Filter stories by mood': 'Lọc truyện theo tâm trạng',
    'All': 'Tất cả', '❤️ Favourites': '❤️ Yêu thích', 'Cosy': 'Ấm áp', 'Animals': 'Động vật', 'Food': 'Ẩm thực', 'Family & friends': 'Gia đình & bạn bè', 'Everyday': 'Đời thường', 'Hobbies': 'Sở thích', 'Travel': 'Du lịch',
    'to see what it means.': 'để xem nghĩa.', 'Change the level at the top. You won’t lose your place.': 'Đổi trình độ ở phía trên. Bạn vẫn ở đúng chỗ đang đọc.', 'to hear the story read aloud.': 'để nghe đọc truyện.',
    'Useful phrases': 'Mẫu câu hữu ích', 'From this story, ready to use today. Tap the speaker to hear one.': 'Lấy từ truyện này, dùng được ngay hôm nay. Chạm vào loa để nghe.', 'Nature': 'Thiên nhiên',
    'No favourites yet. Tap the 🤍 on a story you like.': 'Chưa có truyện yêu thích. Chạm vào 🤍 trên truyện bạn thích nhé.',
    'No story with that mood yet.': 'Chưa có truyện nào hợp tâm trạng này.',
    'In your favourites': 'Trong mục yêu thích', 'Add to favourites': 'Thêm vào yêu thích',
    'Reading level': 'Trình độ đọc', 'Read ✓': 'Đã đọc ✓', 'Continue': 'Đọc tiếp', 'Continue reading': 'Đọc tiếp',
    'Not your kind of story?': 'Chưa thấy truyện hợp gu?', 'Add a book you like and read it at your level.': 'Thêm cuốn sách bạn thích và đọc nó đúng trình độ của mình.',
    'Add your own book': 'Thêm sách của bạn', 'Novel, comic, recipe…': 'Tiểu thuyết, truyện tranh, công thức nấu ăn…',
    'Your own books': 'Sách của bạn', 'Read your own books here too': 'Đọc cả sách của riêng bạn tại đây',
    'Photograph a page or upload a file. Every word becomes tappable.': 'Chụp một trang hoặc tải tệp lên. Từ nào cũng chạm vào được.',
    'Free and private: no account, everything stays on this device.': 'Miễn phí và riêng tư: không cần tài khoản, mọi thứ nằm trên thiết bị này.',
    'What works and what’s a demo?': 'Tính năng nào chạy thật, tính năng nào là bản thử?',
    'Every story here is written at six levels. Choose yours, then tap any word you don’t know while you read.': 'Mỗi truyện ở đây được viết ở sáu trình độ. Chọn trình độ của bạn, rồi chạm vào bất kỳ từ nào bạn chưa biết khi đọc.',
    // book page
    'Read at': 'Đọc ở trình độ', 'Remove this book and its progress from this device?': 'Xóa cuốn sách này và tiến độ đọc khỏi thiết bị?',
    'Edit book': 'Sửa sách', 'Rename or edit this book': 'Đổi tên hoặc sửa sách này', 'Back to library': 'Về thư viện', 'Back': 'Quay lại', 'Back to the library': 'Về thư viện',
    'Not found': 'Không tìm thấy',
    // reader
    'Level': 'Trình độ', 'Translation': 'Bản dịch', 'Listen': 'Nghe', 'Compare': 'So sánh', 'Chapter': 'Chương',
    'Show the whole chapter translated': 'Xem bản dịch cả chương', 'Read the text aloud': 'Đọc to bài', 'See two levels side by side': 'Xem hai trình độ cạnh nhau',
    'How to show Chinese': 'Cách hiển thị tiếng Trung', 'Characters only': 'Chỉ chữ Hán', 'Pinyin above the characters': 'Pinyin trên chữ Hán', 'Pinyin only': 'Chỉ pinyin',
    'Pinyin needs an internet connection the first time.': 'Lần đầu cần kết nối mạng để tải pinyin.',
    'How to read here': 'Cách đọc ở đây', 'Tap any word': 'Chạm vào bất kỳ từ nào', 'Too hard or too easy?': 'Khó quá hay dễ quá?', 'Got it': 'Đã hiểu',
    'New at this level': 'Mới ở trình độ này', 'Harder words': 'Từ khó hơn', 'Your saved words': 'Từ bạn đã lưu',
    'Translating…': 'Đang dịch…', 'No translation available.': 'Chưa có bản dịch.',
    'Your explanation language is the same as the book’s language.': 'Ngôn ngữ giải thích của bạn trùng với ngôn ngữ của sách.',
    'Works on your device': 'Chạy ngay trên thiết bị', 'Needs a translator': 'Cần trình dịch', 'Really works, on your device': 'Chạy thật, ngay trên thiết bị',
    'Simulated — connect an AI service for the real thing': 'Mô phỏng — kết nối dịch vụ AI để dùng bản thật', 'Live': 'Chạy thật', 'Demo': 'Bản thử',
    'name': 'tên riêng', 'In this story': 'Trong truyện này', 'Translate sentence': 'Dịch câu', 'Hear it': 'Nghe', 'Save word': 'Lưu từ', 'Saved': 'Đã lưu',
    'Source: offline dictionary': 'Nguồn: từ điển ngoại tuyến', 'Close': 'Đóng', 'Word details': 'Chi tiết từ',
    'Not in the offline sample dictionary yet': 'Từ này chưa có trong từ điển ngoại tuyến',
    'In Chrome, the built-in translator fills these gaps automatically.': 'Trên Chrome, trình dịch có sẵn sẽ tự lấp chỗ trống này.',
    'Look it up on Wiktionary ↗': 'Tra trên Wiktionary ↗',
    'Sentence translation needs a browser with a built-in translator (e.g. recent Chrome) or a connected AI service.': 'Muốn dịch câu cần trình duyệt có trình dịch sẵn (ví dụ Chrome bản mới) hoặc một dịch vụ AI đã kết nối.',
    'Removed from your vocabulary': 'Đã xóa khỏi sổ từ', 'to your vocabulary': 'vào sổ từ',
    'Check your understanding': 'Kiểm tra mức hiểu bài', 'Not quite — the right answer is highlighted.': 'Chưa đúng — đáp án đúng đã được tô sáng.',
    'Generate questions': 'Tạo câu hỏi', 'Not enough text to build questions.': 'Chưa đủ chữ để tạo câu hỏi.',
    'Gap-fill questions generated from your text by simple rules': 'Câu hỏi điền từ được tạo từ bài của bạn theo quy tắc đơn giản',
    'Questions for your own books are generated automatically. Without an AI service this is a simple gap-fill from the text.': 'Câu hỏi cho sách của bạn được tạo tự động. Nếu không có dịch vụ AI, đây chỉ là bài điền từ đơn giản.',
    'Retake': 'Làm lại', 'Next chapter': 'Chương tiếp', 'Original': 'Nguyên bản',
    // read aloud
    'Pause': 'Tạm dừng', 'Position in the story': 'Vị trí trong truyện', 'Read aloud': 'Đọc to', 'Read aloud controls': 'Điều khiển đọc to', 'Speed': 'Tốc độ', 'Voice': 'Giọng đọc',
    'Previous sentence': 'Câu trước', 'Play / pause': 'Phát / tạm dừng', 'Next sentence': 'Câu sau',
    'Recorded voices, one for each character': 'Giọng thu sẵn, mỗi nhân vật một giọng', 'Story voices': 'Giọng kể chuyện',
    'Your device’s own text-to-speech voices': 'Giọng đọc có sẵn trên thiết bị của bạn',
    'Finished reading this chapter aloud.': 'Đã đọc xong chương này.', 'Read-aloud isn’t supported in this browser.': 'Trình duyệt này không hỗ trợ đọc to.',
    'Your browser didn’t play any audio. Check the volume, or try Chrome, Safari or Edge.': 'Trình duyệt chưa phát ra âm thanh. Hãy kiểm tra âm lượng, hoặc thử Chrome, Safari hay Edge.',
    // compare
    'Compare levels': 'So sánh trình độ', 'Left level': 'Trình độ bên trái', 'Right level': 'Trình độ bên phải', 'Same story, same paragraphs.': 'Cùng câu chuyện, cùng các đoạn.', 'Struck words': 'Từ bị gạch',
    // vocabulary
    'Your word collection': 'Bộ sưu tập từ của bạn', 'Vocabulary': 'Sổ từ',
    'Tap a word while reading and press “Save word”. It will land here with its sentence.': 'Khi đọc, chạm vào một từ rồi bấm “Lưu từ”. Từ đó sẽ nằm ở đây cùng câu chứa nó.',
    'Open the library': 'Mở thư viện', 'No words yet': 'Chưa có từ nào', 'Saved on this device only (browser storage).': 'Chỉ lưu trên thiết bị này (bộ nhớ trình duyệt).',
    'Open a story, tap a word you don’t know, and press “Save word”.': 'Mở một truyện, chạm vào từ bạn chưa biết, rồi bấm “Lưu từ”.',
    'Review done': 'Ôn xong rồi', 'Tap to reveal': 'Chạm để xem', 'I knew it': 'Tôi biết từ này', 'Again': 'Ôn lại', 'Flashcards': 'Thẻ ghi nhớ', 'Review': 'Ôn tập', 'Export CSV': 'Xuất CSV', 'Remove': 'Xóa',
    // add a book / scanner / upload / editor
    'Photograph a page': 'Chụp một trang', 'Use your phone camera on a paper book. You can fix any mistakes before saving.': 'Dùng camera điện thoại chụp sách giấy. Bạn sửa được lỗi trước khi lưu.',
    'Upload a file': 'Tải tệp lên', 'PDF, EPUB, TXT, JPG or PNG. Split into chapters automatically.': 'PDF, EPUB, TXT, JPG hoặc PNG. Tự động chia thành các chương.',
    'Text is read on your device. Nothing is uploaded anywhere.': 'Chữ được đọc ngay trên thiết bị. Không có gì bị tải lên đâu cả.',
    'Check the text': 'Kiểm tra chữ', 'Fix any letters the camera misread. Leave an empty line between paragraphs.': 'Sửa những chữ camera đọc nhầm. Để một dòng trống giữa các đoạn.',
    'My scanned book': 'Sách tôi đã chụp', 'Add to': 'Thêm vào', 'A new book': 'Một cuốn sách mới', 'Save and read': 'Lưu và đọc',
    'Close camera': 'Đóng camera', 'Fit the page inside the frame': 'Đặt trang sách vừa trong khung', 'Reading the text…': 'Đang đọc chữ…',
    'Choose a photo instead': 'Chọn ảnh có sẵn', 'Take photo': 'Chụp ảnh', 'Use photo': 'Dùng ảnh này', 'Retake photo': 'Chụp lại',
    'Drag the corners around the text': 'Kéo các góc bao quanh phần chữ', 'No text found': 'Không tìm thấy chữ',
    'Couldn’t find text in that photo. Try again with more light and the page flat.': 'Không tìm thấy chữ trong ảnh. Hãy thử lại với nhiều ánh sáng hơn và trang sách phẳng.',
    'There is no text to save yet.': 'Chưa có chữ để lưu.', 'No text to save.': 'Không có chữ để lưu.',
    'Device storage is full — remove a book first.': 'Bộ nhớ thiết bị đã đầy — hãy xóa bớt một cuốn sách.',
    'Your own books, your own shelf': 'Sách của bạn, kệ sách của bạn', 'Upload a book': 'Tải sách lên',
    'Text extraction runs in your browser with free open-source libraries': 'Việc lấy chữ chạy ngay trong trình duyệt, bằng thư viện mã nguồn mở miễn phí',
    'Drop a file here or choose one': 'Thả tệp vào đây hoặc chọn tệp',
    'PDF · EPUB · TXT · JPG · PNG (several images = several pages)': 'PDF · EPUB · TXT · JPG · PNG (nhiều ảnh = nhiều trang)',
    'Text read from your image': 'Chữ đọc được từ ảnh của bạn', 'Add to My books': 'Thêm vào Sách của tôi', 'Your text': 'Bài của bạn',
    'This book is too large for browser storage. Try a smaller file.': 'Cuốn sách này quá lớn so với bộ nhớ trình duyệt. Hãy thử tệp nhỏ hơn.',
    'That picture could not be opened.': 'Không mở được bức ảnh này.', 'Not enough storage on this device to save this.': 'Thiết bị không còn đủ chỗ để lưu.',
    'Use the painted cover': 'Dùng bìa vẽ sẵn', 'Book title': 'Tên sách', 'Author (optional)': 'Tác giả (không bắt buộc)', 'Who wrote it?': 'Ai viết cuốn này?',
    'Edit the text freely. Leave an empty line between paragraphs.': 'Cứ tự do sửa chữ. Để một dòng trống giữa các đoạn.',
    'Chapter title': 'Tên chương', 'Move up': 'Lên trên', 'Move down': 'Xuống dưới', 'Delete chapter': 'Xóa chương', 'Add chapter': 'Thêm chương',
    'Write or paste the chapter text here…': 'Viết hoặc dán nội dung chương vào đây…', 'Save changes': 'Lưu thay đổi', 'Delete book': 'Xóa sách', 'Cancel': 'Hủy',
    'A book needs at least one chapter. Delete the whole book instead.': 'Sách cần ít nhất một chương. Nếu muốn, hãy xóa cả cuốn.',
    'Discard your changes?': 'Bỏ các thay đổi?', 'Book deleted': 'Đã xóa sách', 'Please give the book a title.': 'Hãy đặt tên cho cuốn sách.',
    'Add some text to at least one chapter.': 'Hãy thêm chữ vào ít nhất một chương.', 'Are you sure?': 'Bạn chắc chứ?', 'Yes': 'Có', 'No': 'Không', 'OK': 'OK',
    // settings
    'I’m learning': 'Tôi đang học', 'Explain words in': 'Giải thích từ bằng',
    'Not sure? Start with A2. You can switch level while reading.': 'Chưa chắc? Hãy bắt đầu với A2. Khi đọc bạn vẫn đổi trình độ được.',
    'AI service (optional)': 'Dịch vụ AI (không bắt buộc)', 'Not connected by default': 'Mặc định không kết nối',
    'Default: on-device and free. To use a real AI, point to an OpenAI-compatible endpoint — ideally your own proxy that keeps the API key on a server.': 'Mặc định: chạy trên thiết bị và miễn phí. Muốn dùng AI thật, hãy trỏ tới một địa chỉ tương thích OpenAI — tốt nhất là proxy riêng của bạn, giữ khóa API trên máy chủ.',
    'Provider': 'Nhà cung cấp', 'On-device (free)': 'Trên thiết bị (miễn phí)', 'OpenAI-compatible API': 'API tương thích OpenAI', 'Model': 'Mô hình',
    'Endpoint (base URL)': 'Địa chỉ (URL gốc)', 'API key (only for local testing — stored in this browser)': 'Khóa API (chỉ để thử trên máy — lưu trong trình duyệt này)',
    'Erase all data on this device': 'Xóa mọi dữ liệu trên thiết bị này', 'Done': 'Xong', 'Erase everything': 'Xóa hết',
    'Erase progress, vocabulary and your books from this device? This cannot be undone.': 'Xóa tiến độ, sổ từ và sách của bạn khỏi thiết bị này? Không thể hoàn tác.',
    // about page (the parts a reader sees first)
    'Library': 'Thư viện',
    'Word-level differences computed in your browser.': 'Sự khác nhau giữa các từ được tính ngay trong trình duyệt.',
    'Glosses are translated on-device into your explanation language.': 'Phần giải nghĩa được dịch ngay trên thiết bị sang ngôn ngữ giải thích của bạn.',
    'Chinese stories: recorded voices, one for each character. Everything else: your device’s own voices (Web Speech API).': 'Truyện tiếng Trung: giọng thu sẵn, mỗi nhân vật một giọng. Phần còn lại: giọng có sẵn trên thiết bị (Web Speech API).',
    'Saved in this browser only (localStorage). Export as CSV.': 'Chỉ lưu trong trình duyệt này (localStorage). Xuất được ra CSV.',
    'Text recognition with Tesseract.js, running in your browser.': 'Nhận dạng chữ bằng Tesseract.js, chạy ngay trong trình duyệt.',
    'pdf.js and JSZip, running in your browser. Scanned PDFs without a text layer are not supported.': 'pdf.js và JSZip, chạy ngay trong trình duyệt. Chưa hỗ trợ PDF scan không có lớp chữ.',
    'A rule-based stand-in that only splits long sentences. Connect an AI service for real rewriting.': 'Bản thay thế theo quy tắc, chỉ tách câu dài. Kết nối dịch vụ AI để viết lại thật sự.',
    'Simple gap-fill from the text. An AI service would write real comprehension questions.': 'Bài điền từ đơn giản lấy từ chính bài đọc. Dịch vụ AI sẽ viết câu hỏi đọc hiểu thật sự.',
    'What’s real?': 'Cái gì là thật?', 'Honest by design': 'Minh bạch ngay từ thiết kế',
    'No account, no database, no paid services. Everything you do stays on this device.': 'Không tài khoản, không cơ sở dữ liệu, không dịch vụ trả phí. Mọi thứ bạn làm đều nằm trên thiết bị này.',
    'Six-level stories & level switching': 'Truyện sáu trình độ & đổi trình độ',
    'Prewritten by hand for every level; switching keeps your paragraph.': 'Viết tay sẵn cho từng trình độ; khi đổi trình độ bạn vẫn ở đúng đoạn đang đọc.',
    'Vocabulary, flashcards, progress': 'Sổ từ, thẻ ghi nhớ, tiến độ', 'Book scanner & image upload': 'Chụp sách & tải ảnh', 'PDF, EPUB, TXT upload': 'Tải PDF, EPUB, TXT',
    'Comprehension questions for the stories': 'Câu hỏi đọc hiểu cho các truyện', 'Hand-written per chapter, harder at B and C levels.': 'Viết tay cho từng chương, khó hơn ở trình độ B và C.',
    'Rewriting your own text to a level': 'Viết lại bài của bạn theo trình độ', 'Questions for your own books': 'Câu hỏi cho sách của bạn',
    'Explanation language': 'Ngôn ngữ giải thích',
    'Your browser’s built-in translator is available and fills gaps.': 'Trình dịch có sẵn của trình duyệt đang bật và sẽ lấp chỗ trống.', 'Adding a language': 'Thêm một ngôn ngữ', 'Connecting a real AI service later': 'Kết nối dịch vụ AI thật về sau',
  };

  const PATTERNS = [
    [/^Read stories$/, () => 'Đọc truyện'],
    [/^at your level\.$/, () => 'hợp trình độ của bạn.'],
    [/^(❤️ )?Added “(.+)” to your favourites$/, (m) => `${m[1] || ''}Đã thêm “${m[2]}” vào mục yêu thích`],
    [/^Add “(.+)” to your favourites$/, (m) => `Thêm “${m[1]}” vào mục yêu thích`],
    [/^Remove “(.+)” from your favourites$/, (m) => `Bỏ “${m[1]}” khỏi mục yêu thích`],
    [/^Removed “(.+)” from your favourites$/, (m) => `Đã bỏ “${m[1]}” khỏi mục yêu thích`],
    [/^Delete “(.+)” and your reading progress for it\? This cannot be undone\.$/, (m) => `Xóa “${m[1]}” cùng tiến độ đọc? Không thể hoàn tác.`],
    [/^Chapter (\d+)% · Book (\d+)%$/, (m) => `Chương ${m[1]}% · Cả sách ${m[2]}%`],
    [/^Chapter (\d+) title$/, (m) => `Tên chương ${m[1]}`],
    [/^Chapter (\d+)$/, (m) => `Chương ${m[1]}`],
    [/^of (\d+)$/, (m) => `/ ${m[1]}`],
    [/^Sentence (\d+) of (\d+)$/, (m) => `Câu ${m[1]}/${m[2]}`],
    [/^Card (\d+) of (\d+)$/, (m) => `Thẻ ${m[1]}/${m[2]}`],
    [/^Page (\d+)$/, (m) => `Trang ${m[1]}`],
    [/^(\d+) of (\d+) correct at (\w+)\. Chapter marked as read\.$/, (m) => `Đúng ${m[1]}/${m[2]} câu ở trình độ ${m[3]}. Chương này đã được đánh dấu là đã đọc.`],
    [/^Try this chapter at (\w+)$/, (m) => `Thử chương này ở trình độ ${m[1]}`],
    [/^· same place, paragraph (\d+) of (\d+)$/, (m) => `· vẫn chỗ cũ, đoạn ${m[1]}/${m[2]}`],
    [/^Saved$/, () => 'Đã lưu'],
    [/^(Basic|Intermediate|Advanced) questions · (\w+)$/, (m) => `Câu hỏi ${{ Basic: 'cơ bản', Intermediate: 'trung cấp', Advanced: 'nâng cao' }[m[1]]} · ${m[2]}`],
    [/^(Hide|Show) word colours$/, (m) => (m[1] === 'Hide' ? 'Ẩn màu từ' : 'Hiện màu từ')],
    [/^Offline learner dictionary \((.*)\) with grammar notes\. (.*)$/, (m) => `Từ điển ngoại tuyến cho người học${m[1] ? ' (' + m[1].replace('about 2,500 words', 'khoảng 2.500 từ') + ')' : ''}, kèm ghi chú ngữ pháp. ${VI[m[2]] || m[2]}`],
    [/^([ABC][12]) · (.+)$/, (m) => VI[m[2]] ? `${m[1]} · ${VI[m[2]]}` : null],
    [/^Settings: learning (\w+), explanations in (\w+), level (\w+)$/, (m) => `Cài đặt: học ${lang(m[1])}, giải thích bằng ${lang(m[2])}, trình độ ${m[3]}`],
    [/^Learning (\w+)\. Change language$/, (m) => `Đang học ${lang(m[1])}. Đổi ngôn ngữ`],
    [/^Learning (\w+) · change$/, (m) => `Đang học ${lang(m[1])} · đổi`],
    [/^How well do you read (\w+)\?$/, (m) => `Bạn đọc ${lang(m[1])} tốt đến đâu?`],
    [/^Turn any (\w+) text into a story you can read here, with tap-a-word and read-aloud\.$/, (m) => `Biến bất kỳ bài ${lang(m[1])} nào thành truyện để đọc ở đây, có chạm-xem-nghĩa và đọc to.`],
    [/^Lesestube original · (\w+)$/, (m) => `Truyện gốc Lesestube · ${lang(m[1])}`],
    [/^My book · (.+)$/, (m) => `Sách của tôi · ${m[1]}`],
    [/^Simplify · (\w+)$/, (m) => `Đơn giản hóa · ${m[1]}`],
    [/^Hand-written translation of the (\w+) text, paragraph by paragraph\.$/, (m) => `Bản dịch viết tay của bài trình độ ${m[1]}, từng đoạn một.`],
    [/^Machine translation by your browser into (\w+)\.$/, (m) => `Bản dịch máy của trình duyệt sang ${lang(m[1])}.`],
    [/^Translated into (\w+) on your device from the hand-written (\w+)\.$/, (m) => `Dịch sang ${lang(m[1])} ngay trên thiết bị, từ bản ${lang(m[2])} viết tay.`],
    [/^Shown in (\w+): your browser has no built-in translator for (\w+)\.$/, (m) => `Hiển thị bằng ${lang(m[1])}: trình duyệt của bạn chưa có trình dịch sang ${lang(m[2])}.`],
    [/^No (\w+) voice is installed on this device — using the default voice\.$/, (m) => `Thiết bị chưa cài giọng ${lang(m[1])} — đang dùng giọng mặc định.`],
    [/^(\w+) · (Deutsch|中文|English|Tiếng Việt|Français|Español|Italiano|日本語)$/, (m) => `${lang(m[1]).replace(/^t/, 'T')} · ${m[2]}`],
    [/^(Chinese|German|English|Vietnamese|French|Spanish|Italian|Japanese)$/, (m) => lang(m[1]).replace(/^t/, 'T')],
  ];

  function tr(s) {
    const core = s.trim();
    if (!core || !/[A-Za-z]{2}/.test(core)) return null;
    let out = VI[core];
    if (out == null) for (const [re, fn] of PATTERNS) { const m = core.match(re); if (m) { out = fn(m); if (out != null) break; } }
    if (out == null) return null;
    const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
    return lead + out + trail;
  }

  const SKIP = '[translate="no"],.text,.tr,rt,ruby,.wc-py,script,style,code,select.voice-pick';
  const ATTRS = ['title', 'aria-label', 'placeholder'];
  const origText = new WeakMap(), origAttr = new WeakMap();
  const on = () => document.documentElement.lang === 'vi';
  let busy = false;

  function doText(n) {
    const el = n.parentElement;
    if (!el || el.closest(SKIP)) return;
    if (on()) {
      const t = tr(n.nodeValue);
      if (t != null && t !== n.nodeValue) { origText.set(n, n.nodeValue); n.nodeValue = t; }
    } else if (origText.has(n)) { n.nodeValue = origText.get(n); origText.delete(n); }
  }
  function doEl(el) {
    if (el.closest(SKIP)) return;
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (v == null) continue;
      let o = origAttr.get(el); if (!o) origAttr.set(el, (o = {}));
      if (on()) { const t = tr(v); if (t != null && t !== v) { o[a] = v; el.setAttribute(a, t); } }
      else if (o[a]) { el.setAttribute(a, o[a]); delete o[a]; }
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doEl(root);
    root.querySelectorAll('[title],[aria-label],[placeholder]').forEach(doEl);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) doText(w.currentNode);
  }
  function apply(root) { busy = true; try { walk(root || document.body); } finally { busy = false; } }

  new MutationObserver((list) => {
    if (busy) return;
    busy = true;
    try {
      for (const m of list) {
        if (m.target === document.documentElement) { walk(document.body); continue; }
        if (!on()) continue;
        if (m.type === 'childList') m.addedNodes.forEach(walk);
        else if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doEl(m.target);
      }
    } finally { busy = false; }
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['lang', ...ATTRS] });

  LS.i18n = { tr, apply };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => apply());
  else apply();
})();
