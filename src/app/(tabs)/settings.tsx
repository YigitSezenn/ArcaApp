import { clearBalance, clearExpenditures } from "@/lib/balance";
import { Theme } from "@/lib/theme";
import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Beyaz zeminde okunaklı, yeşil tonlu soluk yazı rengi
const MUTED = "#5F7D6E";

/** Kullanıcıya sorar: Evet → true, İptal veya dışarı dokunma → false. */
function askConfirm(title: string, message: string): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: "İptal", style: "cancel", onPress: () => resolve(false) },
        { text: "Evet", style: "destructive", onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    );
  });
}

async function confirmResetBalance() {
  const ok = await askConfirm("Bakiyeyi Sıfırla", "Bakiyeyi sıfırlamak istediğinden emin misin?");
  if (ok) await clearBalance();
}

async function confirmResetExpenditures() {
  const ok = await askConfirm("İşlemleri Sıfırla", "Tüm işlemleri silmek istediğinden emin misin?");
  if (ok) await clearExpenditures();
}

type IconName = ComponentProps<typeof Ionicons>["name"];

type SettingsRowProps = {
  icon: IconName;
  title: string;
  subtitle: string;
  onPress: () => void;
};

/** İkon + başlık/alt yazı + sağda ok içeren tek ayar satırı. */
function SettingsRow({ icon, title, subtitle, onPress }: SettingsRowProps) {
  // Not: NativeWind, Pressable'ın style={({pressed}) => ...} kullanımını bozuyor.
  // Bu yüzden düzeni içteki View'a veriyoruz; pressed bilgisini children fonksiyonundan alıyoruz.
  return (
    <Pressable onPress={onPress}>
      {({ pressed }) => (
        <View style={[styles.row, pressed && styles.rowPressed]}>
          <View style={styles.iconBox}>
            <Ionicons name={icon} size={20} color={Theme.onPrimary} />
          </View>
          <View style={styles.rowTextBox}>
            <Text style={styles.rowTitle}>{title}</Text>
            <Text style={styles.rowSubtitle}>{subtitle}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={MUTED} />
        </View>
      )}
    </Pressable>
  );
}

export default function Settings() {
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Text style={styles.title}>Ayarlar</Text>
      <Text style={styles.subtitle}>Verilerini buradan yönetebilirsin</Text>

      <Text style={styles.sectionLabel}>VERİLER</Text>
      <View style={styles.group}>
        <SettingsRow
          icon="wallet-outline"
          title="Bakiyeyi sıfırla"
          subtitle="Bakiyen 0₺ olur"
          onPress={confirmResetBalance}
        />
        <View style={styles.divider} />
        <SettingsRow
          icon="trash-outline"
          title="İşlemleri sıfırla"
          subtitle="Tüm harcama geçmişi silinir"
          onPress={confirmResetExpenditures}
        />
      </View>

      <View style={styles.hintRow}>
        <Ionicons name="information-circle-outline" size={14} color={MUTED} />
        <Text style={styles.hint}>Bu işlemler geri alınamaz.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    backgroundColor: Theme.background,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: Theme.primary,
    marginTop: 24,
  },
  subtitle: {
    fontSize: 14,
    color: MUTED,
    marginTop: 4,
    marginBottom: 28,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.primary,
    letterSpacing: 1,
    marginBottom: 8,
    marginLeft: 4,
  },
  group: {
    backgroundColor: Theme.secondary,
    borderRadius: 16,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 14,
  },
  rowPressed: {
    backgroundColor: Theme.border,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Theme.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTextBox: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Theme.dark.panel,
  },
  rowSubtitle: {
    fontSize: 13,
    color: MUTED,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Theme.border,
    marginLeft: 68,
  },
  hintRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    marginLeft: 4,
  },
  hint: {
    fontSize: 12,
    color: MUTED,
  },
});
