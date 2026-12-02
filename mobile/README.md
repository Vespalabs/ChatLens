# ChatLens iOS preparation
This isolated branch prepares the existing V48 assets for Capacitor 8. It is not a signed or tested app.
Proposed bundle ID: com.evergrowglobal.chatlens (confirm company authorization and availability before registering).
On a macOS build host with Node 22+ and Xcode 26+:
```sh
cd mobile
npm install
npm run ios:add
npm run ios:sync
npx cap open ios
```
Before TestFlight: validate WKWebView origin/CORS and Supabase authentication, native document import, native PDF share, safe areas, local encryption and account deletion. Remove external donation/payment links from iOS build until Apple payment compliance is verified; implement StoreKit credits and receipt validation before paid launch. Configure privacy manifest, icons, signing and App Store Connect. Do not submit this scaffold.
