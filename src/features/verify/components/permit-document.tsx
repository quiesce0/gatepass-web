import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { formatPermitDateTime } from "@/features/permits/utils";
import { STAGE_LABELS } from "../constants";
import type { PermitDocumentProps } from "../types";

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 10, fontFamily: "Helvetica" },
  header: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  title: { fontSize: 14, fontFamily: "Helvetica-Bold", marginBottom: 4 },
  qr: { width: 96, height: 96 },
  row: { flexDirection: "row", marginBottom: 4 },
  label: { width: 100 },
  value: { flex: 1 },
  table: { marginTop: 12, borderTopWidth: 1 },
  tableRow: { flexDirection: "row", borderBottomWidth: 1, paddingVertical: 4 },
  signatures: { flexDirection: "row", gap: 24, marginTop: 32 },
});

export const PermitDocument = ({ permit, qrImage }: PermitDocumentProps) => {
  const rows = [
    ["Pemohon", permit.requester_name],
    ["Departemen", permit.department_name],
    ["Kategori", permit.category_name],
    ["Keperluan", permit.purpose],
    ["Waktu keluar", formatPermitDateTime(permit.planned_out_at)],
    ["Waktu kembali", permit.planned_return_at && formatPermitDateTime(permit.planned_return_at)],
    ["No. Pol", permit.vehicle_plate_no],
    ["Driver", permit.vehicle_driver],
  ];

  return (
    <Document title={permit.permit_no}>
      <Page size="A5" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Surat Izin Keluar Barang</Text>
            <Text>{permit.permit_no}</Text>
          </View>
          <Image src={qrImage} style={styles.qr} />
        </View>

        {rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.value}>{value}</Text>
            </View>
          ))}

        {permit.items.length > 0 && (
          <View style={styles.table}>
            {permit.items.map((item) => (
              <View key={item.id} style={styles.tableRow} wrap={false}>
                <Text style={styles.value}>{item.item_name}</Text>
                <Text style={styles.label}>{item.qty}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.signatures} wrap={false}>
          {permit.approvals
            .filter((approval) => approval.status === "APPROVED")
            .map((approval) => (
              <View key={approval.stage}>
                <Text>Disetujui {STAGE_LABELS[approval.stage]}</Text>
                <Text>{approval.decided_by ?? "-"}</Text>
                <Text>{approval.decided_at ? formatPermitDateTime(approval.decided_at) : ""}</Text>
              </View>
            ))}
        </View>
      </Page>
    </Document>
  );
};
