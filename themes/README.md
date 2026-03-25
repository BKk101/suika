# Theme 구조

`themes/index.json` 에 노출할 테마 목록을 등록합니다.

각 테마 폴더에는 `metadata.json` 파일이 있어야 하며, `levels` 배열은 반드시 `level: 1` 부터 연속된 숫자로 정의해야 합니다.

지원 필드:

- `id`: 테마 식별자
- `name`: 화면 표시 이름
- `description`: 설명
- `dropPool`: 드롭 후보 단계 배열
- `levels`: 단계별 물체 정의 배열
- `levels[].level`: 1부터 시작하는 단계 번호
- `levels[].name`: 물체 이름
- `levels[].radius`: 충돌 반지름
- `levels[].shape`: `circle`, `square`, `roundedSquare`, `diamond`
- `levels[].fill`: 채우기 색상
- `levels[].stroke`: 외곽선 색상
- `levels[].label`: 내부 문자 또는 심볼
- `levels[].labelColor`: 라벨 색상
- `levels[].asset`: 테마 폴더 기준 이미지 경로. 지정하면 도형 대신 이미지를 사용

새 테마를 추가하려면:

1. `themes/<theme-id>/metadata.json` 생성
2. `themes/index.json` 에 항목 추가
3. 브라우저에서 새로고침
