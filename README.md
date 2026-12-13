# 하나금융연구소 커피 주문

[주문하기](https://hanaif2027.github.io/coffee-order/) · [QR 표시](https://hanaif2027.github.io/coffee-order/?qr=1) · [QR 이미지](https://hanaif2027.github.io/coffee-order/coffee-qr.png)

폴 바셋 청라HQ점에서 주문할 음료를 한 잔씩 선택하는 단체 주문 페이지입니다.

- 로그인 없이 음료와 옵션을 고르고 주문자 이름으로 제출할 수 있습니다.
- 같은 브라우저에서 본인이 제출한 주문을 확인하고, 담당자가 확인하기 전까지 취소할 수 있습니다.
- 주문 확인자는 확인자 비밀번호로 로그인합니다. 관리자 페이지에는 소유자 계정으로 로그인해야 합니다.
- 매장 주문과 결제는 담당자가 별도로 진행합니다.

## 배포

정적 웹 앱은 GitHub Pages에서 실행됩니다. 주문 저장과 권한 관리는 별도 서버에서 처리합니다. 이 저장소에는 주문 내역이나 서버의 인증 정보가 없습니다.

`npm ci` 후 `npm run build`를 실행하면 배포용 파일이 생성됩니다. Pages의 배포 경로는 gh-pages 브랜치의 루트입니다.

[폴 바셋](https://www.baristapaulbassett.co.kr/) 메뉴와 상품 이미지를 참고했습니다. 서체는 하나금융그룹 하나서체입니다.
