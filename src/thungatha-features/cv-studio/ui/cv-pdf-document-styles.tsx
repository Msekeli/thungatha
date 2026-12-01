import { StyleSheet, Text, View } from "@react-pdf/renderer";

export const styles = StyleSheet.create({
  page: {
    paddingTop: 42,
    paddingBottom: 54,
    paddingHorizontal: 48,
    fontFamily: "Helvetica",
    fontSize: 9.5,
    lineHeight: 1.42,
    color: "#172033",
    backgroundColor: "#FFFFFF",
  },
  header: {
    borderBottomWidth: 2,
    paddingBottom: 14,
    marginBottom: 5,
  },
  name: { fontSize: 25, lineHeight: 1.12, fontFamily: "Helvetica-Bold", color: "#111827" },
  headline: { marginTop: 5, fontSize: 12, color: "#475569" },
  contact: { marginTop: 9, fontSize: 8.5, lineHeight: 1.4, color: "#475569" },
  section: { marginTop: 16 },
  sectionTitle: {
    fontSize: 9,
    lineHeight: 1.2,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 0.7,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  body: { fontSize: 9.5, lineHeight: 1.45 },
  entry: { marginBottom: 10 },
  entryTitle: { fontSize: 9.5, lineHeight: 1.3, fontFamily: "Helvetica-Bold" },
  meta: { marginTop: 2, fontSize: 8, color: "#64748B" },
  entryBody: { marginTop: 4, fontSize: 9, lineHeight: 1.4 },
  bullet: { marginTop: 2, paddingLeft: 9, fontSize: 8.8, lineHeight: 1.35 },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 48,
    right: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.5,
    borderTopColor: "#CBD5E1",
    paddingTop: 6,
    fontSize: 7.5,
    color: "#64748B",
  },
});

export function Section({ title, accent, children }: { title: string; accent: string; children: React.ReactNode }) {
  return (
    <View style={styles.section} minPresenceAhead={24}>
      <Text style={[styles.sectionTitle, { color: accent }]}>{title}</Text>
      {children}
    </View>
  );
}

