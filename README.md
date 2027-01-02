# TRPG 책장

TRPG 로그(코코포리아, Roll20, 그 밖의 HTML·TXT)를 모아 읽고, 비밀번호를 건 링크로 나누는 페이지입니다. https://harusal2.github.io/trpglogbookcase/
빌드 과정 없이 브라우저가 바로 읽는 ES 모듈입니다. Firebase 설정은 `config.js`, 보안 규칙은 `firestore.rules` 입니다.

- 로그인하지 않으면 로그는 그 브라우저의 IndexedDB(`log-shelf`)에만 저장됩니다. Google 로 로그인하면 계정(Firestore `users/{uid}`)에도 저장되어 다른 기기에서 보입니다. 본인만 읽을 수 있지만, 암호문이 아니므로 Firebase 콘솔을 볼 수 있는 사람(관리자)은 볼 수 있습니다.
- **실제 로그 파일을 이 저장소에 넣지 않습니다.**
- 공유 링크를 만들 때만, 브라우저에서 비밀번호로 잠근 암호문을 Firestore 에 올립니다(관리자 계정만).

## 구조

위에서 아래로만 부릅니다. 아래층은 위층을 모릅니다.

```
app.js         시작점. 주소 → 화면, 누른 것 → 할 일(CLICKS 표). 그리는 코드는 없음
files.js       HTML 내보내기, 백업·되돌리기
views/         화면 그리기
  library.js     책장(거르기·본문 찾기)        shelf-kit.js  디자인들이 같이 쓰는 책장 조각
  reader.js      읽는 화면 틀, 흘려 읽기         pager.js      쪽 넘기기
  lines.js       로그 한 줄 → HTML             progress.js   읽던 자리
  panels.js      옆 판(PANELS 표)              share.js      공유 판
  gate.js        공유받은 사람의 비밀번호 화면
dialogs/       창: add.js 넣기, edit.js 책 정보·표지, design.js 디자인, account.js 계정, fields.js 같이 쓰는 입력칸
designs/       디자인 하나에 파일 하나. index.js 가 목록
data/          state.js 지금 상태·보기 설정, storage.js IndexedDB, books.js 책 정보·표지·견본,
               sync.js 계정과 맞추기, pack.js 공유할 내용 추리기, cloud.js Firebase 창구
core/          화면을 모르는 바탕: parser.js 로그 읽기, zip.js 압축, crypt.js 잠그기, util.js
css/           base.css 공통, a·b·c.css 디자인별 (html 의 data-d 값으로 켜짐)
img/           1~42.jpg 기본 표지 사진(1~6은 코드로 만든 그림, 7~42는 아래 '사진 출처'), ph.jpg 고르는 창에 쓰는 작은 사진 모음(가로 7칸), lib-*·read-* 디자인 미리보기, og.jpg 링크 썸네일
```

**책 정보(meta)** `id title series no rule date memo tags[] src at count ex chans[] marks[] cover cv{l 짜임 p 잉크 ph 사진 o 1이면 사진을 원래 색으로} body chars[{n 원래 이름 a 표시 이름 c 색 r 역할(pc·me·nar) img h 숨김 cnt}] up 고친 때`, 이 기기에만 두는 표시 `dirty 안 올림 bn 서버에 있는 본문 조각 수`
**본문** `{ msgs: [{ t 탭 번호, k 종류, s 인물 번호, x 글, d 주사위[], a 수치 변화 }] }` 종류 `k` 는 `core/parser.js` 맨 위에 적혀 있습니다.

## 자주 고칠 일

- **안 읽히는 로그 모양**: `core/parser.js` 에 `ccfolia`·`roll20` 같은 함수를 하나 더 만들고 `parseLog` 에서 부릅니다. `Book.add(탭, 이름, 글, 색)` 만 부르면 제목·판정·내레이션 구분은 알아서 됩니다.
- **내레이션으로 볼 이름, 장 제목 규칙, 성공·실패 낱말**: `core/parser.js` 의 `NAR`, `Book.add`, `judge`.
- **디자인 추가**: `designs/d.js`(이름·책장·옆 칸) + `css/d.css` + `img/lib-d.jpg`·`img/read-d.jpg`, 그리고 `designs/index.js` 와 `index.html` 의 css 링크에 한 줄씩.
- **옆 판 추가**: `views/panels.js` 의 `PANELS` 에 한 칸, `index.html` 의 `#nav` 에 단추 하나.
- **단추 추가**: HTML 에 `data-이름` 을 달고 `app.js` 의 `CLICKS` 에 한 줄.
- **표지 짜임·잉크**: `data/books.js` 의 `LAYOUT`·`INK`. 번호로 저장되므로 순서를 바꾸지 말고 뒤에 더합니다.
- **다른 사람도 링크를 만들게 하기**: `firestore.rules` 의 `logshare` 와 `data/cloud.js` 의 `user().ok`. 무료 용량을 같이 쓰게 되는 점을 먼저 생각합니다.

저장된 책이 계속 열리도록 IndexedDB 이름, 책 정보의 칸 이름, 백업 파일의 `app: 'log-shelf'` 는 바꾸지 않습니다. 칸을 새로 만들면 `fixMeta` 가 기본값을 채웁니다.

## 계정

책은 늘 기기(IndexedDB)에 먼저 저장하고 `data/sync.js` 가 서버와 맞춥니다. 그래서 인터넷이 끊겨도 읽고 고칠 수 있습니다.

- 로그인한 책장은 `log-shelf-계정번호` 로 따로 둡니다. 로그인 전 책장(`log-shelf`)의 책은 물어보고 옮기며, 서버에 다 올라간 책만 원래 자리에서 지웁니다. 로그아웃하면 받아 둔 계정 책장을 기기에서 지웁니다.
- 받을 때는 지난번 뒤로 바뀐 책 정보만 받고, 본문은 펼칠 때 받습니다(무료 전송량을 아끼려고). 맞추는 때: 고치고 1.2초 뒤, 창을 다시 볼 때, 다시 연결될 때.
- 같은 책을 두 기기에서 고치면 나중에 고친 쪽(`up`)이 남습니다. 버린 책은 서버에 버렸다는 표시(`del`)만 남깁니다.
- 무료 요금제(Spark)는 모든 이용자가 저장 1GiB, 하루 쓰기 2만·읽기 5만 번을 같이 씁니다. 넘으면 돈이 나가지 않고 그날 저장이 멈추며, 고친 것은 기기에 남았다가 나중에 올라갑니다.

## 공유 링크

`#s-링크번호(20자)`. 내용은 `core/crypt.js` 가 PBKDF2(60만 번)와 AES-GCM 으로 잠급니다. 비밀번호는 어디에도 저장하지 않으므로 잊으면 새 링크를 만들어야 합니다.
링크를 가진 사람은 암호문을 내려받아 비밀번호를 계속 넣어 볼 수 있으니, 짧거나 뻔한 비밀번호는 피합니다.
`firestore.rules` 를 고치면 Firebase 콘솔에 다시 게시해야 합니다.

## 시험과 배포

```
python3 tests/check.py    # 로그 읽기, 세 디자인, 쪽 넘기기, 계정, 공유, 내보내기, 백업
npm run lint
```

main 에 올리면 `.github/workflows/pages.yml` 이 배포합니다. 파일 버전(`?v=`)은 `tools/stamp.mjs` 가 붙이므로 손댈 것이 없습니다.

## 사진 출처

7~42.jpg는 Unsplash가 모든 사진을 CC0(저작권 포기)로 공개하던 때의 사진을 모은 [cslr/cc0pictures](https://github.com/cslr/cc0pictures)에서 골라 잘라 쓴 것이다. 당시 라이선스 전문도 그 저장소에 있다.

- 7.jpg 안개 낀 산: `photo-1465326117523-6450112b60b2`
- 8.jpg 숲길: `photo-1476231682828-37e571bc172f`
- 9.jpg 눈 속 오두막: `photo-1447877085163-3cce903855cd`
- 10.jpg 눈밭의 나무: `photo-1460388052839-a52677720738`
- 11.jpg 마른 숲: `photo-1442473483905-95eb436675f1`
- 12.jpg 빛 드는 협곡: `photo-1463412855783-af97e375664b`
- 13.jpg 밤바다: `photo-1461352195749-fdba50b79c74`
- 14.jpg 분홍 구름: `photo-1454540723233-f0b9ff08b132`
- 15.jpg 은하수: `photo-1445905595283-21f8ae8a33d2`
- 16.jpg 오로라: `photo-1466939721550-ad3ef4b9eeec`
- 17.jpg 번개: `photo-1477268992290-21580a760653`
- 18.jpg 모닥불: `photo-1468245856972-a0333f3f8293`
- 19.jpg 밤의 도시: `photo-1474679294639-dc85e32f2ef0`
- 20.jpg 불 켜진 창: `photo-1453230806017-56d81464b6c5`
- 21.jpg 안개 낀 도시: `photo-1470217957101-da7150b9b681`
- 22.jpg 가로등: `photo-1477118193763-55fdb9b3c592`
- 23.jpg 낡은 아파트: `photo-1461409971633-aa0e46732112`
- 24.jpg 해 질 녘 기차역: `photo-1434871619871-1f315a50efba`
- 25.jpg 지하철 계단: `photo-1477075566660-2cdda96f2a6c`
- 26.jpg 텅 빈 역: `photo-1453282716202-de94e528067c`
- 27.jpg 성당 천장: `photo-1471624257787-362e0c864ab2`
- 28.jpg 샹들리에: `photo-1476886188504-fd741bfc8e8a`
- 29.jpg 촛불: `photo-1476900164809-ff19b8ae5968`
- 30.jpg 오래된 도서관: `photo-1470764074407-a4e9f30ed26f`
- 31.jpg 펼친 책: `photo-1457369804613-52c61a468e7d`
- 32.jpg 편지: `photo-1473186505569-9c61870c11f9`
- 33.jpg 지도: `photo-1473163928189-364b2c4e1135`
- 34.jpg 빈 객석: `photo-1468259275383-c4f1b88d5772`
- 35.jpg 터널의 불꽃: `photo-1477159742222-2ef42e12494f`
- 36.jpg 흰 장미: `photo-1465628976988-fe43bda15798`
- 37.jpg 양귀비: `photo-1477093640418-ce9ca6cb4c9f`
- 38.jpg 벚꽃: `photo-1462524500090-89443873e2b4`
- 39.jpg 튤립: `photo-1468852747768-9d51ceb4422d`
- 40.jpg 해파리: `photo-1440227537815-f4476b789291`
- 41.jpg 고양이: `photo-1478098711619-5ab0b478d6e6`
- 42.jpg 여우: `photo-1478250205167-6965d29e47c5`
