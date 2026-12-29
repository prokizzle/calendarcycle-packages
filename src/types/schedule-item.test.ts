import { describe, expect, it } from "vitest";
import {
  claudeParseResponseSchema,
  parsedScheduleItemSchema,
  scheduleItemSchema,
  type ParsedScheduleItem,
  type ScheduleItem,
} from "./schedule-item";

const PROTOCOL_ID = "6f1c2b9e-3d4a-4c5b-9e8f-1a2b3c4d5e6f";
const ITEM_ID = "0b7e4a1c-8f2d-4e6a-b3c5-d7e9f1a2b3c4";

const glp1Titration: ScheduleItem = {
  id: ITEM_ID,
  protocolId: PROTOCOL_ID,
  protocolVersion: 1,
  itemName: "Semaglutide",
  doseUnit: "mg",
  frequencyType: "specific_days",
  specificDays: ["mon"],
  timeOfDay: "morning",
  morningTime: "08:00",
  eveningTime: null,
  isOptional: false,
  notes: "Weekly injection, titrate every 4 weeks",
  doseType: "ramp",
  flatDose: null,
  rampStartDose: 0.25,
  rampEndDose: 1,
  rampStep: 0.25,
  rampStepFrequency: "every_x_days",
  rampStepDays: 28,
  rampThenReverse: false,
};

const dailySupplement: ParsedScheduleItem = {
  itemName: "Magnesium glycinate",
  doseUnit: "mg",
  frequencyType: "daily",
  specificDays: null,
  timeOfDay: "bedtime",
  isOptional: false,
  notes: null,
  doseType: "flat",
  flatDose: 400,
  rampStartDose: null,
  rampEndDose: null,
  rampStep: null,
  rampStepFrequency: null,
  rampStepDays: null,
  rampThenReverse: null,
};

describe("scheduleItemSchema", () => {
  it("accepts a weekly GLP-1 titration schedule", () => {
    const result = scheduleItemSchema.parse(glp1Titration);

    expect(result.itemName).toBe("Semaglutide");
    expect(result.rampStepDays).toBe(28);
  });

  it("accepts a flat-dose peptide taken every other day", () => {
    const peptide: ScheduleItem = {
      ...glp1Titration,
      itemName: "BPC-157",
      doseUnit: "mcg",
      frequencyType: "eod",
      specificDays: null,
      doseType: "flat",
      flatDose: 250,
      rampStartDose: null,
      rampEndDose: null,
      rampStep: null,
      rampStepFrequency: null,
      rampStepDays: null,
      rampThenReverse: null,
    };

    expect(scheduleItemSchema.safeParse(peptide).success).toBe(true);
  });

  it("rejects an empty item name", () => {
    const result = scheduleItemSchema.safeParse({
      ...glp1Titration,
      itemName: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an item that has no itemName", () => {
    const { itemName: _omitted, ...withoutName } = glp1Titration;

    const result = scheduleItemSchema.safeParse(withoutName);

    expect(result.success).toBe(false);
  });

  it("rejects a non-positive flat dose", () => {
    const result = scheduleItemSchema.safeParse({
      ...glp1Titration,
      doseType: "flat",
      flatDose: 0,
    });

    expect(result.success).toBe(false);
  });
});

describe("parsedScheduleItemSchema", () => {
  it("accepts a daily supplement", () => {
    expect(parsedScheduleItemSchema.parse(dailySupplement)).toEqual(
      dailySupplement,
    );
  });

  it("rejects an unknown frequency type", () => {
    const result = parsedScheduleItemSchema.safeParse({
      ...dailySupplement,
      frequencyType: "hourly",
    });

    expect(result.success).toBe(false);
  });
});

describe("claudeParseResponseSchema", () => {
  it("accepts parsed items with clarification prompts", () => {
    const response = claudeParseResponseSchema.parse({
      items: [dailySupplement],
      clarificationsNeeded: ["What time do you take vitamin D?"],
    });

    expect(response.items).toHaveLength(1);
    expect(response.items[0]?.itemName).toBe("Magnesium glycinate");
  });
});
