import { MOCK_SCHOLARSHIPS } from "@/features/scholarshiphub/services/scholarship.mock";

describe("MOCK_SCHOLARSHIPS", () => {
  it("exports a non-empty array", () => {
    expect(Array.isArray(MOCK_SCHOLARSHIPS)).toBe(true);
    expect(MOCK_SCHOLARSHIPS.length).toBeGreaterThan(0);
  });

  it("every item has required Scholarship fields", () => {
    for (const s of MOCK_SCHOLARSHIPS) {
      expect(typeof s.id).toBe("string");
      expect(typeof s.nama).toBe("string");
      expect(typeof s.provider).toBe("string");
      expect(typeof s.deskripsi).toBe("string");
      expect(Array.isArray(s.persyaratan)).toBe(true);
      expect(Array.isArray(s.benefit)).toBe(true);
      expect(typeof s.deadline).toBe("string");
      expect(typeof s.link_pendaftaran).toBe("string");
      expect(typeof s.is_active).toBe("boolean");
    }
  });

  it("every item has a deadline in valid date format", () => {
    for (const s of MOCK_SCHOLARSHIPS) {
      expect(new Date(s.deadline).toString()).not.toBe("Invalid Date");
    }
  });

  it("every item has a unique id", () => {
    const ids = MOCK_SCHOLARSHIPS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("contains at least one item with tipe_pembiayaan 'Penuh'", () => {
    expect(MOCK_SCHOLARSHIPS.some((s) => s.tipe_pembiayaan === "Penuh")).toBe(true);
  });

  it("contains at least one item with tipe_pembiayaan 'Parsial'", () => {
    expect(MOCK_SCHOLARSHIPS.some((s) => s.tipe_pembiayaan === "Parsial")).toBe(true);
  });

  it("all items are active", () => {
    expect(MOCK_SCHOLARSHIPS.every((s) => s.is_active === true)).toBe(true);
  });
});
