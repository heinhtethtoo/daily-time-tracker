# 🚀 How to Test - Quick Start

## Step 1: Open Browser

Browser ကိုဖွင့်ပြီး ဒီ URL သွားပါ:

```
http://localhost:3002/test
```

---

## Step 2: Test Each Feature

### 🎵 Audio (ဘယ်ဘက် အပေါ်)

**Test လုပ်ပုံ:**
1. "Play 432Hz (Healing)" button ကို နှိပ်ပါ
2. သံကြားရမယ် (ချောချောမွေ့မွေ့ sine wave)
3. အခြား button တွေလည်း စမ်းကြည့်ပါ

**ဘာကြည့်ရမလဲ:**
- ✅ သံကြားရမယ်
- ✅ ချောချောမွေ့မွေ့ (click sound မရှိဘူး)
- ✅ Phone ဆို တုန်ရမယ် (vibrate)

---

### ⏰ Time Format (ညာဘက် အပေါ်)

**Test လုပ်ပုံ:**
1. ကြည့်ပါ - အချိန် format တွေ ပြောင်းပြီး ပြနေမယ်
2. "Add 1 Minute" နှိပ်လိုက် - အားလုံး update ဖြစ်သွားမယ်

**ဘာကြည့်ရမလဲ:**
- ✅ "01:01:05" ပုံစံ
- ✅ "1h 1m" ပုံစံ
- ✅ နေ့ရက် မှန်နေမယ်

---

### 🔒 Wake Lock (ဘယ်ဘက် အောက်)

**Test လုပ်ပုံ:**
1. "Request Wake Lock" နှိပ်ပါ
2. Status က "🔒 Active" ပြောင်းသွားမယ်
3. Screen က အိပ်မသွားတော့ဘူး (Pomodoro အတွက် ကောင်းတယ်)

**Note:** Firefox/Safari မှာ မရနိုင်ဘူး (Chrome/Edge မှာသုံးပါ)

---

### 👀 Idle Detection (ညာဘက် အောက်)

**Test လုပ်ပုံ:**
1. Mouse ကို **1 မိနစ်လုံးလုံး မလှုပ်ပါနဲ့**
2. "Idle Time" က 0 → 1 min ပြောင်းသွားမယ်
3. Dialog box ပေါ်လာမယ် "Are you still there?"

**ဘာအတွက်လဲ:**
Timer ဖွင့်ထားပြီး မလုပ်ခဲ့ရင် သတိပေးတာ

---

### 💬 Dialogs (အောက်ဆုံး)

**Test လုပ်ပုံ:**

#### Break Selection:
1. ပထမ button နှိပ်ပါ
2. Dialog ပေါ်လာမယ် - break ကို ရွေးပါ (5/15/30 min)

#### Idle Dialog:
1. ဒုတိယ button နှိပ်ပါ
2. Idle alert dialog ပေါ်လာမယ်

#### Completion Dialog:
1. တတိယ button နှိပ်ပါ
2. Activity completion form ပေါ်လာမယ်
3. Fill လုပ်ပြီး "Complete Activity" နှိပ်ပါ

---

## Step 3: Check Console

Browser DevTools (F12) ဖွင့်ပြီး Console tab ကြည့်ပါ:

**လုပ်ပုံ:**
1. F12 နှိပ်ပါ
2. "Console" tab သွားပါ
3. Audio button နှိပ်လိုက်ရင် log တွေ မြင်ရမယ်
4. Error တွေ ရှိလား စစ်ပါ

**Expected logs:**
```
User idle for 1 minutes
Selected 5 minute break
Activity completed: {...}
```

---

## ✅ Success Checklist

အောင်မြင်ဖို့:

- [ ] Audio sounds 5 ခုလုံး ကြားရပြီ
- [ ] Time formats တွေ မြင်ရပြီ
- [ ] Wake Lock စမ်းပြီး (supported ဆို)
- [ ] Idle detection triggered ဖြစ်ပြီ
- [ ] Dialog 3 ခုလုံး စမ်းပြီ
- [ ] Console မှာ error မရှိဘူး
- [ ] Button တွေ အကုန် အလုပ်လုပ်တယ်

---

## 🐛 Problem ဖြစ်ရင်

### သံမကြားဘူး:
- Browser volume ကြည့်ပါ
- Page ပေါ် click အရင်လုပ်ပါ
- Chrome/Edge သုံးကြည့်ပါ

### Wake Lock မရဘူး:
- Chrome/Edge သုံးပါ (Firefox/Safari မှာ မရဘူး)
- ပုံမှန်ပါ - အလုပ်လုပ်နေပါတယ်

### Idle Detection မလုပ်ဘူး:
- Mouse/Keyboard လုံးဝ မလှုပ်ရဘူး
- 1 မိနစ်ပြည့် စောင့်ပါ
- Page ကို refresh လုပ်ကြည့်ပါ

---

## 📱 Phone မှာ စမ်းချင်ရင်

Phone browser မှာ ဒီ URL သုံးပါ:

```
http://100.64.100.6:3002/test
```

**စမ်းရမှာ:**
- Vibration (audio button တွေ နှိပ်လိုက်ရင်)
- Touch events (idle detection အတွက်)
- Dialog responsiveness

---

## 🎯 အောင်မြင်ပြီဆို ဘာလုပ်မလဲ

အကုန် အလုပ်လုပ်ပြီဆို:

1. ✅ Phase 1 ပြီးပြီ!
2. 🚀 Phase 2 စမယ် - Dashboard ထဲ integrate လုပ်မယ်
3. 🍅 Pomodoro timer UI တည်ဆောက်မယ်
4. 📊 Analytics charts ထည့်မယ်

---

**Ready? Browser ဖွင့်ပြီး စမ်းကြည့်ပါ! 🚀**

Server: http://localhost:3002/test
