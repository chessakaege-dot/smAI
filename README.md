# şmAI - Yapay Zeka Asistanı

Gemini API kullanan modern, responsive bir yapay zeka sohbet uygulaması.

## Özellikler

- 🤖 Gemini AI ile güçlü doğal dil işleme
- 💬 Gerçek zamanlı streaming yanıtlar
- 📱 Mobil ve masaüstü uyumlu tasarım
- 🎨 Mavi ve yeşil renk teması
- 💾 Konuşma geçmişi
- 🐙 GitHub entegrasyonu

## Teknoloji Yığını

- **Frontend**: React + Vite + TailwindCSS
- **Backend**: Express.js + TypeScript
- **Veritabanı**: PostgreSQL + Drizzle ORM
- **AI**: Google Gemini API
- **Paket Yöneticisi**: pnpm

## Kurulum

```bash
pnpm install
pnpm --filter @workspace/db run push
pnpm --filter @workspace/api-server run dev
pnpm --filter @workspace/shmai run dev
```
