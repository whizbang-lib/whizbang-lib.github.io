---
title: Temporal Recurrence
pageType: reference
version: 1.0.0
category: Temporal
order: 3
description: >-
  DST-aware 5-field cron expression parsing and next-fire evaluation across C#
  and PostgreSQL via CronExpression and CronRecurrenceRule.
tags: 'temporal, recurrence, cron, scheduling, timezone, dst'
codeReferences:
  - src/Whizbang.Core/Temporal/CronExpression.cs
  - src/Whizbang.Core/Temporal/CronRecurrenceRule.cs
  - src/Whizbang.Core/Temporal/DefaultRecurrenceRuleFactory.cs
  - src/Whizbang.Core/Temporal/IRecurrenceRule.cs
testReferences:
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Temporal/CronExpressionTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Temporal/CronExpressionCoverageTests.cs
---

# Temporal Recurrence

Whizbang evaluates recurring schedules with `CronExpression` and `CronRecurrenceRule`, matching the PostgreSQL-side cron advance logic so atomic claim-and-advance calculations agree in both C# and SQL.

## Supported 5-Field Cron Syntax

`CronExpression` parses standard 5-field expressions (`minute hour day-of-month month day-of-week`):

- **Wildcards and steps**: `*`, `*/15`, `a-b/n`, `a/n` {verified: CronExpressionTests.EveryMinute_AdvancesOneMinuteAsync, CronExpressionTests.EveryFifteenMinutes_StepAsync}.
- **Lists and ranges**: `1-5`, `9,12,17` {verified: CronExpressionTests.RangeOfMinutes_MatchesWithinAsync, CronExpressionTests.ListOfHours_PicksNextAsync, CronExpressionTests.WeekdaysOnly_SkipsWeekendAsync}.
- **Month and weekday names**: `JAN` to `DEC`, `SUN` to `SAT`, with both `0` and `7` accepted for Sunday {verified: CronExpressionTests.NamedMonthAndDom_MatchesAsync, CronExpressionTests.SundayAsSeven_EqualsZeroAsync}.
- **Vixie-cron OR semantics**: When both day-of-month and day-of-week are restricted, a date matches when either matches {verified: CronExpressionTests.DomAndDowBothRestricted_OrSemanticsAsync}.

## Evaluating Next Fire with Time Zones

Evaluate next-fire instants in a `TimeZoneInfo` so wall-clock schedules handle daylight saving transitions correctly {verified: CronExpressionTests.TimeZone_NineAmLocalConvertsToUtcAsync, CronExpressionTests.TimeZone_SpringForwardSkipsMissingHourAsync}:

```csharp{title="Parse a cron expression and compute the next fire time" description="Parses a weekday 9:00 AM expression and computes the next UTC fire time using an explicit TimeZoneInfo." framework="NET10" category="Temporal" difficulty="BEGINNER" tags=["temporal", "cron", "recurrence", "timezone"] tests=["CronExpressionTests.DailyAtNine_NextIsSameDayWhenBeforeAsync", "CronExpressionTests.TimeZone_NineAmLocalConvertsToUtcAsync", "CronExpressionTests.Parse_RejectsMalformedAsync"]}
using Whizbang.Core.Temporal;

var cron = CronExpression.Parse("0 9 * * MON-FRI");
var eastern = TimeZoneInfo.FindSystemTimeZoneById("America/New_York");

var nextUtc = cron.NextOccurrenceAfter(DateTimeOffset.UtcNow, eastern);
```

Malformed or null expressions fail immediately with `FormatException` or `ArgumentNullException` {verified: CronExpressionTests.Parse_RejectsMalformedAsync, CronExpressionTests.Parse_RejectsNullAsync}.

## See Also

- [Temporal Engine](./temporal-engine.md)
- [Temporal Pre-Fire Hook](./pre-fire-hook.md)
- [Saga Deadlines](./saga-deadlines.md)
