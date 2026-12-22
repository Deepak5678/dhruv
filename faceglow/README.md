# faceglow — Easy Beginner Guide for Android Studio & Google Play

This is a brand-new, clean Android Studio project named **faceglow** (`com.faceglow.app`).

## Step 1: Unzip into a Simple Folder
1. Right-click `faceglow-android-studio.zip` → **Extract All...**
2. Extract it to **`C:\faceglow\`** (avoid Desktop, Documents, OneDrive, or Program Files to prevent *Access is denied*).

## Step 2: Create Your Google Play Upload Key (1 Click)
- **Windows:** Open `C:\faceglow\` and double-click **`create-upload-key.bat`**.
  - Enter a password (6+ characters) and write it down somewhere safe.
  - This creates a clean, valid PKCS12 key at `C:\faceglow_keys\faceglow-upload.jks` and links it automatically via `keystore.properties` (this prevents both `toDerInputStream rejects tag type 74` and `Access is denied`).
- **Mac / Linux:** Run `chmod +x create-upload-key.sh && ./create-upload-key.sh`.

## Step 3: Open in Android Studio
1. Open **Android Studio** (Ladybug 2024.2 or newer).
2. Click **Open** → select **`C:\faceglow\`** (the folder that contains `settings.gradle.kts` and `app/`).
3. Wait for the bottom bar to finish **Gradle Sync** (needs internet once to download libraries).
4. If Android Studio asks about JDK version: go to **File → Settings → Build, Execution, Deployment → Build Tools → Gradle → Gradle JDK** and choose **jbr-17 (JDK 17)**.

## Step 4: Test the App (Optional)
- In the top bar, make sure **`app`** is selected (if not, click the dropdown → **Edit Configurations...** → set **Module** to `faceglow.app` → **OK**).
- Click the green **Run (▶)** button to run **faceglow** on your phone or emulator.

## Step 5: Build the Signed Bundle (`.aab`) for Google Play Store
1. On the right edge of Android Studio, click the **Gradle** tab.
2. Expand **`faceglow` → `app` → `Tasks` → `build`**.
3. Double-click **`bundleRelease`**.
4. Wait 1–3 minutes until you see **BUILD SUCCESSFUL**.
5. Your signed Google Play Store file is ready here:
   `C:\faceglow\app\build\outputs\bundle\release\app-release.aab`

## Step 6: Upload to Google Play Console
1. Sign in at [Google Play Console](https://play.google.com/console).
2. Click **Create app**, name it **faceglow**.
3. Go to **Release → Production (or Internal testing) → Create new release**.
4. Upload **`app-release.aab`**, fill in your store listing, screenshots, and privacy policy, then submit for review!

*(Backup note: Save `C:\faceglow_keys\faceglow-upload.jks` and your password safely—you need the same key for future app updates on Google Play.)*
