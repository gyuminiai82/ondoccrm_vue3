vue3 사용

실무에 적용 중인 GitHub 레포지토리가 Private 상태라 전체 코드를 보여드리긴 어려워요. 대신 보안이 필요한 중요 정보들은 'XXXX'로 가린 뒤, 소스코드 공개합니다.

# javascript_ondoccrm_web_vue3

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```
### node.js 버전 확인필수 22버전 사용
### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

## 개발중

components/operationSchedule/Schedule.vue <- 대부분의 스케쥴 이벤트 및 아이템 삽입 소스

## 개발중 브라우저는 CORS접근 허용하도록 cmd/terminal창에서 아래 명령어로 실행해야 함

## 윈도우의 경우 실행해도 안되는 경우 cmd창을 관리자 모드로 실행

윈도우
"C:\Program Files\Google\Chrome\Application\chrome.exe" --disable-web-security --user-data-dir=%LOCALAPPDATA%\Google\chromeTemp -–allow-file-access-from-files
맥
open -n -a /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --args --user-data-dir="/tmp/chrome_dev_test" --disable-web-security
