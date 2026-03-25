# suika

테마 기반 Suika Game 기본 구조입니다.

## 실행

Node 방식으로 실행:

```powershell
npm install
npm run dev
```

이후 보통 `http://localhost:5173` 접속

배포용 빌드:

```powershell
npm run build
npm run preview
```

간단한 정적 서버로도 실행할 수 있습니다:

```powershell
python -m http.server 8000
```

이후 `http://localhost:8000` 접속

## 구조

- `index.html`: 게임 UI
- `src/main.js`: 게임 루프, 충돌, 병합, 테마 로더
- `src/styles.css`: 화면 스타일
- `themes/index.json`: 선택 가능한 테마 목록
- `themes/<theme-id>/metadata.json`: 단계별 물체 메타정보

## 테마 규칙

- 각 테마는 `levels` 배열을 가져야 합니다.
- `level` 값은 반드시 `1`부터 시작해야 합니다.
- 같은 단계 물체 2개가 충돌하면 다음 단계가 있을 때 병합됩니다.
- `dropPool` 로 처음 떨어질 수 있는 단계 범위를 조절할 수 있습니다.
- 각 단계에 `asset` 을 지정하면 테마 폴더 내부 이미지로 물체를 렌더링할 수 있습니다.
