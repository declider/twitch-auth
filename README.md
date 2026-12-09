Простая страница чтобы быстро получать access token для Twitch.  
Скоупы синхронизируются с [документацией Twitch](https://dev.twitch.tv/docs/authentication/scopes) автоматически раз в месяц (GitHub Actions, workflow `Update Twitch scopes`). Если формат документации изменится, workflow создаст issue и не тронет `index.html`.  
Стили в `style.css`, внешних CSS-зависимостей нет.
