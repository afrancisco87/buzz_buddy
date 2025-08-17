# Buzz Buddy iPhone App Setup Guide

## 🎯 **Two Options to Create iPhone App**

### **Option 1: Expo (Recommended - Easier)**

Expo is a platform that makes React Native development much easier, especially for beginners.

#### **Prerequisites:**
- Node.js installed (download from nodejs.org)
- iPhone with Expo Go app (download from App Store)

#### **Steps:**

1. **Install Expo CLI:**
   ```bash
   npm install -g expo-cli
   ```

2. **Create New Project:**
   ```bash
   expo init BuzzBuddyApp
   cd BuzzBuddyApp
   ```

3. **Install Chart Dependencies:**
   ```bash
   expo install react-native-chart-kit react-native-svg
   ```

4. **Replace App.js:**
   - Copy the content from `BuzzBuddyApp.js` and paste it into `App.js`

5. **Run the App:**
   ```bash
   expo start
   ```

6. **Test on iPhone:**
   - A QR code will appear in your terminal/browser
   - Open Expo Go app on your iPhone
   - Scan the QR code
   - The app will load on your phone!

#### **To Publish to App Store:**
```bash
expo build:ios
```
(Requires Apple Developer Account - $99/year)

---

### **Option 2: React Native CLI (More Advanced)**

This gives you more control but requires more setup.

#### **Prerequisites:**
- Node.js, Watchman, Xcode, CocoaPods
- Mac computer (required for iOS development)
- Apple Developer Account (for device testing/App Store)

#### **Steps:**

1. **Install React Native CLI:**
   ```bash
   npm install -g react-native-cli
   ```

2. **Create Project:**
   ```bash
   npx react-native init BuzzBuddyApp
   cd BuzzBuddyApp
   ```

3. **Install Dependencies:**
   ```bash
   npm install react-native-chart-kit react-native-svg
   cd ios && pod install && cd ..
   ```

4. **Replace App.js:**
   - Copy content from `BuzzBuddyApp.js` to `App.js`

5. **Run on Simulator:**
   ```bash
   npx react-native run-ios
   ```

6. **Run on Device:**
   - Open `ios/BuzzBuddyApp.xcworkspace` in Xcode
   - Connect iPhone via USB
   - Select your device and click Run

---

## 🛠 **Current Features in iPhone App**

### **✅ Implemented:**
- Personal info input (gender, weight)
- Add drinks with default values
- Real-time BAC calculation
- Time to 0.08 limit prediction
- Drink log with delete functionality
- BAC over time chart
- Ride sharing buttons (Uber/Lyft)
- Safety messaging

### **📱 Mobile-Optimized:**
- Touch-friendly buttons
- Native iOS styling
- Smooth scrolling
- Proper keyboard handling
- App linking for ride services

---

## 🚀 **Quick Start (Expo Recommended)**

If you want to try it right now:

```bash
# Install Expo CLI
npm install -g expo-cli

# Create project
expo init BuzzBuddyApp

# Navigate to project
cd BuzzBuddyApp

# Install chart library
expo install react-native-chart-kit react-native-svg

# Replace App.js with our code
# (copy content from BuzzBuddyApp.js)

# Start development server
expo start

# Scan QR code with Expo Go app on iPhone
```

---

## 📝 **Next Steps for Production App**

1. **Enhanced Features:**
   - Data persistence (AsyncStorage)
   - Push notifications for safety reminders
   - Location-based ride service integration
   - More detailed drink customization

2. **App Store Submission:**
   - Create App Store Connect account
   - Design app icons and screenshots
   - Write app description and metadata
   - Submit for review

3. **Monetization Options:**
   - Premium features
   - Ride service partnerships
   - Restaurant/bar partnerships

---

## 🆘 **Troubleshooting**

### **Common Issues:**

1. **"Command not found" errors:**
   - Make sure Node.js is installed
   - Restart terminal after installing tools

2. **iOS Simulator not opening:**
   - Install Xcode from Mac App Store
   - Open Xcode and accept licenses

3. **Charts not displaying:**
   - Make sure react-native-svg is properly installed
   - For React Native CLI, run `cd ios && pod install`

4. **App not loading on phone:**
   - Ensure phone and computer are on same WiFi
   - Try restarting Expo development server

---

## 💡 **Why This Approach?**

- **Fast Development:** React Native lets you build iOS and Android from one codebase
- **Native Performance:** Compiles to native iOS code
- **Easy Testing:** Expo Go lets you test instantly on real device
- **Cost Effective:** Use existing web development skills
- **Maintainable:** Share business logic between web and mobile versions

The iPhone app will have the same core functionality as the web version but optimized for mobile use with native iOS design patterns!
