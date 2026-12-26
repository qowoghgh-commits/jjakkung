# 우리 반 짝꿍 자리

한 번도 앉아 보지 않은 친구끼리 짝을 뽑고, 원하는 책상에 놓고, 오븐을 열며 발표하는 교실 자리 프로그램입니다.

사이트: https://qowoghgh-commits.github.io/jjakkung/

## 파일
- `index.html` 화면과 짝 뽑기
- `cloud.js` 구글 로그인, Firestore 저장, 인쇄
- `config.js` Firebase 프로젝트 설정
- `firebase-*-compat.js` Firebase SDK 12.0.0

## 저장 위치와 보안 규칙
Firebase 프로젝트 `class-board-test`의 `jjakkung/{사용자 ID}` 아래에 저장합니다.
이 프로젝트의 Firestore 규칙은 다른 앱과 함께 씁니다. 다른 앱에서 규칙을 다시 배포할 때 아래 규칙이 빠지면 저장이 안 되니 꼭 함께 넣어 주세요.

```
match /jjakkung/{uid}/{document=**} {
  allow read, write: if request.auth != null && request.auth.uid == uid
    && request.auth.token.firebase.sign_in_provider == 'google.com';
}
```

학생 이름이 든 백업 파일(.json)은 이 저장소에 올리지 마세요.
