import { Document, Font, Image, Page, Path, Svg, Text, View } from "@react-pdf/renderer";
import { createTw } from "@react-pdf/tailwind";
import monaSansRegular from "@/assets/fonts/MonaSans-Regular.ttf";
import monaSansBold from "@/assets/fonts/MonaSans-Bold.ttf";
import { formatPermitDateTime } from "@/features/permits/utils";
import { COMPANY, OWNERSHIP_OPTIONS } from "../constants";
import type { PdfStampProps, PermitDocumentProps } from "../types";

Font.register({
  family: "Mona Sans",
  fonts: [
    { src: monaSansRegular, fontWeight: 400 },
    { src: monaSansBold, fontWeight: 700 },
  ],
});

Font.registerHyphenationCallback((word) => [word]);

const tw = createTw({
  fontFamily: {
    sans: ["Mona Sans"],
    mono: ["Courier"],
  },
  colors: {
    foreground: "#111827",
    muted: "#6b7280",
    border: "#e5e7eb",
    line: "#374151",
    background: "#ffffff",
    secondary: "#f9fafb",
    success: "#166534",
    blue: "#1d4ed8",
  },
});

const PAGE_PADDING = 20;

const NOTES = [
  "Pengeluaran barang wajib disetujui oleh atasan setingkat Manager.",
  "Jumlah barang harus sesuai dengan surat jalan dan tidak boleh dikeluarkan sebagian.",
  "Barang pribadi wajib dilaporkan kepada Security saat dibawa masuk ke area pabrik.",
];

const Box = ({ checked, color }: { checked: boolean; color: string }) => (
  <View
    style={[
      tw("h-[8pt] w-[13pt] items-center justify-center border"),
      { borderColor: checked ? color : "#374151", backgroundColor: checked ? color : "#ffffff" },
    ]}
  >
    {checked ? (
      <Svg viewBox="0 0 12 12" style={tw("h-[6pt] w-[6pt]")}>
        <Path d="M1 6l3.5 3.5L11 2.5" stroke="#ffffff" strokeWidth={2.4} fill="none" />
      </Svg>
    ) : null}
  </View>
);

const Field = ({ label, value }: { label: string; value?: string | null }) => (
  <View style={tw("flex-row items-end mb-[2pt]")}>
    <Text style={tw("w-[70pt] text-[7pt] text-foreground")}>{label}</Text>
    <Text style={tw("w-[8pt] text-[7pt] text-foreground")}>:</Text>
    <Text style={tw("flex-1 text-[7pt] font-bold text-foreground")}>{value || "—"}</Text>
  </View>
);

const Cell = ({ children, width }: { children?: React.ReactNode; width?: number }) => (
  <View
    style={[
      tw("justify-center border-r border-line px-[5pt] py-[1pt]"),
      width ? { width } : tw("flex-1"),
    ]}
  >
    {children}
  </View>
);

type Row = {
  key: string;
  checked: boolean;
  showBox: boolean;
  label?: string;
  hint?: string | null;
  jenis?: string;
  qty?: string | number;
};

const Stamp = ({ title, role, name, time, tone }: PdfStampProps) => {
  const approved = tone !== "blue";
  const color = approved ? "#166534" : "#1d4ed8";

  return (
    <View style={tw("w-[130pt] items-center")} wrap={false}>
      <Text style={tw("text-[7pt] text-foreground")}>{title}</Text>

      <View style={tw("h-[31pt] w-full items-center justify-center")}>
        {name ? (
          <View
            style={[
              tw("w-[90pt] items-center rounded-[2pt] border-[1.2pt] px-[5pt] py-[2.5pt]"),
              { borderColor: color, transform: "rotate(-3deg)" },
            ]}
          >
            <Text style={[tw("text-[5.5pt] font-bold tracking-wide"), { color }]}>
              {approved ? "DISETUJUI" : "DIAJUKAN"}
            </Text>
            <Text style={tw("text-[6pt] font-bold text-foreground")}>{name}</Text>
            <Text style={tw("text-[4.5pt] text-muted")}>
              {time ? formatPermitDateTime(time) : ""}
            </Text>
          </View>
        ) : (
          <Text style={tw("text-[5pt] text-muted")}>Menunggu persetujuan</Text>
        )}
      </View>

      <View style={tw("w-full border-t border-line pt-[2pt]")}>
        <Text style={tw("text-center text-[6.5pt] font-bold text-foreground")}>{role}</Text>
      </View>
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

  const accent = permit.category_color || "#111827";

  const itemsOwner = permit.categories.findIndex((category) => category.selected);
  const vehicleIndex = permit.categories.findIndex((category) => /kendaraan/i.test(category.name));
  const vehicle = [
    permit.vehicle_plate_no && `No. Pol: ${permit.vehicle_plate_no}`,
    permit.vehicle_driver && `Driver: ${permit.vehicle_driver}`,
  ]
    .filter(Boolean)
    .join("     ");

  const rows: Row[] = permit.categories.flatMap((category, index) => {
    const items = index === itemsOwner ? permit.items : [];
    const hint = index === vehicleIndex && vehicle ? vehicle : category.description;

    return (items.length ? items : [null]).map((item, i) => ({
      key: `${category.name}-${item?.id ?? "empty"}`,
      checked: category.selected,
      showBox: i === 0,
      label: i === 0 ? category.name : undefined,
      hint: i === 0 ? hint : undefined,
      jenis: item?.item_name,
      qty: item?.qty,
    }));
  });

  if (vehicleIndex === -1) {
    rows.push({
      key: "vehicle",
      checked: Boolean(vehicle),
      showBox: true,
      label: "Kendaraan",
      hint: vehicle || "No. Pol: ……………     Driver: ……………",
    });
  }

  if (itemsOwner === -1) {
    permit.items.forEach((item) =>
      rows.push({
        key: `item-${item.id}`,
        checked: false,
        showBox: false,
        jenis: item.item_name,
        qty: item.qty,
      }),
    );
  }

  return (
    <Document title={permit.permit_no}>
      <Page
        size="A5"
        orientation="landscape"
        style={[tw("bg-background font-sans"), { padding: PAGE_PADDING }]}
      >
        <View style={[{ height: 5 }, { backgroundColor: accent }]} />

        <View
          style={tw(
            "flex-row items-center justify-between border-b border-border px-[12pt] py-[5pt]",
          )}
        >
          <View style={tw("flex-1 pr-[10pt]")}>
            <Text style={tw("text-[6pt] font-bold uppercase tracking-[0.8pt] text-muted")}>
              {COMPANY.name} · {COMPANY.department}
            </Text>
            <Text style={tw("mt-[2pt] text-[10.5pt] font-bold tracking-tight text-foreground")}>
              SURAT IZIN BARANG DAN KENDARAAN KELUAR
            </Text>
            <View style={tw("mt-[3pt] flex-row items-center gap-[6pt]")}>
              <Text style={tw("text-[6.5pt] font-bold text-foreground")}>
                No. {permit.permit_no}
              </Text>
              {permit.category_name ? (
                <Text
                  style={[tw("text-[6pt] font-bold uppercase tracking-wide"), { color: accent }]}
                >
                  · {permit.category_name}
                </Text>
              ) : null}
            </View>
          </View>

          <Image src={qrImage} style={tw("h-[38pt] w-[38pt]")} />
        </View>

        <View style={tw("flex-1 px-[12pt] pt-[5pt] pb-[3pt]")}>
          <Text style={tw("mb-[3pt] text-[7pt] font-bold text-foreground")}>Identitas Pemohon</Text>
          <View style={tw("flex-row gap-[14pt]")}>
            <View style={tw("flex-1")}>
              <Field label="Nama lengkap" value={permit.requester_name} />
              <Field label="NIK" value={permit.requester_number} />
            </View>
            <View style={tw("flex-1")}>
              <Field label="Departemen" value={permit.department_name} />
              <Field
                label="Waktu keluar"
                value={
                  time ? `${exitDate}, pukul ${time.slice(0, 5).replace(":", ".")} WIB` : exitDate
                }
              />
            </View>
          </View>

          <Text style={tw("mt-[3pt] mb-[4pt] text-[7pt] text-foreground")}>
            Pemohon diizinkan membawa barang dan/atau kendaraan berikut{" "}
            <Text style={tw("font-bold")}>keluar dari area pabrik</Text>:
          </Text>

          <View style={tw("flex-row")} wrap={false}>
            <View style={tw("w-[22pt]")} />
            <View style={tw("flex-1 flex-row border-t border-b border-l border-line")}>
              {[
                { title: "Kategori" },
                { title: "Rincian barang", width: 150 },
                { title: "Jumlah", width: 45 },
              ].map((column) => (
                <Cell key={column.title} width={column.width}>
                  <Text style={tw("text-center text-[6.5pt] font-bold text-foreground")}>
                    {column.title}
                  </Text>
                </Cell>
              ))}
            </View>
          </View>

          {rows.map((row) => (
            <View key={row.key} style={tw("flex-row")} wrap={false}>
              <View style={tw("w-[22pt] justify-center")}>
                {row.showBox ? <Box checked={row.checked} color={accent} /> : null}
              </View>
              <View style={tw("min-h-[12pt] flex-1 flex-row border-b border-l border-line")}>
                <Cell>
                  <Text style={tw("text-[6.5pt] text-foreground")}>
                    <Text style={row.checked ? tw("font-bold") : {}}>{row.label}</Text>
                    {row.hint ? (
                      <Text style={tw("text-[5.5pt] text-muted")}> ({row.hint})</Text>
                    ) : null}
                  </Text>
                </Cell>
                <Cell width={150}>
                  <Text style={tw("text-[6.5pt] text-foreground")}>{row.jenis}</Text>
                </Cell>
                <Cell width={45}>
                  <Text style={tw("text-center text-[6.5pt] font-bold text-foreground")}>
                    {row.qty}
                  </Text>
                </Cell>
              </View>
            </View>
          ))}

          <View style={tw("mt-[5pt] flex-row gap-[14pt]")} wrap={false}>
            <View style={tw("w-[48%]")}>
              <Text style={tw("text-[7pt] text-foreground")}>Keperluan</Text>
              <Text style={tw("mt-[2pt] text-[7pt] font-bold text-foreground")}>
                {permit.purpose || "—"}
              </Text>
            </View>

            <View style={tw("flex-1 gap-[2pt]")}>
              {OWNERSHIP_OPTIONS.map((option) => (
                <View key={option.value} style={tw("flex-row items-end gap-[5pt]")}>
                  <Box checked={permit.ownership_status === option.value} color={accent} />
                  <Text style={tw("w-[95pt] text-[6.5pt] text-foreground")}>{option.label}</Text>
                  <Text
                    style={[
                      tw("flex-1 text-[6pt] text-foreground"),
                      { borderBottomWidth: 0.7, borderBottomStyle: "dotted" },
                    ]}
                  >
                    {option.value === "BORROWED" && permit.ownership_status === "BORROWED"
                      ? permit.borrow_note || " "
                      : " "}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={tw("mt-auto pt-[5pt]")} wrap={false}>
            <View style={tw("flex-row justify-between px-[8pt]")}>
              <Stamp
                title="Diajukan oleh"
                role="Pemohon"
                tone="blue"
                name={permit.created_by_name}
                time={permit.created_at}
              />
              <Stamp
                title="Disetujui oleh"
                role="Supervisor / Manager"
                tone="green"
                name={supervisor?.status === "APPROVED" ? supervisor.decided_by : null}
                time={supervisor?.decided_at}
              />
              <Stamp
                title="Diketahui oleh"
                role="Personalia"
                tone="green"
                name={hr?.status === "APPROVED" ? hr.decided_by : null}
                time={hr?.decided_at}
              />
            </View>

            <View style={tw("mt-[4pt] flex-row")}>
              <Text style={tw("w-[36pt] text-[5.5pt] font-bold text-foreground")}>Catatan :</Text>
              <View style={tw("flex-1")}>
                {NOTES.map((note, index) => (
                  <Text key={note} style={tw("text-[5.5pt] text-foreground")}>
                    {index + 1}. {note}
                  </Text>
                ))}
              </View>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
};
