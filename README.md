# 프롬프트 인포그래픽

용도와 화풍을 고르면 노트북LM, ChatGPT, 나노바나나, 미드저니에 붙여 넣을 인포그래픽 프롬프트를 만들어 주는 웹앱(PWA)입니다.

- 앱 파일은 `docs/` 에 있고 빌드 과정이 없습니다. GitHub Pages는 `main` 브랜치의 `/docs` 를 씁니다.
- 프롬프트는 기기에 먼저 저장되고, 구글 드라이브를 연결하면 기기끼리 맞춰집니다. 이 저장소에는 앱 코드만 있습니다.
- 앱 파일을 고치면 `docs/sw.js` 의 `VERSION` 과 `docs/js/app.js` 의 `VERSION` 을 함께 올립니다.

## 고칠 곳

| 파일 | 내용 |
|---|---|
| `docs/js/uses.js` | 용도 (한 줄에 하나) |
| `docs/js/looks.js`, `looks-more.js`, `detail.js` | 화풍의 색, 글꼴, 설명 |
| `docs/js/en.js` | 영어 버전의 주제, 칸 이름, 설명 |
| `docs/js/en-names.js` | 영어 버전에서 한글 옆에 함께 보이는 이름, 설명, 메뉴 |
| `docs/js/sketch.js`, `grounds.js` | 미리보기 그림 |
| `docs/js/prompt.js` | 완성되는 프롬프트의 문장 |
| `docs/js/merge.js`, `sync.js` | 기기끼리 합치기, 드라이브 연결 |

## 시험

```
npm test
python3 -m http.server 8123 -d docs   # 다른 창에서
node test/e2e.mjs                      # playwright-core 필요
```

글꼴은 모두 SIL Open Font License입니다 (`docs/fonts/LICENSES.txt`).
