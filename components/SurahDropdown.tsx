import React, { useEffect, useState } from "react";
import DropDownPicker from "react-native-dropdown-picker";
import { View, StyleSheet } from "react-native";
import axios from "axios";
import { useNavigation, useTheme } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types/navigation";

export default function SurahDropdown() {
  type NavigationProp = NativeStackNavigationProp<
    RootStackParamList,
    "PageView"
  >;

  const navigation = useNavigation<NavigationProp>();
  const { colors, dark } = useTheme(); // 👈 use theme

  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<number | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("https://api.alquran.cloud/v1/surah")
      .then((res) => {
        const formatted = res.data.data.map((surah: any) => ({
          label: surah.name,
          value: surah.number,
        }));
        setItems(formatted);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch surahs", err);
        setLoading(false);
      });
  }, []);

  const handleSelect = async (surahNumber: number) => {
    try {
      const res = await axios.get(
        `https://api.alquran.cloud/v1/ayah/${surahNumber}:1`
      );
      const page = res.data.data.page;
      navigation.navigate("PageView", { pageNumber: page });
    } catch (err) {
      console.error("Failed to fetch page for surah", err);
    }
  };

  return (
    <View style={styles.wrapper}>
      <DropDownPicker
        open={open}
        value={value}
        items={items}
        setOpen={setOpen}
        setValue={(callback) => {
          const newValue = callback(value);
          setValue(newValue);
          if (newValue) handleSelect(newValue);
        }}
        setItems={setItems}
        placeholder="اختر السورة"
        searchable={true}
        searchPlaceholder="اكتب اسم السورة"
        searchTextInputStyle={[
          styles.searchInput,
          { color: colors.text, backgroundColor: colors.card },
        ]}
        style={[
          styles.dropdown,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
        textStyle={[
          styles.dropdownText,
          { color: colors.text },
        ]}
        listItemContainerStyle={[
          styles.listItem,
          { borderBottomColor: colors.border },
        ]}
        listItemLabelStyle={[
          styles.listItemText,
          { color: colors.text },
        ]}
        modalContentContainerStyle={[
          styles.modalContent,
          { backgroundColor: dark ? colors.background : "#f9f9f9" },
        ]}
        modalProps={{
          animationType: "slide",
        }}
        listMode="MODAL"
        dropDownDirection="AUTO"
        rtl={true}
        loading={loading}
        zIndex={2000}
        zIndexInverse={1000}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 24,
    marginTop: 10,
    zIndex: 2000,
  },
  dropdown: {
    borderRadius: 12,
    height: 50,
  },
  dropdownText: {
    textAlign: "right",
    fontSize: 16,
    fontFamily: "normalFont",
  },
  modalContent: {
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  listItem: {
    borderBottomWidth: 1,
    paddingVertical: 10,
    height: 50,
  },
  listItemText: {
    textAlign: "right",
    fontSize: 16,
  },
  searchInput: {
    textAlign: "right",
    fontSize: 16,
    borderRadius: 8,
    paddingHorizontal: 10,
  },
});
