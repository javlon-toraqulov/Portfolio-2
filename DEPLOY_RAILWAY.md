# Railway Deploy (PremiumPortfolio)

## 1) Kerakli fayllar
Loyihada Railway uchun quyidagilar tayyor:
- `package.json` (`start` script bor)
- `server.js` (Express server)
- Frontend form -> `POST /api/contact`

## 2) Railway'da deploy qilish
1. Railway'da **New Project** oching.
2. GitHub repo'ni ulang (shu papka joylashgan repo).
3. Deploy boshlang.

## 3) Environment Variables
Service ichida quyidagilarni qo'shing:
- `TG_BOT_TOKEN` = Telegram bot token
- `TG_CHAT_ID` = xabar boradigan chat ID

## 4) Start Command
Agar Railway avtomatik topmasa, qo'lda bering:
- `npm start`

## 5) Tekshiruv
- Domen oching.
- Kontakt formdan xabar yuboring.
- Telegram'da xabar kelishini tekshiring.

## 6) Muhim
Eski bot token frontend'dan olib tashlangan. Endi token faqat server env'da saqlanadi.
