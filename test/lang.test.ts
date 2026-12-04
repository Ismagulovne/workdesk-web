import { describe, expect, it } from "vitest";
import { brand, resolveLang, sourceLabel, translate } from "../src/lang";

describe("lang (port of src/lang.rs)", () => {
  it("follows the saved language, then the browser locale", () => {
    expect(resolveLang("", "ru-RU")).toBe("ru");
    expect(resolveLang("", "ru_RU")).toBe("ru");
    expect(resolveLang("default", "ru")).toBe("ru");
    expect(resolveLang("en", "ru-RU")).toBe("en");
    // казахский: браузер kk, таблица RustDesk kz
    expect(resolveLang("", "kk-KZ")).toBe("kz");
    expect(resolveLang("", "kk")).toBe("kz");
    expect(resolveLang("kz", "en-US")).toBe("kz");
  });

  it("translates to Kazakh", () => {
    expect(translate("kk-KZ", "Remote ID", "")).toBe("Қашықтағы ID");
    expect(translate("kk-KZ", "no-such-key-zz", "")).toBe("no-such-key-zz");
  });

  it("translates to Russian and falls back to English, then to the key", () => {
    expect(translate("ru-RU", "Address book", "")).toBe("Адресная книга");
    expect(translate("en-US", "Address book", "")).toBe("Address book");
    expect(translate("ru-RU", "no-such-key-zz", "")).toBe("no-such-key-zz");
    // unknown locale uses the English table (desk_tip has an English text)
    expect(translate("xx", "desk_tip", "")).not.toBe("desk_tip");
  });

  it("fills {placeholders}", () => {
    expect(translate("en", "{3} sessions", "")).toContain("3");
  });
});

describe("lang placeholders are literal", () => {
  it("keeps $ patterns in the value as they are", () => {
    expect(translate("en", "{$&$'} sessions", "")).toContain("$&$'");
  });
});

describe("brand WorkDesk", () => {
  it("shows WorkDesk instead of the original product name", () => {
    expect(translate("ru-RU", "Confirm RustDesk password", "")).not.toMatch(/RustDesk/);
    expect(translate("en", "About RustDesk", "")).toBe("About WorkDesk");
  });
  it("keeps server product names and the based-on notice", () => {
    expect(brand("RustDesk Server Pro")).toBe("RustDesk Server Pro");
    expect(brand("Основано на RustDesk")).toBe("Основано на RustDesk");
    expect(brand("Показать RustDesk")).toBe("Показать WorkDesk");
    expect(brand("RustDesk негізінде")).toBe("RustDesk негізінде");
    expect(brand("ЕСКЕРТПЕ: RustDesk server OSS бұл ерекшелікті қамтымайды.")).toContain("RustDesk server OSS");
    expect(brand("RustDesk'ті көрсету")).toBe("WorkDesk'ті көрсету");
  });
});

describe("подпись «исходный код» (AGPL-3.0)", () => {
  it("на языке интерфейса, иначе по-английски", () => {
    expect(sourceLabel("", "ru-RU")).toBe("Исходный код (AGPL-3.0)");
    expect(sourceLabel("", "en-US")).toBe("Source code (AGPL-3.0)");
    expect(sourceLabel("", "kk-KZ")).toBe("Бастапқы код (AGPL-3.0)");
    expect(sourceLabel("kz", "ru-RU")).toBe("Бастапқы код (AGPL-3.0)");
    expect(sourceLabel("", "uk-UA")).toBe("Source code (AGPL-3.0)");
  });
});
