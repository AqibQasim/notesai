# 🎤 Voice-to-Text Feature - Setup Guide

## ✅ Feature Added!

The voice recording feature has been successfully added to your app! However, **it will NOT work with Expo Go** because it requires native modules.

## 🚨 IMPORTANT: You Need to Build a Development Build

Voice recognition requires native code that isn't included in Expo Go. You have two options:

---

## Option 1: Build with EAS (Easiest - Recommended)

### Step 1: Install EAS CLI
```bash
npm install -g eas-cli
```

### Step 2: Login to Expo
```bash
eas login
```

### Step 3: Configure EAS
```bash
cd notesai
eas build:configure
```

### Step 4: Build for Your Android Device
```bash
eas build --profile development --platform android
```

This will:
- Build your app in the cloud with all native modules
- Generate an APK file
- Send you a link to download and install on your phone

**Time:** 10-15 minutes for first build

### Step 5: Install on Your Phone
- Download the APK from the link EAS provides
- Install it on your Android device
- Run `npx expo start --dev-client` to connect

---

## Option 2: Build Locally (Faster, More Control)

### Step 1: Generate Native Code
```bash
cd notesai
npx expo prebuild
```

### Step 2: Build and Install on Connected Device
Make sure your Android device is connected via USB, then:

```bash
npx expo run:android
```

This will:
- Build the app locally
- Install directly on your connected device
- Start the dev server

**Time:** 5-10 minutes for first build

---

## 🎤 How to Use Voice Feature

Once you have the development build installed:

### 1. **Create or Edit a Note**
- Tap the + button in header
- Or tap any existing note

### 2. **Record Title**
- Tap the small microphone icon next to the title field
- Speak your title
- Tap "Stop" when done

### 3. **Record Content**
- Tap the larger microphone icon next to the content field
- Speak your note
- Tap "Stop" when done

### 4. **Features**
- ✅ Real-time transcription
- ✅ Automatic punctuation
- ✅ Visual recording indicator with pulsing red dot
- ✅ Separate recording for title and content
- ✅ Can't edit while recording (safety feature)

---

## 📝 Quick Start (Recommended)

If you want to test quickly on your physical device:

```bash
# 1. Stop current Expo Go server (Ctrl+C)

# 2. Generate native code
cd notesai
npx expo prebuild

# 3. Connect your Android phone via USB

# 4. Build and install
npx expo run:android
```

Wait 5-10 minutes, and the app will install on your phone with voice features working!

---

## ⚠️ Why Doesn't This Work with Expo Go?

Expo Go is a pre-built app that includes common React Native modules. Custom native modules like `expo-speech-recognition` require building your own version of the app.

Think of it like:
- **Expo Go** = Pre-furnished apartment (move in ready, but limited)
- **Development Build** = Your own house (takes time to build, but you can add anything)

---

## 🔄 Future Development

After the initial build, you can develop normally:

```bash
npx expo start --dev-client
```

Your app will hot-reload like usual! You only need to rebuild when:
- Adding new native modules
- Changing native configuration
- Updating native dependencies

---

## 🆘 Troubleshooting

### Build fails?
```bash
# Clear cache and try again
npx expo prebuild --clean
npx expo run:android
```

### Can't find device?
```bash
# Check device connection
adb devices

# Should show your device listed
```

### App crashes on speech?
- Make sure you granted microphone permission
- Check: Settings → Apps → Your App → Permissions → Microphone

---

## 🎉 Ready to Build?

Choose your preferred method above and in 10-15 minutes you'll have voice-to-text working on your phone!

Need help? The build output will guide you through any issues.


