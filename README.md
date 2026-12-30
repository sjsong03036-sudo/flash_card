# 토익스피킹 학습 카드

index.html에서 학습 메뉴를 엽니다. VS Code Live Server로 열면 data/*.json을 직접 읽습니다.

| 페이지 | 데이터 | 파트 |
| --- | --- | --- |
| card.html | data/card.json | 3 |
| card_part2.html | data/card_part2.json | 2 |
| note.html | data/note.json | 여러 파트 |

각 카드의 id는 파일 내 고유 번호입니다. 암기 기록을 유지하려면 기존 번호를 변경하거나 재사용하지 마세요. part는 파트 번호, category는 주제, ko와 en은 한국어와 영어 문장입니다.

파일을 더블클릭해 열면 브라우저의 로컬 파일 접근 제한 때문에 data/offline.js를 읽습니다. JSON을 수정한 뒤 이 방식으로도 변경 사항을 보려면 프로젝트 폴더에서 다음 명령을 실행하세요.

```sh
node tools/build-offline.js
```

암기 표시는 브라우저의 localStorage에 프로젝트 경로와 페이지별로 저장됩니다. 같은 기기와 브라우저에서 같은 주소로 다시 열면 유지됩니다. 현재 카드 위치와 필터는 저장하지 않습니다. 브라우저 데이터를 삭제하면 기록이 사라집니다. 정적 호스팅에는 HTML 파일과 css, js, data 폴더를 함께 올리면 됩니다.
