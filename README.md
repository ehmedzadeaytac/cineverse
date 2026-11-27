# CineVerse

Film kəşfiyyatı və izləmə siyahısı tətbiqi (React Native + Expo Router + TypeScript).

## Funksiyalar
- Splash, Onboarding, Login / Register (sessiya SecureStore-da, qorunan route-lar)
- Home: Trending carousel, Popular, Top Rated, pagination, pull-to-refresh, offline keş
- Search: canlı axtarış (debounce), janr və reytinq filtri, son axtarışlar
- Movie Details: poster, aktyorlar, təsvir, IMDb reytinqi, trailer
- Watchlist (status ilə), Watched, Reviews (1-5 ulduz, yaz / redaktə / sil)
- Profile: şəkil seçmə (Image Picker), statistika (izlənilən sayı, ən çox janr, orta qiymət)
- Settings: Dark/Light, dil (az / en / ru), gündəlik xatırlatma bildirişi
- Landscape dəstəyi, Loading / Error / Empty / Retry halları

## Texnologiyalar
- Expo Router (Stack > Drawer > Tabs), TypeScript
- TMDB API (filmlər), json-server (users, watchlist, watched, reviews)
- Yaddaş: SecureStore (sessiya), AsyncStorage (tema, dil, onboarding, keş, son axtarışlar), SQLite (son baxılanlar)
- expo-image-picker, expo-notifications

## İşə salmaq
```bash
npm install
```
Kökdə `.env` faylı yarat:
```
EXPO_PUBLIC_TMDB_TOKEN=<TMDB Read Access Token>
EXPO_PUBLIC_API_URL=http://<KOMPÜTERİN_IP>:3000
```
İki terminal aç:
```bash
npm run server        # json-server (port 3000)
npx expo start -c     # tətbiq
```
Demo hesab: `demo@cineverse.com` / `123456`
