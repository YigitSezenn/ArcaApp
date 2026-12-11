# Curved Tab Bar Rehberi (SVG ile)

Hedef: ortası çukur bir tab bar. Ortadaki `+` (AddModal) butonu çukura oturacak.

```
 ┌──────────────╮        ╭──────────────┐
 │   🏠 Home     ╲  (+) ╱    ⚙️ Settings │
 │               ╰────╯                  │
 └───────────────────────────────────────┘
```

Her adımın sonunda bir **✅ Kontrol** var. Kontrolü geçmeden sonraki adıma geçme.

---

## Durum

| Adım | Konu | Durum |
|---|---|---|
| 1 | `Tabs` import'u | ⬜ |
| 2 | Boş CurvedTabBar + `tabBar` prop'u | ✅ yapıldı |
| 3 | SVG şeklini çizmek | 🟡 path hazır, render eksik |
| 4 | Butonlar | ⬜ |
| 5 | `_layout.tsx` temizliği | ⬜ |
| 6 | Çukurdan listenin görünmesi | ⬜ |
| 7 | Bonus | ⬜ |

---

## Başlamadan önce: sürüm kontrolü

- `package.json` şu an `expo ^58` gösteriyor, ama proje SDK 57'de kalmalı (Windows'ta SDK 58 Android build'i path uzunluğu yüzünden bozuluyor).
  → `git checkout package.json package-lock.json`
- `react-native-svg` olarak 15.16.2 kurulu, SDK 57 ise 15.15.4 bekliyor.
  → `npx expo install react-native-svg`, ardından `npx expo run:android`
- Paket eklerken her zaman `npx expo install <paket>` kullan, `npm install` kullanma.

---

## Temel bilgi: üç prop

`tabBar={(props) => <CurvedTabBar {...props} />}` yazdığında React Navigation bileşenine şunları verir:

| Prop | İçinde ne var? | Senin uygulamanda |
|---|---|---|
| `state.routes` | Tab listesi | `[{name:'index'}, {name:'add'}, {name:'settings'}]` |
| `state.index` | Seçili tab'ın sırası | Home → `0`, Settings → `2` |
| `descriptors[route.key].options` | `_layout.tsx`'teki `options` | `title`, `tabBarIcon` |
| `navigation` | Ekran değiştirme aracı | `navigation.navigate('settings')` |

## Temel bilgi: SVG path

Koordinat sistemi: sol üst köşe `(0,0)`, **x sağa, y aşağı** doğru artar.

| Komut | Anlamı |
|---|---|
| `M x,y` | Kalemi kaldırıp bu noktaya koy |
| `L x,y` | Düz çizgi çek |
| `C x1,y1 x2,y2 x,y` | Eğri çiz: iki kontrol noktası ("mıknatıs"), bir bitiş noktası |
| `Z` | Başladığın yere dönüp kapat |

---

## Adım 1: `Tabs` import'u

`src/app/(tabs)/_layout.tsx` dosyasında:

```ts
import { Tabs } from 'expo-router/js-tabs';   // 'expo-router' yerine (deprecated)
```

✅ **Kontrol:** Uygulama eskisi gibi açılıyor.

---

## Adım 3: SVG şeklini çiz

Path'i (`d`) zaten yazdın. Çukurun ölçüleri `AddModal`'daki `fab`'den hesaplandı:

```
fab çapı 62 → yarıçap 31, top: -22
dairenin alt ucu: -22 + 62 = 40  → +6 boşluk → çukur derinliği 46
```

### 3a. Import'ları tamamla

```tsx
import { Theme } from '@/lib/theme';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
```

### 3b. Boş `return`'ü doldur

> ⚠️ **Tuzak:** `return` yazıp JSX'i alt satıra geçersen JS satır sonuna otomatik `;` koyar ve `undefined` döner. JSX'i her zaman `return (` ile açılan parantezin içine yaz.

```tsx
return (
  <View style={{ width, height: totalH }}>
    <Svg width={width} height={totalH}>
      <Path d={d} fill={Theme.dark.tabBackground} />
    </Svg>
  </View>
);
```

✅ **Kontrol:** Altta ortası çukur, koyu yeşil bir şekil görünüyor. `_layout.tsx`'teki "cannot be used as a JSX component" hatası kayboldu.

🧪 **Dene:** `40` → `10` (köşeli V), `40` → `65` (yayvan), `46` → `20` (sığ). Her seferinde kaydedip farka bak.

> **Neden `viewBox` yok?** Koordinatları gerçek piksellerden (`width`, `totalH`) hesaplıyoruz, ölçeklemeye gerek yok. Sabit bir `viewBox` kullansaydık çukur her telefonda farklı genişlikte gerilirdi. Hazır ikon ya da logo SVG'lerinde ise `viewBox` kullanılmalı.

---

## Adım 4: Butonlar

Dört alt adımdan oluşuyor. Her birinden sonra ekrana bak.

### 4.1 Sadece isimleri yazdır

1. Svg'ye `style={{ position: 'absolute' }}` ekle. Böylece Svg yer kaplamayı bırakır, arka planda kalır ve sonra gelen her şey onun üstüne çizilir.
2. `</Svg>`'nin hemen altına şunu ekle:

```tsx
<View style={{ flexDirection: 'row', height: TAB_BAR_HEIGHT }}>
  {state.routes.map((route) => (
    <Text key={route.key} style={{ flex: 1, color: 'white', textAlign: 'center' }}>
      {route.name}
    </Text>
  ))}
</View>
```

3. Import'a `Text`'i ekle.

✅ **Kontrol:** Bar'ın üstünde `index   add   settings` yazıyor.

### 4.2 Tıklanabilir yap

`Text`'i bir `Pressable`'ın içine al:

```tsx
<Pressable
  key={route.key}
  onPress={() => navigation.navigate(route.name)}
  style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
>
  <Text style={{ color: 'white' }}>{route.name}</Text>
</Pressable>
```

Import'a `Pressable`'ı ekle.

✅ **Kontrol:** `index` ve `settings`'e basınca ekran değişiyor. `add`'e basınca boş bir ekran açılması normal, 4.4'te düzelteceğiz.

### 4.3 İkonlar ve seçili renk

`map`'i `(route, index) => { ... return (...) }` şekline çevir:

```tsx
{state.routes.map((route, index) => {
  const { options } = descriptors[route.key];
  const focused = state.index === index;
  const color = focused ? Theme.dark.tabIconSelected : Theme.dark.tabIcon;

  return (
    <Pressable key={route.key} onPress={...} style={...}>
      {options.tabBarIcon?.({ focused, color, size: 26 })}
      <Text style={{ color, fontSize: 10, marginTop: 4 }}>{options.title}</Text>
    </Pressable>
  );
})}
```

- `options.tabBarIcon?.(...)`, `_layout.tsx`'teki `({ color }) => <FontAwesome .../>` fonksiyonunu çağırıyor. `?.` "varsa çağır" demek. `add` tab'ında ikon tanımlı olmadığı için hata vermez.

✅ **Kontrol:** Home ve Settings ikonları görünüyor, seçili olan açık yeşil.

### 4.4 Ortaya AddModal'ı koy

`const color ...` satırının altına, `return`'den önce:

```tsx
if (route.name === 'add') {
  return <AddModal key={route.key} />;
}
```

Import: `import AddModal from '@/components/AddModal';`

`AddModal`'ın içinde zaten `top: -22` ve `flex: 1` var. Bu sayede kendiliğinden yukarı kalkıp çukura oturur.

✅ **Kontrol:** `+` çukurda duruyor, basınca BottomSheet açılıyor.

🔧 Tam oturmuyorsa path'teki `46` (derinlik) ve `70` (yarı genişlik) değerlerini ayarla. `AddModal`'a dokunma.

---

## Adım 5: `_layout.tsx` temizliği

`add` ekranındaki şu satırı sil:

```tsx
tabBarButton: () => <AddModal />,
```

Custom `tabBar` kullanıldığında `tabBarButton` hiç çağrılmaz, AddModal'ı artık CurvedTabBar render ediyor. Silince `_layout.tsx`'teki `AddModal` import'u da gereksiz kalır, onu da sil.

✅ **Kontrol:** Her şey Adım 4'teki gibi çalışıyor.

---

## Adım 6: Çukurdan listenin görünmesi

**Sorun:** Çukurun içi beyaz görünüyor. Bunun sebebi tab bar'ın ekranın *altına* yerleşmesi, *üstüne* binmemesi.

1. CurvedTabBar'ın en dıştaki `View`'ına şunu ekle:
   ```tsx
   style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: totalH }}
   ```
2. Artık liste bar'ın altında kalıyor. `src/components/ui/FlatList.tsx` içinde:
   - `useSafeAreaInsets()` ile `insets` değerini al.
   - `TAB_BAR_HEIGHT`'i `@/components/CurvedTabBar`'dan import et.
   - `contentContainerStyle`'a `paddingBottom: 24 + TAB_BAR_HEIGHT + insets.bottom` ver. Bu değer `StyleSheet` içinde olamaz, çünkü `insets` bileşen içinde hesaplanıyor. Ya inline yaz ya da dizi olarak ekle: `[styles.content, { paddingBottom: ... }]`.

✅ **Kontrol:** Listeyi en alta kaydırınca son harcama bar'ın üstünde görünüyor, çukurdan listenin koyu rengi görünüyor.

---

## Adım 7 (bonus)

- **`tabPress` olayı:** `onPress`'te doğrudan `navigate` yerine şu kalıbı kullan:
  ```tsx
  const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
  if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
  ```
  Böylece ekranlar `tabPress`'i dinleyebilir. Örneğin aynı tab'a tekrar basılınca liste başa kaydırılabilir.
- **Gölge:** dış `View`'a `elevation: 8` (Android) ver.
- **Animasyon:** Reanimated ile çukurun seçili tab'a kayması. `cx`'i bir `useSharedValue` yap ve `Path`'i `Animated.createAnimatedComponent(Path)` ile `useAnimatedProps` üzerinden güncelle.

---

## Sorun giderme

| Belirti | Muhtemel sebep |
|---|---|
| Tab bar tamamen kayboldu | `return` boş ya da `return` ile JSX ayrı satırlarda |
| "cannot be used as a JSX component" | Bileşen bir şey döndürmüyor (`return (...)` eksik) |
| Yazılar ya da butonlar şeklin altında | Svg'de `position: 'absolute'` eksik |
| `state`/`navigation` tipi `any` görünüyor | `BottomTabBarProps`, `'expo-router'`'dan import edilmiş, `'expo-router/js-tabs'` olmalı |
| Svg hiç çizilmiyor ya da native hata | `react-native-svg` sürümü uyumsuz, bkz. "Başlamadan önce" |
| Çukurun içi beyaz | Adım 6 |
| Son liste elemanı bar'ın altında kalıyor | Adım 6.2, `paddingBottom` |

---

## Kaynaklar

- SVG path komutları (M, L, C, Z): https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorial/Paths
- react-native-svg kullanımı (`Path` bölümü): https://github.com/software-mansion/react-native-svg/blob/main/USAGE.md
- Custom tab bar (`tabBar` prop'u): https://reactnavigation.org/docs/bottom-tab-navigator#tabbar
- Expo SVG (SDK 57): https://docs.expo.dev/versions/v57.0.0/sdk/svg/
- Aynı tekniğin d3-shape ile yapılmış hali (2021, react-navigation v5): https://www.brunofrigeri.com/blog/curved-bottom-tab-react-native
