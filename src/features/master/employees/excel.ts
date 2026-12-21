import type { WorkBook } from "xlsx";
import {
  EMPLOYEE_IMPORT_DEFAULT_LEVEL,
  EMPLOYEE_IMPORT_HEADERS,
  EMPLOYEE_IMPORT_MAX_ROWS,
  EMPLOYEE_IMPORT_SHEET_NAME,
  EMPLOYEE_IMPORT_TEMPLATE_FILE,
  EMPLOYEE_IMPORT_TEXT_COLUMNS,
  LEVEL_LABELS,
} from "./constants";
import type { Department, EmployeeImportResult, EmployeeImportRow, EmployeeLevel } from "./types";

const normalize = (value: unknown) =>
  String(value ?? "")
    .trim()
    .toLowerCase();

const readCell = (cells: unknown[], index: number) => String(cells[index] ?? "").trim();

const normalizeEmployeeNumber = (value: string) =>
  /^\d{1,5}$/.test(value) ? value.padStart(6, "0") : value;

export const downloadEmployeeTemplate = async (departmentNames: string[]) => {
  const XLSX = await import("xlsx");

  const levelLabels = Object.values(LEVEL_LABELS);

  const sheet = XLSX.utils.aoa_to_sheet([[...EMPLOYEE_IMPORT_HEADERS]]);

  for (let r = 1; r <= EMPLOYEE_IMPORT_MAX_ROWS; r++) {
    for (const c of EMPLOYEE_IMPORT_TEXT_COLUMNS) {
      sheet[XLSX.utils.encode_cell({ r, c })] = { t: "s", v: "", z: "@" };
    }
  }

  sheet["!ref"] = XLSX.utils.encode_range({
    s: { r: 0, c: 0 },
    e: { r: EMPLOYEE_IMPORT_MAX_ROWS, c: EMPLOYEE_IMPORT_HEADERS.length - 1 },
  });
  sheet["!cols"] = [{ wch: 12 }, { wch: 28 }, { wch: 24 }, { wch: 14 }, { wch: 28 }];

  const guide = XLSX.utils.aoa_to_sheet([
    ["Petunjuk pengisian"],
    [
      `Isi data mulai baris 2 pada sheet ${EMPLOYEE_IMPORT_SHEET_NAME}. Maksimal ${EMPLOYEE_IMPORT_MAX_ROWS} baris.`,
    ],
    [],
    ["Kolom", "Aturan", "Contoh"],
    ["NIK", "6 digit terakhir, hanya angka", "123456"],
    ["Nama lengkap", "Wajib diisi", "Cloud Strife"],
    ["Departemen", "Harus sama dengan nama di sheet Referensi", departmentNames[0] ?? ""],
    [
      "Level",
      "Opsional. Pilih dari sheet Referensi. Jika kosong, dianggap Staff",
      levelLabels[0] ?? "",
    ],
    [
      "NIK atasan",
      "Opsional. Lebih dari satu dipisah koma. Kosongkan untuk level Manager",
      "654321, 111222",
    ],
  ]);

  guide["!cols"] = [{ wch: 16 }, { wch: 64 }, { wch: 24 }];

  const rowCount = Math.max(departmentNames.length, levelLabels.length);

  const reference = XLSX.utils.aoa_to_sheet([
    ["Departemen", "Level"],
    ...Array.from({ length: rowCount }, (_, i) => [departmentNames[i] ?? "", levelLabels[i] ?? ""]),
  ]);

  reference["!cols"] = [{ wch: 28 }, { wch: 18 }];

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, sheet, EMPLOYEE_IMPORT_SHEET_NAME);
  XLSX.utils.book_append_sheet(workbook, guide, "Petunjuk");
  XLSX.utils.book_append_sheet(workbook, reference, "Referensi");

  XLSX.writeFile(workbook, EMPLOYEE_IMPORT_TEMPLATE_FILE);
};

export const parseEmployeeFile = async (
  file: File,
  departments: Department[],
): Promise<EmployeeImportResult> => {
  const XLSX = await import("xlsx");

  let workbook: WorkBook;

  try {
    workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
  } catch {
    return { ok: false, message: "File tidak dapat dibaca. Pastikan formatnya .xlsx." };
  }

  const sheet =
    workbook.Sheets[EMPLOYEE_IMPORT_SHEET_NAME] ?? workbook.Sheets[workbook.SheetNames[0]];

  if (!sheet) {
    return { ok: false, message: "File tidak memiliki sheet." };
  }

  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: false,
    defval: "",
  });

  const [header = [], ...body] = matrix;

  const isHeaderValid = EMPLOYEE_IMPORT_HEADERS.every(
    (label, i) => normalize(header[i]) === normalize(label),
  );

  if (!isHeaderValid) {
    return {
      ok: false,
      message: `Header kolom tidak sesuai template. Urutan yang benar: ${EMPLOYEE_IMPORT_HEADERS.join(", ")}.`,
    };
  }

  const filled = body
    .map((cells, index) => ({ cells, row: index + 2 }))
    .filter(({ cells }) => cells.some((cell) => String(cell ?? "").trim() !== ""));

  if (filled.length === 0) {
    return { ok: false, message: "File tidak berisi data karyawan." };
  }

  if (filled.length > EMPLOYEE_IMPORT_MAX_ROWS) {
    return {
      ok: false,
      message: `Jumlah baris melebihi batas ${EMPLOYEE_IMPORT_MAX_ROWS}. Pecah file menjadi beberapa bagian.`,
    };
  }

  const departmentIdByName = new Map(
    departments.map((department) => [normalize(department.name), department.id]),
  );

  const levelByText = new Map<string, EmployeeLevel>();

  for (const [code, label] of Object.entries(LEVEL_LABELS)) {
    levelByText.set(normalize(code), code as EmployeeLevel);
    levelByText.set(normalize(label), code as EmployeeLevel);
  }

  const firstRowByNik = new Map<string, number>();

  const rows = filled.map(({ cells, row }): EmployeeImportRow => {
    const errors: string[] = [];

    const employeeNumber = normalizeEmployeeNumber(readCell(cells, 0));
    const fullName = readCell(cells, 1);
    const departmentName = readCell(cells, 2);
    const levelLabel = readCell(cells, 3);

    const approverIds = [
      ...new Set(
        readCell(cells, 4)
          .split(/[,;\n]/)
          .map((value) => normalizeEmployeeNumber(value.trim()))
          .filter(Boolean),
      ),
    ];

    if (!/^\d{6}$/.test(employeeNumber)) {
      errors.push("NIK harus 6 digit angka");
    } else if (firstRowByNik.has(employeeNumber)) {
      errors.push(`NIK sama dengan baris ${firstRowByNik.get(employeeNumber)}`);
    } else {
      firstRowByNik.set(employeeNumber, row);
    }

    if (!fullName) {
      errors.push("Nama lengkap wajib diisi");
    }

    const departmentId = departmentIdByName.get(normalize(departmentName)) ?? null;

    if (!departmentName) {
      errors.push("Departemen wajib diisi");
    } else if (!departmentId) {
      errors.push(`Departemen "${departmentName}" tidak ditemukan`);
    }

    const level = levelLabel
      ? (levelByText.get(normalize(levelLabel)) ?? null)
      : EMPLOYEE_IMPORT_DEFAULT_LEVEL;

    if (levelLabel && !level) {
      errors.push(`Level "${levelLabel}" tidak dikenal`);
    }

    const invalidApprovers = approverIds.filter((id) => !/^\d{6}$/.test(id));

    if (invalidApprovers.length > 0) {
      errors.push(`NIK atasan tidak valid: ${invalidApprovers.join(", ")}`);
    }

    if (approverIds.includes(employeeNumber)) {
      errors.push("Atasan tidak boleh diri sendiri");
    }

    if (level === "MANAGER" && approverIds.length > 0) {
      errors.push("Manager tidak memiliki atasan");
    }

    return {
      row,
      employee_number: employeeNumber,
      full_name: fullName,
      department_name: departmentName,
      department_id: departmentId,
      level,
      level_label: levelLabel || LEVEL_LABELS[EMPLOYEE_IMPORT_DEFAULT_LEVEL],
      approver_employee_numbers: approverIds,
      errors,
    };
  });

  return { ok: true, rows };
};
