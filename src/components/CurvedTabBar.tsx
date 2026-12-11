import { Theme } from '@/lib/theme';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import AddModal from './AddModal';
const CORNER_RADIUS = 10; // köşe yuvarlaklığı
const CUTOUT_RADIUS = 37; // çentik yarıçapı
export default function CurvedTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { width, height } = useWindowDimensions();
  const HEIGHT = height * 0.070; 
  const insets = useSafeAreaInsets();
  const totalH = HEIGHT + insets.bottom;
  const CUTOUT_LEFT_X = width / 2 - CUTOUT_RADIUS; 
  const CUTOUT_RIGHT_X = width / 2 + CUTOUT_RADIUS; 

  // M: sol alt köşeden başla
  // L + Q: sol kenardan yukarı çık, sol üst köşeyi yuvarla
  //        (Q = Quadratic Bézier: önce kontrol noktası, sonra bitiş noktası)
  // L: üst kenar boyunca çentiğin başına git
  // A: çentik (Arc: yarıçap x,y · dönüş · büyük yay bayrağı · yön bayrağı · bitiş noktası)
  //    yön bayrağı 0 → yay aşağı kıvrılır, çentik oluşur
  // L + Q: üst kenar boyunca sağa git, sağ üst köşeyi yuvarla
  // L + Z: sağ kenardan aşağı in, şekli kapat
  const d = `
    M0,${totalH}
    L0,${CORNER_RADIUS} Q0,0 ${CORNER_RADIUS},0
    L${CUTOUT_LEFT_X},0
    A${CUTOUT_RADIUS},${CUTOUT_RADIUS} 0 0 0 ${CUTOUT_RIGHT_X},0
    L${width - CORNER_RADIUS},0 Q${width},0 ${width},${CORNER_RADIUS}
    L${width},${totalH}
    Z`;

  return (
  <View style={{ height: totalH,backgroundColor: Theme.dark.tabBackground} }>
  <Svg width={width} height={totalH} style={{ position: 'absolute',backgroundColor:"transparent"}} >
    <Path d={d} fill={Theme.dark.border} />
  </Svg>
  <View style={{ flexDirection: 'row', height: HEIGHT}  }>
    {state.routes.map((route, index) => {
      const { options } = descriptors[route.key]; // _layout.tsx'te verdiğin title, tabBarIcon, tabBarButton
      const isFocused = state.index === index; // bu sekme şu an seçili mi?
      const colors = isFocused ? Theme.dark.tabIconSelected : Theme.card;
      if (options.tabBarButton) {
        return <View key={route.key} style={{ flex: 1, alignItems: 'center' }} >
        <AddModal />
        </View>;
      }
      return (
        <Pressable
          key={route.key}
          onPress={() => navigation.navigate(route.name)} // route.name: "index" veya "settings"
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        >
          {options.tabBarIcon?.({ focused: isFocused, color: colors, size: 24 })}
        <Text style={{ marginTop: 2, fontSize: 10, color: colors }}>{options.title}</Text>
        </Pressable>
      );
    })}
  </View>
</View>
  );
}
