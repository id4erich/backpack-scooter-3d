# 킥보드가 되는 백팩: 3D 작동 원리

백팩 바닥의 바퀴 모듈 하나가 **백팩 · 킥보드 · 캐리어** 세 모드를 오가는 컨셉을 보여 주는 인터랙티브 3D 도면입니다.

**페이지 열기**: https://id4erich.github.io/backpack-scooter-3d/ · 카드형: https://id4erich.github.io/backpack-scooter-3d/?layout=figure

**시연 영상**: https://id4erich.github.io/backpack-scooter-3d/demo.html (52초, 1920×1080 60fps, 소리 없음. 파일은 `media/backpack-scooter-demo.mp4`)

- 1:1 기어 한 쌍이 발판과 바퀴를 반대 방향으로 함께 접고 폅니다.
- 클러치로 기어를 떼어 내면 바퀴는 선 채로 발판만 접을 수 있습니다 (캐리어 모드).
- 바퀴는 잠금핀으로 고정되는 회전 마운트에서 90° 돌아갑니다.

재생·정지, 단계 넘기기, 차트 드래그, 카메라 회전을 할 수 있습니다. `?layout=figure`를 붙이면 모델만 있는 카드형으로 볼 수 있습니다.

치수(1 단위 = 10 cm), 잠금핀, 클러치, 핸들은 컨셉 가정입니다.

## 로컬에서 보기
```bash
python3 -m http.server 8000
```
http://localhost:8000/ 을 엽니다.

three.js는 `vendor/three/`에 포함되어 있습니다 (MIT, `vendor/three/LICENSE`).
