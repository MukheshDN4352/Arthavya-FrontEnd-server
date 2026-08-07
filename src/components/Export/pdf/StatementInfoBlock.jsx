import React from "react";
import { View, Text } from "@react-pdf/renderer";

// "Report Information" panel — user name, export timestamp, date range,
// currency, and (only if the user actually applied one) a summary of the
// filters used. `rows` is [{ label, value }] with falsy entries already
// filtered out by the caller (e.g. an omitted "optional" User Name row).
const StatementInfoBlock = ({ theme, rows }) => {
  const c = theme.colors;

  return (
    <View
      style={{
        marginBottom: 20,
        padding: 14,
        backgroundColor: c.backgroundMuted,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: c.border,
      }}
      wrap={false}
    >
      {rows.map((row, i) => (
        <View
          key={i}
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: i === rows.length - 1 ? 0 : 6,
          }}
        >
          <Text style={{ fontSize: 8, color: c.textLight, textTransform: "uppercase", letterSpacing: 0.5 }}>
            {row.label}
          </Text>
          <Text style={{ fontSize: 9, color: c.text, fontFamily: theme.fonts.heading, textAlign: "right" }}>
            {row.value}
          </Text>
        </View>
      ))}
    </View>
  );
};

export default StatementInfoBlock;
