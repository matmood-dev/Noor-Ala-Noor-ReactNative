import React, { useState } from "react";
import DropDownPicker from "react-native-dropdown-picker";
import { View, StyleSheet } from "react-native";
import { useNavigation, useTheme } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types/navigation";

interface PageDropdownProps {
  currentPage: number;
}

export default function PageDropdown({ currentPage }: PageDropdownProps) {
  type NavigationProp = NativeStackNavigationProp<
    RootStackParamList,
    "PageView"
  >;

  const navigation = useNavigation<NavigationProp>();
  const { colors, dark } = useTheme(); // 👈 grab theme

  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(currentPage);
  const [items, setItems] = useState(
    Array.from({ length: 604 }, (_, i) => ({
      label: `صفحة ${i + 1}`,
      value: i + 1,
    }))
  );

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
          navigation.navigate("PageView", { pageNumber: newValue });
        }}
        setItems={setItems}
        placeholder="اختر الصفحة"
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
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 24,
    marginTop: 10,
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
  },
  listItemText: {
    textAlign: "right",
    fontSize: 18,
  },
});
