# 매쓰프로(MathPro) 강남송파지사 — 공식 독립 홈페이지

- **정식 도메인**: https://mathprojisa.github.io/
- **임시 미리보기**: https://powereduc-kr.github.io/mathpro-preview/ (noindex, nofollow)
- **정체성**: 매쓰프로(MathPro) 강남송파지사 · 관할 강남구 · 서초구 · 송파구 · 강동구 · 파워교육컨설팅 김미경 대표
- **관할 지역**: 강남구 · 서초구 · 송파구 · 강동구
- **연락처**: Direct 02-883-0153 · Mobile 010-6325-2769 · Fax 0504-273-2769 · E-mail powereduc@daum.net
- **온라인 상담 채널**: 네이버 톡톡 https://talk.naver.com/ct/w5urqp · 카카오톡 1:1 오픈채팅 https://open.kakao.com/o/sONtlq2i
- **사무실 주소**
  - **압구정점**: 서울특별시 강남구 압구정로18길 5, 3층 (우편번호 06031) · 네이버 지도 https://map.naver.com/p/entry/place/1514293863
  - **용산점**: 서울특별시 용산구 원효로77길 10 (원효로1가 27-11, 지하1층 B01호) · 네이버 지도 https://map.naver.com/p/entry/place/1189766154

## 파일 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 메인 홈 (히어로 · CM송 플레이어 · 🎄 2026 연말특가 인스타 영상·안내 · 공신력 스트립 · 4대 핵심 학습 시스템 · 12월 LIVE 설명회 · 도입 후기 · 1:1 도입 지원 · FAQ · 연락처 CTA · 푸터 · 모바일 하단바 · PC 문자 모달) |
| `styles.css` | 코발트/딥네이비 + 스카이 + 골드 테마, PC·모바일 반응형(320px까지) |
| `script.js` | 헤더 스크롤/모바일 메뉴, 스크롤 리빌, 12월 설명회 일정 상태(KST), FAQ 아코디언, `sms:` 원클릭 상담 + PC 1클릭 복사 모달, CM송 플레이어(첫 터치 자동 시작·진행 바·음소거·가사 토글) |
| `404.html` | GitHub Pages 404 페이지 (`noindex, follow`) |
| `robots.txt` | `https://mathprojisa.github.io/sitemap.xml` 안내 |
| `sitemap.xml` | 정식 도메인 기준 사이트맵 |
| `assets/` | favicon.svg, icon-192/512.png, icon-512-maskable.png, apple-touch-icon.png, og-image.png (1200×630), mathpro-cm-song.mp3 (매쓰프로 브랜드 공식 CM송, 1:17), mathpro-yearend-gangnam.mp4 · mathpro-yearend-seobujungbu.mp4 (인스타그램 게시 연말특가 30초 CM송 영상, 1080×1200), mathpro-yearend-*-poster.jpg (영상 포스터) |
| `_check/` | 자산 생성 스크립트(`make_assets.py`), 미리보기 빌드(`build_preview.py`), Playwright QA(`qa_playwright.py`) — 배포 대상에서 제외 |

## SEO (정식 도메인 `https://mathprojisa.github.io/` 기준)

- `<title>`: `매쓰프로 강남송파지사 | 강남·서초·송파·강동 수학문제은행`
- canonical / `og:url` / `og:image` / Twitter 카드: 모두 `https://mathprojisa.github.io/` 기준
- JSON-LD `@graph`: `EducationalOrganization`, `LocalBusiness`, `WebSite`, `Service`, `FAQPage`
- `robots.txt` · `sitemap.xml` 포함

## 정식 배포 방법 (조직·저장소 생성은 사용자/메인 에이전트가 진행)

GitHub 앱은 저장소 생성·Pages 설정 권한이 없으므로, 사용자가 GitHub에서
**조직 `mathprojisa`** 와 **저장소 `mathprojisa.github.io`**(Public)를 만들고
Settings → Pages → Source `Deploy from a branch` / `main` / `/(root)` 로 설정한 뒤,
아래처럼 이 폴더를 그 저장소로 푸시합니다.

```bash
cd work/mathpro-gangnam-site
git init -b main
git add index.html styles.css script.js 404.html robots.txt sitemap.xml README.md assets
git commit -m "Launch MathPro Gangnam jisa official site (mathprojisa.github.io)"
git remote add origin https://github.com/mathprojisa/mathprojisa.github.io.git
git push -u origin main
```

배포 후 Google Search Console(주소 접두어 `https://mathprojisa.github.io/`)에서 소유권 확인·`sitemap.xml` 제출을 하면 됩니다.

## 임시 미리보기 재생성

```bash
python3 _check/build_preview.py
cd ../powereduc-kr.github.io
git add mathpro-preview/ && git commit -m "Update temporary MathPro Gangnam preview (/mathpro-preview/)" && git push
```

`build_preview.py`는 `_check/`·`robots.txt`·`sitemap.xml`·`README.md`를 제외한 파일을 `work/powereduc-kr.github.io/mathpro-preview/`에 복사하며,
`index.html`의 robots 메타를 `noindex, nofollow`로 바꾸고 `404.html`에도 `noindex, nofollow`를 넣습니다. 모든 자산·내부 링크는 상대 경로입니다.

## 타 프로그램 표기 제거 · 파워교육컨설팅 공식 홈페이지 링크 (2026-12-20)

- FAQ(JSON-LD·본문)에서 다른 프로그램 이름을 모두 제거하고 `파워교육컨설팅 공식 홈페이지(powereduc-kr.github.io)` 안내만 남김.
- 1:1 도입 지원 지사 안내 카드(`.director`) 아래에 컴팩트 링크 바 `.pec-linkbar` 추가 — `파워교육컨설팅 공식 홈페이지 · https://powereduc-kr.github.io/ ↗` (`https://powereduc-kr.github.io/`, 새 창).
- 푸터 링크 문구 `파워교육컨설팅` → `파워교육컨설팅 공식 홈페이지`.
- 캐시 버스팅 `?v=20261220f`(`index.html`·`404.html`).
- 검수: 공용 QA 스크립트 `qa_pec_link.py --site mathpro` → `_check/pec_link_report_mathpro_{local,preview,live}.json` (PC 1440·모바일 390/360/320: 타 프로그램명 0건, 콘솔 오류 0, 가로 스크롤 없음, 링크 클릭 가능·뷰포트 내 배치).

## 사실 근거 (mathpro.co.kr 공식)

- 공식 지표: 함께한 선생님 42,000+, 함께한 학생 680,000+, 문항 DB 750,000+(75만+), 가입 유지율 98.2% — `mathpro.co.kr` 메인 카운터
- 문제은행 시스템 특허 등록(업계 유일), KTC 전국수학경시대회 특허 등록, EBSMath 문항 공급, 정통부 인가 기업부설연구소, 대한민국 고객만족 브랜드대상 4년 연속(2023~2026), 한국소비자평가 1위(2026) — `mathpro.co.kr` 메인
- 4대 핵심 시스템 — `mathpro.co.kr/sub/ai_customize.html`, `grade_up.html`, `introduce.html`
- 12월 LIVE 설명회 일정·혜택·유의사항 — `mathpro.co.kr/sub/e_info.asp`
- 원장님 후기 5건 — `mathpro.co.kr` 메인 공개 후기 그대로 인용
