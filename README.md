# @prokizzle/dose-schedule

Zod schemas and TypeScript types for dosing schedules: peptides, GLP-1
medications and daily supplements. A schedule can be parsed from free text,
stored with a version history and exported to a calendar.

> This package is not published to npm yet. The API can change.

## What it models

| Concept | Schema | Notes |
| --- | --- | --- |
| Protocol | `protocolSchema` | A named plan with a start date, an end date and a version number. |
| Schedule item | `scheduleItemSchema` | One item in a protocol: its name, unit, frequency, time of day and dose. |
| Parsed item | `parsedScheduleItemSchema` | The shape an LLM parser returns before ids and versions are added. |
| Calendar event | `calendarEventSchema` | One dated event for export to Google Calendar or an iCal feed. |
| Protocol version | `protocolVersionSchema` | A snapshot of the schedule items at one version. |

### Frequency

`frequencyType` is one of:

- `daily`
- `eod` (every other day)
- `specific_days` (set `specificDays`, for example `["mon", "thu"]`)
- `before_workout`

### Dose types

- `flat`: the same dose each time (`flatDose`).
- `ramp`: a titration from `rampStartDose` to `rampEndDose` by `rampStep`.
  Steps happen `daily`, `weekly` or `every_x_days` (set `rampStepDays`).
  Set `rampThenReverse` to taper back down after the end dose.

## Examples

A weekly GLP-1 titration that steps up every 4 weeks:

```ts
import { scheduleItemSchema } from "@prokizzle/dose-schedule";

const item = scheduleItemSchema.parse({
  id: crypto.randomUUID(),
  protocolId,
  protocolVersion: 1,
  itemName: "Semaglutide",
  doseUnit: "mg",
  frequencyType: "specific_days",
  specificDays: ["mon"],
  timeOfDay: "morning",
  morningTime: "08:00",
  eveningTime: null,
  isOptional: false,
  notes: null,
  doseType: "ramp",
  flatDose: null,
  rampStartDose: 0.25,
  rampEndDose: 1,
  rampStep: 0.25,
  rampStepFrequency: "every_x_days",
  rampStepDays: 28,
  rampThenReverse: false,
});
```

A daily supplement at bedtime:

```ts
import { parsedScheduleItemSchema } from "@prokizzle/dose-schedule";

parsedScheduleItemSchema.parse({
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
});
```

## Development

```sh
npm ci
npm run check   # typecheck, test, build
```

## Disclaimer

This package describes schedules as data. It does not give medical advice
or check doses. Follow the instructions of a licensed clinician.
