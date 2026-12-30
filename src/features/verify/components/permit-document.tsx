import {
  Document,
  Font,
  Image,
  Page,
  Path,
  StyleSheet,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer";
import { formatPermitDateTime } from "@/features/permits/utils";
import { COMPANY, OWNERSHIP_OPTIONS, PERMIT_NOTES } from "../constants";
import type { PdfCheckProps, PdfLineProps, PdfStampProps, PermitDocumentProps } from "../types";

Font.registerHyphenationCallback((word) => [word]);

const colors = {
  text: "#1e293b",
  muted: "#64748b",
  border: "#cbd5e1",
  soft: "#cbd5e1",
  fill: "#f1f5f9",
  primary: "#1e3a8a",
  primarySoft: "#eff6ff",
  success: "#15803d",
  successSoft: "#f0fdf4",
  white: "#ffffff",
};

const styles = StyleSheet.create({
  page: {
    padding: 10,
    fontFamily: "Helvetica",
    fontSize: 8,
    color: colors.text,
    backgroundColor: colors.white,
  },
  frame: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  banner: {
    backgroundColor: colors.primary,
    paddingHorizontal: 11,
    paddingVertical: 5.5,
  },
  bannerText: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: colors.white,
    letterSpacing: 0.25,
  },
  body: {
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 3,
  },
  side: {
    width: 112,
    paddingTop: 2,
  },
  sideRight: {
    width: 112,
    alignItems: "flex-end",
  },
  company: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    color: colors.text,
  },
  companySub: {
    fontSize: 7,
    color: colors.muted,
    marginTop: 1.5,
  },
  title: {
    flex: 1,
    marginTop: 10,
    textAlign: "center",
    fontSize: 11.5,
    fontFamily: "Helvetica-Bold",
    color: colors.text,
    letterSpacing: 0.15,
  },
  qr: {
    width: 38,
    height: 38,
  },
  qrCaption: {
    fontSize: 6,
    color: colors.muted,
    marginTop: 2,
  },
  qrNumber: {
    fontSize: 6.5,
    fontFamily: "Helvetica-Bold",
    color: colors.text,
    marginTop: 1,
  },
  intro: {
    fontSize: 8,
    marginTop: 1,
    marginBottom: 3,
    color: colors.text,
  },
  line: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 2.5,
    minHeight: 10,
  },
  lineLabel: {
    width: 53,
    fontSize: 8,
    color: colors.text,
  },
  lineColon: {
    width: 9,
    fontSize: 8,
    color: colors.muted,
  },
  dotted: {
    flex: 1,
    paddingBottom: 1.5,
    borderBottomWidth: 0.6,
    borderBottomColor: colors.soft,
    borderBottomStyle: "dotted",
    fontSize: 8,
    color: colors.text,
  },
  schedule: {
    flexDirection: "row",
    gap: 20,
  },
  date: {
    width: 132,
  },
  time: {
    width: 100,
  },
  statement: {
    marginTop: 3,
    marginBottom: 4,
    fontSize: 8,
    color: colors.text,
  },
  emphasis: {
    fontFamily: "Helvetica-Bold",
    textDecoration: "underline",
    color: colors.primary,
  },
  categories: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 2,
  },
  category: {
    width: "33.33%",
    paddingRight: 8,
    marginBottom: 4,
  },
  check: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 4.5,
  },
  box: {
    width: 8,
    height: 8,
    marginTop: 0.5,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0.9,
    borderRadius: 1.5,
    borderColor: colors.soft,
    backgroundColor: colors.white,
  },
  boxChecked: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  tick: {
    width: 5,
    height: 5,
  },
  checkLabel: {
    flex: 1,
    fontSize: 7.5,
    lineHeight: 1.25,
    color: colors.text,
  },
  muted: {
    color: colors.muted,
  },
  table: {
    borderTopWidth: 0.8,
    borderLeftWidth: 0.8,
    borderColor: colors.border,
    marginTop: 1,
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 0.8,
    borderColor: colors.border,
    minHeight: 13,
  },
  rowHead: {
    backgroundColor: colors.fill,
    fontFamily: "Helvetica-Bold",
    color: colors.text,
  },
  cellNo: {
    width: 19,
    paddingVertical: 2,
    textAlign: "center",
    borderRightWidth: 0.8,
    borderColor: colors.border,
    fontSize: 7.5,
  },
  cellName: {
    flex: 1,
    paddingVertical: 2,
    paddingHorizontal: 4,
    borderRightWidth: 0.8,
    borderColor: colors.border,
    fontSize: 7.5,
  },
  cellQty: {
    width: 60,
    paddingVertical: 2,
    paddingHorizontal: 4,
    borderRightWidth: 0.8,
    borderColor: colors.border,
    fontSize: 7.5,
  },
  purpose: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginTop: 5,
    marginBottom: 2,
  },
  purposeLabel: {
    marginRight: 7,
    fontSize: 8,
  },
  ownership: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 7,
    marginTop: 2,
    minHeight: 11,
  },
  ownershipLabel: {
    width: 84,
  },
  signatures: {
    flexDirection: "row",
    gap: 18,
    marginTop: 6,
  },
  signature: {
    flex: 1,
  },
  stampArea: {
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  stamp: {
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderWidth: 1,
    borderRadius: 3,
    transform: "rotate(-3deg)",
  },
  stampTitle: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 0.2,
  },
  stampName: {
    fontSize: 7,
    color: colors.text,
    marginTop: 0.5,
  },
  stampTime: {
    fontSize: 6.5,
    color: colors.muted,
    marginTop: 0.5,
  },
  role: {
    paddingTop: 2,
    textAlign: "center",
    borderTopWidth: 0.8,
    borderColor: colors.border,
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    color: colors.text,
  },
  notes: {
    marginTop: 5,
    paddingTop: 3,
    borderTopWidth: 0.6,
    borderColor: colors.border,
    fontSize: 6.5,
    color: colors.muted,
  },
  note: {
    flexDirection: "row",
    marginBottom: 1,
  },
  noteLabel: {
    width: 20,
    fontFamily: "Helvetica-Bold",
    color: colors.text,
  },
});

const Check = ({ checked, label, hint }: PdfCheckProps) => (
  <View style={styles.check}>
    <View style={checked ? [styles.box, styles.boxChecked] : styles.box}>
      {checked && (
        <Svg viewBox="0 0 12 12" style={styles.tick}>
          <Path d="M1 6l3.5 3.5L11 2.5" stroke={colors.white} strokeWidth={2} fill="none" />
        </Svg>
      )}
    </View>
    <Text style={styles.checkLabel}>
      {label}
      {hint ? <Text style={styles.muted}> ({hint})</Text> : null}
    </Text>
  </View>
);

const Line = ({ label, value }: PdfLineProps) => (
  <View style={styles.line}>
    <Text style={styles.lineLabel}>{label}</Text>
    <Text style={styles.lineColon}>:</Text>
    <Text style={styles.dotted}>{value ?? " "}</Text>
  </View>
);

const Stamp = ({ title, role, name, time, tone }: PdfStampProps) => {
  const color = tone === "blue" ? colors.primary : colors.success;

  return (
    <View style={styles.signature}>
      <Text>{title}</Text>
      <View style={styles.stampArea}>
        {name && (
          <View style={[styles.stamp, { borderColor: color }]}>
            <Text style={[styles.stampTitle, { color }]}>
              {tone === "blue" ? "DIAJUKAN" : "DISETUJUI"}
            </Text>
            <Text style={styles.stampName}>{name}</Text>
            <Text style={styles.stampTime}>{time ? formatPermitDateTime(time) : ""}</Text>
          </View>
        )}
      </View>
      <Text style={styles.role}>{role}</Text>
    </View>
  );
};

export const PermitDocument = ({ permit, qrImage }: PermitDocumentProps) => {
  const [date, time] = permit.planned_out_at.split(" ");
  const supervisor = permit.approvals.find((step) => step.stage === "DEPARTMENT");
  const hr = permit.approvals.find((step) => step.stage === "HR");
  const exitDate = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
  }).format(new Date(`${date}T00:00`));

  const vehicle = [permit.vehicle_plate_no, permit.vehicle_driver].filter(Boolean).join(" / ");

  const rows = [{ id: "head", item_name: "Item / Jenis", qty: "Qty" }, ...permit.items];

  return (
    <Document title={permit.permit_no}>
      <Page size="A5" orientation="landscape" style={styles.page}>
        <View style={styles.frame}>
          <View style={styles.banner}>
            <Text style={styles.bannerText}>
              IZIN BARANG KELUAR
              {permit.category_name ? ` · ${permit.category_name.toUpperCase()}` : ""}
            </Text>
          </View>

          <View style={styles.body}>
            <View style={styles.header}>
              <View style={styles.side}>
                <Text style={styles.company}>{COMPANY.name}</Text>
                <Text style={styles.companySub}>{COMPANY.department}</Text>
              </View>

              <Text style={styles.title}>SURAT IZIN BARANG DAN KENDARAAN KELUAR</Text>

              <View style={styles.sideRight}>
                <Image src={qrImage} style={styles.qr} />
                <Text style={styles.qrCaption}>Scan untuk verifikasi</Text>
                <Text style={styles.qrNumber}>{permit.permit_no}</Text>
              </View>
            </View>

            <Text style={styles.intro}>Yang bertanda tangan di bawah ini:</Text>

            <Line label="Nama" value={permit.requester_name} />

            <Line label="Dept/Bagian" value={permit.department_name} />

            <Line label="NIK" value={permit.requester_number} />

            <View style={styles.schedule}>
              <View style={styles.date}>
                <Line label="Tanggal" value={exitDate} />
              </View>

              <View style={styles.time}>
                <Line label="Jam" value={time} />
              </View>
            </View>

            {vehicle ? <Line label="No. Pol/Driver" value={vehicle} /> : null}

            <Text style={styles.statement}>
              Diberikan izin untuk membawa{" "}
              <Text style={styles.emphasis}>kendaraan atau barang keluar area pabrik</Text>, berupa:
            </Text>

            <View style={styles.categories}>
              {permit.categories.map((category) => (
                <View key={category.name} style={styles.category}>
                  <Check
                    checked={category.selected}
                    label={category.name}
                    hint={category.description}
                  />
                </View>
              ))}
            </View>

            {permit.items.length > 0 && (
              <View style={styles.table}>
                {rows.map((item, index) => (
                  <View
                    key={item.id}
                    wrap={false}
                    style={index === 0 ? [styles.row, styles.rowHead] : styles.row}
                  >
                    <Text style={styles.cellNo}>{index === 0 ? "No" : index}</Text>

                    <Text style={styles.cellName}>{item.item_name}</Text>

                    <Text style={styles.cellQty}>{item.qty}</Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.purpose}>
              <Text style={styles.purposeLabel}>Untuk Keperluan:</Text>
              <Text style={styles.dotted}>{permit.purpose}</Text>
            </View>

            {OWNERSHIP_OPTIONS.map((option) => (
              <View key={option.value} style={styles.ownership}>
                <View style={styles.ownershipLabel}>
                  <Check checked={permit.ownership_status === option.value} label={option.label} />
                </View>

                <Text style={styles.dotted}>
                  {option.value === "BORROWED" && permit.borrow_note ? permit.borrow_note : " "}
                </Text>
              </View>
            ))}

            <View style={styles.signatures} wrap={false}>
              <Stamp
                title="Diajukan"
                role="Pemohon"
                tone="blue"
                name={permit.created_by_name}
                time={permit.created_at}
              />

              <Stamp
                title="Disetujui"
                role="Supervisor / Manager"
                tone="green"
                name={supervisor?.status === "APPROVED" ? supervisor.decided_by : null}
                time={supervisor?.decided_at}
              />

              <Stamp
                title="Diketahui"
                role="Personalia"
                tone="green"
                name={hr?.status === "APPROVED" ? hr.decided_by : null}
                time={hr?.decided_at}
              />
            </View>

            <View style={styles.notes} wrap={false}>
              {PERMIT_NOTES.map((note, index) => (
                <View key={note} style={styles.note}>
                  <Text style={styles.noteLabel}>{index === 0 ? "Catt:" : ""}</Text>

                  <Text>
                    {index + 1}. {note}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
};
