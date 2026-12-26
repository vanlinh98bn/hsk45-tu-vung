# Từ vựng HSK 4 – HSK 5 theo Giáo trình chuẩn

App học từ vựng HSK 4 + HSK 5 xếp theo từng bài của **HSK 标准教程** (Giáo trình chuẩn HSK) 4上, 4下, 5上, 5下: 56 bài, mỗi từ có pinyin, **âm Hán Việt**, nghĩa tiếng Việt, câu ví dụ, phát âm, ôn ngắt quãng 1 → 3 → 7 → 15 ngày.

Mở app: https://vanlinh98bn.github.io/hsk45-tu-vung/

> App này đã chuyển sang hai web mới: **HSK 4** https://hsk4-app.netlify.app và **HSK 5** https://vanlinh98bn.github.io/hsk5/. Hai nút **Chuyển sang web HSK 4**, **Chuyển sang web HSK 5** ở đầu trang mang tiến độ sang (mỗi web chỉ nhận từ của mình). Mã chuyển dùng số thứ tự của từ, nên đừng đổi thứ tự hoặc thêm bớt từ trong `nguon/`.

- Mỗi bài gồm từ mới trong bảng từ cuối sách của bài đó, kèm **từ mở rộng** (超纲词 ngoài đề cương, 专名 tên riêng) để tham khảo.
- Từ HSK 2.0 (2012) không có trong bảng từ của giáo trình được xếp ở mục **ngoài giáo trình**, chia nhóm 20 từ.
- Tiến độ của bản cũ tự chuyển sang, file sao lưu cũ vẫn nhập được.

## Sửa dữ liệu

`index.html` là app hoàn chỉnh trong một file, được tạo từ thư mục `nguon/`. Sửa dữ liệu xong chạy:

```
node nguon/build.js
```

| File | Nội dung |
|---|---|
| `hsk4.txt` + `ex4.txt`, `hsk5a/b/c.txt` | Từ HSK 4, HSK 5 (chữ, pinyin, nghĩa, câu ví dụ, dịch) |
| `bosung4.txt`, `bosung5.txt` | Từ có trong bảng từ giáo trình nhưng không có trong danh sách trên |
| `baihoc.txt` | Từ mới của từng bài (`4.01` = HSK 4 bài 1) |
| `morong.txt` | Từ mở rộng của từng bài (X = ngoài đề cương, P = tên riêng) |
| `tenbai.txt` | Tên bài |
| `hanviet.txt` | Âm Hán Việt của từng từ, sửa tay được |
| `template.html` | Giao diện và mã của app |

`tao-hanviet.js` sinh lại `hanviet.txt` tự động (xem hướng dẫn ở đầu file); chỉ cần khi thêm nhiều từ mới.

Nguồn: bảng từ giáo trình theo [joelypoley/hsk_standard_course_vocab](https://github.com/joelypoley/hsk_standard_course_vocab); âm Hán Việt từ [ph0ngp/hanviet-pinyin-wordlist](https://github.com/ph0ngp/hanviet-pinyin-wordlist) và [CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cc-cedict).
