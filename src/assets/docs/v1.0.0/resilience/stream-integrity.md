---
title: Stream Integrity
pageType: guide
version: 1.0.0
category: Resilience
order: 4
description: Cross-service anti-entropy — continuity checkpoints, digest audits, and idempotent re-delivery repair; report-only by default, self-healing as the opt-in
tags: 'stream-integrity, anti-entropy, re-delivery, backfill, digest, manifest, continuity, checkpoint, repair, cross-service, bootstrap'
codeReferences:
  - src/Whizbang.Rules/TypeRules.cs
  - src/Whizbang.Rules/RuleSet.cs
  - src/Whizbang.Rules/RuleSemantics.cs
  - src/Whizbang.Rules/EligibilitySql.cs
  - src/Whizbang.Rules/rule-semantics.golden.txt
  - src/Whizbang.Rules/rules-version.txt
  - src/Whizbang.Core/Messaging/RuleFingerprint.cs
  - src/Whizbang.Core/Messaging/RuleFingerprintSource.cs
  - src/Whizbang.Core/Messaging/IntegrityPairGuard.cs
  - src/Whizbang.Core/Messaging/IntegrityPairGuardOptions.cs
  - src/Whizbang.Data.Postgres/Migrations/460_CutsCarryTheirDigest.sql
  - src/Whizbang.Data.Postgres/Migrations/461_SupersedingTypesCountTheKey.sql
  - src/Whizbang.Data.Postgres/Migrations/459_UnchangedOriginsAreNotAsked.sql
  - src/Whizbang.Data.Postgres/Migrations/458_FullHistoryCompareRunsInSlices.sql
  - src/Whizbang.Core/Messaging/IntegrityCheckOptions.cs
  - src/Whizbang.Core/Observability/IntegrityTracing.cs
  - src/Whizbang.Data.Postgres/Migrations/490_IntegritySealReading.sql
  - src/Whizbang.Data.Postgres/Migrations/491_DeficitRowsKeepTheirTrace.sql
  - src/Whizbang.Data.Postgres/Migrations/492_SealReadingCountsTheOpenWindow.sql
  - src/Whizbang.Data.Postgres/Migrations/493_RedeliveredBucketsShortAgainAreCounted.sql
  - src/Whizbang.Data.Postgres/Migrations/494_CutsAwaitingTheSeal.sql
  - src/Whizbang.Core/Messaging/IntegrityHistoryMoved.cs
  - dashboards/grafana/whizbang-integrity.json
  - dashboards/prometheus/whizbang-integrity-alerts.yml
  - src/Whizbang.Data.Postgres/Migrations/450_SealedEpochsRecordWhenTheyWereSealed.sql
  - src/Whizbang.Data.EFCore.Postgres/IntegritySweepScheduler.cs
  - src/Whizbang.Data.Postgres/Migrations/452_HeldFoldIsMaintainedAsRowsChange.sql
  - src/Whizbang.Data.Postgres/Migrations/453_DigestPathsShareOneEligibilityRule.sql
  - src/Whizbang.Data.Postgres/Migrations/constants.txt
  - src/Whizbang.Data.EFCore.Postgres/DigestRuleSql.cs
  - src/Whizbang.Data.Postgres/Migrations/214_AtMostOnceEventsCarryAFlag.sql
  - src/Whizbang.Core/Messaging/IntegrityCheckpoint.cs
  - src/Whizbang.Core/Messaging/IntegrityDomainOwnership.cs
  - src/Whizbang.Core/Messaging/OriginReattribution.cs
  - src/Whizbang.Core/Workers/OriginReattributionWorker.cs
  - src/Whizbang.Core/Routing/OwnedNamespaceMatcher.cs
  - src/Whizbang.Data.Postgres/Migrations/325_LocalLaneFollowsOwnership.sql
  - src/Whizbang.Core/Messaging/IntegrityAudit.cs
  - src/Whizbang.Core/Messaging/IntegrityGapTracker.cs
  - src/Whizbang.Core/Workers/IntegrityCheckpointWorker.cs
  - src/Whizbang.Core/Workers/IntegrityAuditWorker.cs
  - src/Whizbang.Core/Transports/ControlPlaneDestination.cs
  - src/Whizbang.Data.EFCore.Postgres/IntegrityCheckpointReceptor.cs
  - src/Whizbang.Data.EFCore.Postgres/IntegrityManifestReceptors.cs
  - src/Whizbang.Core/Messaging/Redelivery.cs
  - src/Whizbang.Core/SystemEvents/AuditLedgerRebuild.cs
  - src/Whizbang.Data.EFCore.Postgres/AuditRebuildRequestReceptor.cs
  - src/Whizbang.Core/Minting/RedeliveryComposite.cs
  - src/Whizbang.Core/Messaging/RedeliveryAnswerWindow.cs
  - src/Whizbang.Core/Messaging/RedeliveryPump.cs
  - src/Whizbang.Core/Messaging/RedeliveryAnswerPublication.cs
  - src/Whizbang.Data.Postgres/Migrations/431_AWholeTypeAnswerIsJudgedWhole.sql
  - src/Whizbang.Core/Workers/SubscriptionExpansionWorker.cs
  - src/Whizbang.Core/Observability/StreamIntegrityMetrics.cs
  - src/Whizbang.Data.EFCore.Postgres/RedeliveryRequestReceptor.cs
  - src/Whizbang.Core/Messaging/StreamRedeliveryRequester.cs
  - src/Whizbang.Core/Messaging/RedeliveryRequestDispatch.cs
  - src/Whizbang.Hosting.AspNet/StreamRedeliveryEndpoints.cs
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Data.Postgres/Migrations/087_StreamDigests.sql
  - src/Whizbang.Data.Postgres/Migrations/086_ConsumedTypeRegistry.sql
  - src/Whizbang.Data.EFCore.Postgres/EFCoreWorkCoordinator.cs
  - src/Whizbang.Core/Workers/TransportConsumerWorker.cs
  - src/Whizbang.Data.EFCore.Postgres/IntegrityCheckpointReceptorRegistrar.cs
  - src/Whizbang.Core/Workers/ReceivedOriginStampMonitor.cs
  - src/Whizbang.Generators/MessageJsonContextGenerator.cs
  - src/Whizbang.Core/SystemEvents/DigestExemptTypes.cs
  - src/Whizbang.Data.Postgres/Migrations/216_AuditRecordPositionAndDigestExemption.sql
  - src/Whizbang.Data.Postgres/Migrations/228_StreamsNeverMixEphemeralAndSourcedEvents.sql
  - src/Whizbang.Core/Messaging/RedeliveryReconciliation.cs
  - src/Whizbang.Core/Messaging/IntegrityRepairLedger.cs
  - src/Whizbang.Data.EFCore.Postgres/CoordinatorIntegrityRepairLedger.cs
  - src/Whizbang.Data.Postgres/Migrations/249_RedeliveredHistoryAdoptsItsOrigin.sql
  - src/Whizbang.Data.Postgres/Migrations/250_TypeDigestWaitsForTheStamp.sql
  - src/Whizbang.Data.EFCore.Postgres/PerspectiveCoverageGapSql.cs
  - src/Whizbang.Core/Messaging/StreamIntegrityOptionsValidator.cs
  - src/Whizbang.Core/Messaging/IIntegrityRepairLedger.cs
  - src/Whizbang.Data.Postgres/Migrations/251_RepairDrainClaimsOnlyDeficits.sql
  - src/Whizbang.Data.Postgres/Migrations/252_RepairRestoresWhatDeduplicationRemembers.sql
  - src/Whizbang.Data.Postgres/Migrations/253_RedeliveredOriginChecksTheFirstHop.sql
  - src/Whizbang.Core/Messaging/CompositeInboxFanout.cs
  - src/Whizbang.Data.Postgres/Migrations/301_StreamDigestsAreFoundByStream.sql
  - src/Whizbang.Data.Postgres/Migrations/302_IntegrityDeliveriesWaitForTheMaintainer.sql
  - src/Whizbang.Core/Workers/IntegrityDeliveryWorker.cs
  - src/Whizbang.Core/Workers/IntegrityAdmission.cs
  - src/Whizbang.Core/Workers/RepairDrainWorker.cs
  - src/Whizbang.Core/Workers/HousekeepingCoordinator.cs
  - src/Whizbang.Core/Messaging/IntegrityDeferringReceptor.cs
  - src/Whizbang.Core/Messaging/IntegrityDeliveryRegistration.cs
  - src/Whizbang.Core/Messaging/IntegrityDeliveryRegistry.cs
  - src/Whizbang.Core/Messaging/IntegrityDeliveryId.cs
  - src/Whizbang.Core/Startup/MaintainerDuty.cs
  - src/Whizbang.Data.Postgres/Migrations/320_RepairWaitsForItsAnswer.sql
  - src/Whizbang.Data.Postgres/Migrations/395_ARepairSendThatFailsIsWithdrawn.sql
  - src/Whizbang.Core/Workers/MaintenanceWorker.cs
  - src/Whizbang.Core/Messaging/IConsumerRegistry.cs
  - src/Whizbang.Core/Messaging/ConsumedMessageTypes.cs
  - src/Whizbang.Core/Workers/RepairTopicResolver.cs
  - src/Whizbang.Core/Transports/IntegrityControlDestination.cs
  - src/Whizbang.Data.Postgres/Migrations/331_LedgerKeepsOnlyConsumedTypes.sql
  - src/Whizbang.Data.Postgres/Migrations/332_DigestWindowsReadOnlyTheirWindow.sql
  - src/Whizbang.Data.Postgres/Migrations/335_RedeliveryReconcilesRunAsABatch.sql
  - src/Whizbang.Core/Workers/SubscriptionBackfillWorker.cs
  - src/Whizbang.Core/Messaging/SubscriptionBackfill.cs
  - src/Whizbang.Data.EFCore.Postgres/BackfillWindowAnswerReceptor.cs
  - src/Whizbang.Data.Postgres/SubscriptionBackfillSql.cs
  - src/Whizbang.Data.Postgres/Migrations/334_PacedSubscriptionBackfill.sql
  - src/Whizbang.Data.Postgres/ConcurrentIndexBuild.cs
  - src/Whizbang.Core/Messaging/IntegrityDigestMath.cs
  - src/Whizbang.Core/Messaging/IntegrityGapTrackerState.cs
  - src/Whizbang.Data.Postgres/StreamDigestIdLaneBackfill.cs
  - src/Whizbang.Data.EFCore.Postgres/StreamDigestIdLaneBackfillMaintenanceStep.cs
  - src/Whizbang.Data.Postgres/Migrations/336_StreamDigestsFoldThroughOneHelper.sql
  - src/Whizbang.Data.Postgres/Migrations/337_StreamDigestIdLanesBackfill.sql
  - src/Whizbang.Data.Postgres/Migrations/338_RepairNamesTheMissingEvent.sql
  - src/Whizbang.Data.Postgres/Migrations/339_IntegrityGapTrackerSurvivesARestart.sql
  - src/Whizbang.Core/Workers/IntegrityLedgerRecheckWorker.cs
  - src/Whizbang.Core/Messaging/MisattributedOrigin.cs
  - src/Whizbang.Core/Workers/InboxDispatchWorker.cs
  - src/Whizbang.Data.Postgres/MisattributedOriginCorrectionStep.cs
  - src/Whizbang.Data.Postgres/Migrations/346_MisattributedOriginCorrection.sql
  - src/Whizbang.Data.Postgres/Migrations/347_DigestWindowsReadTheirTypes.sql
  - src/Whizbang.Data.Postgres/Migrations/348_IdleLedgerRecheck.sql
  - src/Whizbang.Data.Postgres/Migrations/357_AnAnswerMarksOnlyWhatItCovered.sql
  - src/Whizbang.Data.Postgres/Migrations/369_RepairAnswersAreAbsorbedCheaply.sql
  - src/Whizbang.Data.Postgres/Migrations/370_LedgerForgetsANonOwnersRows.sql
  - src/Whizbang.Data.Postgres/Migrations/371_RepairAnswersAreCapped.sql
  - src/Whizbang.Data.Postgres/Migrations/372_LedgerAgesOutUnownedTypes.sql
  - src/Whizbang.Data.Postgres/Migrations/373_LedgerGaugesCountDataLeftToHeal.sql
  - src/Whizbang.Core/Observability/IntegrityCompletion.cs
  - src/Whizbang.Core/Messaging/RepairReceptorGate.cs
  - src/Whizbang.Core/Messaging/RunOnRepairAttribute.cs
  - src/Whizbang.Core/Messaging/HandledLedgerAnswer.cs
  - src/Whizbang.Core/Messaging/ReceptorInvoker.cs
  - src/Whizbang.Data.Postgres/CoordinatorRetentionSql.cs
  - src/Whizbang.Data.Postgres/Migrations/404_AnsweredRowsAreRecheckedFirst.sql
  - src/Whizbang.Data.Postgres/Migrations/405_TheLedgerCountsWhatItOpensAndCloses.sql
  - src/Whizbang.Data.Postgres/Migrations/406_LedgerGaugesSplitBucketsByKind.sql
  - src/Whizbang.Data.Postgres/Migrations/407_IntegrityCompletionIsReportedDirectly.sql
  - src/Whizbang.Data.Postgres/Migrations/408_ASealFallsOnlyAsFarAsARewriteReached.sql
  - src/Whizbang.Data.Postgres/Migrations/409_RepairedEventsRunOnlyReceptorsThatNeverRan.sql
  - src/Whizbang.Data.Postgres/Migrations/375_LedgerRowsWithoutAWindowAreRechecked.sql
  - src/Whizbang.Data.EFCore.Postgres/UnsequencedDigestCompactionStep.cs
  - src/Whizbang.Data.Postgres/Migrations/535_PairHaltsSurviveARestart.sql
  - src/Whizbang.Data.Postgres/Migrations/906_APairHaltKeepsTheVersionsThePeerSupports.sql
  - src/Whizbang.Rules/RuleNegotiation.cs
  - src/Whizbang.Rules/RuleVersions.cs
  - src/Whizbang.Rules/rule-versions.txt
  - src/Whizbang.Data.Postgres/Migrations/382_LargeWindowsAreWalkedAcrossAudits.sql
  - src/Whizbang.Data.Postgres/Migrations/383_AWholeTypeAnswerThatBringsNothingStopsTheAsking.sql
  - src/Whizbang.Data.Postgres/Migrations/384_AProvenTypeForgetsItsStreamRows.sql
  - src/Whizbang.Data.EFCore.Postgres/OriginPositionReceptors.cs
  - src/Whizbang.Data.Postgres/OriginPositionFillStep.cs
  - src/Whizbang.Data.Postgres/Migrations/907_ARecheckWalksAWideWindow.sql
  - src/Whizbang.Data.Postgres/Migrations/908_ReceivedEventsArchivedToAnObjectStoreWithoutAPositionArePlaced.sql
  - src/Whizbang.Data.Postgres/Migrations/910_AnEventTheOriginNeverStoredIsResolved.sql
  - src/Whizbang.Data.Postgres/Migrations/924_ARecheckIsAnsweredForItsRowsStreams.sql
  - src/Whizbang.Data.Postgres/Migrations/995_AnAnswerFindingAnotherAnswersEventsIsHealed.sql
  - src/Whizbang.Data.Postgres/Migrations/996_AnAnswerNeverComparedIsAskedAgain.sql
  - src/Whizbang.Data.Postgres/Migrations/997_AnAnsweredTypeLaneIsRechecked.sql
  - src/Whizbang.Core/Messaging/IntegrityEpochGrid.cs
  - src/Whizbang.Data.Postgres/Migrations/1030_AnArchivedRowIsProvenByTheWindowsItJoins.sql
  - src/Whizbang.Data.Postgres/Migrations/1031_ASealAdvanceHealsTheStreamRowsBelowIt.sql
  - src/Whizbang.Data.Postgres/Migrations/1032_ATypeNeitherSideHoldsHealsItsLanes.sql
  - src/Whizbang.Data.Postgres/Migrations/1033_AnOriginAnnouncesTheCutsItCouldNotCarry.sql
  - src/Whizbang.Data.Postgres/Migrations/1034_OverlappingWindowsOfTheSameEventsProveARow.sql
  - src/Whizbang.Data.Postgres/Migrations/1035_ACutFloorNamesTheOriginsFirstPositionKept.sql
  - src/Whizbang.Data.Postgres/Migrations/1036_AnArchivedStreamsLaneSplitIsReturnedByItsBucket.sql
  - src/Whizbang.Data.Postgres/Migrations/1037_ATypeWindowReadsOnlyThePositionsItFoldsLive.sql
  - src/Whizbang.Data.Postgres/Migrations/1090_ArchivedHistoryStillSettlesItsWindow.sql
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Data.Postgres/Migrations/1160_AnOriginPlacesALegacyChildByItsOrdinalAndType.sql
  - src/Whizbang.Data.Postgres/Migrations/1170_AGivenUpRowIsRecheckedWhateverItsLastReport.sql
  - src/Whizbang.Data.Postgres/Migrations/1171_AReArmedTypeLaneIsAskedAgainByTheDrain.sql
  - src/Whizbang.Data.Postgres/Migrations/1172_ARewriteRecordsTheTypesItTouched.sql
  - src/Whizbang.Data.Postgres/Migrations/1173_AnArchivedRowIsProvenByTheEventsPlacedInItsWindows.sql
  - src/Whizbang.Data.Postgres/Migrations/1174_EachTypesWalkResumesWhereItsOwnStopped.sql
  - src/Whizbang.Data.Postgres/Migrations/1175_APurgedEventKeepsItsPosition.sql
  - src/Whizbang.Data.Postgres/PostgresArchivedRedeliverySource.cs
  - src/Whizbang.Core/Messaging/ArchivedRedelivery.cs
  - src/Whizbang.Core/Messaging/LegacyCompositeChildIds.cs
  - src/Whizbang.Data.Postgres/OriginPositionStore.cs
  - src/Whizbang.Data.Postgres/Migrations/1204_ReceivedHistoryIsGivenItsOriginStreamVersion.sql
  - src/Whizbang.Data.Postgres/Migrations/1275_AnEventAnotherServiceWroteStaysInItsLane.sql
  - src/Whizbang.Data.Postgres/Migrations/1276_EventsAnotherServiceWroteLeaveTheLocalLaneTogether.sql
  - src/Whizbang.Core/Messaging/SettledIdentityDifference.cs
  - src/Whizbang.Data.Postgres/Migrations/1303_ALocalRowNoteReadsTheKeysRowsInOneBoundedScan.sql
  - src/Whizbang.Data.Postgres/Migrations/1304_AnIdentityDifferenceSeenTwiceIsRecordedOnce.sql
  - src/Whizbang.Data.Postgres/Migrations/1305_APlacedChildWithoutItsOriginsIdIsAskedForItAgain.sql
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/LaneReturnWriterSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceLaneSplitTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/IntegrityEpochGridTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestReceptorTests.EpochAligned.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestReceptorTests.CutFloors.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestReceptorTests.AbsentTypes.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestReceptorTests.RequesterLanes.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestReceptorTests.SettleCutoff.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestReceptorTests.WholeStreams.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityUncarriedCutSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityHealPathsSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchivedMultiWindowLedgerRowSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchivedMultiWindowLedgerRowRealShapeSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/LaneSplitProofSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TypeDigestWindowOverSealedEpochsReadTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceCutHistoryRealShapeTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceSurplusAfterOriginCutTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceLaneSplitRealShapeTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceSettleCutoffTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceEphemeralTypeLaneTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServicePerStreamRowBelowSealTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceUndecidedBucketMissingEventTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceRepairAdmissionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceRedeliveredEventOriginStreamVersionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/FanOutRoutingSqlTests.cs
  - tests/Whizbang.Observability.Tests/IntegrityTracingTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceIntegrityTraceTests.cs
  - tests/Whizbang.Core.Tests/Observability/StreamIntegrityObservabilityMetricsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegritySealReadingSqlTests.cs
  - tests/Whizbang.Documentation.Component.Tests/IntegrityDashboardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceHistoryMovedReasonTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CutsAwaitingSealSqlTests.cs
  - tests/Whizbang.Core.Tests/Rules/TypeRulesTests.cs
  - tests/Whizbang.Core.Tests/Rules/RuleSetTests.cs
  - tests/Whizbang.Core.Tests/Rules/RuleSemanticsGoldenTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CatalogRuleFingerprintSourceTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/RuleFingerprintWireTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/IntegrityPairGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServicePairGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceCutUnderPairGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceRuleNegotiationTests.cs
  - tests/Whizbang.Core.Tests/Rules/RuleNegotiationTests.cs
  - tests/Whizbang.Core.Tests/Rules/RuleVersionLedgerTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/IntegrityPairGuardTests.Negotiation.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/Compat/V0_4521_0CompatibilityTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/EligibilitySqlVersionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CleanupIntegrityMatrixTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CutsCarryTheirDigestSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CutsCarryTheirDigestCoordinatorTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityAskMemoSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceAskSkipTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestReceptorTests.AskSkip.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/IntegrityAuditWorkerAskSkipTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamDigestTableSqlTests.Slices.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/IntegrityCheckOptionsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/IntegrityAuditWorkerCheckGatingTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SealRecheckRotationSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/UnsequencedHeldFoldCostSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DigestEligibilitySqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/DigestEligibilityGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RedeliveryBatchReconcileSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RedeliveryBatchReconcileCoordinatorTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/RedeliveryReconcileBatchTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/OwnedNamespaceMatcherLocalLaneTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/IntegrityDomainOwnershipTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/IntegrityCheckpointOwnershipTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/SubscriptionExpansionTargetingTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/OriginReattributionWorkerTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/OriginReattributionWorkerLoopTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityDomainClaimsSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OriginReattributionSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/AtMostOnceOccurrenceIntegrityTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/SystemEvents/AuditLedgerRebuildTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/AuditRebuildRequestReceptorTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/IntegrityCheckpointWorkerTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/IntegrityAuditWorkerTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/SubscriptionExpansionWorkerTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/IntegrityGapTrackerTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/IntegrityCheckpointWireSerializationTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/StreamIntegrityOptionsDefaultsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/RedeliveryPumpTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/StreamRedeliveryRequesterTests.cs
  - tests/Whizbang.Hosting.AspNet.Component.Tests/StreamRedeliveryEndpointsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/RedeliveryCompositeWireSerializationTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CompositeInboxFanoutTests.cs
  - tests/Whizbang.Core.Component.Tests/MultiService/StreamIntegrityRedeliveryE2ETests.cs
  - tests/Whizbang.Core.Tests/Observability/EnvelopeOriginWireTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/ReceivedOriginStampMonitorTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceivedEventOriginStampTests.cs
  - tests/Whizbang.Core.Component.Tests/MultiService/DirectedMessageE2ETests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerDirectedTargetTests.cs
  - tests/Whizbang.Core.Tests/Observability/StreamIntegrityMetricsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PacedRepairDrainSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityRepairBacklogProbeSqlTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Security/ControlPlaneSecurityExemptionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityCheckpointAdvanceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityCheckpointReceptorTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestReceptorTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RedeliveryRequestReceptorTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SelectRedeliveryEventsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamDigestTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamDigestTableSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ConsumedTypeRegistryTests.cs
  - tests/Whizbang.Transports.AzureServiceBus.Integration.Tests/ControlPlaneSessionIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/AuditDigestLaneSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DirectAppendStreamDigestTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RedeliveredOriginAdoptionSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityLedgerUnhealableSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CoordinatorIntegrityRepairLedgerUnhealableTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/RedeliveryReconcilerTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/IntegrityRepairLedgerUnhealableTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxDispatchWorkerCompositeCommitTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxDispatchWorkerCoverageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EpochServedTypeDigestSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestDrainAdmissionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityRepairBacklogProbeSqlTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/StreamIntegrityOptionsValidatorTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RedeliveredMissingEventRestoreSqlTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CompositeInboxFanoutIdentityAndSubscriptionTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/IntegrityDeliveryWorkerTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/IntegrityDeliveryWorkerLoopTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/IntegrityTimerWorkersOnTheMaintainerTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/HousekeepingIntegrityAdmissionTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/IntegrityDeliveryDeferralTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/RedeliveryReconcileDeferralTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityDeliverySqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityReceptorRegistrationEnforcementTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Startup/MaintainerDutyTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityRepairAnswerSqlTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/RedeliveryReconcileCommitTimeTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/RepairDrainWorkerTests.cs
  - tests/Whizbang.Core.Tests/Observability/StreamIntegrityMetricsCoverageTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/MaintenanceWorkerIntegrityGaugeTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/IntegrityAuditWorkerBranchCoverageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityAnswerPendingCountSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityLedgerUnownedAgeOutSqlTests.cs
  - tests/Whizbang.Core.Component.Tests/Messaging/IntegrityOwnershipRuleSourceGuardTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/WorkCoordinatorDefaultsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/ConsumedMessageTypesTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityLedgerForgetUnconsumedSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityLedgerForgetNonOwnerSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ConsumedEventReachesEventStoreTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/RepairTopicResolverTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Transports/IntegrityControlDestinationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/WindowedDigestLaneReadTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/SubscriptionBackfillWorkerTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/RedeliveryPumpWindowTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/SubscriptionBackfillCursorTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/SubscriptionBackfillOptionsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/RepairTrafficTests.cs
  - tests/Whizbang.Core.Tests/Observability/StreamIntegrityMetricsBackfillGaugeTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/BackfillWindowAnswerReceptorTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RedeliveryWindowAnswerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SubscriptionBackfillStoreTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PacedBackfillEndToEndTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/PacedBackfillIndexTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RunPermitAuditTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/HeldWithoutOriginSequenceTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/SingleMissingEventTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/IntegrityGapTrackerDurabilityTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/UnsequencedReceivedDigestSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamDigestFoldHelperSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamDigestWritersTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamDigestIdLaneReadsSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamDigestIdLaneBackfillSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/StreamDigestFoldGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityGapTrackerStoreSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/WindowedDigestTypeIndexTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/LedgerRecheckWorkerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityLedgerRecheckSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityLedgerUnconfirmedHoldSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestReceptorTests.TypeLaneHeal.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/MisattributedOriginTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/MisattributedOriginCorrectionSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperMisattributedOriginCorrectionTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/RedeliveryAnswerCoverageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityAnswerCoverageSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RedeliveryBundleCatalogChurnSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceiveDoorbellCostSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityLedgerHealRemainingGaugesSqlTests.cs
  - tests/Whizbang.Core.Tests/Observability/IntegrityCompletionTests.cs
  - tests/Whizbang.Core.Tests/Observability/StreamIntegrityBacklogMetricsTests.cs
  - tests/Whizbang.Core.Tests/Observability/StreamIntegrityCompletionMetricsTests.cs
  - tests/Whizbang.Core.Tests/Observability/StreamIntegrityMetricsRepairedEventsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/MaintenanceWorkerIntegrityBacklogTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/MaintenanceWorkerIntegrityCompletionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityLedgerBacklogSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityLedgerBucketKindGaugesSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityCompletionSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityAnsweredRecheckSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OriginRewriteFloorSqlTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/RedeliveryPumpAnswerBundlingTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/RepairReceptorGateTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/ReceptorInvokerRepairTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/HandledLedgerSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RepairDrainRecordsBeforeSendingTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/UnsequencedDigestCompactionSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/UnsequencedDigestCompactionStepTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/UnsequencedHeldFoldWriteCostSqlTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/RepairCloseRatioOptionsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/IntegrityPairGuardDurabilityTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityPairHaltSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityDrillCursorSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestReceptorTests.DrillCursor.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityTypeLaneAnswerSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityTypeHealSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestReceptorTests.PhantomHeal.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CoordinatorIntegrityRepairLedgerTypeHealTests.cs
  - tests/Whizbang.Core.Tests/Messaging/IntegrityRepairLedgerTypeHealTests.cs
  - src/Whizbang.Data.Postgres/Migrations/791_AnUnansweredWholeTypeAskIsAskedAgain.sql
  - src/Whizbang.Data.Postgres/Migrations/792_AnOriginsProofReturnsEventsWrittenHere.sql
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityTypeLaneRetrySqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/WrittenHereProofSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceWrittenHereProofTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestReceptorTests.WrittenHere.cs
  - src/Whizbang.Data.Postgres/Migrations/793_AWholeHistoryAskWalksTheHistory.sql
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityTypeLaneWalkSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceTypeLaneWalkTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/BackfillWindowAnswerReceptorTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/RepairDrainWorkerTests.cs
  - src/Whizbang.Data.Postgres/Migrations/795_AStreamTheSealHoldsBacksOff.sql
  - src/Whizbang.Data.Postgres/Migrations/796_ASealRepairGaveUpOnIsNamed.sql
  - src/Whizbang.Data.Postgres/SealPinReportStep.cs
  - src/Whizbang.Core/Lifecycle/StreamDispositionStep.cs
  - src/Whizbang.Core/Observability/MaintenanceMetrics.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/HeldStreamBackoffSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SealPinReportSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CutsAwaitingSealSqlTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Lifecycle/StreamDispositionStepTests.cs
  - tests/Whizbang.Core.Tests/Observability/MaintenanceMetricsEligibleTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/IntegrityDigestMathBranchCoverageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceSettleClockSkewTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestReceptorTests.OneChunkWindow.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestReceptorTests.WalkBudget.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestReceptorTests.QuietOwnership.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestReceptorTests.ConsumerSeal.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityManifestReceptorTests.RecheckWalk.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityRecheckWindowSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OriginPositionFillSqlTests.UnknownResolution.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OriginPositionFillSqlTests.StreamVersions.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/OriginPositionFillOptionsTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/ObjectArchivedCarriedEventsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EventCategoryMatrix/IntegrityByEventCategoryTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityAnswerStoredByAnotherAnswerSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityAnsweredTypeLaneRecheckSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceRepairedTypeLaneTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchivedHistoryWindowSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ThreeServiceArchivedHistoryTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ThreeServiceTwoOriginsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ThreeServiceRelayTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ThreeServiceNonAuthorRepairTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/WorkCoordinatorDefaultsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityGivenUpReReportedRecheckSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityReArmedTypeLaneDrainSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityDrillTypeCursorSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceDrillCursorRealShapeTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OriginRewriteTypeScopeSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchivedPartialWindowLedgerRowSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PurgedEventPositionsSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServicePurgedStreamPositionsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/LegacyChildPlacementE2ETests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RedeliveryArchiveReadThroughTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ThreeServiceArchivedRedeliveryTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchivedRedeliverySourceTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/RequestOriginPositionsWireTests.cs
verifiedAgainstCommit: a64ba9a0
verifiedDate: 2026-08-04
---

# Stream Integrity (Cross-Service Anti-Entropy & Repair)

Whizbang's cross-service delivery is **store-and-forward**: an origin service persists an event, the
outbox publishes it to a topic, and each consuming service stores its own copy and projects its own
read models. The design is deliberately decoupled — there is no shared log, no consumer cursor over
the origin's store — which means there is also **no built-in answer to the question "did every
consumer actually get everything?"**

In practice, divergence happens. A real (generalized) incident that motivated this proposal: a
consumer service went through a window in which composite events arrived but their **inner events
were silently dropped** at the receive boundary (an unrelated storage defect zeroed the flags the
fan-out keyed on). The origin's store was complete; the consumer's copy was missing thousands of
events; nothing errored anywhere. The gap surfaced **weeks later** when a person noticed two UI
counts disagreeing — and the only repair available was bespoke, app-level re-ingestion.

Stream integrity is a **first-class, self-healing framework capability**: detect divergence in
bounded time, name it precisely, and repair it idempotently — the same philosophy the
migration-ledger redefinition closure applies to schema, applied to data. Detection is ON by default;
repair is `ReportOnly` by default: report the divergence and let an operator decide, which also serves
as the dry run. `AutoRepairCapped` (storm caps bound every rung) is the explicit opt-in to self-healing.
A default that mutates data unasked is not a default a consumer can trust out of the box.

---

:::note
Stream integrity runs on the EF Core driver only. On the Dapper driver every integrity switch defaults to off, and a
host whose configuration turns one on is refused at startup: see
[What the Dapper driver refuses at startup](../data/drivers.md#what-dapper-refuses-at-startup).
:::

## Goals

1. **Repair** — an origin can re-deliver any subset of its persisted events to the wire, and
   consumers converge idempotently, with no bespoke application code.
2. **Fast detection** — a consumer discovers *missing subscribed events* in minutes, not weeks.
3. **Deep audit** — a scheduled cycle proves consumer copies complete against the origin
   (existence-level), with drill-down that names exactly which streams/events differ.
4. **Backfill as a feature, not an accident** — a service that *grows* its consumption (a new
   perspective; a perspective adding an event type; an entirely new consumer service) gets the
   history it now needs, automatically.
5. **Local coverage** — a perspective whose coverage starts later than the history it should fold
   (born after the events) is detected and rebuilt locally.
6. All of it **configurable with safe defaults**, observable, AOT-clean, and off the hot path.

## Non-goals (with rationale)

- **Payload/body verification.** Digests cover event *identity* (existence), not payload bytes.
  Payloads legitimately differ across services (envelope metadata, serialization shape) and must
  survive crypto-shredding; content verification is a separable follow-up that can ride the
  fingerprint subsystem's optional per-event body hash.
- **Tamper-evidence.** A forward-only hash *chain* proves an untampered prefix, but breaks on
  out-of-order arrival and on Whizbang's deliberate deletions (ephemeral reap, close-stream
  truncation, pointer pruning). Integrity between trusted services needs an order-independent,
  removable digest instead (see below). Audit-grade tamper-evidence is a different threat model
  and a different feature.
- **Pull-based consumer cursors over the origin's store** (the KurrentDB/Debezium shape). It makes
  gaps impossible by construction but inverts Whizbang's delivery architecture: origins would serve
  their event stores to consumers, coupling availability and databases. Rejected for Whizbang.
- **Read-model *content* verification.** Perspectives are locally rebuildable projections; if the
  local event copy is right and coverage is right, rebuild reproduces content. We verify the two
  preconditions, not projected values.

---

## The divergence taxonomy

| # | Scenario | Local store state | Detection | Repair |
|---|---|---|---|---|
| 1 | Subscribed events dropped in flight (the incident class) | Missing rows | Continuity checkpoints (fast) / digest audit (deep) | Origin re-delivery → conflict-skip + inversion-rewind convergence |
| 2 | Consumer corruption/loss after receipt (bad restore, data loss) | Missing rows | Digest audit | Same re-delivery |
| 3 | New perspective over event types the service **already stores** | Complete | Local coverage audit (perspective born after history) | **Local rebuild** — no cross-service traffic |
| 4 | Perspective adds an event type the service **never subscribed to** (or a brand-new consumer service) | Missing that type's history entirely | Startup reconciler detects the consumption-set growth (proactive); digest audit is the safety net | Subscription-expansion backfill (re-delivery scoped to the new types) → local rebuild |
| 5 | Consumer has **extras** the origin lacks | Extra rows | Digest audit (set difference is bidirectional) | Policy: extras below the origin's close/archival floor are legitimate; extras above it are surfaced for investigation, never auto-deleted |
| 6 | Events present but a projection missed applying them | Complete | Local cursor-coverage audit | Local rewind/rebuild via existing machinery |

The repair primitive is one mechanism with four consumers: incident repair (1, 2), new-perspective
coverage (3), subscription growth / consumer bootstrap (4), and scheduled-audit remediation.

---

## Ephemeral and temporal traffic (wire-covered, window-matched)

Ephemeral events and schedule occurrences cross the wire like any event, and both are protected —
each phase applies where the payload's *lifetime* makes protection meaningful, rather than blanket
inclusion or blanket exclusion.

**Ephemeral events** are included in **continuity checkpoints by default**. A dropped ephemeral
delivery is detected within a checkpoint interval — inside the rewind **grace window**, while the
origin still retains the body — so repair is **grace-bounded best-effort**: standard re-delivery
while the origin's copy lives, and on a confirmed gap the origin may place a **destruction hold**
(the existing destruction-hold mechanism) on the gap's events until re-delivery completes, so
prompt detection actively extends repairability instead of racing the reaper *(design intent —
the hold mechanism exists, but no integrity code path invokes it as of a64ba9a)*. Once genuinely
reaped, the gap is reported as *accepted ephemeral loss* — the same acceptance the out-of-grace
rewind already makes. The **deep audit excludes ephemeral by mode** — a tautology, not a gap:
digests cannot converge across sovereign purge lifecycles, and ephemeral has no deep history to
audit; its entire integrity window *is* the grace window, which the checkpoint phase owns.
**Backfill** likewise excludes ephemeral types (nothing is retained to deliver; ephemeral state is
now-scoped by design).

**Schedule occurrences** are ordinary persisted events on the wire: checkpoints detect their drops
and re-delivery repairs them. Refinements:

- **At-least-once occurrences are fully repairable** — deterministic occurrence ids make
  re-delivery idempotent by contract, and a recently dropped occurrence is a job the consumer was
  supposed to run and still should.
- **At-most-once occurrences are detect-and-report only** — re-delivery would violate the exact
  guarantee they were declared for. An at-most-once occurrence carries the `EventFlags.AtMostOnce`
  bit (`flags & 32`) on its stored row, set when the occurrence is spawned, and every exclusion
  (re-delivery selection, digest and epoch folds, verify-and-heal, checkpoint counts, close and
  purge) tests that bit. See [How at-most-once events are excluded](#at-most-once-exclusion).
- **Old occurrence gaps are report-only past a window** *(design intent — the config knob for
  this window is not yet built as of a64ba9a; the intended default is the checkpoint confirmation
  horizon)*: whether a *late* fire is wanted is per-schedule taste already expressed by the
  temporal engine's misfire policy, and integrity does not override it.
- **Backfill builds state and never re-fires triggers** — as built, this rides the request, not a
  per-type key: backfill requests set `RequestRedeliveryCommand.StateOnly`, so backfilled
  occurrences are event-stored and projected without firing trigger receptors, and the selection
  itself excludes at-most-once occurrences outright. A per-type opt-in for including occurrence
  history in backfill is design intent, not yet built. The governing line: **repair delivers what
  a live subscriber missed; backfill builds state — and never re-fires triggers.**

Schedule **definitions** (`wh_schedules`) are service-local durable configuration, outside stream
integrity entirely: missed fires at the origin are governed solely by the temporal engine's
misfire policy (coalesce / catch-up / skip, with burst caps) — integrity adds no second mechanism
that could fight it. Commands and composite envelopes remain structurally out of scope (never
persisted); composite *inner* events are ordinary facts and fully in scope.

---

## Design

### Phase R1 — the re-delivery primitive (everything else depends on it)

`IWorkCoordinator.SelectRedeliveryEventsAsync(RedeliveryRequest)` on the **origin**: select
persisted events by (tenant scope, event types, stream ids, commit-sequence range); the
`RedeliveryPump` publishes the selection **wire-only, directly through `ITransport`** — no outbox
row, no local dispatch (the origin already holds these events, so its own pipeline has nothing to
do with them). The events go to the same topics as the original publish.

**The origin's memory and message sizes are bounded by design**, not by hoping requests stay
small — a first full audit against a large store arrives as a burst of wide repair requests, and
an unbounded answer path takes the origin down with it. Four knobs on `RedeliveryPumpOptions`
(register the instance in DI to override; every default is production-safe):

| Option | Default | Bounds |
|---|---|---|
| `MaxEventsPerRequest` | 10,000 | Hard per-request clamp — a requester's `MaxEvents` is never raised above the origin's cap (the storm-cap rung) |
| `SelectPageSize` | 500 | The origin selects and publishes in **keyset-continued pages** — memory holds one page of bodies regardless of how wide the request is |
| `MaxInnerEventsPerComposite` | 500 | Per-composite chunk bound by **count** (`CompositeEventBase.MaxInnerEventsAllowed` defends the receiver) |
| `MaxBytesPerComposite` | 192,000 | Per-composite chunk bound by **raw stored body bytes**: large-bodied histories flush below the count bound instead of exhausting memory during serialization or exceeding the broker's message-size limit; a single event larger than the budget still ships alone, within the transport's limit ([a repair answer fits the transport](#a-repair-answer-fits-the-transport)) |
| `TransportHeadroomBytes` | 16,384 | Bytes kept free under the transport's message size limit; each bundle is measured serialized and split until it fits, and an event that cannot fit alone is offloaded or refused |

Pages continue strictly after the previous page's last (stream, version) — no loss, no overlap,
per-stream order preserved across page boundaries. Additionally, an origin runs **one repair
build at a time per service** (see [One repair build at a time](#one-repair-build-at-a-time)).

#### One repair build at a time {#one-repair-build-at-a-time}

Concurrent request bursts (per-bucket auto-repair and subscription-expansion broadcasts land together after a deploy)
queue at `RedeliveryBuildGate` instead of multiplying page-plus-serialization footprints. The Postgres driver registers
one gate per service container, so a service's builds share it; a receptor built where the container registers none
uses `RedeliveryBuildGate.Process`, shared by every such receptor in the process.

**Why a gate per service, and why it says what it is doing.** A gate shared by the whole process ties together services
that run in one process (test hosts, multi-service hosts): one service's build would hold up another's. And a gate that
says nothing can only be watched by timing. The gate reports `Building` (a build holds it), `Queued` (requests waiting
for that build; a request passing a free gate never counts), and `WhenQueuedAsync(count)`, which completes the moment
that many requests wait. Code that needs to know a request is queued waits on that signal, never on a delay.
{verified: RedeliveryBuildGateTests.ARequestAtAFreeGate_Builds_WithoutQueueing_AndTheNextWaitsUntilItEndsAsync, RedeliveryRequestReceptorTests.Receptor_ConcurrentRequests_BuildOneAtATimeAsync}

**Convergence needs no new consumer code** — it composes from delivery semantics that already exist:

- An event the consumer **already has** hits the event-id conflict skip at the store seam: no row,
  no work items, zero perspective churn. Re-delivery is free where nothing is wrong.
- An event the consumer **was missing** appends normally and generates perspective work. Because it
  is *older* than the perspective's cursor, the **cursor-inversion detector** fires and the rewind
  path replays the stream from its snapshot/anchor with the now-complete event set. Late history
  folds in correctly because the pipeline already knows what late history means.

**Re-delivery rides composites, and the children ride RAW.** A repair set is "many events for one
stream" — the composite decision-table row, with its measured bulk-transport win. The redelivery
pump bundles each stream's ordered repair slice into a framework `RedeliveryComposite`
(`Independent` atomicity — one poison inner event must not dead-letter a stream's whole repair;
the next cycle re-detects any remainder) and publishes it **wire-only** (the origin already holds
these events; no local re-processing). Inner events are carried as the **raw stored wire JSON**
(`IRawInnerComposite.InnerPayloads`) plus their stored wire type names — the origin never
rehydrates typed payloads. Re-serializing typed payloads polymorphically was redundant work, an
upcast/version-skew fidelity risk, and an AOT cliff: a consumer payload shape whose metadata is
not reachable through the polymorphic resolver chain made the re-serialization throw, so the
repair never shipped. Raw carry removes the class — the origin needs **no type knowledge at all**
to repair, and the receive-side fan-out builds children directly from the raw payloads (the child
envelope IS the inbox storage form; no serializer runs on the path). Original ids and continuity
sequences ride as `RedeliveryComposite.InnerEventIds` / `OriginServiceId` /
`InnerCommitSequences`, so identity and gap-tracking are preserved. An answer to a request also echoes the window it
answered (`RedeliveryComposite.AnswersWindow`, `AnsweredFromCommitSequence`, `AnsweredToCommitSequence`), stamped by
`RedeliveryPump.PublishAnswerAsync`, so the receiver marks as unchangeable only the buckets the answer
[covered](#an-answer-marks-only-what-it-covered); `PublishAsync` sends no window; there is no dedicated
`redelivery` marker — the directed `tgt` (and, for backfill, state-only `sto`) envelope markers
ride the composite and its fanned-out children. Ordering by stream version makes damaged streams
append-only composites and wholly-missing streams (bootstrap) naturally init-first.
`MaxInnerEventsPerComposite` is the sender-side chunker; `CompositeEventBase.MaxInnerEventsAllowed`
defends the receiver. One honest note: repair thereby uses the same fan-out
machinery whose (storage-defect-induced) failure motivated this proposal — acceptable because
**repair traffic is itself integrity-checked**: re-delivered events carry original sequences, so
a dropped repair re-alarms at the next checkpoint instead of silently "completing."

**Directed messages (`target`) — a general capability this feature consumes twice.** Repair sets
are computed per (consumer, origin) pair, so repair traffic is inherently addressed to one
service; rather than a repair-branded header, Whizbang gains a first-class **`target`** address —
the *logical service identity* that names the target's subscription (never an instance id) —
carried as portable envelope metadata (wire key `tgt`). As built, non-target consumers skip it at
the receive seam before fan-out (one property compare), storing it settled with the reason
`foreign_target` so it is never claimed or dispatched, the same treatment as an unsubscribed
message (see [skipped messages](../messaging/transports/transport-consumer#skipped-messages)). Mapping
`target` to the transport's **native `To`/`ReplyTo`** properties where they exist (AMQP
bare-message `to`; Service Bus `To` with SQL-filterable rules) and broker-side filtering
(`target IS NULL OR target = @me`, wired through the infrastructure-provisioner seam and
advertised via transport capabilities, so non-targets never receive the message at all) are
design intent — not yet wired in any transport as of a64ba9a. An **absent** target means
broadcast, as today.

The defining semantic rule — which is what keeps targeting coherent with the rest of this
proposal: **a targeted message is point-to-point by definition and therefore outside the
broadcast-integrity universe.** It never increments shared continuity sequences and never enters
digests; its delivery assurance comes from its own loop (re-delivery is self-checking via
re-alarm; request/response has a waiting requester). Without this rule, a targeted message would
punch a permanent false gap into every non-target's continuity tracker. Guidance (a future
analyzer nudge, not a prohibition): **facts broadcast — direction is for control-plane, repair,
and response traffic**; targeting ordinary domain events undermines "events are facts anyone can
consume."

Within this feature: re-delivery composites carry `target` = the damaged consumer (a mis-targeted
repair is benign — the needing service discards, the gap persists, the next checkpoint
re-alarms); **manifest responses** carry `target` = the requester (sparing every other service
even the relevance-discard); Phase S backfill targets the expanding consumer. *Considered and
rejected:* opportunistic acceptance by non-targets that coincidentally share a gap — it reinstates
the broadcast cost for everyone to serve a rare coincidence that the coincident consumer's own
detection loop repairs anyway; strict discard keeps the cost model predictable.

A request/response wrapper (`RequestRedeliveryCommand` on the wire, origin-routed) lets any
consumer ask an origin for re-delivery without out-of-band coordination — the request carries the
requester's service identity (`RequesterService`, which becomes the response and re-delivery
`target`) and the reply `Topic` the bundles publish back on.

### Phase B — continuity checkpoints (fast drop detection)

:::updated
**Design amendment (emit-chain spike result).** The original sketch stamped a NEW monotone
per-(origin, tenant, type) sequence at emit. The spike showed that cannot ride the wire without
either hot-path per-(tenant,type) counter rows in the emit chain or publish-time byte patching —
and it is unnecessary: the origin's **commit sequence already rides every wire envelope**
(`SourceServiceId` + `SourceCommitSequence`, injected at outbox publish from the async
commit-order stamper) and **already persists at consumers** (`wh_inbox.source_commit_sequence`;
received events keep `origin_service_id` + `origin_commit_sequence` in the consumer's event
store). Phase B therefore adds NO per-event stamping at all — it verifies **counts over origin
commit-sequence windows**.
:::

The origin periodically publishes a lightweight **`IntegrityCheckpoint`** (an `[Ephemeral]` system
event, default 60s): "between commit-sequence watermark W₁ (exclusive) and W₂ (inclusive), I
emitted these per-(tenant, type) counts" — a bounded bucket list. Consumers count the events they
have persisted from that origin inside the same window (keyed by the already-stored origin
sequence) for the types they subscribe to, and compare.

- A deficit that persists past the NEXT checkpoint (two-cycle confirmation, absorbing in-flight
  stragglers) is a **confirmed gap** → typed integrity report event, and — when auto-repair is
  enabled on the ladder — a scoped `RequestRedeliveryCommand` for exactly that window
  (`FromCommitSequence = W₁`, `ToCommitSequence = W₂`, the deficit's types/tenant). Window repair
  converges by identity: already-present events conflict-skip, missing ones land.
- Detects the incident class **within one to two checkpoint intervals**, not at the next nightly
  audit.
- Near-zero origin cost: one `GROUP BY` over the stamped window per interval; checkpoints are
  doorbell-sized control messages. A checkpoint goes out when the window moved; while it did not, a
  heartbeat goes out every `CheckpointHeartbeatMinutes` (15 by default), and a missing heartbeat is
  itself a **liveness alarm** (see [Checkpoints go out on change](#checkpoints-go-out-on-change)).
- Subscription subsets are handled by construction — buckets are per *type*, so a consumer only
  compares types it consumes. At-most-once schedule occurrences are excluded from the counts (a
  non-delivered at-most-once occurrence is its declared behavior, not a gap).
- Re-delivered events carry their ORIGINAL origin identity (`OriginServiceId` + per-child original
  commit sequences ride the re-delivery composite and are stamped onto the fanned-out children),
  so a repaired window recounts correctly.

Ephemeral types are **included** here by default — for a self-destructing event the checkpoint
window is the only integrity window there is (see *Ephemeral and temporal traffic*).

:::updated
**Design amendment (live-validation result) — checkpoints ride the origin's own event topics.**
The first live deployment on a domain-ownership transport topology (per-namespace topics,
subscriptions generated from the compile-time registry) exposed a delivery hole: publishing the
checkpoint through the normal dispatcher routes it to the *control-plane namespace topic*, and no
consumer ever subscribes there — the integrity receptors are **runtime-registered** framework
receptors, invisible to subscription generation, so the broker silently dropped every checkpoint.
Origin tracking never populated, and the deep audit (whose origin set is the checkpoint tracker)
was permanently inert. The checkpoint publisher therefore publishes **directly through the
transport to the DISTINCT topics of the origin's own audited event types** — the current window's
types unioned with the historically-emitted own-lane digest types, so quiet periods still
heartbeat every covered topic — resolved with the production outbox routing strategy. Consumers
receive checkpoints on exactly the topics they already subscribe to for the origin's events; the
receive-side receptor ignores the origin's own self-delivered copy. Hosts without transport
infrastructure (in-memory) keep the dispatcher publish as the fallback. A companion fix from the
same live validation: the receive-side discard gates initially dropped messages consumed only by
these runtime-registered integrity receptors as "unsubscribed" — the
`IReceptorRegistry.HasRuntimeConsumerFor` seam (commit a64ba9a, PR #412) teaches the discard
gates to recognize runtime-registered receptors as consumers.
:::

What it cannot see: loss *after* successful receipt (case 2) and anything historical. That is the
deep audit's job.

#### Where counting starts: the history floor {#checkpoint-history-floor}

{verified: IntegrityCheckpointAdvanceTests.Advance_HistoryStampedAfterTheBaseline_IsNotCountedAsALiveWindowAsync, IntegrityCheckpointAdvanceTests.Advance_AStoreBaselinedBeforeTheHistoryFloorExisted_TakesTheFloorOnceAsync, IntegrityCheckpointAdvanceTests.Advance_ANewBaseline_MovesTheHistoryFloorWithItAsync}

The first checkpoint baselines: it records the highest stamped commit sequence as its watermark and counts nothing.
A window holds the sequences above the watermark, but a sequence is not proof that an event is new. After an upgrade
the history is unstamped, and the stamper hands it sequences over the following minutes or hours, all of them above
the baseline. Those events were delivered long before, under no sequence, so no consumer can hold them under the one
they get later, and counting them would turn every bucket of every window into a gap.

So the baseline records a second value beside the watermark, the **history floor**: the last insertion-order value
(`wh_event_store.insert_order`) handed out when counting began, kept in `wh_settings` as
`integrity_checkpoint_history_floor`. A window counts only the events in its sequence range that were written after
the floor. History below it is left to the [digests](#phase-a-digest-manifests), which compare event identities
rather than sequence windows.

| Case | What happens |
|---|---|
| First advance on a store | The watermark and the floor are written together by one statement, by the instance whose baseline wins |
| A store an earlier version baselined (a watermark and no floor) | The next advance takes the floor at the current insertion order; whatever history is still being stamped is left out from then on |
| The watermark is removed to restart counting | The next baseline takes the floor again with it |

An event whose transaction drew its insertion order before the floor and committed after it is left out of the window
as well. It is still covered by the digests.

#### The gap tracker survives a restart {#the-gap-tracker-survives-a-restart}

{verified: IntegrityGapTrackerDurabilityTests.Hydrate_LoadsTheKeptOriginsAndPendingGaps_OnceAsync, IntegrityGapTrackerDurabilityTests.Hydrate_NeverOverwritesWhatThisProcessAlreadyLearnedAsync, IntegrityGapTrackerDurabilityTests.Hydrate_AFailedLoad_IsRetriedByTheNextCaller_NotLatchedAsync, IntegrityGapTrackerDurabilityTests.Hydrate_AStoreThatKeepsNothing_LeavesTheTrackerAsItIsAsync, IntegrityGapTrackerDurabilityTests.Hydrate_KeepsAtMostTheBoundOfPendingGapsAsync, IntegrityGapTrackerStoreSqlTests.ACheckpoint_IsKept_AndALaterOneMovesTheTimeAndKeepsAKnownAddressAsync, IntegrityGapTrackerStoreSqlTests.PendingGaps_AreReplacedPerOrigin_AndReadBackAsync, IntegrityGapTrackerStoreSqlTests.ReplacingWithNothing_ClearsTheOriginsPendingGapsAsync, IntegrityCheckpointReceptorTests.Checkpoint_IsKeptByTheStore_WithTheOriginsAddressAndTimeAsync, IntegrityCheckpointReceptorTests.APendingGapSeenBeforeARestart_IsConfirmedByTheFirstCheckpointAfterItAsync, IntegrityAuditWorkerTests.AfterARestart_KnownOriginsAreAskedBeforeAnyNewCheckpointArrivesAsync}

The consumer's gap tracker (`IntegrityGapTracker`) holds two things the checks depend on: every origin it has recorded
a checkpoint from (its name, the address it takes directed integrity requests on, and when its last checkpoint
arrived), and every deficit waiting for its origin's next checkpoint to confirm it. Until #2104 both lived only in
memory, so every restart cost three things: the audit had no origins to ask until each origin checkpointed again, the
liveness alarm's clock started over, and a gap seen just before the restart was detected again from scratch and
confirmed a cycle late.

Migration 339 keeps both in two tables:

| Table | One row per | Written |
| --- | --- | --- |
| `wh_integrity_known_origins` | Origin: name, request address, last checkpoint time | On every recorded checkpoint. Only unindexed columns change, so the write is a heap-only update. A checkpoint without an address keeps the one already known. |
| `wh_integrity_pending_gaps` | Pending gap: origin, tenant, type, window, expected count | Replaced for one origin when a checkpoint changes that origin's pending set (a gap first seen, confirmed or healed). A checkpoint that changes nothing writes nothing. |

A new process loads both once, before the first read that needs them: the checkpoint receptor, the audit worker, the
checkpoint worker's liveness check and the repair drain each call `IntegrityGapTracker.EnsureHydratedAsync`, and
concurrent first callers share one load (`IWorkCoordinator.IntegrityLoadGapTrackerStateAsync`). So the first audit
after a restart asks the origins the service already knew, and the first checkpoint after it confirms a gap seen
before it.

Why each choice:

- **What the process learned live wins.** A checkpoint can arrive before the load finishes. The load adds only
  origins and gaps the tracker does not hold, so a fresher in-memory value is never replaced by an older kept one.
- **A failed load is retried, not latched.** A load that throws leaves the tracker unloaded, and the next caller tries
  again. Marking it loaded before the read had succeeded would leave the process on an empty tracker until its next
  restart while reporting nothing wrong.
- **The pending bound still holds.** Kept gaps are loaded up to the tracker's cap, so a large kept set cannot grow the
  tracker past the bound it has in memory.
- **The pending set is replaced only when it changes.** Checkpoints arrive every interval from every origin; a write
  per checkpoint for an unchanged set would be pure churn.
- **Its own table, not the domain claims.** The origins could have been read from `wh_integrity_domain_claims`, but an
  origin that announces no owned domains has no row there, and the liveness clock needs a time per checkpoint.
- **A store that keeps nothing behaves as before.** The interface's defaults keep nothing and load nothing, so a
  driver without the tables starts with an empty tracker and learns from the next checkpoints, as every version
  before #2104 did.

### Phase S — subscription-expansion backfill (startup, on by default) {#phase-s-subscription-expansion-backfill}

The startup type-definition reconciler already diffs each service's catalog against its persisted
registration. It gains one comparison: **the consumed-type set**. When a deploy grows it (new
perspective; perspective adds a type; first boot of a new consumer), the
`SubscriptionExpansionWorker` records the expansion in the consumed-type registry and **queues a
paced backfill** of each new type's history, which the `SubscriptionBackfillWorker` walks in bounded,
state-only windows (see [paced backfill](#paced-backfill)). Nothing is sent from the reconciler itself. Delivered history
folds into projections through the normal pipeline (state-only children are event-stored and
projected); an explicit "schedule the local rebuild once delivery completes" step is design
intent, not yet wired as of a64ba9a.

This turns "we added a perspective over old events" and "we stood up a new consumer service" from
runbook procedures into a deploy-time non-event. Configurable, **on by default**
(`StreamIntegrityOptions.BackfillOnSubscriptionGrowth = true`); disabling leaves the expansion
*recorded* as Pending in the registry. (Surfacing that Pending state through the deep audit as
"pending backfill" is design intent — as of a64ba9a the registry is read only by the startup
worker itself.)

:::updated
**Design specifics (as built):**

- **Each window is asked of the type's owner**, directed on the owner's request topic, when the
  owner is known from the [domain claims](#ownership-is-exchanged-on-the-checkpoint) and has announced
  a request address. A type with no usable owner is **broadcast** (no `Target`): an expanding consumer
  cannot know which origins emitted that type's history. Every service's re-delivery receptor runs
  the scoped selection; origins holding matching events they wrote answer with bundles targeted back
  at the requester, everyone else selects nothing. Extra sources converge harmlessly by event-id identity.
- **"Backfill builds state, never re-fires triggers" rides the ENVELOPE**: a `stateOnly` delivery
  marker (wire key `sto`, sibling of the directed `tgt`) stamped on the bundle by the pump and
  inherited by every fanned-out child. A state-only child is event-stored and projected normally,
  but the inbox dispatch SKIPS its trigger-receptor stages. The perspective-side lifecycle
  completion stages still fire — they are completion accounting, not domain triggers.
- **First boot baselines**: an empty consumed-type registry records the whole catalog WITHOUT
  backfilling (nothing existed to miss). Only types appearing on a LATER boot are expansions.
  The registry (`wh_consumed_types`) carries per-type backfill status
  (Baseline/Pending/Requested); today only the startup worker reads it — wiring it into the
  deep audit as the "pending backfill" surface is not yet done as of a64ba9a.
:::

### Paced backfill {#paced-backfill}

{verified: SubscriptionExpansionTargetingTests.Backfill_TypesWithAKnownOwner_AreQueuedForThatOwner_AndNothingIsSentAtOnceAsync, SubscriptionExpansionTargetingTests.Backfill_TypesOfOneOwner_AreQueuedOnePerTypeAsync, SubscriptionExpansionWorkerTests.Expansion_QueuesAPacedBackfillAndMarksRequested_SendingNothingAtOnceAsync, SubscriptionBackfillWorkerTests.Tick_RequestsTheFirstWindowOfAQueuedBackfill_FromItsOwner_AndWaitsForTheAnswerAsync, SubscriptionBackfillWorkerTests.Tick_AnAnsweredWindow_IsFollowedByTheNextFromWhereItStoppedAsync, SubscriptionBackfillWorkerTests.Tick_AWindowAwaitingItsAnswer_IsNotAskedAgainAsync, PacedBackfillEndToEndTests.ATypeLargerThanTheOwnerBound_ArrivesWhole_AcrossSeveralWindows_AndTheBackfillCompletesAsync}

A boot that grew the consumed set used to ask every owner for the whole history of every new type at once, and each
owner answered with one bundle per event. On a store with millions of events that was a flood: the transport, the
owner's database and the requester's inbox all took the whole history in one burst, while the services were also
serving live traffic. The backfill is now a walk the requester paces:

1. **The reconciler queues; it does not send.** For each new type it queues one backfill per (owner, event type):
   for the type's owner when one is known with a request address, otherwise for a broadcast (the empty owner id).
2. **The `SubscriptionBackfillWorker` asks for one window at a time.** A window is the type's events after the
   backfill's position, in the owner's commit-sequence order, up to `BackfillWindowSize` events. The next window of a
   type is asked for only once the previous one has been answered.
3. **The owner answers the window and then says where it stopped.** It ships the window's events in as few bundles as
   its size bounds allow, then sends a `BackfillWindowAnswer` with the last commit sequence the window covered and
   whether more remains. Repair answers are bundled the same way, across streams by scope
   ([repair answers bundle across streams](#repair-answers-bundle-across-streams)). The window's pages are one
   answer: each page's last bundle is held back until the next page or the end, so the window's very last bundle,
   sent just before the `BackfillWindowAnswer`, is the only one that says the answer ends
   ([a whole-type answer is judged as a whole](#a-whole-type-answer-is-judged-as-a-whole)).
4. **The answer moves the position.** The requester records it durably, and the next window starts after it. An
   answer with nothing more ends the backfill as complete.

```mermaid {caption="One paced backfill: the requester asks for a window, the owner ships it and answers where it stopped, and only then is the next window asked for" tests=["SubscriptionBackfillWorkerTests.Tick_AnAnsweredWindow_IsFollowedByTheNextFromWhereItStoppedAsync","RedeliveryWindowAnswerTests.Window_StoppedAtTheOwnerBound_SaysWhereAndThatMoreRemains_AndTheNextWindowsReceiveTheRestAsync","BackfillWindowAnswerReceptorTests.Answer_IsAppliedToItsBackfill_AndItsEventsCountedByTypeAsync"]}
sequenceDiagram
  participant R as Requester (maintainer)
  participant T as wh_subscription_backfills
  participant O as Owner
  R->>T: read running backfills
  R->>O: window n: type, after position, up to BackfillWindowSize
  R->>T: window n requested, answer due by
  O-->>R: bundles (many streams each, on the backfill's session)
  O-->>R: BackfillWindowAnswer: stopped at, more remains
  R->>T: position = stopped at
  R->>O: window n+1 (only now)
```

#### Why each choice {#paced-backfill-why}

- **Windows by the owner's commit sequence, not by stream.** One number is the whole position: the last commit
  sequence a window covered is exactly where the next one starts, across every stream of the type. A (stream,
  version) keyset would have to carry two values and would walk the type one stream at a time. Only stamped events
  have a commit sequence, so only they are selected; an event the stamper has not reached is covered by the
  [deep audit](#phase-a-digest-manifests) like any other gap.
  {verified: SelectRedeliveryEventsTests.Select_ByCommitSequence_WalksStampedRowsInCommitOrderAsync, SelectRedeliveryEventsTests.Select_ByCommitSequence_WithoutEventTypes_IsRefusedAsync, RedeliveryWindowAnswerTests.Window_SelectsByCommitSequenceFromThePosition_ShipsOneBundle_AndAnswersAsync, RedeliveryWindowAnswerTests.Window_PagesByCommitSequence_NeverByStreamKeysetAsync, RedeliveryWindowAnswerTests.Window_NamingNoEventType_IsNotAnsweredAsync}
- **The position is durable, one row per (owner, event type).** Migration 334 adds `wh_subscription_backfills`: the
  position, the window awaiting its answer and until when, attempts, counts and the outcome. A restart resumes from the
  position instead of asking for the history again, a finished type stops, and queuing a pair that is already present
  keeps its row, so every instance can queue the same expansion safely.
  {verified: SubscriptionBackfillStoreTests.Enqueue_QueuesOnePerOwnerAndType_AndQueuingAgainKeepsTheRowAsync, SubscriptionBackfillStoreTests.MarkRequested_AwaitsTheAnswer_AndASecondRequestOfTheSameWindowCountsAnAttemptAsync, SubscriptionBackfillStoreTests.RecordAnswer_MovesThePositionToWhereTheWindowStopped_AndTheNextWindowStartsItsAttemptsAtOneAsync, SubscriptionBackfillStoreTests.RecordAnswer_WithNothingMore_CompletesTheBackfill_AndKeepsTheFirstSequenceAsync, SubscriptionBackfillStoreTests.End_EndsARunningBackfill_AndAnAnswerAfterwardsChangesNothingAsync}
- **An answer applies only to the window awaiting it.** A late answer to an earlier window, or a duplicate, changes
  nothing and counts nothing, so a retried window can never move the position twice.
  {verified: SubscriptionBackfillStoreTests.RecordAnswer_LateDuplicateOrForAnotherWindow_ChangesNothingAsync, BackfillWindowAnswerReceptorTests.AnAnswerThatAppliesToNothing_CountsNothingAsync, BackfillWindowAnswerReceptorTests.FinalAnswer_EndsTheBackfill_AndCountsItCompleteAsync}
- **A window is recorded as requested before it is sent.** An answer applies only to a window already recorded as
  waiting, and an owner can answer before the requester's publish returns, on a fast transport or when the requester
  is busy. Recording after the send dropped that answer as late, and the window then cost a timeout and an attempt.
  A send that fails withdraws the record, putting the row back as it was asked from, so a broker failure still costs
  no attempt. The withdraw applies only while that request is still the latest and still waiting: an answer that
  landed meanwhile, a later request or an ended backfill stands.
  {verified: SubscriptionBackfillWorkerTests.Tick_RecordsTheWindowAsRequested_BeforeItLeaves_SoAnAnswerThatOutrunsThePublishFindsItAsync, PacedBackfillEndToEndTests.AnAnswerThatLandsBeforeThePublishReturns_IsApplied_AndTheBackfillCompletesAsync, SubscriptionBackfillStoreTests.Withdraw_PutsANewWindowThatNeverLeftBack_AsTheAnsweredStateItWasAskedFromAsync, SubscriptionBackfillStoreTests.Withdraw_PutsAReAskThatNeverLeftBack_AsTheUnansweredStateItWasAskedFromAsync, SubscriptionBackfillStoreTests.Withdraw_AfterAnAnswerLandedMeanwhile_LeavesTheAnswerAsItAppliedAsync, SubscriptionBackfillStoreTests.Withdraw_AfterALaterRequestFollowed_LeavesTheLaterRequestAsync}
- **The paced repair drain follows the same rule.** It records each request's buckets as awaiting their answer before
  it sends the request, so an origin that answers before the publish returns finds them waiting, and its answer is
  kept. Recording after the send let the late record put the wait back over that answer: the bucket lost its answered
  state and counted against `MaxOutstandingRepairAnswers` until the answer timeout. A send that fails withdraws the
  record and returns the attempt the claim spent, so a broker failure does not use up a bucket's repair budget; the
  bucket keeps its backoff, so a broker that just failed is not asked again on the next tick. The withdrawal applies
  only to a bucket still awaiting that record's answer: an answer that landed meanwhile stands. See
  [repair waits for its answer](#repair-waits-for-its-answer).
  {verified: RepairDrainWorkerTests.DrainTick_RecordsTheAnswerPending_BeforeTheRequestLeaves_SoAnAnswerThatOutrunsThePublishIsKeptAsync, RepairDrainRecordsBeforeSendingTests.AnAnswerThatLandsBeforeThePublishReturns_IsKept_AndTheBucketIsNotLeftAwaitingAnotherAsync, RepairDrainRecordsBeforeSendingTests.ASendThatFails_IsWithdrawn_AndCostsNoAttemptAsync, RepairDrainRecordsBeforeSendingTests.Withdraw_ClearsTheWait_AndReturnsTheAttemptAsync, RepairDrainRecordsBeforeSendingTests.Withdraw_AfterTheAnswerLanded_LeavesTheAnswerStandingAsync}
- **A token bucket paces events, not windows.** Every window spends its full `BackfillWindowSize` from a bucket that
  refills at `BackfillEventsPerMinute` and holds at most one minute's worth, or one window when a window is larger, so
  the rate bounds the events asked for whatever the window size, and a window larger than a minute's rate can still be
  afforded. At the defaults (1,000-event windows, 6,000 events a minute) a store with millions of events of a type is
  backfilled over hours rather than in one burst.
  {verified: SubscriptionBackfillWorkerTests.Tick_SpendsTheWholeWindowFromTheBucket_SoTheRateBoundsTheEventsRequestedAsync, SubscriptionBackfillWorkerTests.Tick_AWindowLargerThanAMinutesRate_IsStillAffordableAsync, SubscriptionBackfillOptionsTests.Defaults_PaceTheBackfillSoItCannotFloodAsync}
- **At most `BackfillMaxConcurrentWindows` windows are out at once** (2 by default), across every type and owner, and
  the backfill asked least recently goes first. The owner serves each window on its own
  [idle-gated integrity queue](#integrity-deliveries-are-queued), so a small bound keeps the requester from piling
  work on an owner that is busy.
  {verified: SubscriptionBackfillWorkerTests.Tick_RequestsAtMostTheConfiguredWindowsAtOnceAsync, SubscriptionBackfillWorkerTests.Tick_TheLeastRecentlyAskedBackfillGoesFirstAsync}
- **An unanswered window is asked again, then the type stops.** A window waits `RepairAnswerTimeoutMinutes` for its
  answer, the same allowance a [repair waits](#repair-waits-for-its-answer), because the owner's queue may be deferred
  for up to `MaxDeferral`. It is then asked again at the same position, up to `BackfillMaxWindowAttempts` (3 by
  default), and the backfill ends as `Unanswered` with a Warning naming the type and owner. A bound is needed because
  an owner on a release before windowed backfill ignores the window and answers the ordinary way, with bundles but no
  window answer: the events still arrive, and the deep audit reports anything still missing.
  {verified: SubscriptionBackfillWorkerTests.Tick_AWindowPastItsAnswerTimeout_IsAskedAgain_AtTheSamePositionAsync, SubscriptionBackfillWorkerTests.Tick_AWindowUnansweredForEveryAttempt_EndsTheBackfillAsUnanswered_AndAsksNoMoreAsync, SubscriptionBackfillWorkerTests.Tick_AnEndedBackfill_IsLeftAloneAsync}
- **Bundles span streams, and the answer rides behind them.** A window's bundles group events by scope only, so a
  window of a thousand events in a thousand streams ships in a few bundles instead of a thousand; each child still
  names the stream it is stored on, and the receiver's fan-out takes each stream's events in version order. Every
  bundle and the answer travel on the backfill's own broker session, so the answer arrives after the window's events.
  An ordinary request keeps one stream per bundle, which every receiver understands; only a windowed backfill, whose
  requester is new enough to ask for it, gets cross-stream bundles.
  {verified: RedeliveryPumpWindowTests.Publish_WithABundleStream_ShipsManyStreamsInOneBundle_OnTheBackfillSessionAsync, RedeliveryPumpWindowTests.Publish_WithABundleStream_StillSplitsAtTheCountBoundAndByScopeAsync, RedeliveryPumpWindowTests.PublishWindowAnswer_SendsTheAnswerToTheRequester_OnTheBackfillSessionAsync}
- **The answer is integrity traffic.** `BackfillWindowAnswer` is a control-plane message, applied by the requester's
  [integrity delivery drain](#the-integrity-delivery-drain) like the request it answers, and a report-only service
  applies none.
  {verified: BackfillWindowAnswerReceptorTests.Registrar_JoinsTheAnswerReceptorAtTheThreeStagesAsync, BackfillWindowAnswerReceptorTests.Answer_InReportOnly_IsNotAppliedAsync, RepairTrafficTests.InboxMessageTypeNames_NameTheRequestTheBundleAndTheWindowAnswer_NormalizedAsync}
- **It runs on the maintainer, under the idle gate, and only when repair is on.** The worker ticks every second to
  refill its bucket, but asks for windows only on the instance holding the
  [maintainer duty](#integrity-work-runs-on-the-maintainer), only once the housekeeping idle gate admits integrity
  work, and never in `ReportOnly` or with `BackfillOnSubscriptionGrowth` off. A window is background work like every
  other request the framework makes for itself.
  {verified: SubscriptionBackfillWorkerTests.Tick_OnAnInstanceWhoseRunPermitIsClosed_SendsNothingAsync, SubscriptionBackfillWorkerTests.Tick_WhenTheIdleGateRefusesIntegrityWork_SendsNothingAsync, SubscriptionBackfillWorkerTests.Tick_InReportOnly_SendsNothing_AndReadsNothingAsync, SubscriptionBackfillWorkerTests.Tick_WithBackfillOnSubscriptionGrowthOff_SendsNothingAsync, SubscriptionBackfillWorkerTests.Tick_InsideAnInteractiveHandling_TheWindowStaysBackgroundAsync, RunPermitAuditTests.TheTurnkeyHost_RunsThePacedBackfillAsync}
- **A failed send costs one window.** A broker failure is logged, the window is not recorded as requested, and it is
  asked again on a later tick; the other backfills still go. An owner that has announced no request address is skipped
  until it does.
  {verified: SubscriptionBackfillWorkerTests.Tick_AFailedSend_IsNotRecorded_AndTheNextBackfillStillGoesAsync, SubscriptionBackfillWorkerTests.Tick_AnOwnerWithNoRequestAddress_IsSkipped_AndTheOthersStillGoAsync, SubscriptionBackfillWorkerTests.Tick_ABackfillWithNoKnownOwner_BroadcastsItsWindow_OnTheSharedTopicAsync}

#### An answer never stops short in silence {#answers-say-where-they-stopped}

{verified: RedeliveryWindowAnswerTests.Window_StoppedAtTheOwnerBound_SaysWhereAndThatMoreRemains_AndTheNextWindowsReceiveTheRestAsync, RedeliveryWindowAnswerTests.Window_SelectingNothing_AnswersThatNothingRemains_WithoutABundleAsync, RedeliveryWindowAnswerTests.Window_OfEventsThisServiceDoesNotOwn_ShipsNothing_ButStillMovesThePositionAsync, RedeliveryWindowAnswerTests.OrdinaryRequest_StoppedAtTheBoundWithMoreLeft_IsCountedAsCappedAsync, RedeliveryWindowAnswerTests.OrdinaryRequest_ThatSelectedEverything_IsNotCappedAsync, PacedBackfillEndToEndTests.ATypeLargerThanTheOwnerBound_ArrivesWhole_AcrossSeveralWindows_AndTheBackfillCompletesAsync}

An owner caps every answer at its `Whizbang:Redelivery:MaxEventsPerRequest` (10,000 by default). Before windows, an
answer that reached the cap simply stopped, and nothing told the requester, so a backfill of a larger type never
completed. A window is clamped to the same cap, but its answer reports the last commit sequence it covered and that
more remains, and the next window starts exactly there: a type of any size arrives whole across several windows. A
window that selected only events of types the owner does not own ships nothing but still moves the position past them,
so it cannot ask for the same events forever. The answer's event count is what the window shipped, not what it
selected: a window of such events reports 0 events, while its position still moves
([#2703](https://github.com/whizbang-lib/whizbang/issues/2703)).

An ordinary (non-window) request has no position to continue from. When one reaches the cap with more selected, the
owner counts it on `redelivery_answers_capped` with `kind=ordinary` and logs it; a non-zero rate means requests wider
than the cap.

#### What it reads through {#paced-backfill-index}

{verified: PacedBackfillIndexTests.AWindowRead_UsesTheTypeCommitSequenceIndex_InOrderAsync, PacedBackfillIndexTests.TheHeadRead_UsesTheTypeCommitSequenceIndexAsync, PacedBackfillIndexTests.BeforeTheBuild_AWindowRead_AnswersWithoutTheIndexAsync, PacedBackfillIndexTests.AProbeThatNamesNoType_IsNotOfferedTheIndexAsync}

A window reads one type's stamped events in commit order from a position, under a limit, and the answer reads the
type's head. Both go through `idx_event_store_type_commit_sequence` on `(event_type, commit_sequence)`. Its predicate
also names `event_type IS NOT NULL`, which every row satisfies but only a query filtering on a type implies, so the
planner never offers it to a commit-sequence probe that names no type, which has its own index.

The index is **not built by migration 334**. A `CREATE INDEX` inside a migration's transaction would hold every write
to the event store for the whole build, minutes on a large store. It is built with `CREATE INDEX CONCURRENTLY` after
the migrations, by a maintenance step: see
[indexes built after the migrations](../operations/infrastructure/migrations#indexes-built-after-the-migrations).
Windows read without it, more slowly, until it is valid.

#### Watching a backfill {#watching-a-backfill}

{verified: SubscriptionBackfillWorkerTests.Tick_CountsWindowsRequested_AndPublishesTheInFlightAndRemainingGaugesAsync, StreamIntegrityMetricsBackfillGaugeTests.BackfillGauges_ReportTheLastReading_InFlightAndRemainingByTypeAsync, SubscriptionBackfillCursorTests.EstimateRemaining_ScalesWhatArrivedOverTheSpanAheadAsync, SubscriptionBackfillCursorTests.EstimateRemaining_BeforeAnyEvent_IsUnknownAsync}

| Instrument | Meaning |
| --- | --- |
| `backfill_windows_requested` (tag `event_type`) | Windows asked of owners, retries included. |
| `backfill_events_received` (tag `event_type`) | Events the answered windows selected. |
| `backfills_ended` (tag `outcome`: `complete`, `unanswered`) | Backfills that ended. `unanswered` means an owner on an earlier release, or one that stopped answering. |
| `backfill_windows_in_flight` (gauge) | Windows asked for and awaiting their answer; at most `BackfillMaxConcurrentWindows`. |
| `backfill_remaining_events` (gauge, tag `event_type`) | Each running backfill's estimate of what is left: the density of what has arrived (events per commit sequence so far) over the span between the position and the owner's head. Unreported until a window has answered with events; falls to zero as the backfill finishes. |
| `redelivery_answers_capped` (tag `kind`: `window`, `ordinary`, `archive_budget`) | Owner side: answers that stopped at `MaxEventsPerRequest` with more selected, or at the [archive read budget](#repair-reads-the-archive-through). |

The two gauges are published by the backfill worker's own tick on the maintainer, not by the maintenance tick that
reads the [integrity gauges](#integrity-gauges). The worker logs one line when a type's backfill starts, and the
requester logs one when it finishes, with the events and window requests it took. The rows of
`wh_subscription_backfills` are the durable record: `outcome` is 0 running, 1 complete, 2 unanswered.

#### Settings {#paced-backfill-options}

All bound from `Whizbang:StreamIntegrity`; each must be at least 1, checked at host start with the key named.
{verified: SubscriptionBackfillOptionsTests.Defaults_PaceTheBackfillSoItCannotFloodAsync, SubscriptionBackfillOptionsTests.Validate_AValueBelowOne_FailsNamingTheKeyAsync}

| Option | Default | Meaning |
| --- | --- | --- |
| `BackfillWindowSize` | `1000` | Events one window asks an owner for. The owner clamps it to its `MaxEventsPerRequest` |
| `BackfillEventsPerMinute` | `6000` | The backfill's pace in events asked for per minute, across every type |
| `BackfillMaxConcurrentWindows` | `2` | Windows awaiting their answer at once, across every type and owner |
| `BackfillMaxWindowAttempts` | `3` | Times one window is asked without an answer before the type's backfill ends as unanswered; each attempt waits `RepairAnswerTimeoutMinutes` |

**Mixed versions.** An owner on an earlier release ignores the window and answers the ordinary way, so the events
arrive and the backfill ends as unanswered after its attempts. A requester on an earlier release asks the old way, and
an upgraded owner answers that the old way too. Nothing has to be deployed in a particular order.

### Phase A: digest manifests (the scheduled deep audit) {#phase-a-digest-manifests}

**Both halves of the exchange are storm-bounded.** Audit traffic is inherently bursty — after a
deploy, every consumer audits on a similar cadence and every origin answers at once. An origin
runs **one manifest answer at a time** per process, and a consumer runs **one manifest
comparison at a time**; concurrent chunks queue instead of multiplying recompute footprints
(observed live: consumers with unpopulated digest lanes memory-cycled through their first full
audit wave). Types-level digests — both the origin's answer and the consumer's comparison side —
**roll up at the store** (`IWorkCoordinator.ComputeTypeDigestsAsync`, a per-(tenant, type)
`GROUP BY` bounded by types × tenants) instead of materializing one row per stream in memory to
answer a types-level question; the SQL fold is bit-identical to the C# roll-up of stream buckets
because the buckets partition the type's events.

**The repair loop is convergence-bounded.** Detection being bounded is not enough — the *repair
loop* must converge even when it cannot repair (the origin is down, or a bucket is genuinely
damaged). Without memory of what it already said and asked, a consumer re-reports and re-requests
every divergent bucket on every audit cycle forever; observed live, that flood alone — an
`IntegrityDivergenceDetected` per bucket per cycle, minted faster than the outbox drained —
saturated a shared database server, which kept the one origin that could heal the divergence from
ever finishing a startup. Three rules make the loop convergent, all carried by the in-memory
`IntegrityRepairLedger` (a singleton sibling of the gap tracker; a restart re-reports once, then
re-bounds):

- **Reports cool down.** An UNCHANGED divergence re-reports only once per
  `DivergenceReportCooldownMinutes` (default 60) — the audit cadence is not news. A **changed
  signature** (either side's digest moved: progress, or fresh damage) always reports immediately,
  and a bucket that heals is forgotten entirely, so a later re-divergence is a brand-new incident.
- **Repair requests back off.** Each divergent bucket's first repair request goes immediately;
  every further attempt doubles the wait (`RepairRequestBackoffSeconds` base, default 300), and
  the doubling stops after six steps. In the durable ledger the Postgres driver registers, a sent
  request waits for its answer before the bucket can be asked for again
  ([repair waits for its answer](#repair-waits-for-its-answer)), and past
  `MaxRepairAttemptsPerBucket` (default 8) the bucket is not asked for at all: a repair that has not
  worked eight times needs operator eyes, not a loop. The divergence still re-reports at the
  cooldown cadence. Only a change repair can act on resets the budget
  ([what resets the repair ladder](#what-resets-the-repair-ladder)), and a bucket a redelivery
  answered without changing it stops at once, with one report
  ([repair that cannot change a bucket](#unhealable-buckets)). The in-memory ledger, used only
  without a durable store, follows the same cap.
- **Requests batch and are directed or not at all.** Divergent streams of one (tenant, type)
  batch into ONE `RequestRedeliveryCommand` (the origin's selection takes a stream set — per-stream
  commands multiplied wire volume by the stream count for nothing). And every integrity request —
  repair, drill-down, manifest — publishes ONLY to the origin-carried request address learned from
  its checkpoints. When that address is not yet known the request is **withheld and logged**, never
  published to the requester's own topic: on a shared topic that "fallback" fanned each request out
  to every service (and back to the requester itself), turning one unhealed divergence into
  all-to-all noise.

**Digest algebra.** The atomic unit is an order-independent **set hash** per
**(tenant, event type, stream)**: the XOR (or 128-bit additive) fold of `H(event_id)` over the
bucket's events. Properties that fit Whizbang's real lifecycle:

- **O(1) add** on append and — critically — **O(1) remove** on deletion: the ephemeral reaper,
  `wh_truncate_stream_prefix` truncation, and pointer pruning subtract the same hashes in the same transaction.
  (A forward-only chain hash fails here: it cannot unhash a removed element and it breaks on
  out-of-order arrival, forcing recomputes exactly where Whizbang reorders and deletes by design.)
- **Arrival-order independence** — consumers fold in receive order, origins in commit order, same
  digest.
- Identity-only hashing survives crypto-shredding and serialization differences.

Rollups: per (tenant, type) digests derive from the atomic buckets, giving a two-level drill-down
as built (`ManifestLevel` has exactly `Types` and `Streams`) — mismatch at type level → compare
that type's stream digests → a mismatched stream goes straight to a stream-scoped re-delivery
request, which converges by event-id identity. When a stream's bucket is missing exactly one event, its id lanes
name that event and the request asks for it alone ([one missing event is named](#one-missing-event-is-named)). A
general id-level step, exchanging the stream's event-id list so the set difference IS the repair set (a
set-reconciliation encoding such as an IBLT), remains a future refinement.

**Maintenance strategy.** Digests are maintained **incrementally, transactionally, at batch
granularity** inside the existing emit chain: one digest upsert per distinct (tenant, type) in the
batch — not per event — so bulk imports do not serialize on a hot digest row. Deletion paths
subtract in their own transactions. Because incremental state can rot (the hard-won lesson of
Cassandra's incremental repair), a low-frequency **self-verification** recomputes a sample of
buckets from the store and alarms on drift between the digest table and reality.

**Comparison protocol.**

- Manifests settle **by time**, not by commit-sequence watermark: buckets updated inside
  `AuditSettleWindowMinutes` (default 60) on either side are settle-skipped ([the window reads two clocks](#settle-window-two-clocks)), so in-flight events
  never read as divergence. (The original commit-sequence watermark — "complete up to origin
  commit sequence ≤ N" — remains design intent; as built the audit reports a mismatch on the
  first settled cycle, while two-cycle confirmation is Phase B's checkpoint discipline.)
- Scope is **pair-relative and catalog-anchored**: the comparison covers the intersection of the
  origin's published types and the consumer's consumed types, referenced by type-definition ids
  from the fingerprint subsystem, so both sides provably compare the same universe even across
  deploys and reclassifications.
- **Expected vs unexpected missing** *(design intent — not yet built as of a64ba9a)*: history
  older than a subscription's recorded birth (Phase S lineage) would be *pending-backfill*
  (informational, auto-resolvable) — not an integrity violation. An audit that cries wolf on every
  deploy trains everyone to ignore it; this discriminator is what would keep the alarms
  meaningful. As built, the audit compare takes no birth-lineage input (the registry's
  `first_seen_at` is recorded but never read by the audit), so backfill-pending history reads the
  same as any other divergence.
- **Lifecycle floors:** ephemeral types are excluded by mode (see *Ephemeral and temporal
  traffic* — the checkpoint phase owns their window); each stream's comparison floor is the
  origin's close/archival point, so closing-the-books truncation never reads as loss.

**Message economics (chatter scales with divergence, not data).** Per (consumer, origin) pair per
audit cycle, the healthy path is **two messages**: one manifest request, one sparse top-level
response (per-(tenant, type) digests, ~60 bytes per non-empty bucket; claim-check offload past the
size threshold). The consumer diffs locally against its own digest table — a match ends the cycle.
Origins serve manifests from the maintained digest table (a rollup `SELECT`, never a store scan)
and may cache the answer per cycle for multi-consumer fan-in (not yet implemented). Drill-down is
**one batched round-trip per level, never per bucket**: all mismatched (tenant, type) buckets in
one stream-level exchange. A mismatched stream then goes straight to stream-scoped re-delivery, or to the one
event it is missing when its id lanes [name it](#one-missing-event-is-named), so even a messy divergence costs a handful of
control messages plus the repair payload itself. The steady-state hum
belongs to Phase B's checkpoints (one doorbell-sized ephemeral event per origin per interval),
tunable as emit-on-publish with a slow max-idle heartbeat — never fully silent, because
checkpoint absence is the transport-liveness alarm.

#### The settle window reads two clocks {#settle-window-two-clocks}

{verified: IntegrityDigestMathBranchCoverageTests.IsInsideSettle_NoWindow_OriginStampedAheadOfThisClock_IsOutsideAsync, TwoServiceSettleClockSkewTests.Audit_NoSettleWindow_ABucketTheOriginsClockStampedAhead_IsStillComparedAsync}

A digest bucket's update time is stamped by the database's clock, while the settle floor (now minus
`AuditSettleWindowMinutes`) is read from the comparing host's clock. The two disagree by milliseconds to seconds; a
database in a container VM commonly runs a little ahead of its host. Inside a positive window that skew only moves the
edge of a window measured in minutes by the same amount. A window of zero or less holds nothing back, so a database
clock running ahead can never make a just-refolded bucket read as still settling and skip comparison
([#2676](https://github.com/whizbang-lib/whizbang/issues/2676)). Before this, with the window at `0`, such a bucket read
as stamped after "now", the audit skipped it and its divergence was never recorded.

| Choice | Why | Verified |
|---|---|---|
| A window of zero or less holds no bucket back, whatever clock stamped it | Turning the window off must mean every bucket is compared; a database clock running ahead must not quietly bring a hold back | {verified: IntegrityDigestMathBranchCoverageTests.IsInsideSettle_NoWindow_OriginStampedAheadOfThisClock_IsOutsideAsync, TwoServiceSettleClockSkewTests.Audit_NoSettleWindow_ABucketTheOriginsClockStampedAhead_IsStillComparedAsync} |
| A positive window still holds back a bucket changed inside it, measured from the host's clock | Clock skew only moves the edge of a window measured in minutes; measuring the floor on the database's clock would cost an extra query per comparison | {verified: IntegrityDigestMathBranchCoverageTests.IsInsideSettle_OriginChangedRecently_IsInsideAsync} |

#### Both sides leave out the same unsettled events {#both-sides-leave-out-the-same-unsettled-events}

{verified: TwoServiceSettleCutoffTests.AWholeHistoryRecheck_ComparedLaterThanTheOriginFolded_RecordsNothingForABusyStreamAsync, IntegrityManifestReceptorTests.RequestReceptor_AWholeHistoryStreamRecompute_CarriesTheCutoffItFoldedAgainstAsync, IntegrityManifestReceptorTests.ManifestReceptor_AWholeHistoryRecomputedAnswer_IsFoldedAgainstTheOriginsCutoff_AndOneWithoutAsBeforeAsync, WorkCoordinatorDefaultsTests.ComputeStreamDigestsSettledAsync_WithoutProviderSupport_ReportsNoCutoffAsync, WorkCoordinatorDefaultsTests.ComputeStreamDigestsForChunkSettledBeforeAsync_WithoutProviderSupport_IsUnsupportedAsync}

A whole-history stream comparison (a re-check of a row with no window, or a recomputed answer) folds every event of
the stream on both sides, except the events younger than the settle window, which may still be in flight. Each side
used to measure that window from its own clock at its own moment: the origin when it folded its answer, the consumer
when it compared, often minutes later. On a busy stream the consumer then counted its newest events, which the origin
had left out, and recorded a surplus row that the next re-check healed
([#2946](https://github.com/whizbang-lib/whizbang/issues/2946)).

The origin's whole-history answer now carries the cutoff it folded against (`IntegrityManifest.SettledBefore`): it
left out the events created at or after that instant, read once from its store's clock at the moment it folded. The
consumer folds its side against the same instant, leaving out the events it received at or after it
(`IWorkCoordinator.ComputeStreamDigestsForChunkSettledBeforeAsync`), however much later it compares. Both sides then
leave out the same unsettled events, so a busy stream compares equal and nothing is recorded.

| Choice | Why | Verified |
|---|---|---|
| The origin states its cutoff; the consumer does not measure the window again. | The origin's fold is already fixed when the consumer compares, so only the origin's instant describes what the answer left out. | {verified: TwoServiceSettleCutoffTests.AWholeHistoryRecheck_ComparedLaterThanTheOriginFolded_RecordsNothingForABusyStreamAsync} |
| Only a whole-history stream answer carries it. | A windowed or table answer is bounded by positions or update times, not by a settle cutoff. | {verified: IntegrityManifestReceptorTests.RequestReceptor_AWholeHistoryStreamRecompute_CarriesTheCutoffItFoldedAgainstAsync} |
| An answer without a cutoff is compared as before. | An origin on an earlier release sends none, and an engine without the settled fold reports none; the consumer then folds with its own settle window. | {verified: IntegrityManifestReceptorTests.ManifestReceptor_AWholeHistoryRecomputedAnswer_IsFoldedAgainstTheOriginsCutoff_AndOneWithoutAsBeforeAsync, WorkCoordinatorDefaultsTests.ComputeStreamDigestsSettledAsync_WithoutProviderSupport_ReportsNoCutoffAsync} |

**Rolling deploys.** The field is optional. Either side on an earlier release compares as before.

### Windowed manifests read only their window {#windowed-manifests}
{verified: WindowedDigestLaneReadTests.ManifestStreamWindow_ReadsTheWindow_NotTheLaneAsync, WindowedDigestLaneReadTests.TypeDigestWindow_ReadsTheWindow_NotTheLaneAsync}

A windowed stream-level answer, and the windowed type-level fold behind a sealed epoch
(`compute_type_digests_epoch_window`), each cover one range of a lane: the local lane by `commit_sequence`, an
origin's lane by `origin_commit_sequence`. Both queries read the lane as two branches of a `UNION ALL`, one per lane,
each with the window as a direct range on its own indexed column (`idx_event_store_commit_sequence` for the local
lane, `idx_event_store_origin_lane` for an origin's). Exactly one branch is live per call; the other is pruned by its
constant predicate on the lane. A call therefore reads the rows in its window, and its cost follows the window, not
the size of the store.

**Why two branches.** The lane's sequence used to come from one `CASE` expression, with the window filtered
afterwards. A custom plan, which sees the lane parameter's value, folds that `CASE` to one column and can use its
index. But a function's queries and an auto-prepared statement switch to the generic plan after a few calls, and the
generic plan keeps the `CASE`. No index can serve a range on it, so in steady state every call read the whole lane,
and the paged answers of a large store each paid for all of it. Migration 332 split the lane; no new index was needed,
because both columns were already indexed. The tests force the generic plan and count the rows each call actually
reads (`pg_stat_xact_user_tables`) against a lane much larger than the window, so a return to the whole-lane read
fails them.

**The fold behind sealed epochs reads only its live ranges** (migration 1037). The type-level fold answers a window's
sealed epochs from the epoch table, so its lane read now covers only the positions it folds live (the low fringe and
everything above the last sealed epoch, at most two ranges), instead of reading the whole window and dropping the
sealed rows in its filter. See [what an aligned window reads](#a-window-over-cut-history-follows-the-epochs).
{verified: TypeDigestWindowOverSealedEpochsReadTests.AnAlignedWindowOverSealedEpochs_ReadsNoEventsAsync, TypeDigestWindowOverSealedEpochsReadTests.AnUnalignedWindowOverSealedEpochs_ReadsOnlyItsFringesAsync}

**A walk keeps every type it started with.** A stream-level answer that names more streams than one page holds carries
a resume cursor, and the consumer follows it with a request for the next page of the same window. Each follow-up used to
ask only for the types that appeared on the page before it, so a type with no streams on one page dropped out of the
rest of the walk, even when later pages held its streams. A stream-level answer now echoes the types its request named
(`IntegrityManifest.RequestedEventTypes`, including the types the origin added for the asker's absorbed namespaces), and
each follow-up asks for all of them. A page with a cursor and the echo is followed even when it has nothing of its own
to compare: it held no digest, or each one was left out because this service does not keep the type or the origin is
not authoritative for it. An answer from an origin that predates the echo carries none, and its follow-ups ask for the
page's own types as before; an empty page with no echo, or with no cursor, ends the walk.
{verified: IntegrityManifestReceptorTests.RequestReceptor_AStreamLevelAnswer_EchoesTheTypesTheAskNamedAsync, IntegrityManifestReceptorTests.ManifestReceptor_AFollowUpPage_AsksForEveryTypeTheWalkStartedWith_NotOnlyThoseOnThePageAsync, IntegrityManifestReceptorTests.ManifestReceptor_AFollowUpPage_WithNoDigestOfItsOwn_StillAsksForTheWalksTypesAsync, IntegrityManifestReceptorTests.ManifestReceptor_APageOfOnlyTypesTheOriginIsNotAuthoritativeFor_StillFollowsTheWalkAsync, IntegrityManifestReceptorTests.ManifestReceptor_AFollowUpPage_FromAnOriginThatEchoesNoTypes_AsksForThePagesTypesAsync, IntegrityManifestReceptorTests.ManifestReceptor_AnEmptyPage_FromAnOriginThatEchoesNoTypes_EndsTheWalkAsync}

#### The windowed read is planned per call {#windowed-read-planned-per-call}
{verified: WindowedDigestTypeIndexTests.TypeFilteredWindow_ReadsThroughAnIndexConditionOnTheType_UnderAGenericPlanAsync, WindowedDigestTypeIndexTests.TheRead_PlansEachCallAgainstItsOwnWindow_WhateverTheCallersPlanModeAsync, WindowedDigestTypeIndexTests.BeforeTheTypeIndexIsBuilt_TheReadAnswersTheSameAsync, WindowedDigestLaneReadTests.ManifestStreamWindow_ReadsTheWindow_NotTheLaneAsync}

Reading only the window was not enough when the window is wide and the asked type is sparse. The stream-level read
was an auto-prepared statement, and the generic plan it settled into cannot see how wide the window is or which types
are asked for. It estimates the range as narrow, finds the window's rows through `idx_event_store_commit_sequence`,
and filters the requested types on the heap. A wide window therefore read every event in it, of any type, to return
the few hundred of the type it was asked about.

The read is now a function, `wh_compute_stream_digests_window` (migration 347), declared with
`plan_cache_mode = force_custom_plan`, the setting the claim already uses. Each call is planned against its own window
and its own types, so the planner reads a sparse type through an index on the type
(`idx_event_store_type_commit_sequence`, which the [framework index build](../fundamentals/workers/maintenance-steps#framework-index-build)
creates after the migrations, or `idx_event_store_type_tenant` until it is valid) and a dense one through the window's
commit range, whichever touches fewer pages. The page of whole streams is also assembled in one pass, keeping the
window's rows up to the last picked stream id, instead of joining the window to the picked ids, which the planner ran
as a nested loop over the materialized window. The answer is the same; no index was added.

| Measured, same window | Generic plan (before) | Planned per call (after) |
| --- | --- | --- |
| A rare type | 1,000,000 rows read, about 40,450 buffers, 648 ms | 1,000 rows read, 56 buffers, 0.9 ms |
| Dense types | 2,687 ms | 135 ms |

**Why a function and not a hint on the statement.** The plan mode belongs to the statement's own definition, so every
caller gets a per-call plan whatever its connection is set to, and the tests prove it by running the caller under
`force_generic_plan`, the plan a production caller reaches once its prepared statement goes generic. A test that ran
custom plans would pass against the defect. The cost of planning each call is a fraction of a millisecond, against a
read that can touch hundreds of thousands of pages when the plan is wrong.

#### One audit window is capped {#audit-window-cap}
{verified: IntegrityManifestReceptorTests.RequestReceptor_AnOpenEndedAsk_ReadsOneCappedWindow_AndSaysItWasCappedAsync, IntegrityManifestReceptorTests.RequestReceptor_AWindowThatSettlesBeforeTheCap_IsNotCappedAsync, IntegrityManifestReceptorTests.RequestReceptor_ABoundedAskInsideTheCap_IsReadAsAskedAsync, IntegrityManifestReceptorTests.RequestReceptor_ABoundedAskWiderThanTheCap_IsCappedAsync, IntegrityManifestReceptorTests.RequestReceptor_AWindowStartingNearTheEndOfTheSequence_SaturatesTheCapAsync, IntegrityManifestReceptorTests.RequestReceptor_EchoesTheWindowNumber_OnItsAnswerAsync, StreamIntegrityOptionsValidatorTests.MaxAuditWindowSequences_DefaultsToFiveEpochsAsync, StreamIntegrityOptionsValidatorTests.Validate_AnAuditWindowBelowOneSequence_FailsNamingTheKeyAsync}

An audit asks an origin for the window from the consumer's seal to the origin's settled head. After a seal reset, on a
new consumer, or while a difference holds the seal back, that span is most of the origin's history, and the
stream-level drill-down over it read every event in it. The origin now answers at most
`MaxAuditWindowSequences` commit sequences (default 500,000) for one windowed request and marks the answer
`IntegrityManifest.WindowCapped`: `ComputedThrough` is then the end of the slice it answered, not its settled head,
and more settled history follows. A window that reaches the settled head before the cap is not marked.

**Why 500,000.** It is five of the default 100,000-sequence digest epochs (`integrity_epoch_width`). A window that
starts on an epoch boundary answers its type-level roll-up from sealed epochs, and the widest live fringe is two
epochs. At about 20 events per 8 KB page, a drill-down into a type dense enough to fill every page of the window reads
about 25,000 pages at worst, against the hundreds of thousands an uncapped window read on a large store. The origin
applies the cap, so a consumer always follows the origin's setting. Lower it when drill-downs on a large store are
still slow; raise it when a store with little history should need fewer round trips.

#### The audit walks on, up to a budget {#audit-window-budget}
{verified: IntegrityManifestReceptorTests.ManifestReceptor_ACleanCappedWindow_SealsIt_AndAsksForTheNextWindowAsync, IntegrityManifestReceptorTests.ManifestReceptor_ACleanWindowThatWasNotCapped_AsksForNothingMoreAsync, IntegrityManifestReceptorTests.ManifestReceptor_AStuckCappedWindow_KeepsTheSeal_AndStillAsksForTheNextWindowAsync, IntegrityManifestReceptorTests.ManifestReceptor_AGapInTheWindowAfterAStuckOne_IsFoundInTheSameAudit_AndTheSealHoldsAsync, IntegrityManifestReceptorTests.ManifestReceptor_TheLastWindowTheBudgetAllows_SealsButAsksForNoMoreAsync, IntegrityManifestReceptorTests.ManifestReceptor_ACappedWindowThisServiceCannotFold_AsksForNoNextWindowAsync, IntegrityManifestReceptorTests.ManifestReceptor_AMultiChunkCappedWindow_AsksForNoNextWindowAsync, IntegrityManifestReceptorTests.ManifestReceptor_AWindowThatStartsAboveTheSeal_NeverAdvancesItAsync, IntegrityManifestReceptorTests.ManifestReceptor_AQuietCappedWindow_EmptyOnBothSides_SealsIt_AndContinuesAsync, IntegrityManifestReceptorTests.ManifestReceptor_AQuietCappedWindow_WithLocalEvents_DoesNotSeal_ButContinuesAsync, IntegrityManifestReceptorTests.ManifestReceptor_ACleanCappedWindow_WithoutTheOriginsAddress_SealsButAsksNothingAsync, IntegrityManifestReceptorTests.ManifestReceptor_TheNextWindow_AsksForTheAbsorbedNamespacesTooAsync, IntegrityManifestReceptorTests.ManifestReceptor_AnEmptyStreamLevelAnswer_IsStillIgnoredAsync, StreamIntegrityOptionsValidatorTests.MaxAuditWindowsPerAudit_DefaultsToFiveAsync, StreamIntegrityOptionsValidatorTests.Validate_AnAuditWindowBudgetBelowOne_FailsNamingTheKeyAsync}

A capped window is continued at once: after comparing it, the consumer asks the origin for the next window from where
the capped one stopped, the same type-level ask the scheduled audit makes, so history is walked in bounded slices in
one audit instead of one slice per audit interval. `MaxAuditWindowsPerAudit` (default 5) bounds the walk against one
origin, the first window included. The rules:

- **Every window counts against the budget, verified or not.** The request carries a window number and the origin
  echoes it (`RequestIntegrityManifest.WindowNumber`, `IntegrityManifest.WindowNumber`), so the bound holds without
  any state on the consumer. An answer from an origin that predates the field reads as window 1.
- **A window that does not verify is never sealed.** The seal stays at the first such window, and the next audit
  starts again from there; the rest of its walk goes past it
  ([an audit walks past a window it cannot seal](#an-audit-walks-past-a-window-it-cannot-seal)).
- **The walk does not stop at it.** The windows after an unverified one are still compared in the same audit, and
  their deficits are recorded and repaired, so one stuck difference does not hide a gap behind it until the stuck one
  heals.
- **An empty capped answer seals only when this service holds nothing there either.** A windowed type-level answer
  with no digests is compared now, against every type this service consumes, because only its watermark can move the
  seal past a window with nothing to audit; ignored, a quiet capped slice would be asked for again on every audit.
  An empty stream-level answer is still ignored.
- **The seal advances only over a window that starts at or below it.** A continuation that arrives after a seal reset
  starts above the seal, and sealing it would certify the history beneath it unverified.
- **Only a single-chunk answer is continued.** A multi-chunk answer arrives as several messages and continuing from
  each would ask for the next window once per chunk; it also never moves the seal, as before. A type-level window is
  shortened by the origin until its answer fits one chunk ([a window is answered in one chunk](#a-window-is-answered-in-one-chunk)),
  and the budget counts the positions the walk covered.
- **Directed or not at all.** Without the origin's request address the walk stops and the next scheduled audit
  continues from the seal. Reaching the budget is logged at Information with the windows walked and where they ended.

**The trade-off of the budget.** It is read load per audit against how much history is checked behind a difference
that has not healed. Each window is one bounded type-level answer, plus drill-downs for the types that disagree. Five
windows at the default cap compare 2.5 million sequences of history per audit, which catches a consumer up on a large
store in a few daily audits without turning one audit into a scan of the whole store. Raise it to check more history
behind a stuck difference or to catch up faster; lower it to bound one audit's load more tightly. Both settings must be
at least 1, and host start fails naming the key otherwise: a window below one sequence covers nothing, so no seal
could ever advance, and an audit is at least its first window.

#### An audit walks past a window it cannot seal {#an-audit-walks-past-a-window-it-cannot-seal}
{verified: AuditWalkPastStuckSealSqlTests.AWindowVerifiedAboveTheSeal_IsKept_AndTheSealTakesItOnceItReachesItAsync, AuditWalkPastStuckSealSqlTests.WindowsKeptSideBySide_MergeIntoOneRangeAsync, AuditWalkPastStuckSealSqlTests.AWindowVerifiedAgainstAnotherGeneration_IsNotKeptAsync, AuditWalkPastStuckSealSqlTests.AWalkPastAWindowThatDidNotSeal_GoesOnFromTheLastWalksCursor_PastEveryKeptRangeAsync, AuditWalkPastStuckSealSqlTests.AWalkWhoseWindowSealed_GoesOnFromTheSeal_NotTheCursorAsync, AuditWalkPastStuckSealSqlTests.ACursorTakenUnderAnotherGeneration_IsNotFollowedAsync, AuditWalkPastStuckSealSqlTests.AWalkThatReachedTheHead_ClearsTheCursorAsync, IntegrityManifestReceptorTests.ManifestReceptor_AWindowVerifiedAboveTheSeal_IsKeptBesideIt_AndTheSealHoldsAsync, IntegrityManifestReceptorTests.ManifestReceptor_AWalkPastAStuckWindow_GoesOnWhereTheStoreSaysAsync, IntegrityManifestReceptorTests.ManifestReceptor_AWalkThatSpendsItsBudget_LeavesWhereItStoppedAsync, IntegrityManifestReceptorTests.ManifestReceptor_AWalkThatReachesTheHead_StartsTheNextOneOverAsync, ConvergenceCapabilityTests.ABlockerNeverHoldsBackTheRepairOfAGapAboveIt_InAnotherTenantOrItsOwnAsync}

An event that cannot be repaired (the origin purged its stream before this service received it, so nobody can redeliver
it) stops the seal for good, until an operator excludes it. Every audit asks from the seal, and its walk covers at most
`MaxAuditWindowsPerAudit` windows. Before migration 1280 every audit therefore walked the same windows above the stuck
one, and a gap further up, in any tenant, was never compared or repaired. Now two things sit beside the seal, which keeps
its meaning (every position below it verified against the origin's current generation):

1. **A window that verifies on its own above the seal is kept** (`wh_integrity_keep_verified`), in the same verified
   ranges a rewrite leaves ([a seal keeps what a rewrite did not reach](#a-seal-keeps-what-a-rewrite-did-not-reach)),
   when the origin's answer names the generation the seal row records. The window must pass everything a sealing window
   passes (every bucket matched, one chunk, nothing undecided). The seal takes it once it reaches it, and no walk asks for
   it again meanwhile.
2. **A walk past a window that did not seal goes on from where the last audit's walk stopped**
   (`wh_integrity_seals.walk_resume_from`, read by `wh_integrity_walk_from`), when that lies further up, and past every
   kept range. A walk that spends its budget leaves where it stopped; one that reaches the origin's settled head clears
   it, so the next walk starts over above the seal.

So each audit asks the window at the seal (the blocker, which may have healed) and spends the rest of its budget on
history the last audit did not reach. However many windows do not verify, every position above the seal is compared
within about `(history above the seal) / ((MaxAuditWindowsPerAudit - 1) x MaxAuditWindowSequences)` audits, a gap found
there is repaired, and the next walk verifies and keeps it. A walk whose window sealed goes on from the seal, never from
the cursor, so a seal that is catching up still advances a whole budget per audit.

| Choice | Why | Verified |
|---|---|---|
| The seal stays at the blocker; verified windows above it are kept beside it. | The seal is one sound claim that everything below it was verified; a kept range claims only itself. | {verified: AuditWalkPastStuckSealSqlTests.AWindowVerifiedAboveTheSeal_IsKept_AndTheSealTakesItOnceItReachesItAsync} |
| Nothing is kept against another generation, or from an answer without one. | A rewrite since the compare may have reached the window; without a generation nothing says it did not. | {verified: AuditWalkPastStuckSealSqlTests.AWindowVerifiedAgainstAnotherGeneration_IsNotKeptAsync, IntegrityManifestReceptorTests.ManifestReceptor_AWindowVerifiedAboveTheSeal_FromAnOriginWithoutAGeneration_IsNotKeptAsync} |
| The window at the seal is asked every audit; the rest of the budget goes from the cursor. | The blocker may heal, and it costs one window, so no number of stuck windows spends the whole budget. | {verified: IntegrityManifestReceptorTests.ManifestReceptor_AWalkPastAStuckWindow_GoesOnWhereTheStoreSaysAsync} |
| A cursor taken under another generation is not followed. | A rewrite may have reached the history it would skip. | {verified: AuditWalkPastStuckSealSqlTests.ACursorTakenUnderAnotherGeneration_IsNotFollowedAsync} |
| The cursor is written only when it changes. | An audit whose walk reaches the head writes nothing. | {verified: AuditWalkPastStuckSealSqlTests.ACursorAtOrBelowTheSeal_IsNotKept_AndAnUnchangedOneIsNotRewrittenAsync} |

With `MaxAuditWindowsPerAudit` at 1 the walk is the window at the seal alone, so nothing above a blocker is reached;
keep it at 2 or more where a blocker may stop a seal.

**Mixed releases.** A consumer instance on an earlier release neither keeps windows nor follows the cursor: it walks from
the seal as before. Its advance leaves the kept ranges for the next advance on this release, and its guard drops every
kept range above a rewrite's floor. Nothing is trusted that a peer could not see.

#### A window is answered in one chunk {#a-window-is-answered-in-one-chunk}
{verified: IntegrityManifestReceptorTests.RequestReceptor_ATypeLevelWindowThatWouldTakeTwoChunks_IsShortenedToOne_AndSaysItWasCappedAsync, IntegrityManifestReceptorTests.RequestReceptor_AWindowFarTooRichForOneChunk_IsHalvedUntilItFitsAsync, IntegrityManifestReceptorTests.RequestReceptor_AWindowThatReachedTheSettledHead_IsShortenedToo_AndThenSaysItWasCappedAsync, IntegrityManifestReceptorTests.RequestReceptor_AWindowThatFitsOneChunk_IsAnsweredAsAskedAsync, IntegrityManifestReceptorTests.RequestReceptor_OnlyTheTypesTheOriginOwnsCount_TowardsOneChunkAsync, IntegrityManifestReceptorTests.RequestReceptor_AnEngineThatCannotFoldTheShorterWindow_AnswersTheWindowItHadAsync, IntegrityManifestReceptorTests.RequestReceptor_AShorterWindowWithNothingSettled_KeepsTheWindowItHadAsync, IntegrityManifestReceptorTests.RequestReceptor_AOnePositionWindowCannotBeShortened_AndGoesOutInItsChunksAsync, IntegrityManifestReceptorTests.AnOriginWithManyTypes_AndAConsumerAtSealZero_SealsTheShortenedWindow_AndWalksOnAsync}

A type-level window seals only from an answer that arrives whole, in one chunk. Chunks carry no assembly protocol: a
chunk can be lost, skipped by the consumer's compare gate, or arrive out of order, and a partial set must never seal.
An origin that emits many types therefore never sealed a window whose type-level answer held more than
`MaxDigestsPerManifest` (default 500) digests, and every consumer's seal on it stopped at the first such window
([#2813](https://github.com/whizbang-lib/whizbang/issues/2813)).

The origin now shortens a windowed type-level answer until it fits one chunk. When the digests it would report (after
its [ownership filter](#an-origin-that-does-not-own-the-type), so only the types it owns count) are more than one chunk
holds, it folds again over the first half of the window, from the same start, and repeats until the answer fits. It
marks the answer `WindowCapped`, and `ComputedThrough` is the end of the shorter window, so the consumer compares it,
seals it when it matches, and [walks on](#audit-window-budget) from where it ended.

```mermaid{caption="A window too rich for one chunk is halved from its start until its answer fits; the consumer seals the shorter window and asks for the next one, hinting twice its width." tests=["IntegrityManifestReceptorTests.RequestReceptor_AWindowFarTooRichForOneChunk_IsHalvedUntilItFitsAsync", "IntegrityManifestReceptorTests.AShortenedWindow_IsFollowedByOneHintedAtTwiceItsWidth_CountingThePositionsWalkedAsync", "IntegrityManifestReceptorTests.AnOriginWithManyTypes_AndAConsumerAtSealZero_SealsTheShortenedWindow_AndWalksOnAsync"]}
sequenceDiagram
  participant C as Consumer
  participant O as Origin
  C->>O: type-level ask from the seal S (positions walked 0)
  O->>O: fold [S, S + cap): more digests than one chunk holds
  O->>O: fold [S, S + cap/2): still more than one chunk
  O->>O: fold [S, S + cap/4): fits one chunk
  O-->>C: one chunk, WindowCapped, Shortened, through S + cap/4
  C->>C: compare, it matches: seal advances to S + cap/4
  C->>O: next window from S + cap/4, width hint cap/2, positions walked cap/4
  O->>O: fold the hinted width first (never past the cap)
```

- **Why the origin and not the consumer.** Assembling chunks on the consumer would need per-request state that survives
  restarts, replicas and the compare gate declining chunks. A shortened window needs no state on either side, and a lost
  answer is simply asked again.
- **Where it stops.** A window one position wide is answered as it is, in its chunks. An engine that cannot fold the
  shorter window, or finds nothing settled in it, answers the window it had: that answer is still compared and its
  deficits repaired, but it does not seal.
- **The next window is hinted.** After a shortened window the walk asks for the next one with
  `RequestIntegrityManifest.WindowWidthHint` set to twice the shortened width. The origin folds that width first (never
  past its cap), so a type-rich origin folds about what one chunk holds instead of its whole cap for every short window,
  and it says so on the answer (`IntegrityManifest.Shortened`). An origin that predates the field ignores the hint.
- **The budget counts positions, not windows.** The audit's first ask carries `AuditPositionsWalked = 0`, the origin
  echoes it, and each continuation adds the width it covered. The walk stops once it has covered
  `MaxAuditWindowsPerAudit` times `MaxAuditWindowSequences` positions, however many windows that took, so a type-rich
  origin's short windows do not slow its consumers' catch-up. An answer from an origin that does not echo the count is
  walked by windows, as before.
  {verified: IntegrityManifestReceptorTests.AShortenedWindow_IsFollowedByOneHintedAtTwiceItsWidth_CountingThePositionsWalkedAsync, IntegrityManifestReceptorTests.AWindowThatWasNotShortened_AsksTheNextAtTheCap_WithNoHintAsync, IntegrityManifestReceptorTests.ManyShortWindows_DoNotSpendTheBudget_WhilePositionsRemainAsync, IntegrityManifestReceptorTests.TheWalkStops_OnceItHasCoveredTheBudgetsPositionsAsync, IntegrityManifestReceptorTests.AnAnswerFromAnOriginThatDoesNotEchoThePositions_CountsWindowsAsBeforeAsync, IntegrityManifestReceptorTests.RequestReceptor_AHintedAsk_FoldsOnlyTheHintedWidth_AndSaysItWasShortenedAsync, IntegrityManifestReceptorTests.RequestReceptor_AHintPastTheCap_FoldsTheCapAsync, IntegrityManifestReceptorTests.RequestReceptor_AHintedWindowThatReachedTheSettledHead_IsNeitherCappedNorShortenedAsync, IntegrityManifestReceptorTests.RequestReceptor_AWindowShortenedToFitOneChunk_SaysItWasShortenedAsync, IntegrityManifestReceptorTests.RequestReceptor_AHintNearTheLargestSequence_SaturatesAsync, IntegrityManifestReceptorTests.RequestReceptor_AHintOnAStreamLevelAsk_IsIgnoredAsync, IntegrityManifestReceptorTests.RequestReceptor_AHintThatIsNotPositive_IsIgnoredAsync}

| Cost | |
| --- | --- |
| A window that fits one chunk | Nothing: one fold, as before |
| A window too rich for one chunk | One more fold per halving, each over half the positions of the last; with the hint and at most one halving, the fold work per audit stays about three times the positions covered |

**Rolling deploys.** Both sides need the release. Until the origin has it, its type-rich windows still go out in
several chunks and do not seal; lowering `Whizbang:StreamIntegrity:MaxAuditWindowSequences` on the origin works around
it. A consumer that predates the fields sends no hint and no count, and is answered and walked as before.

#### A window over cut history follows the epochs {#a-window-over-cut-history-follows-the-epochs}

{verified: IntegrityEpochGridTests.AlignStart_InsideTheSealedHistory_IsTheBoundaryAtOrBelow_AndAboveItIsExactAsync, IntegrityEpochGridTests.AlignEnd_InsideTheSealedHistory_EndsOnABoundary_NeverNarrowerThanOneEpochAsync, IntegrityEpochGridTests.IsWithinOneEpoch_IsTrueOnlyForARangeInsideOneSealedEpochAsync, IntegrityManifestReceptorTests.RequestReceptor_AnAskFromASealOffTheGrid_IsAnsweredFromTheEpochBoundary_ToABoundaryAsync, IntegrityManifestReceptorTests.RequestReceptor_AnAskThatDoesNotReadAlignedAnswers_IsAnsweredOverTheExactWindowAsync, IntegrityManifestReceptorTests.RequestReceptor_AHintedWidthInsideTheGrid_EndsOnABoundaryAsync, IntegrityManifestReceptorTests.RequestReceptor_AWindowTooRichForOneChunk_ShortensOnlyToEpochBoundaries_AndNoFurtherThanOneAsync, IntegrityManifestReceptorTests.RequestReceptor_ASingleEpochTooRichForOneChunk_IsNotShortenedInsideTheEpochAsync, IntegrityManifestReceptorTests.ManifestReceptor_AnAlignedWindowThatDoesNotMatch_InsideOneSealedEpoch_IsNotNarrowedAsync, IntegrityManifestReceptorTests.ManifestReceptor_AnAlignedWindowThatDoesNotMatch_AcrossEpochs_IsNarrowedAsBeforeAsync, TwoServiceCutHistoryRealShapeTests.AStreamCutAfterCutsCarried_AuditedFromTheConsumersSeal_DoesNotHoldItAsync, TwoServiceCutHistoryRealShapeTests.ARealGapBesideTheCut_IsStillFoundAndRepaired_FromASealOffTheGridAsync}

An origin's sealed epochs keep the digest of everything they held, including what a [cut](#cuts-carry-their-digest)
later removed; the events the origin still stores do not. An audit window starts at the consumer's seal, which is
rarely on the origin's epoch grid, so the origin folded the partial epochs at the window's edges from its stored events
alone. A consumer that still held the cut history then read the window as short of it on the origin's side: the audit
drilled down, every cut stream read as a surplus, and the seal stayed where it was
([#2927](https://github.com/whizbang-lib/whizbang/issues/2927)).

A type-level window over the origin's sealed history is now aligned to its epoch grid, so both sides fold whole
epochs:

- **The start** moves down to the epoch boundary at or below the asked start, inside the sealed history
  (`IntegrityEpochGrid.AlignStart`). Above the sealed end nothing has been cut ([a cut waits for the seal](#a-cut-waits-for-the-seal)),
  so a window there keeps its exact start.
- **The end** moves to a boundary too: down to the one below it, or, when that is not past the start, up to the one
  above it, so the window is never empty and never narrower than one epoch (`IntegrityEpochGrid.AlignEnd`). A window
  [shortened to fit one chunk](#a-window-is-answered-in-one-chunk), or hinted narrower, ends on a boundary as well,
  and a single epoch too rich for one chunk is answered whole, in its chunks.
- **Narrowing stops at one epoch.** A drill-down toward a gap does not narrow a window that lies inside one sealed
  epoch (`IntegrityEpochGrid.IsWithinOneEpoch`): the origin would answer the same epoch again. The seal stays at the
  epoch, and the next audit asks again; the stream-level drill-down still finds and repairs a real gap there.

The ask says the consumer reads aligned answers (`RequestIntegrityManifest.AlignsToEpochs`), and the answer says how
it aligned: `IntegrityManifest.EpochWidth` and `IntegrityManifest.EpochSealedEnd` (exclusive). The consumer compares
the window the answer reports, which may start below its seal; [the seal advances](#audit-window-budget) only over a
window that starts at or below it, so an aligned start never seals unverified history.

| Choice | Why | Verified |
|---|---|---|
| The origin aligns, not the consumer. | Only the origin knows its epoch width and how far it has sealed; the consumer reads both from the answer. | {verified: IntegrityManifestReceptorTests.RequestReceptor_AnAskFromASealOffTheGrid_IsAnsweredFromTheEpochBoundary_ToABoundaryAsync} |
| Align only over sealed history. | Above the sealed end the stored events are the whole history, so the exact window is already right and folds no more than asked. | {verified: IntegrityEpochGridTests.AlignStart_InsideTheSealedHistory_IsTheBoundaryAtOrBelow_AndAboveItIsExactAsync} |
| An ask that does not say it aligns is answered over the exact window. | A consumer on an earlier release compares the window it asked for; answering a different one would make it compare the wrong range. | {verified: IntegrityManifestReceptorTests.RequestReceptor_AnAskThatDoesNotReadAlignedAnswers_IsAnsweredOverTheExactWindowAsync} |
| A real gap is still found. | Alignment widens the window to whole epochs; it never hides an event the consumer lacks. | {verified: TwoServiceCutHistoryRealShapeTests.ARealGapBesideTheCut_IsStillFoundAndRepaired_FromASealOffTheGridAsync} |

**What an aligned window reads.** The type-level fold over sealed epochs answers each whole epoch from
`wh_digest_epochs` and folds live only the low fringe below the first whole epoch and everything above the last
sealed one. Since migration 1037 its lane read covers only those live ranges (at most two, each read through its own
range scan), so an aligned window over sealed epochs reads no event at all, an unaligned one (from a consumer on an
earlier release) reads its two fringes, at most one epoch each, and a window above the frontier reads what it folds,
as before. Before 1037 the read scanned the whole window and dropped the sealed rows afterwards, so a wide answer over
sealed history cost as much as folding it live. The answer is the same row for row
([windowed manifests read only their window](#windowed-manifests)).
{verified: TypeDigestWindowOverSealedEpochsReadTests.AnAlignedWindowOverSealedEpochs_ReadsNoEventsAsync, TypeDigestWindowOverSealedEpochsReadTests.AnUnalignedWindowOverSealedEpochs_ReadsOnlyItsFringesAsync, TypeDigestWindowOverSealedEpochsReadTests.AWindowAboveTheSealedEpochs_FoldsLive_AndAnswersAsTheLiveFoldAsync}

**Rolling deploys.** Both fields are optional. A consumer on an earlier release asks without `AlignsToEpochs` and is
answered over the exact window; an origin on an earlier release ignores the flag and answers the exact window, and the
consumer compares that, as before. An engine that keeps no epochs, or has sealed none yet, answers the exact window.

#### History that lives only in an archive still settles its window {#archived-history-settles-its-window}
{verified: ArchivedHistoryWindowSqlTests.ASettledHead_ReachesHistoryOnlyAnArchiveHolds_AndTheWindowCountsItAsync, ArchivedHistoryWindowSqlTests.ASettledHead_StopsBelowAnUnsettledEventOfTheLane_EvenWhenArchivedHistorySitsAboveItAsync, ArchivedHistoryWindowSqlTests.ARemovedRowWithNoRecordedPositions_IsNeverVouchedForAsync, ArchivedHistoryWindowSqlTests.AWindowThatEndsInsideWhatACutRemovedFromAnEpoch_DoesNotCountItAsync, ArchivedHistoryWindowSqlTests.ALaterCutIntoTheSameEpoch_WidensWhereItsRemovedHistorySatAsync, ThreeServiceTwoOriginsTests.AnOriginThatArchivedEveryStreamItHolds_IsSealedPastTheHistoryItAnnouncedAsync, ThreeServiceTwoOriginsTests.AConsumersOwnCutOfAnArchivedOriginsLane_IsReclaimedOnceTheSealMovesPastItAsync, ThreeServiceArchivedHistoryTests.AConsumerThatArchivedItsCopyBeforeSealing_AgreesWithTheOrigin_AndIsNotSentItAgainAsync}

A windowed answer is capped at the lane's settled head (`integrity_settled_max`), so that an answer never claims
coverage of an unsettled event and the asker never seals over a delivery still in flight. That head was read only from
the live event store. An origin that archived its newest history therefore took the history's settledness out with
it: it answered every windowed ask with "nothing settled above", forever, and a consumer's seal never passed history
the origin had itself announced ([#2961](https://github.com/whizbang-lib/whizbang/issues/2961)). The consumer had the
twin of this on its own lanes: a consumer that archived its copy of a stream before its seal reached it read the
origin's stream as missing and asked for it again. And a window's fold counted removed history only through sealed
epochs, so what a cut removed from an epoch above the sealed frontier was counted nowhere.

Removed history is settled by definition (it was stored and stamped, then cut) and keeps its positions. Since
migration 1090:

- **A cut records the positions it removed.** Each epoch's row in `wh_digest_epoch_removed` gains `removed_from` and
  `removed_through`, the lowest and highest position a cut removed from that epoch, widened when a later cut, or an
  archived event placed at its position, adds to it.
- **The settled head reaches removed history.** It reaches the highest recorded removed position of the lane, but stops
  just below the lowest unsettled live event of the lane above the live head. A lane with no recorded removed position
  above its live head is unchanged.
- **The window counts removed history no seal answers for.** An unsealed epoch's removed row is counted when every
  position it removed lies inside the window; a sealed epoch's own fold already counts what was removed from it.
- **Rows from before 1090 record nothing and vouch for nothing**, and neither does the row of removed events that had
  no position (epoch -1).

So an origin whose history lives only in an archive answers the window it sits in, and a consumer's own cuts, which
[wait for the seal](#a-cut-waits-for-the-seal), now go through once the seal moves past them.

| Choice | Why | Verified |
|---|---|---|
| The head never reaches past an unsettled event. | An answer must never claim coverage of an unsettled sequence, or the asker could seal over an in-flight delivery. Archived history above an unsettled event waits for it. | {verified: ArchivedHistoryWindowSqlTests.ASettledHead_StopsBelowAnUnsettledEventOfTheLane_EvenWhenArchivedHistorySitsAboveItAsync} |
| A removed row counts only when it lies wholly inside the window. | An epoch's removed digest is one fold; it cannot be split between two windows, so a window that ends inside it counts none of it. | {verified: ArchivedHistoryWindowSqlTests.AWindowThatEndsInsideWhatACutRemovedFromAnEpoch_DoesNotCountItAsync} |
| A row with no recorded positions vouches for nothing. | Its range is unknown, so no window can be shown to contain it. | {verified: ArchivedHistoryWindowSqlTests.ARemovedRowWithNoRecordedPositions_IsNeverVouchedForAsync} |
| A restore leaves a row's range as it was. | The range is then wider than what remains, which is still true (every position the row holds lies inside it), so a window counts the row only where it would have counted the wider one. | {verified: ArchivedHistoryWindowSqlTests.ARestoreOfPartOfACutEpoch_LeavesTheRecordedRangeAsItWas_AndTheWindowCountsAsTheWiderRangeAsync} |

The end-to-end cases run on the three-service harness (`ThreeServiceHarness`): three services over three real Postgres
stores, each with the real integrity receptors of both roles, the real outbox drain and inbox store on every hop, and
the integrity protocol routed over captured transports and pumped until every side is quiet, with no wait on a clock.
It also proves a forwarding chain that keeps the origin and its position at every hop, a repair asked of a relay that
answers only with its own events while the lost event converges from its author, and a consumer fed by two origins
that seals, audits and repairs each on its own.
{verified: ThreeServiceRelayTests.AForwardingChain_KeepsTheOriginAndItsPositionAtEveryHopAsync, ThreeServiceNonAuthorRepairTests.ARepairAskedOfTheRelay_IsAnsweredOnlyWithItsOwnEvents_AndTheLostEventConvergesFromItsAuthorAsync, ThreeServiceTwoOriginsTests.OneOriginCutsHistoryWhileTheOtherIsBusy_EachSealsAuditsAndRepairsOnItsOwnAsync, ThreeServiceTwoOriginsTests.OneCycleOfTheRealAuditWorker_RepairsEachOriginsLossFromThatOriginAsync}

**Cost.** The settled head adds one read of the lane's removed rows (bounded by tenants, types and epochs, never by
events) and, only when a recorded removed position lies above the live head, one range scan of the lane's positions
between the two. The window fold adds one read of the lane's removed rows. A cut writes two more columns on rows it
already writes. Nothing on the emit chain or the claim changes.

**Rolling deploys.** One definition in the database serves every instance. An origin on an earlier release still
answers "nothing settled above" over its archived history; a consumer on this release then keeps asking (see
[the announced head](#unchanged-origins-are-not-asked)), and its seal waits until the origin upgrades. Migration 1090's
down file is lossy: the recorded positions are dropped, and history removed before a downgrade is again counted only
through sealed epochs.

#### A window counts archived history at stream level {#a-window-counts-archived-history-at-stream-level}
{verified: ArchivedHistoryStreamWindowSqlTests.Origin_AStreamArchivedToTheTable_IsCountedInTheWindow_WhereTheLiveFoldLeavesItOutAsync, IntegrityManifestReceptorTests.TheConsumer_GivenAnAnswerCountingArchivedHistory_FoldsItsOwn_AndComparesNoStreamItCannotFoldAsync, IntegrityEraFixtureTests.EachEra_RunThroughTheWholeEngine_ConvergesAsync}

An origin archives a whole stream once its own seal covers it, and by default does not wait for its consumers
([`CutWaitsForConsumers`](#a-cut-waits-for-the-seal) is off). A consumer that never received one event of the stream
holds the rest of it. Its audit mismatches the window at type level, because a sealed epoch keeps what a cut removed
([above](#archived-history-settles-its-window)), and drills down to stream level. Until
[#3034](https://github.com/whizbang-lib/whizbang/issues/3034) the stream-level fold read live history only on both
sides: the archived stream was not named, the drill-down found no stream to repair, and the consumer's seal stayed below
the epoch for good, so the archive read-through that resends archived history was never reached.

Now a stream-level window counts each side's archived history at its positions:

- **The origin** (`wh_compute_stream_digests_window_archived`, migration 1221) counts, beside its live events, the
  stream's events in its archive table, folded by the same eligibility rule as every digest fold, and the positions an
  object store's index keeps, for a stream whose index holds exactly as many events of each (tenant, type) as its cut
  carried, so no event the digests leave out is ever counted. A bucket whose
  [carried detail rolled off](#carried-detail-rests-then-rolls-off) still carries its stored count without its live
  events (migration 1256, the [#2927 rule](#cuts-carry-their-digest)), so such a stream is still counted. Since
  migration 1257 it also counts the positions a purge kept ([below](#an-event-the-origin-purged-is-a-recorded-loss)),
  under the same rule.
- **A named ask** (a [ledger re-check](#idle-ledger-recheck) names its rows' streams) that asks for archived history is answered
  for those streams by the same fold (`wh_compute_stream_digests_window_archived_streams`, migration 1259), and the
  re-check asks for it. Answered from live history only, the re-check read an archived or purged stream as holding
  nothing and let its row go, and the next audit recorded it again.
- **The consumer** counts the origin's events it holds in its archive table at their origin positions.
- **A stream either side cannot fold by window is compared by neither**: one with a superseding event in its archive (a
  superseding event counts as its key's slot, which an archive row cannot say), and, on the consumer, one it archived to
  an object store, whose received events keep no position index, and one whose archive holds an event with neither an
  origin nor a position: a prefix truncate's archive before migration 1277 kept nothing of an event's place, and no
  record holds it ([a truncate's archive keeps each event's place](../fundamentals/events/event-streams#a-truncates-archive-keeps-each-events-place),
  #3054). The origin's folds leave such a row of its own out, since its position is unknown, and name its stream as one
  [it cannot compare](#a-stream-the-origin-cannot-compare).
  {verified: ArchivedHistoryStreamWindowSqlTests.Consumer_AStreamWhoseArchiveHoldsAnEventWithNeitherOriginNorPosition_IsNamedUnfoldableAsync}

Once the drill-down names the archived stream's deficit, repair asks for the missing event and the origin resends it
from its archive.

| Choice | Why | Verified |
|---|---|---|
| The consumer asks only when it counts its own archived history the same way. | An answer it could not fold the same way would read every stream it archived as missing. | {verified: IntegrityManifestReceptorTests.ADrillDown_AsksTheOriginToCountArchivedHistory_OnlyWhenThisStoreCountsItsOwnAsync} |
| The origin counts archived history only when asked, and says so in its answer. | A consumer on an earlier release compares live history only. | {verified: IntegrityManifestReceptorTests.TheOrigin_NotAskedToCountArchivedHistory_AnswersLiveHistory_AsBeforeAsync, IntegrityManifestReceptorTests.TheOrigin_AskedToCountArchivedHistory_FoldsItAndSaysSoAsync} |
| The consumer folds archived history only on the echo. | An origin on an earlier release answered live history only. | {verified: IntegrityManifestReceptorTests.TheConsumer_GivenAnAnswerThatCountsNoArchivedHistory_FoldsLiveHistory_AsBeforeAsync} |
| An archived event the digests leave out is never counted. | The fold's rule is every digest fold's. | {verified: ArchivedHistoryStreamWindowSqlTests.Origin_ArchivedEventsTheDigestsLeaveOut_AreNotCountedAsync, ArchivedHistoryStreamWindowSqlTests.Origin_AnObjectArchiveWhoseIndexHoldsAnEventTheCutDidNotCarry_IsNotCountedAsync} |
| A superseding archived stream is counted live only. | Its archive rows cannot say the slot it counts as. | {verified: ArchivedHistoryStreamWindowSqlTests.Origin_AStreamWithASupersedingEventInItsArchive_IsCountedLiveOnly_AsBeforeAsync} |
| A rolled-off bucket is still carried. | The roll-off clears the carried count, not what the cut removed; counted as nothing, an object-archived stream was left out and its missing event was never named. | {verified: ArchivedHistoryStreamWindowSqlTests.Origin_AnObjectArchiveWhoseCarriedDetailRolledOff_IsStillCountedByItsIndexedPositionsAsync} |
| A named re-check counts archived history when asked. | It compares the windows the drill-down recorded, counted the same way. | {verified: ArchivedHistoryStreamWindowSqlTests.Origin_ANamedAskCountingArchivedHistory_CountsTheNamedStreamsAloneAsync} |

**Why not wait for consumers by default instead.** Gating every cut on every consumer's seal
(`CutWaitsForConsumers`) would only stop new streams from reaching this shape: history already archived ahead of a
consumer would still never be repaired, and one stalled consumer would hold every cut of its origin. It stays an opt-in.

**Cost.** Nothing on the emit, claim, inbox or apply path. The fold runs only for a stream-level drill-down page whose
asker asked for it, and reads the window's range of the asked types through the archive indexes a redelivery answer
already uses; no index is added.

#### An event the origin purged is a recorded loss {#an-event-the-origin-purged-is-a-recorded-loss}
{verified: ConvergencePurgedBeforeReceiptTests.AnEventTheOriginPurgedBeforeTheConsumerReceivedIt_IsRecorded_AndNotAskedForEveryCycleAsync, PurgedStreamRecordedLossSqlTests.RecordedLoss_AccountsForAWindowsMismatch_OnlyWhenItsUnhealableRowsExplainAllOfItAsync}

An origin can purge a stream (an operator's purge, or the stream's disposition at the end of its life) before a consumer
received all of it. The purge [carries the stream's digest](#cuts-carry-their-digest) and
[keeps each event's position](#a-purged-event-keeps-its-position), so the origin's sealed epochs still count the event the
consumer never got. Nobody can redeliver it. Until [#3052](https://github.com/whizbang-lib/whizbang/issues/3052) the
consumer's audit mismatched the window at type level every time, its stream-level drill-down named no stream (the
origin's window did not count purged history), nothing was recorded, and the same drill-down and warning repeated
forever.

Now the loss is found once, recorded once, and left alone:

1. **Found.** The origin's stream-level window counts the positions a purge kept (migration 1257), under the rule its
   archived history is counted by ([above](#a-window-counts-archived-history-at-stream-level)), so the drill-down names
   the purged stream as a deficit and the consumer records it in its repair ledger.
2. **Answered.** The repair asks for the stream. The origin's answer, which always ends with a bundle
   ([an origin answers every request](#an-origin-answers-every-request)), names on its last bundle the requested streams
   it reached none of that it purged (`RedeliveryComposite.PurgedStreamIds`).
3. **Recorded.** The consumer marks its deficit rows of those streams as ones
   [repair cannot change](#unhealable-buckets), and as final losses (`wh_integrity_ledger.lost_at`, migration 1258). One
   Warning per row names the type, tenant, stream and origin.
4. **Left alone.** While a row stays marked, the [ledger re-check](#idle-ledger-recheck) neither re-checks nor re-arms it: re-armed,
   it was asked of the origin again and given up again forever (#3015). And a window whose type-level difference the
   recorded losses of the (tenant, type) account for exactly (both hash lanes and the count, over their windows) is not
   drilled down again.

The consumer's seal still stops before the lost event: a loss is recorded, never sealed over.

| Choice | Why | Verified |
|---|---|---|
| The origin names a purged stream only when its answer reached none of the stream's events. | A stream it still holds events of is answered with them, and judged by what they change. | {verified: RedeliveryRequestReceptorTests.Receptor_ARequestNamingAStreamItPurged_NamesItOnTheLastBundle_AskingOnlyOfTheUnreachedAsync, PurgedStreamRecordedLossSqlTests.PurgedStreams_NamesOnlyTheStreamsAPurgeRecorded_ByMarkerOrKeptPositionAsync} |
| A purge for one perspective is not a stream purge. | Its events are still held and can be redelivered. | {verified: PurgedStreamRecordedLossSqlTests.PurgedStreams_NamesOnlyTheStreamsAPurgeRecorded_ByMarkerOrKeptPositionAsync} |
| Only deficit rows of that origin are marked, each reported once. | A surplus, another stream or another origin's row is not this loss. | {verified: PurgedStreamRecordedLossSqlTests.MarkPurgedStreams_MarksThatOriginsDeficitRowsOfThoseStreams_EachOnceAsync, RedeliveryReconcilerPurgedTests.Reconcile_AnAnswerNamingAPurgedStream_MarksItsRows_AndReportsEachOnceAsync} |
| A final loss is neither re-checked nor re-armed while marked; a changed digest still lifts the mark. | The origin said no answer will bring it; a change on either side is a fresh incident. | {verified: PurgedStreamRecordedLossSqlTests.ClaimLedgerRecheck_ARowMarkedAsAFinalLoss_IsNeitherRecheckedNorReArmed_UntilTheMarkIsLiftedAsync} |
| A window is spared the drill-down only when the recorded losses are its whole difference. | Any other gap beside them is still found and repaired. | {verified: PurgedStreamRecordedLossSqlTests.RecordedLoss_AccountsForAWindowsMismatch_OnlyWhenItsUnhealableRowsExplainAllOfItAsync} |
| The field is optional on the wire. | An older consumer ignores it and an older origin sends none: either keeps the earlier behavior, no worse. | {verified: RedeliveryReconcilerPurgedTests.PurgedStreamIds_RoundTripsOnTheWire_AndIsAbsentFromAnOlderOriginsBundleAsync} |

**Cost.** Nothing on the emit, claim, inbox or apply path. The origin reads its purge records once per answer that left a
named stream unreached, through the indexes migration 1257 adds on the kept positions; the consumer marks once per such
answer, and asks whether a mismatch is a recorded loss once per mismatched (tenant, type) of a windowed comparison,
through the ledger's primary key.

#### A stream the origin cannot compare {#a-stream-the-origin-cannot-compare}

{verified: ConvergenceUncomparableStreamTests.AStreamTheOriginCannotPlaceItsArchivedHistoryOf_IsRecordedOnce_AndNotDrilledIntoEveryCycleAsync, UncomparableStreamSqlTests.WindowMismatch_IsLearnedOnceTheDrillDownIsDone_AndForgottenWhenItChangesAsync}

A prefix truncate with archive before migration 1277 kept nothing of an archived event's place
([a truncate's archive keeps each event's place](../fundamentals/events/event-streams#a-truncates-archive-keeps-each-events-place)),
and nothing else holds it. The origin's stream-level window leaves such an event out, while its sealed epochs keep it, so
a consumer holding a copy read the stream as a divergence every audit: it warned, drilled the window down again every
cycle, and nothing repair could do changed it (#3054).

Now the stream is named once, recorded once and left alone:

1. **Named.** The origin's stream-level answer names, on each chunk, the streams of that chunk whose archive holds a row
   with neither an origin nor a commit sequence (`IntegrityManifest.UncomparableStreamIds`, migration 1278).
2. **Recorded.** The consumer compares none of them. It records each once in its repair ledger as a row
   [no repair changes](#unhealable-buckets), never a deficit, with `lost_at` set and `lost_reason` `uncomparable`, so the
   paced drain never asks for it and the [ledger re-check](#idle-ledger-recheck) neither re-checks nor re-arms it. One
   Warning per stream names the type, tenant, stream and origin.
3. **Left alone.** Once the window's drill-down is done (no other stream row of the type still open in it, no walk of it
   stopped part way), the consumer learns the type-level difference the stream leaves, and a window whose difference is
   that one is not drilled down again. Any other difference forgets what was learned, so the window is drilled again and a
   new gap in it is named and repaired.

The window stays unsealed: a stream nobody can compare is recorded, never sealed over. An audit that reaches past a seal
held this way continues beyond it.

| Choice | Why | Verified |
|---|---|---|
| The origin names a stream only for a row with neither an origin nor a position. | A received row without its origin's position is placed as every received event is; a row with a position is counted where it is. | {verified: UncomparableStreamSqlTests.UnplaceableArchivedStreams_NamesOnlyTheStreamsWhoseArchiveHoldsARowWithNeitherOriginNorPositionAsync} |
| Each stream is recorded once, as a loss no repair changes, and never as a deficit. | Repair cannot change what the origin cannot place, and a deficit would be asked for. | {verified: UncomparableStreamSqlTests.RecordUncomparableStreams_RecordsEachStreamOnce_AsAFinalLossNoRepairAsksForAsync} |
| The difference is learned only once the drill-down is done, and forgotten when it changes. | Learned earlier, it would hide a gap the walk had not reached; kept after a change, it would hide a new one. | {verified: UncomparableStreamSqlTests.WindowMismatch_IsLearnedOnceTheDrillDownIsDone_AndForgottenWhenItChangesAsync} |
| The field is optional on the wire. | An older consumer ignores it and an older origin sends none: either keeps the earlier behavior, no worse. | {verified: UncomparableStreamIdsWireTests.UncomparableStreamIds_RoundTripsOnTheWire_AndIsAbsentFromAnOlderOriginsAnswerAsync} |

**Cost.** Nothing on the emit, claim, inbox or apply path. The origin reads its archive once per stream-level answer, by
stream; the consumer records only for an answer that names such a stream, and asks whether a mismatch is one it learned
once per mismatched (tenant, type) of a windowed comparison a recorded loss did not explain, through the ledger's primary
key.

##### An equal-count difference seen the same way twice is recorded once {#an-equal-count-difference-seen-the-same-way-twice}

{verified: SettledIdentityDifferenceSqlTests.Record_MarksOnlyARowReportedBeforeWithTheSameDigests_AsALossNoRepairChangesAsync, IntegrityManifestReceptorTests.ManifestReceptor_AnEqualCountDifferenceSeenTheSameWayTwice_IsRecordedOnce_AndNotReportedAgainAsync, IntegrityManifestReceptorTests.ManifestReceptor_AnEqualCountDifferenceWhoseDigestsMoved_IsNotRecordedAsync, IntegrityManifestReceptorTests.ManifestReceptor_AWholeHistoryEqualCountDifference_IsNeverOfferedAsync}

A windowed stream-level compare can find a stream that holds as many events as the origin's under other identities:
equal count, different fold. No redelivery changes it, since a redelivery brings what the consumer already holds as
many of, and the inbox drops it. Such a stream was reported as a divergence every audit, which drilled its window down,
warned, narrowed toward it and re-recorded its ledger row. The shape is real: a composite child placed under its
legacy id while either side ran a release that kept no origin id for it (#3010).

Now such a stream is recorded once, as a stream the origin cannot compare is (migration 1304):

- **Only on the second identical sighting.** When an earlier audit reported the same stream bucket with exactly the
  same origin and local digests, and the row is neither a deficit nor already a loss, the consumer marks it
  [no repair changes](#unhealable-buckets): `unhealable_at` and `lost_at` set, `lost_reason` `identity`, with the
  window. A difference seen once, or one whose digests moved since, may be one the engine is still resolving (a lane
  return, a fill), and is reported as before.
- **Left out of the report, warned about once.** The coordinator call
  (`IWorkCoordinator.IntegrityRecordSettledIdentityDifferencesAsync`) returns a `SettledIdentityDifference` for each
  bucket: `RecordedNow` true when this call recorded it, false when an earlier call did with the same digests. Either
  way the bucket is left out of every report; only a newly recorded one is warned about. The window's type-level
  difference is then learned as above and not drilled again, and the seal's narrowing stops below the row. The window
  is never sealed over.
- **Only for a windowed compare.** A whole-history (table-level) answer never offers such a bucket.
- **Released, not only recorded.** The `identity` reason is kept apart from `uncomparable` so the row can be released
  once the difference is resolved: a composite child without its origin's id is
  [asked for it again](#a-placed-child-without-its-origins-id-is-asked-for-it-again), and recording the id removes the
  stream's identity row, so the next audit compares the stream again and finds it equal.

**Cost.** One primary-key read and write of each offered row, only for a windowed stream-level compare that found an
equal-count difference; nothing on the emit, claim, inbox or apply path. **Rolling deploys.** An earlier release never
records such a row and keeps drilling the window, as before.

#### A consumer reports the seal it holds {#a-consumer-reports-the-seal-it-holds}
{verified: IntegrityManifestReceptorTests.RequestReceptor_AWalksFifthWindow_RecordsTheSealTheConsumerHolds_NotTheWindowsStartAsync, IntegrityManifestReceptorTests.RequestReceptor_AnOlderConsumersFirstWindow_RecordsItsStart_WhichIsTheSealAsync, IntegrityManifestReceptorTests.RequestReceptor_AnOlderConsumersContinuationWindow_RecordsNothingAsync, IntegrityManifestReceptorTests.RequestReceptor_ARecheckOrAStreamLevelAsk_RecordsNothingAsync, IntegrityManifestReceptorTests.ManifestReceptor_AWalkThatGoesOnPastAnUnverifiedWindow_ReportsTheSealItHolds_NotWhereItStandsAsync}

An origin records each consumer's seal on it from the consumer's type-level asks, and
[a cut waits for its consumers](#a-cut-waits-for-the-seal) by that record. It used to take a window's start as the
seal. But a walk that goes on past a window that did not verify asks for the next window from where that one stopped,
so a continuation window's start says nothing of the seal, and the origin recorded a seal the consumer did not hold
([#2816](https://github.com/whizbang-lib/whizbang/issues/2816)).

A type-level ask now carries `RequestIntegrityManifest.ConsumerSealedThrough`, the seal the consumer holds on the
origin, and the origin records exactly that. A re-check or a stream-level ask records nothing.

**Rolling deploys.** An ask from an older consumer carries no seal. The origin then records the start of an audit's
first window only, which is that consumer's seal, and nothing from later windows of the walk.

#### A large window is walked across audits {#a-large-window-is-walked-across-audits}
{verified: IntegrityManifestReceptorTests.DrillCursor_AWalkStoppedByThePageBudget_ResumesWhereItStopped_AtTheNextAuditsDrillDownAsync, IntegrityManifestReceptorTests.DrillCursor_TheResumedWalkEnds_TheNextDrillDownStartsFromTheFirstStreamAsync, IntegrityManifestReceptorTests.DrillCursor_ADrillDownStartsAFreshPageBudget_ForItsWindowAsync, IntegrityManifestReceptorTests.DrillCursor_ARecheckWalkStoppedByThePageBudget_KeepsNoCursorAsync, IntegrityManifestReceptorTests.DrillCursor_AnUnwindowedDrillDown_TakesNoCursorAsync, IntegrityManifestReceptorTests.DrillCursor_ADrillDownWithoutTheOriginsAddress_LeavesTheCursorForTheNextAuditAsync, IntegrityDrillCursorSqlTests.Take_AKeptCursor_ReturnsItOnce_ThenNothingAsync, IntegrityDrillCursorSqlTests.Take_WithNothingKept_IsNullAsync, IntegrityDrillCursorSqlTests.Save_AgainForTheSameWindow_KeepsTheLaterCursorAsync, IntegrityDrillCursorSqlTests.Cursors_OfOtherWindowsAndOrigins_AreKeptApartAsync, IntegrityDrillCursorSqlTests.Save_ForgetsTheOriginsCursorsOfWindowsBelowItsSealAsync, IntegrityDrillCursorSqlTests.Cursor_UnreachableStore_TakesNothing_AndKeepingDoesNotThrowAsync}

A type-level window that disagrees is drilled down to a stream-level walk of the same window. The origin answers the
window's streams in stream-id order, a page at a time (`MaxDigestsPerManifest`, default 500 streams), and returns a
resume cursor while streams remain. The consumer follows at most `MaxManifestPagesPerAudit` (default 8) further pages
of one window, so one walk compares about 4,500 streams.

**Why a large window's tail was never compared.** Before [#2211](https://github.com/whizbang-lib/whizbang/issues/2211)
the walk dropped its cursor when the page cap stopped it, and every drill-down request carried no resume cursor, so the
next audit's walk started again at the window's first stream. The page budget is also kept in process memory and
resets only after a full audit interval, so a later walk in the same interval often stopped after its first page. In a
window with more streams than one walk covers, the same leading streams were compared and repaired at every audit and
the streams after them never were. A collective type, where every event is its own stream, reaches that size quickly,
and its missing tail stayed missing however many audits ran.

**The drill cursor.** Migration 382 adds `wh_integrity_drill_cursors`, one row per (origin, window start):

- **Saved only when the page cap stops a walk.** The row records the last stream the stopped walk compared. Saving
  again for the same window replaces the earlier cursor.
- **Taken once.** The next drill-down of that window reads and deletes the cursor in one statement and asks the origin
  to resume after it (`RequestIntegrityManifest.ResumeAfterStreamId`).
- **None left after a walk reaches the end.** A walk that reaches the window's last stream, or is dropped on the way,
  saves nothing, so the next drill-down starts from the first stream again. Every stream of the window is reached in
  turn, across as many audits as the window needs.
- **A fresh page budget per drill-down.** A drill-down starts a new walk of its window, so it clears that window's page
  count instead of inheriting what an earlier walk spent.
- **Cursors below the seal are deleted.** Saving a cursor deletes the origin's cursors of windows that start below its
  [seal](#negotiated-scope-and-the-two-dimensional-cursor): the audit starts at the seal, so those windows are never
  drilled again. The table holds at most one row per window being walked and is read and written by primary key.
- **A store failure falls back to the old behavior.** If the cursor cannot be read, the drill-down starts from the
  window's first stream; if it cannot be kept, the next drill-down does. Both are logged at Warning, and neither stops
  the audit.

| Case | What happens to the cursor |
| --- | --- |
| A walk the page cap stops | Saved for its (origin, window start) |
| The next drill-down of that window | Taken and used as the resume point; nothing is left behind |
| A walk that reaches the window's end | Nothing saved; the next walk starts at the first stream |
| A [re-check](#idle-ledger-recheck) walk the page cap stops | Nothing saved: a re-check walks the window of its own rows |
| An unwindowed (legacy) drill-down | No cursor taken: there is no window to name it by |
| A drill-down without the origin's request address | Skipped before the cursor is taken, so the next audit still resumes |

```mermaid{caption="A window wider than the page budget is walked across audits: a walk the cap stops keeps its place, the next drill-down takes it once, and a walk that reaches the end leaves nothing, so the next starts from the first stream." tests=["IntegrityManifestReceptorTests.DrillCursor_AWalkStoppedByThePageBudget_ResumesWhereItStopped_AtTheNextAuditsDrillDownAsync", "IntegrityManifestReceptorTests.DrillCursor_TheResumedWalkEnds_TheNextDrillDownStartsFromTheFirstStreamAsync", "IntegrityDrillCursorSqlTests.Take_AKeptCursor_ReturnsItOnce_ThenNothingAsync"]}
sequenceDiagram
  participant C as Consumer
  participant S as wh_integrity_drill_cursors
  participant O as Origin
  Note over C: Audit 1: the window disagrees
  C->>S: take cursor (origin, window start)
  S-->>C: none
  C->>O: stream-level request from the first stream
  O-->>C: pages 1 to 9, cursor still set
  C->>S: page cap reached: save the last stream compared
  Note over C: Audit 2: the window still disagrees
  C->>S: take cursor
  S-->>C: the saved stream (row deleted)
  C->>O: stream-level request resuming after it
  O-->>C: the remaining pages, no cursor
  Note over C,S: The walk reached the end: nothing saved
  Note over C: Audit 3 starts from the first stream again
```

Why each choice:

- **Keyed by origin and window start.** The audit asks from the seal, and the seal does not move past a window that
  disagrees, so the window's start stays the same across audits; its end moves as the origin's settled head moves. A
  cursor keyed by the end would be lost every time the head advanced.
- **Durable, not in memory.** The audit can land on any replica after a restart or a maintainer change. A cursor in the
  store is found by whichever replica drills next; one in memory would restart the walk on every other replica.
- **Single use.** Taking the cursor deletes it, so a walk that is dropped mid-way, or reaches the end, never leaves a
  stale resume point. The worst case of a lost cursor is the old behavior, one walk from the first stream; the worst
  case of a stale one would be streams before it skipped for good.
- **Saved only at the cap.** A walk that ends had nothing left to resume, and keeping a cursor then would skip the
  window's leading streams on the next walk.
- **A fresh budget per drill-down.** The budget bounds one walk's read load. Charging a new walk with an earlier walk's
  pages is what stopped later walks after one page, which made the cursor useless.
- **The address check comes first.** A drill-down that cannot be sent leaves the cursor in place, so the walk is not
  silently restarted by a request that never left.

The trade-off: a window with N streams needs about N / 4,500 audits for one full pass at the defaults. Raise
`MaxManifestPagesPerAudit` to cover a wide window in fewer audits at more read load per audit; `manifest_pages_capped`
rising on every audit means a pass spans several audits, which is now progress rather than a stall.

##### A page in several chunks is followed once {#a-page-in-several-chunks-is-followed-once}
{verified: IntegrityManifestReceptorTests.CursorFollow_APageInSixChunks_AsksForTheNextPageOnceAsync, IntegrityManifestReceptorTests.CursorFollow_FromAnOriginThatEchoesNoRequestId_AsksForTheNextPageOnceAsync, IntegrityManifestReceptorTests.CursorFollow_AWalkOfChunkedPages_ReachesEightDistinctPagesBeforeTheBudget_AndStopsOnceAsync, IntegrityManifestReceptorTests.CursorFollow_ALaterWalkReachingTheSameCursor_FollowsItAgainAsync, IntegrityManifestReceptorTests.CursorFollow_AWalkIdleForAnAuditInterval_StartsOverWithAFreshBudgetAsync}

One page of the walk can arrive in several chunks: the origin pages by stream and chunks by digest, so a page whose
streams carry more digests than one chunk holds goes out as several messages. Every chunk carries the page's resume
cursor. Before [#2992](https://github.com/whizbang-lib/whizbang/issues/2992) the consumer followed the cursor from each
chunk, so a page in 6 chunks asked for the same next page 6 times, and each of those asks spent a page of
`MaxManifestPagesPerAudit`. An audit reached about 2 distinct pages instead of 8, and logged that the walk stopped at the
page cap once per chunk of the page it stopped at.

The consumer now handles each answer once per walk. The first chunk it handles follows the cursor, or stops the walk at
the cap and keeps the [drill cursor](#a-large-window-is-walked-across-audits); every other chunk of that answer is
compared as before and asks for nothing. The page budget therefore counts distinct pages.

| Case | What the consumer asks |
| --- | --- |
| A page in one chunk | The next page, as before |
| A page in several chunks | The next page once, from the first chunk it handles |
| The page the cap stops the walk at, in several chunks | Nothing; the cap is logged and counted once, and the drill cursor saved once |
| A chunked page from an origin on an earlier release, with no request id | The next page once, told apart by its cursor alone |
| A later walk of the window that reaches the same cursor | The next page again: it is another answer |

Why each choice:

- **An answer is told apart by its request id and cursor.** Chunks carry no index, and adding one would be a message
  change older peers never send. Every chunk of an answer already carries the ask's request id and the page's cursor,
  so the pair names the answer with nothing new on the wire. An origin that predates the request id sends none, and its
  chunks are told apart by the cursor alone.
- **Kept with the page budget.** The answers a walk handled are held in the same in-memory entry as its page count,
  so they share its lifetime: a drill-down starts a new walk and clears both, a window answered to its end clears both,
  and both expire after an audit interval without a page.
- **Not by the cursor alone.** A later walk of the same window, such as a re-check after a repair, can reach the same
  stream and must compare the page after it again. Keyed by the cursor alone, it would be skipped until the entry
  expired.
- **Not only from a single-chunk answer.** The type-level walk continues only from an answer that arrives whole in one
  chunk, because a window [is shortened until it fits one](#a-window-is-answered-in-one-chunk). A stream page cannot be
  shortened that way, since whole streams are paged and never split, so a page that needs several chunks still has to
  be followed.

##### Each type's walk resumes where its own stopped {#each-types-walk-resumes-where-its-own-stopped}
{verified: IntegrityDrillTypeCursorSqlTests.Take_TypesStoppedAtDifferentPoints_ResumeAfterTheSmallestAsync, IntegrityDrillTypeCursorSqlTests.Take_AWalkWithATypeThatHasNoCursor_StartsFromTheFirstStream_AndTakesTheOthersAsync, TwoServiceDrillCursorRealShapeTests.AWalkOfAnotherTypeSet_RecordsTheStreamsItLacks_ThatSortBeforeWhereTheFirstSetsWalkStoppedAsync}

An audit drills down at most `MaxDrillDownTypesPerAudit` of a window's mismatched types, least recently drilled first,
so the drilled types rotate across audits. The walk's resume cursor was kept per origin and window start, so a walk of
one set of types resumed after the cursor another set had left, past streams it never compared: their deficits were
never recorded, the type-level comparison kept flagging the types, and the seal stayed pinned
([#2966](https://github.com/whizbang-lib/whizbang/issues/2966)).

The cursor is now kept per type (`wh_integrity_drill_type_cursors`, migration 1174). A walk takes its types' cursors and
resumes after the smallest; when one of its types has none it starts from the window's first stream. A walk stopped by
the page budget keeps one cursor per type. Each type's walk therefore covers the window contiguously from its first
stream: a type that shares a walk with a type behind it compares some streams again, and skips none. Forgetting an
origin no longer audited forgets these cursors too.

| Choice | Why | Verified |
|---|---|---|
| A walk resumes after the smallest cursor of its types. | A type further on compares some streams again rather than one behind skipping any. | {verified: IntegrityDrillTypeCursorSqlTests.Take_TypesStoppedAtDifferentPoints_ResumeAfterTheSmallestAsync} |
| A type without a cursor starts the walk from the first stream. | It has compared nothing of the window yet. | {verified: IntegrityDrillTypeCursorSqlTests.Take_AWalkWithATypeThatHasNoCursor_StartsFromTheFirstStream_AndTakesTheOthersAsync} |
| End to end, a second type set records the streams before the first set's cursor. | The census shape, on a sealed epoch the audit cannot narrow. | {verified: TwoServiceDrillCursorRealShapeTests.AWalkOfAnotherTypeSet_RecordsTheStreamsItLacks_ThatSortBeforeWhereTheFirstSetsWalkStoppedAsync} |

During a rolling deploy, a walk an older release stopped is resumed by this release from the window's first stream,
which compares streams again and skips none.

### One missing event is named {#one-missing-event-is-named}

{verified: SingleMissingEventTests.OneEventMissing_IsNamedByTheXorOfTheIdLanesAsync, SingleMissingEventTests.NothingHeldLocally_AndTheOriginHoldsOne_NamesItAsync, SingleMissingEventTests.TwoEventsMissing_NameNothingAsync, SingleMissingEventTests.NothingMissing_OrALocalSurplus_NamesNothingAsync, SingleMissingEventTests.EitherSideWithoutIdLanes_NamesNothingAsync, SingleMissingEventTests.AnXorOfZero_NamesNothingAsync, SingleMissingEventTests.PlacingHeldEvents_CarriesTheirIdLanes_SoTheMissingOneIsStillNamedAsync, IntegrityManifestReceptorTests.Repair_AStreamMissingOneEvent_AsksForThatEventOnlyAsync, IntegrityManifestReceptorTests.Repair_WithoutIdLanes_OrMoreThanOneMissing_AsksForTheWholeStreamAsync, IntegrityManifestReceptorTests.Repair_NamedAndWholeStreams_GoInSeparateRequests_AndManyNamedEventsArePagedAsync, IntegrityManifestReceptorTests.Repair_AStreamOfThreeTypes_ComparesOnlyTheTypeThisServiceKeepsAsync, IntegrityManifestReceptorTests.DrainMode_RecordsEachDeficitsMissingEvent_OrNullAsync, IntegrityRepairAnswerSqlTests.RecordMissingEvents_TheClaimCarriesEachRowsNamedEvent_OrNoneAsync, IntegrityRepairAnswerSqlTests.RecordMissingEvents_ALaterComparisonThatNamesNone_ClearsTheIdAsync, RepairDrainWorkerTests.DrainTick_ARowThatNamesItsMissingEvent_AsksForThatEventOnly_ApartFromWholeStreamRowsAsync, RedeliveryRequestReceptorTests.Receptor_NamedEvents_ShipsExactlyThoseEventsAsync, RedeliveryRequestReceptorTests.Receptor_ANamedEventItDoesNotHold_AnswersThatStreamOverTheWindowAsync, RedeliveryRequestReceptorTests.Receptor_EveryNamedEventFound_SyncsNoStreamWholeAsync, SelectRedeliveryEventsTests.Select_EventIds_SelectsOnlyThoseEvents_WithinTheOtherFiltersAsync, StreamDigestIdLaneReadsSqlTests.TheWindowedStreamAnswer_CarriesTheIdLanesAsync, StreamDigestIdLaneReadsSqlTests.AStoredBucketWithoutIdLanes_ReadsAsNullAsync}

A stream-level repair used to name only types, streams and a commit-sequence range, so a stream missing one event
cost its whole history (or its whole window) in transport and in processing at the consumer, where every event already
held is a duplicate to skip. The usual case is exactly one event lost in transport.

Every stream digest bucket also carries two **id lanes** (`id_lo`, `id_hi`): the XOR of the first and last 64 bits of
every folded event id (see [one digest fold](#one-digest-fold)). XOR is its own inverse, so when the origin's bucket
holds exactly one event more than the consumer's, origin XOR local over the id lanes is that event's id
(`IntegrityDigestMath.SingleMissingEventId`). Every stream-level digest a comparison reads carries the lanes
(`StreamDigest.IdLo` / `IdHi`): the stored table, the recompute, the windowed answer and the fold of
[events held without an origin sequence](#events-held-without-an-origin-sequence).

| The comparison finds | The repair asks for |
| --- | --- |
| The origin holds exactly one event more, both sides carry id lanes, and the XOR is not empty | That event, by id |
| Two or more missing, a local surplus, or nothing missing | The stream over the window, as before |
| Either side without id lanes (an older peer, or a bucket stored before 336 and not yet [backfilled](#id-lane-backfill)) | The stream over the window, as before |

How the named event travels:

- **The immediate (burst) path** sends it on `RequestRedeliveryCommand.EventIds`, beside the stream. Named streams go
  in their own requests, at most 500 events each, so a large missing set is paged and one request never grows with the
  divergence. The streams that cannot be named go together in one request for the window, as before.
- **The paced drain** records it on the deficit's ledger row (`wh_integrity_ledger.missing_event_id`, migration 338,
  through `IWorkCoordinator.IntegrityRecordMissingEventsAsync`), and sends it from there when it claims the row. Rows
  that name an event and rows that do not are grouped apart, because an id list narrows a request to its ids. A later
  comparison that cannot name one clears the id, so a stale name is never sent.
- **The owner** ships exactly the named events (`RedeliveryRequest.EventIds`, selected within the request's other
  filters). For a named stream where it holds no such event, it answers that stream over the window instead.

Why each choice:

- **Id lanes, not the hash lanes.** The hash lanes are a hash of the id and cannot be turned back into one. The id
  lanes are the id itself, folded the same way, so the difference of one event is that event.
- **Exactly one.** The XOR of two missing ids is neither of them, so the name is attempted only when the counts differ
  by exactly one. Anything else syncs the stream whole, which is always correct.
- **The owner checks the name.** A count difference of one does not prove the sets differ by one event: the consumer
  could also hold an event the origin does not, and then the XOR names an id that does not exist. The owner finds no
  such event and answers the stream over the window, so a wrong name costs one round trip, never a missed repair.
- **The stream and window always ride along.** An owner that predates `EventIds` ignores the field and answers the
  range as before, so a mixed-version fleet repairs correctly while it upgrades.
- **Always per (stream, type).** A bucket is one (origin, tenant, type, stream), and the request keeps its type, so a
  consumer that keeps only some of a stream's types compares and repairs only those.

### Phase L — local perspective-coverage audit {#phase-l-local-perspective-coverage-audit}

Entirely local, no manifest exchange: verify per (stream, perspective) that cursor coverage reaches
the stream head and that the perspective's birth does not postdate history it should have folded
(case 3/6). Remediation is the existing targeted rebuild — the same non-destructive
"find only the broken streams and replay just those" shape proven by prior consumer-side repairs.

{verified: StreamDigestTests.CoverageGaps_FindUncursoredPerspectiveHistoryAsync, StreamDigestTests.CoverageGaps_SkipEventsTheStamperHasNotSequencedAsync, StreamDigestTests.CoverageGaps_CountEachPerspective_LeavingOutPendingEphemeralAndUnsettledEventsAsync, StreamDigestTests.CoverageGaps_ReadWhatTheReportCapNeeds_NotTheWholeStoreAsync}

A coverage gap is a (stream, perspective) pair where the perspective is registered for some of the stream's event
types, has no cursor on the stream, and no work item is pending for those events. Only events that are settled (older
than the settle window), durable (not ephemeral) and **stamped** count. An event without a commit sequence is held back
from every perspective by the stamp fence until the stamper reaches it, so its missing cursor is the fence working, not
a perspective that never folded it.

The report cap (`MaxCoverageGapReportsPerAudit`) bounds what the query reads, not only what it returns. The query walks
the store's streams one at a time through the `(stream_id, version)` index, reads each stream's events once, and stops
as soon as it has found as many gaps as the cap allows. A store with many gaps costs the audit about the cap's worth of
streams; a store with none still reads every stream once, since proving there is no gap needs that.

The collective sink (`__collective__`) is never a gap. A [fan-out](../fundamentals/perspectives/multi-stream#fan-out-from-another-stream)
routes its event type to the sink through a perspective association, and the history a service stored before it added
the fan-out was never routed there. Reported as gaps, that history would ask on every audit for a rebuild of the sink,
which has no runner and no rows of its own. Adding a fan-out rebuilds nothing
([the choice](../fundamentals/perspectives/multi-stream#fan-out-choice-no-rebuild-on-add)): a rebuild or rewind of the
targeted perspective folds the earlier events.
{verified: FanOutRoutingSqlTests.AddingAFanOut_ToADeployedService_ReportsNoCoverageGap_ForHistoryStoredBeforeItAsync}

#### What the audit leaves out, and how it pages {#coverage-audit-exclusions-and-paging}

{verified: StreamDigestTests.CoverageGaps_LeaveOutAStreamPurgedForThePerspective_ByItsOwnMarkerOrOneForEveryPerspectiveAsync, StreamDigestTests.CoverageGaps_ResumeAfterTheLastGapOfThePreviousPage_AndCoverEveryGapOnceAsync, IntegrityAuditWorkerGapEligibilityTests.TheGapQuery_ResumesAfterTheLastPage_AndStartsOverAtTheEndOfTheStoreAsync, WorkCoordinatorDefaultsTests.GetPerspectiveCoverageGapsAsync_ResumedWithoutProviderSupport_AsksFromTheStartAsync, EvictedRowCoverageSqlTests.ATtlEvictedRow_IsNoCoverageGap_UntilAnEventPastTheEvictionArrivesAsync, EvictedRowCoverageSqlTests.ARowEvictedAgain_IsCoveredThroughThePositionOfItsLatestEvictionAsync}

- **A purged stream is not a gap** (#2726). A stream [purged for a perspective](../fundamentals/perspectives/perspectives-with-actions#purge-stays-purged)
  has no row and no cursor on purpose: its purge marker says the missing row is correct.
- **An evicted row is not a gap** (#2726). A stream whose row [retention evicted](../fundamentals/perspectives/row-retention#what-an-eviction-removes)
  after it folded every event the perspective reads is covered through the position the eviction recorded; it becomes a
  gap only when a later event is owed.
- **Each audit resumes after the last gap it reported** (#2719). The gap query starts the next audit after the last gap
  of the previous page, and starts over once it reaches the end of the store, so gaps beyond
  `MaxCoverageGapReportsPerAudit` are reached on later audits instead of the same first page being reported every time.

#### Auto-repair spends its budget on gaps a rebuild can fix {#coverage-gaps-needing-an-operator}

{verified: IntegrityAuditWorkerGapEligibilityTests.AGapOnAStateBasedStream_IsReportedForAnOperator_AndTheBudgetGoesToTheNextGapAsync, IntegrityAuditWorkerGapEligibilityTests.MoreUnfixableGapsThanBudget_OtherGapsAreStillRepairedOverSuccessiveAuditsAsync, IntegrityAuditWorkerGapEligibilityTests.AnUnchangedGap_IsRetriedAfterItsBackOff_AndAChangedOneAtOnceAsync, IntegrityAuditWorkerGapEligibilityTests.ReportOnly_AsksNoRefusals_AndRebuildsNothingAsync, IntegrityAuditWorkerGapEligibilityTests.WithoutMetrics_AWithheldGapIsStillReportedAsync, PerspectiveGapRepairLedgerTests.AnUnchangedGap_IsSkippedOnTwiceAsManyAppearancesAfterEachRebuild_UpToTheCapAsync, PerspectiveGapRepairLedgerTests.ATriedGap_IsForgottenOnlyOnceAWholePassMissedItAsync, PerspectiveGapRepairLedgerTests.AStateBasedGap_IsNeverRebuilt_AndSpendsNoBudgetAsync}

Auto-repair skips the gaps it cannot fix and spends the budget on the next gap (#2719, #2720):

- **A gap on a state-based stream** (ephemeral or compacted), which a rebuild refuses, is never rebuilt and spends no
  budget.
- **A gap an earlier auto-rebuild left unchanged** is backed off: it is skipped on its next 1, 2, 4 ... appearances, up
  to 32, before it is rebuilt again. A gap no rebuild has tried goes before one that was tried.

Both kinds are still reported, logged once per perspective with their count and reason, and counted in
`whizbang.stream_integrity.coverage_gaps_needing_operator` (`reason` = `state_based` | `unchanged_after_rebuild`). The
back-off is held in memory, never stored: a restart or a move of the maintainer duty starts it over, at the cost of one
more rebuild of each unfixable gap.

---

### History the stamper has not reached {#unstamped-history}

{verified: EpochServedTypeDigestSqlTests.LocalLane_AnUnstampedRow_IsLeftOutOfTheOpenWindowUntilItIsStampedAsync, EpochServedTypeDigestSqlTests.ReceivedLane_ARowWithNoOriginSequence_StillFoldsInTheOpenWindowAsync, IntegrityCheckpointAdvanceTests.Advance_HistoryStampedAfterTheBaseline_IsNotCountedAsALiveWindowAsync, StreamDigestTests.CoverageGaps_SkipEventsTheStamperHasNotSequencedAsync}

The commit-order stamper gives every stored event its `commit_sequence` shortly after it commits. After an upgrade from
a version that had no commit sequence, the whole history is unstamped at once, and the stamper works through it over
the next minutes or hours. Until it is done, that history is old by its creation time and has no sequence. Stream
integrity treats it as follows:

| Phase | An event with no commit sequence |
|---|---|
| Checkpoints (Phase B) | Never in a window. Once stamped, it is counted only if it was written after the [history floor](#checkpoint-history-floor) |
| Type-level digest, local lane | Left out of the open window until it is stamped, then folded wherever its sequence falls (migration 250). The windowed answer and the settled maximum already waited for the sequence |
| Type-level digest, received lane | A received event with no origin sequence still folds in the open window: it may never get one (published before its stamp, or received before the origin columns existed), and the open window is the only place it can fold |
| Coverage gaps (Phase L) | Never a gap; the stamp fence holds it back from the perspectives |

The local lane waiting for the stamp means a consumer can, for a while, hold an event its origin does not yet count.
That reads as a surplus, which raises an alarm and never a redelivery (see
[Deficit repairs; mismatch alarms](#deficit-repairs-mismatch-alarms)), and it clears when the stamper reaches the event.
Counting the history while it is unstamped did the opposite: a deficit, which is repaired, and with a whole history
unstamped that was a repair storm.

### The integrity surface is what the service consumes {#the-integrity-surface-is-what-the-service-consumes}
{verified: IntegrityAuditWorkerBranchCoverageTests.RunAuditOnce_ConsumerWithNoPerspectives_RequestsOnlyTheEventItsReceptorConsumesAsync, IntegrityAuditWorkerBranchCoverageTests.RunAuditOnce_PerspectiveAndReceptorConsumer_RequestIncludesTheReceptorOnlyEventAsync, IntegrityAuditWorkerBranchCoverageTests.RunAuditOnce_ConsumesNoEvents_RequestsNothingAsync}

Stream integrity compares what an origin wrote with what this service holds, so it can only ask about events this
service actually stores. A service stores an inbound event when something here consumes it, and the receive boundary
discards the rest. The integrity surface is therefore the same set the receive boundary keeps:

- the event types the [consumer registry](../extending/internals/receptor-registry-query#what-a-service-consumes)
  lists (perspectives, inbox and lifecycle receptors, synchronous receptors, notification tags and the collective
  sink), and
- every event in a namespace this service absorbs (`RoutingOptions.AbsorbNamespaces`): absorbed events are stored on
  purpose with no consumer, so a later perspective can rebuild from them.

Every integrity phase reads that one surface: the audit's manifest request, the checkpoint verification, the manifest
comparison, the repair ledger and the subscription-expansion backfill.

| Service | Types its audit requests |
|---|---|
| Perspectives only | The events its perspectives fold |
| Perspectives and receptors | The events its perspectives fold plus the events only a receptor handles |
| Receptors only, no perspectives | The events its receptors consume |
| Absorbs a namespace | The above, plus the absorbed namespaces on the request |
| Consumes no events | Nothing: no request is sent |

**Why not every known type.** The audit used to take its types from the perspective event list. A service with no
perspectives sent no type list, which an origin reads as "every type", and a service with perspectives never audited
the events only a receptor handles. A type nothing here consumes is never stored here, so every bucket of it reads as
a deficit, and its redelivery is discarded at the receive boundary: the repair-ledger row can never heal. Those rows
held `whizbang.stream_integrity.unhealed_buckets` up and kept the repair budget cycling. An empty consumed set now
requests nothing, never every type.

#### Absorbed namespaces travel on the request {#absorbed-namespaces-on-the-request}
{verified: IntegrityAuditWorkerBranchCoverageTests.RunAuditOnce_AbsorbedNamespace_WithNothingConsumingIt_IsStillAuditedAsync, IntegrityManifestReceptorTests.RequestReceptor_AbsorbedNamespaces_AddTheOriginsOwnTypesInThemAsync, IntegrityManifestReceptorTests.RequestReceptor_AbsorbedNamespacesWithoutATypeList_AnswerTheNamespacesTypesAsync, IntegrityManifestReceptorTests.RequestReceptor_EmptyAbsorbedNamespaces_AnswerTheTypeListAsItCameAsync}

The requester cannot list the types in an absorbed namespace: nothing here references them, so they are not in its
consumer registry. `RequestIntegrityManifest.EventNamespaces` carries the namespaces instead, and the origin expands
them into the types it audits in those namespaces before it answers. The field is additive: an origin that predates
it answers the type list alone, and an empty list answers the type list as it came.

#### Comparisons skip what nothing here consumes {#comparisons-skip-unconsumed-types}
{verified: IntegrityManifestReceptorTests.ManifestReceptor_OnlyTypesNothingHereConsumes_ComparesNothingAsync, IntegrityManifestReceptorTests.ManifestReceptor_TypeLevelMismatch_OfATypeNothingHereConsumes_IsNeverEscalatedAsync, IntegrityManifestReceptorTests.ManifestReceptor_StreamLevelDivergence_OfATypeNothingHereConsumes_IsNeverRepairedAsync, ConsumedMessageTypesTests.Keeps_AnUnconsumedTypeInAnAbsorbedNamespace_WhenTheDiscardPolicyKeepsItAsync}

An origin's answer, and its checkpoint, can still name types outside the surface (an origin that predates the
narrowed request answers every type). The checkpoint and manifest receptors filter what the origin reported through
the receive boundary's own keep decision (`ConsumedMessageTypes.Keeps`), so a type the receive boundary would discard
is never counted, escalated or repaired. The filter combines with
[ownership](#the-local-lane-follows-ownership): a bucket must be both kept here and owned by the reporting origin.

#### Rows outside the surface are forgotten {#rows-outside-the-surface-are-forgotten}
{verified: IntegrityLedgerForgetUnconsumedSqlTests.Forget_RemovesEveryRowOfAnUnconsumedType_AndKeepsTheConsumedOnesAsync, IntegrityLedgerForgetUnconsumedSqlTests.Forget_KeepsTheRowsOfATypeInAnAbsorbedNamespaceAsync, IntegrityLedgerForgetUnconsumedSqlTests.Forget_ANullConsumedSet_ForgetsNothingAsync, IntegrityAuditWorkerBranchCoverageTests.RunAuditOnce_ForgetsTheLedgerRowsOfEveryTypeOutsideTheConsumedSetAsync}

Each audit cycle calls `wh_integrity_forget_unconsumed` (migration 331) with the consumed event types and the
absorbed namespaces. It deletes the repair-ledger rows of every other type, so a ledger recorded before the surface
was narrowed, or before a consumer was removed, heals itself on the next cycle. A row's namespace is the part of its
type name before the last `.`, the form the receive boundary derives, so a nested type belongs to its outer type's
namespace. A null consumed set forgets nothing: only an explicit set may empty the ledger. The audit logs how many
rows it forgot.

#### After upgrading {#integrity-surface-after-upgrading}
{verified: SubscriptionExpansionTargetingTests.Backfill_FirstPassAfterUpgrade_QueuesTheReceptorOnlyEventForItsOwnerAsync, SubscriptionExpansionTargetingTests.Backfill_MixedOwnership_QueuesTheOwnedTypeForItsOwnerAndTheRestAsBroadcastAsync, ConsumedEventReachesEventStoreTests.WithNoPerspectives_AConsumedEvent_IsCopiedIntoTheEventStoreAsync}

The same change makes the receive path store every consumed event, whether or not a perspective folds it (see
[classifying a received message](../extending/internals/receptor-registry-query#classifying-a-received-message)).
On the first start after upgrading, the [subscription-expansion backfill](#phase-s-subscription-expansion-backfill)
sees those newly stored types as an expansion of the consumed set and queues a [paced backfill](#paced-backfill) of
their history. A type with a known owner is asked of that owner directly; only a type with no known owner is broadcast.
`whizbang.stream_integrity.backfills_requested` counts the types queued, and `backfill_remaining_events` shows how much
of the one-time backfill is left.
Set `BackfillOnSubscriptionGrowth` to `false` before upgrading to record the expansion as Pending instead.

### What is digested {#what-is-digested}

{verified: DigestExemptTypesTests.TypeNames_AreTheAuditSystemEventsAsync, DirectAppendStreamDigestTests.MixedPathStream_TableDigestEqualsARecomputationOverAllItsEventsAsync, AuditDigestLaneSqlTests.InboxStoredAuditRecord_LeavesTheOriginsDigestLaneUntouched_WhileADomainEventFoldsAsync}

A digest covers the durable events a service stores in `wh_event_store`, and only their identities. Each bucket is
one (origin, tenant, event type, stream), and its value is the order-independent fold of each event's id hash, kept
in `wh_stream_digests` and sealed into epochs as described in [Phase A](#phase-a-digest-manifests).

| Event | Digested | Where it is explained |
|---|---|---|
| A durable event stored through the emit chain, from the service's own outbox or received through its inbox | Yes, in its origin's lane | [Phase A](#phase-a-digest-manifests) |
| A durable event stored with `IEventStore.AppendAsync` | Yes, in the local lane, under the same per-stream lock as the store | [Direct appends are digested like emitted events](#direct-appends-digested) |
| An ephemeral event (`flags & 8`) | No: the checkpoints match its window instead | [Ephemeral and temporal traffic](#ephemeral-and-temporal-traffic-wire-covered-window-matched) |
| An at-most-once schedule occurrence (`flags & 32`) | No | [How at-most-once events are excluded](#at-most-once-exclusion) |
| An audit record (`EventAudited`, `CommandAudited`) | No, on either side | [Audit records are not digested](#audit-records-not-digested) |

The same rules hold in every place that folds: both emit chains, direct appends, epoch seals, the type-level and
windowed answers, the stream recomputes, and the verification sweep that heals the table from a recompute. A row the
store removes (the ephemeral reaper, `wh_truncate_stream_prefix` truncation, pointer pruning) is subtracted in the same transaction,
so a deletion never reads as a loss. A removal subtracts only what was folded: a [prefix truncate](../fundamentals/events/event-streams#truncate-effects)
leaves the exempt types out of its subtraction and of the epochs it refolds, and advances the
[origin generation](#origin-generation) only when it removes folded events, so truncating a prefix of only audit
records changes nothing consumers verify (migration 263)
{verified: StreamDigestTableSqlTests.TruncateStreamPrefix_APrefixOfOnlyAnAuditRecord_IsNotAMutationOfFoldedHistoryAsync, StreamDigestTableSqlTests.TruncateStreamPrefix_APrefixHoldingAnAuditRecord_LeavesTheDigestEqualToAFreshFoldAsync}. Payloads, metadata and the order of arrival play no part, which is why a
crypto-shredded or re-serialized event digests the same.

### One eligibility rule {#one-eligibility-rule}

{verified: DigestEligibilityGuardTests.NoDigestFunction_WritesTheEligibilityRuleByHandAsync, DigestEligibilityGuardTests.NoCSharpSql_WritesTheEligibilityRuleByHandAsync, DigestEligibilityGuardTests.TheConstants_ExpandToTheRule_UnderTheAliasGivenAsync, DigestEligibilityGuardTests.TheGuard_FlagsAHandWrittenRule_AndPassesTheConstantOrAMarkedFlagTestAsync, DigestEligibilitySqlTests.TheSeed_LeavesOutAtMostOnceAndExemptEvents_AsEveryOtherFoldDoesAsync, DigestEligibilitySqlTests.TheConsumersCheckpointCount_LeavesOutAtMostOnceEvents_AsTheOriginsCountDoesAsync, DigestEligibilitySqlTests.DigestBucketsWithNoEligibleEvents_AreRemoved_AndBucketsWithEventsKeptAsync}

The table above is one rule, and it is written once. Every fold, answer, heal, checkpoint and cleanup path writes it
as a [migration constant](../operations/infrastructure/migrations#constants) that takes the row's alias:

| Constant | Counts an event when | Used by |
| --- | --- | --- |
| `__DIGEST_ELIGIBLE_V2__(alias)` | It is not ephemeral (`flags & 8`), not delivered at most once (`flags & 32`), not [excluded from integrity](./integrity-exclusions) by an operator (`flags & 256`), and not an [exempt type](#audit-records-not-digested) | Every digest fold, answer, heal, seal, unfold and the [held fold](#the-held-fold-is-maintained-as-rows-change) |
| `__INTEGRITY_COUNTED_V2__(alias)` | It is not delivered at most once, not excluded from integrity, and not an exempt type | Both halves of a continuity checkpoint count |

This is version 2 of the rule (#2588). Version 1, without the exclusion test, is `__DIGEST_ELIGIBLE__` and
`__INTEGRITY_COUNTED__`: every shipped migration writes it, and a migration is never edited, so its text is frozen and
migration 662 redefines every reader with the version 2 tokens. A guard test fails any function whose latest
definition still reads version 1. Changing the rule bumps `RuleSemantics.ELIGIBILITY_SQL_VERSION`. Two services on
different versions compare under the highest version both support
([rule version negotiation](#rule-version-negotiation), #2615), and pause only when they share none
([the pause](./integrity-exclusions#the-mixed-version-pause)).

```sql{
title: "The rule written as its constant"
description: "A digest fold names the row it reads; the constant expands to the flag tests and the exempt list at apply time."
category: "Configuration"
difficulty: "ADVANCED"
tags: ["stream-integrity", "migrations", "constants", "digests"]
}
-- a migration
FROM __SCHEMA__.wh_event_store es
WHERE es.stream_id = ANY(p_streams)
  AND __DIGEST_ELIGIBLE_V2__(es)

-- what runs
  AND (COALESCE(es.flags, 0) & 8 = 0 AND COALESCE(es.flags, 0) & 32 = 0 AND COALESCE(es.flags, 0) & 256 = 0
       AND split_part(es.event_type, ',', 1) <> ALL(ARRAY['Whizbang.Core.SystemEvents.EventAudited', ...]))
```

The work coordinator's C# SQL reads the same text through `MigrationConstants.Apply("__DIGEST_ELIGIBLE__(es)")`, so it
binds no list of its own.

**Every count a comparison sets beside another reads the same constant (#3045).** The two rules differ by one test,
the ephemeral one, and each comparison applies one of them to both of its sides and to everything it adds back: a
digest comparison folds by `__DIGEST_ELIGIBLE_V2__` on both sides, and a continuity checkpoint counts by
`__INTEGRITY_COUNTED_V2__` on both sides. The checkpoint's recount once added back the events the consumer holds
without an origin position through the held fold, a digest, so it left out an ephemeral event the origin's count
includes, and confirmed a complete window as a gap. It now adds those back too
([below](#events-held-without-an-origin-sequence)), and the [position fill](#filling-missing-origin-positions) asks
the position of every event either count includes.

Before migration 453 the rule was copied by hand into each site, and five copies differed: the digest seed had no
at-most-once test and no exempt filter, the consumer's checkpoint count had no at-most-once test, and the reclassify,
at-most-once flagging, archive and purge unfolds had no exempt filter. Two paths could count one event differently,
and a later heal or comparison then reported a difference that nothing caused. Migration 453 redefines every site
with the constant, and also removes, once, the digest buckets that hold no counted event: the leftovers of migration
210, which deleted rewind events without touching their digests and which the heal otherwise reported as
`drift_removed` on every sweep.

Why each choice:

- **A constant, not a SQL function.** A function call hides the flag and type tests from the planner, which then
  misestimates every fold that uses it; migration 446 fixed exactly that kind of plan. A constant is substituted at
  apply time, so each statement holds plain SQL and keeps the plan it had.
- **Two constants, because a checkpoint counts differently.** A checkpoint counts what was received, and an ephemeral
  event was received live whether or not its body has been reaped since. Ephemeral events are therefore counted by
  checkpoints and left out of digests. Both constants share the at-most-once and exempt tests, so the two halves of a
  checkpoint (the origin's window and the consumer's count) now agree.
- **A guard, not a convention.** `DigestEligibilityGuardTests` fails the build on a flag test or the exempt list
  written by hand in any function that folds, compares or stores digests, or in C# SQL. A flag test that selects rows
  to change rather than counting them (the rows still to flag at most once, the events still Sourced) is allowed
  when the line above it says so (`-- not the digest rule: ...`).

### Rule fingerprint {#rule-fingerprint}

{verified: TypeRulesTests.Hash_ChangesWithEveryRuleFieldAsync, TypeRulesTests.Canonical_NamesEveryFieldInAFixedOrderAsync, RuleSetTests.Fingerprint_IgnoresBuildOrder_AndChangesWithAnyPartAsync, CatalogRuleFingerprintSourceTests.RulesOf_ReadsEveryDeclaredRule_AndTheConfiguredEndOfLifeActionAsync, CatalogRuleFingerprintSourceTests.For_CoversTheNamedTypesItKnows_InAnyForm_AndLeavesOutTheRestAsync, RuleFingerprintWireTests.EveryCarrier_RoundTripsItsFingerprintAsync, EligibilitySqlVersionTests.TheEligibilityConstants_MatchTheGoldenHashOfTheirVersionAsync}

One eligibility rule makes every path of one service count alike. Two services must also count alike: a digest the
origin folds one way and the consumer another can never match, and the comparison then reads a difference in rules as
a lost or surplus event. Every integrity message therefore carries its sender's rules, as a **rule fingerprint**:

| Part | What it is | Changes when |
| --- | --- | --- |
| Rule-semantics version | `RuleSemantics.VERSION` | What a digest counts or how changes in code (a cut that carries its removed part, a superseding key counted once) |
| Eligibility SQL version | `RuleSemantics.ELIGIBILITY_SQL_VERSION` | The text of `__DIGEST_ELIGIBLE__`, `__INTEGRITY_COUNTED__` or `__DIGEST_EXEMPT_TYPES__` changes |
| Per-type rule hash | 16 hex digits of the SHA-256 of the type's declared rules | A shared type's rules change in its contracts or its configuration |

A type's rules are the fields that decide whether an event of it should exist: its ephemeral mode (destruction and
storage), whether it is superseding, with its group and key property, whether it is terminal, the end-of-life action of
the streams it opens, whether it is exempt from digests, and whether it is
[retired](../fundamentals/events/retired-event-types) (#2329). They come from the generated message-type catalog, the
stream lifecycle settings and the retired types setting, never from reflection. A retired type's class is deleted, so
its rule comes from `Whizbang:EventStore:RetiredTypes` alone, and a service that has retired it and one that has not
hold different hashes for it.

| Carrier | Covers the types |
| --- | --- |
| `RequestIntegrityManifest` | The consumer asks about (what it consumes) |
| `IntegrityManifest` | The origin answers for |
| `IntegrityCheckpoint` | The window counted |
| `RequestRedeliveryCommand` | The request names |

Why each choice:

- **Rules, never timing.** When a service physically deletes an event (its idle gate, end-of-life triggers, rewind grace,
  time to live) is local and may differ between services; whether the event is counted at all may not. So only the
  end-of-life *action* is a rule, never its triggers, and a consumer that keeps less than the origin halts nothing.
  `TypeRulesTests.Hash_ChangesWithEveryRuleFieldAsync` fails if a rule field stops counting.
- **Versions held by a golden hash.** The SQL rule is text in the migrations' constants. `EligibilitySqlVersionTests`
  holds that text to a hash recorded beside its version, so the SQL cannot change while the version stays the same.
- **A hash per type, not one hash.** The receiver compares type by type, so it can name the types that differ instead
  of only saying that something does.

**A checkpoint also carries the origin's addressed-delivery keep-set hash** (`IntegrityCheckpoint.DirectoryHash`; see
[the drift net](../messaging/addressed-delivery#the-drift-net)). It is additive and not part of any integrity rule, so
it moves no rule version; a receiver whose consumer directory holds a different hash for the origin redoes the
addressed-delivery exchange with it. A checkpoint from a release without addressed delivery carries none.
{verified: IntegrityCheckpointWorkerTests.RunCheckpointOnce_CarriesThisServicesKeepSetHash_AndNoneWithoutAddressedDeliveryAsync}

### The rules library and its version track {#the-rules-library}

{verified: RuleSemanticsGoldenTests.TheRulesSemantics_MatchTheGoldenLineOfTheCurrentRulesVersionAsync, EligibilitySqlVersionTests.TheMigrationConstants_AreTheRulesLibrarysSourceAsync, EligibilitySqlVersionTests.TheEligibilityConstants_MatchTheGoldenHashOfTheirVersionAsync}

The rule model (`TypeRules`, `RuleSet`, the pair comparison), the two versions and the source of the SQL rule
(`EligibilitySql`) live in their own library, `Whizbang.Rules`, which `Whizbang.Core` references. It holds no
service code, so what decides whether two services count alike is in one small place.

The library has its own version, in `src/Whizbang.Rules/rules-version.txt`, changed only when what the rules mean
changes. `rule-semantics.golden.txt` records one line per rules version: the version and the hash of what the rules
mean (both versions, the SQL rule's text, and the canonical form and hashes of a reference type and rule set).

| A change to | Fails | Until |
| --- | --- | --- |
| A rule field, the hash, the fingerprint or a version | `RuleSemanticsGoldenTests` | A golden line with a new version and the new hash is appended, and `rules-version.txt` names it |
| The SQL rule in `EligibilitySql` | `EligibilitySqlVersionTests` | `ELIGIBILITY_SQL_VERSION` is bumped with its hash recorded |
| The constants in `Migrations/constants.txt` alone | `EligibilitySqlVersionTests` | They match `EligibilitySql` again |

The rule-semantics versions so far:

| `RuleSemantics.VERSION` | Rules version | What a digest means |
| --- | --- | --- |
| 1 | 1.0.0 | A cut subtracted what it removed, and every copy of a superseding type counted |
| 2 | 2.0.0 | A cut [carries the digest](#cuts-carry-their-digest) of what it removes, and a superseding type counts its key once |
| 3 | 3.0.0 | A [retired type](#retired-event-types) is counted by no digest, on either side of a pair; `retired` joins every type's rule hash |

Version 2 ships with the cuts that carry their digest and the superseding key slot, in the same release as the pair
guard, so a service on version 1 and a service on version 2 share no version and pause their pair instead of reading a
cut as a loss
{verified: TwoServiceCutUnderPairGuardTests.AConsumerOnTheSemanticsBeforeCutsCarried_SharesNoVersion_PausesThePair_AndAPurgeThere_IsNeverRepairedAsync}.
Rules version 4.0.0 is eligibility SQL 2 (#2588), and 4.1.0 adds the supported version ranges and the frozen
semantics 2 hash form ([rule version negotiation](#rule-version-negotiation), #2615); neither changes what a digest
means.

Why each choice:

- **The migrations still read `constants.txt`.** Every substitution path (the runtime provider, the generated DbContext,
  the migration lint) reads that file, so the library is the source and a test holds the file to it, instead of
  teaching each path a second source.
- **A golden line per version, never edited.** A version can then never be reused for another meaning, and a meaning
  cannot change without a new version: both are checked.
- **The package still ships at the release's version.** Publishing it on its own track needs the release pipeline
  to learn a second version (the package set check, the bill of materials, the nuget.org floor check and a `rules-v`
  tag); until then the version track is the file and its guard.

### The pair guard {#the-pair-guard}

{verified: RuleSetTests.CompareWith_ADifferenceOnlyInATypeNotShared_AgreesAsync, RuleSetTests.CompareWith_NoPeerRules_IsHaltedForNoFingerprintAsync, IntegrityPairGuardTests.Admit_ADifferentSharedType_HaltsWithOneErrorNamingBothSidesAndTheTypeAsync, IntegrityPairGuardTests.Admit_StillHaltedPastTheThreshold_AlertsOnce_ThenResumesOnItsOwnAsync, IntegrityPairGuardTests.Gauges_ReportEachPairsState_HaltedAge_AndTheServiceFingerprintAsync, TwoServicePairGuardTests.TheSameRules_ThePairProceeds_AndTheLossIsRepairedAsync, TwoServicePairGuardTests.ASharedTypesRulesDiffer_ThePairIsHaltedOnBothSides_WithTheReason_AndResumesOnceTheyMatchAsync, TwoServicePairGuardTests.AConsumerWithNoFingerprint_IsNotAnswered_AndThePairIsHaltedAsync, TwoServicePairGuardTests.AnOriginWithNoFingerprint_IsNotCompared_AndThePairIsHaltedAsync, TwoServicePairGuardTests.RulesDifferOnlyForATypeThePairDoesNotShare_ThePairProceedsAsync}

Integrity runs for a service pair only while both apply the same rules to the event types they share. Every receptor
asks the guard before it acts. The guard compares what the rules mean (the rules versions and each shared type's rule
hash), never a package version, so an ordinary upgrade halts nothing. Two services on different rules versions compare
under the highest version both support ([rule version negotiation](#rule-version-negotiation), #2615). Only a pair
that shares no version is **paused** rather than halted: one side must upgrade, which is expected while services
deploy separately, so it is reported as a Warning with its own metrics and never the Critical halt alert
([the pause](./integrity-exclusions#the-mixed-version-pause), #2588). Shipping the rules library on its own version is
#2378:

```mermaid {caption="The pair guard: an integrity message is acted on only while both services share a rules version and apply the same rules to the types they share under it" tests=["TwoServicePairGuardTests.ASharedTypesRulesDiffer_ThePairIsHaltedOnBothSides_WithTheReason_AndResumesOnceTheyMatchAsync","TwoServicePairGuardTests.TheSameRules_ThePairProceeds_AndTheLossIsRepairedAsync","TwoServicePairGuardTests.AnOriginWithNoFingerprint_IsNotCompared_AndThePairIsHaltedAsync","TwoServiceRuleNegotiationTests.AConsumerOnAnOlderRelease_IsComparedUnderItsVersion_AndAnOriginLossIsRepairedAsync","TwoServiceCutUnderPairGuardTests.AConsumerOnTheSemanticsBeforeCutsCarried_SharesNoVersion_PausesThePair_AndAPurgeThere_IsNeverRepairedAsync"]}
flowchart LR
  M[Integrity message<br/>with the sender's rules] --> F{Rules sent?}
  F -- no --> H[Halt the pair:<br/>Error, metric, nothing done]
  F -- yes --> V{A rules version<br/>both support?}
  V -- no --> P[Pause the pair:<br/>Warning, metric, nothing done]
  V -- "yes: the highest" --> G{Same rules over the<br/>shared types, in that<br/>version's form?}
  G -- yes --> A[Compare, repair,<br/>redeliver as usual]
  G -- no --> H
  H -. next message with matching rules .-> A
  P -. next message with a shared version .-> A
```

| Receiver | On a halt |
| --- | --- |
| Origin, a manifest request | Answers with its own rules and no digests (`PairHalted`), so the consumer names the same types; a request with no rules is not answered |
| Consumer, a manifest | Compares nothing, records no seal and no match |
| Consumer, a checkpoint | Keeps the origin known (address, ownership, liveness) and verifies nothing |
| Origin, a redelivery request the comparison made | Refuses it (`redelivery_requests_ignored{reason=pair_halted}`) |

A halt is logged once at Error, naming the peer, this service's side, the reason (`no_fingerprint` or `type_rules`),
both sides' versions and fingerprints, and the types whose rules differ. It is logged again only when the reason or the
types change. A pair still halted after `Whizbang:StreamIntegrity:PairGuard:HaltedAlertAfter` (default 2 hours) is
logged once at Critical. A pair whose two services share no rules version (`no_shared_version`, #2615) is **paused**
instead: a Warning naming the versions each side supports and which side must upgrade, `pair_rules_version_pauses`, the
`paused` state, and one Warning reminder (`pair_rules_version_pause_alerts`) past the threshold, never the Critical
alert ([the pause](./integrity-exclusions#the-mixed-version-pause)). Halts recorded before #2615 with the reasons
`semantics_version` or `eligibility_sql_version` read as pauses too; no release from #2615 on records them.
The first message whose rules match resumes the pair, with an information line; nothing has to be reset.

#### A halt survives a restart {#pair-halts-survive-a-restart}

{verified: IntegrityPairGuardDurabilityTests.ARestartDuringAHalt_KeepsTheHaltedAt_AndTheAlertFiresOnScheduleAsync, IntegrityPairGuardDurabilityTests.AnAlertedHalt_IsNotAlertedAgainAfterARestartAsync, IntegrityPairGuardDurabilityTests.Resuming_RecordsTheResumedAt_AndClosesTheHaltAsync, IntegrityPairGuardDurabilityTests.TheHalt_IsWrittenWithBothSidesRulesAndTheDifferingTypesAsync, IntegrityPairGuardDurabilityTests.AHaltForAnotherReason_IsWrittenAgain_KeepingTheHaltedAtAsync, IntegrityPairGuardDurabilityTests.AnEarlierHaltAnotherInstanceKept_IsTheOneTheClockRunsFromAsync, IntegrityPairGuardDurabilityTests.AnAlertAnotherInstanceAlreadyRaised_IsTakenUp_AndNotRaisedAgainAsync, IntegrityPairGuardDurabilityTests.TheOpenHalts_AreLoadedOnce_AndWhatThisProcessAlreadyKnowsWinsAsync, IntegrityPairGuardDurabilityTests.ConcurrentFirstVerdicts_ShareOneLoadAsync, IntegrityPairGuardDurabilityTests.ALoadThatFails_IsLogged_TheVerdictStands_AndTheNextCallLoadsAgainAsync, IntegrityPairGuardDurabilityTests.AWriteThatFails_IsLogged_AndTheVerdictStandsAsync, IntegrityPairGuardDurabilityTests.WithoutAStore_TheGuardKeepsItsStateInMemoryAsync, IntegrityPairGuardDurabilityTests.AStoreThatKeepsNothing_LeavesTheGuardAsItWasAsync, IntegrityPairHaltSqlTests.AHalt_IsKeptWithEverythingItSays_AndLoadedAsAnOpenHaltAsync, IntegrityPairHaltSqlTests.TheSamePairHaltedAgain_UpdatesItsOneOpenHalt_KeepingTheEarliestHaltedAtAsync, IntegrityPairHaltSqlTests.EachPeerAndSide_HasAHaltOfItsOwnAsync, IntegrityPairHaltSqlTests.TheAlert_IsStampedOnce_OnTheOpenHaltAsync, IntegrityPairHaltSqlTests.Resuming_ClosesTheHalt_AndTheNextHaltOpensANewOneAsync, TwoServicePairGuardTests.ARestartDuringAHalt_KeepsTheHaltedAt_TheAlertFiresOnSchedule_AndTheResumptionIsKeptAsync, WorkCoordinatorDefaultsTests.IntegrityPairHalts_WithoutProviderSupport_KeepNothingAsync}

Until #2377 a halt and the time it began lived in the process's memory. A restart reset the halted-at time, so the
alert came that much later, and a service that restarted more often than `HaltedAlertAfter` never alerted at all; the
record of halts and resumptions went with the process. Each halt is now kept in `wh_integrity_pair_halts`
(migration 535):

| Kept | Meaning |
| --- | --- |
| `peer`, `side` | The other service, and which end this service is (0 origin, 1 consumer) |
| `reason`, `differing_types` | Why the pair halted, and the shared types whose rules differ |
| `local_*`, `peer_*` | Both sides' rule-semantics version, eligibility SQL version and fingerprint (the peer's are null when it sent none) |
| `peer_min_*`, `peer_max_*` | The oldest and newest semantics and eligibility SQL versions the peer supports, as its message said (migration 906, #2615). A peer on a release before #2615 is kept with its one version as both bounds; null when it sent no fingerprint, and on rows an older instance wrote |
| `halted_at` | When the pair was first seen halted |
| `alerted_at` | When the Critical alert was raised, or null |
| `resumed_at` | When the pair resumed; null while the halt is open |

- **One open halt per peer and side.** A partial unique index allows one row with no `resumed_at` per pair end.
  Recording the halt again (another reason, other differing types) updates what that row says and keeps the earliest
  `halted_at` and the first `alerted_at`.
- **The alert clock carries over a restart.** A new process loads the open halts once, before its first verdict, so a
  halt that began before the restart keeps its `halted_at` and alerts on schedule; one already alerted is not alerted
  again. What the process learned itself before the load finished wins over the kept copy.
- **Instances of one service share one halt per pair.** The halt comes back from the store as kept, so an instance
  that halts the pair later takes up the earlier `halted_at` and an alert another instance already raised, and the
  service alerts once.
- **Resumptions are history.** Resuming stamps `resumed_at` and closes the row; the next halt of the pair opens a new
  one. Resumed rows roll off under `Whizbang:OperationalRetention:PairHistory` (see
  [operational retention](../operations/infrastructure/operational-retention#what-the-sweep-removes)); open halts stay.
- **The store keeps history and never decides a verdict.** A write happens only when a pair's state changes (halt,
  alert, resume), never per message, and the open halts are read once per process start. A load or write that fails is
  logged at Warning and the guard carries on in memory; a failed load is tried again on the next verdict.
- **EF Core driver.** The EF Core work coordinator keeps the halts. A store that does not implement them (the Dapper
  driver today) answers nothing and the guard keeps its state in memory, as before.

**Upgrade.** `IntegrityPairGuard.Admit(peer, side, fingerprint)` is replaced by
`await AdmitAsync(coordinator, peer, side, fingerprint)`, which takes the service's `IWorkCoordinator` as the store.
Pass null to keep the state in memory only. The framework's receptors already pass theirs.

| Instrument (meter `Whizbang.StreamIntegrity`) | Kind | Attributes |
| --- | --- | --- |
| `whizbang.stream_integrity.pair_state` | Gauge, 1 per pair | `peer`, `side`, `state` (`agreed`, `halted` or `paused`) |
| `whizbang.stream_integrity.pair_halted_seconds` | Gauge | `peer`, `side` |
| `whizbang.stream_integrity.pair_halts` | Counter | `reason`, `side` |
| `whizbang.stream_integrity.pair_halt_alerts` | Counter | `side` |
| `whizbang.stream_integrity.pair_rules_version_pauses` | Counter | `side` |
| `whizbang.stream_integrity.pair_rules_version_pause_alerts` | Counter | `side` |
| `whizbang.stream_integrity.pair_rules_version` | Gauge, the version each pair compares under | `peer`, `side`, `axis` (`semantics` or `eligibility_sql`) |
| `whizbang.stream_integrity.pair_rules_version_changes` | Counter | `side`, `direction` (`down` or `up`) |
| `whizbang.stream_integrity.rule_fingerprint_info` | Info gauge | `fingerprint` (this service's, over every type it knows) |

Why each choice:

- **Only shared types count** (owner decision Q3). The guard compares only types both fingerprints name, so a rule
  change on a type the pair does not exchange halts nothing. `RulesDifferOnlyForATypeThePairDoesNotShare_ThePairProceedsAsync`
  fails if a non-shared type ever halts a pair.
- **No fingerprint is a mismatch.** A service on a release that predates the fingerprint may fold digests another way.
  Comparing it during a rolling deploy would repair losses that are not real, so the pair is halted until both sides
  run the new release. `AnOriginWithNoFingerprint_IsNotCompared_AndThePairIsHaltedAsync` and
  `AConsumerWithNoFingerprint_IsNotAnswered_AndThePairIsHaltedAsync` fail if a legacy peer is ever compared.
- **The alert waits** (owner decision Q5). A rollout halts its mixed pairs for minutes, which is expected; only a pair
  halted past the threshold is a rollout that did not finish or two services built from different rules.
- **Operator requests and subscription backfills are not guarded.** They deliver the events asked for and are not
  judged by a digest, so different rules cannot make them wrong.
- **A metric per pair, not per stream or tenant.** The attributes are bounded by the services in the deployment.

### Rule version negotiation {#rule-version-negotiation}

{verified: RuleNegotiationTests.Negotiate_TwoRanges_AgreeUnderTheHighestSharedVersion_ReadingThePeersFormOfItAsync, RuleNegotiationTests.Negotiate_AnOldPeerWithinTheRange_AgreesUnderItsVersion_InItsFormAsync, RuleNegotiationTests.Negotiate_NoSharedVersion_IsNoSharedVersion_WithNoVersionAsync, RuleNegotiationTests.Negotiate_NoStamp_IsNoFingerprint_WithNoVersionAsync, RuleNegotiationTests.Negotiate_APeerClaimingAVersionWithoutItsForm_IsNoSharedVersionAsync, RuleNegotiationTests.Support_HighestSharedWith_NegotiatesEachAxisOnItsOwn_AndNeedsBothAsync, TwoServiceRuleNegotiationTests.AConsumerOnAnOlderRelease_IsComparedUnderItsVersion_AndAnOriginLossIsRepairedAsync, TwoServiceRuleNegotiationTests.ACleanPair_UnderAnOlderVersion_FindsNothingToRepairAsync, TwoServiceRuleNegotiationTests.AnOriginOnAnOlderRelease_PausesTheFirstAsk_TeachesItsVersion_AndTheNextAskIsComparedAndRepairedAsync}

Services that deploy separately run different rules versions for as long as the rollout takes, and sometimes longer.
Before #2615 such a pair paused until both upgraded, and nothing was compared or repaired across it meanwhile. Now
each service says which versions it can compare under, and the pair compares under the highest version both support.

**Each service advertises ranges.** A rules version has two axes, negotiated each on its own: the rule-semantics
version (`RuleSemantics.VERSION`) and the eligibility SQL version (`RuleSemantics.ELIGIBILITY_SQL_VERSION`). A release
supports a range on each, from its floor (`RuleSemantics.MIN_VERSION`, `RuleSemantics.MIN_ELIGIBILITY_SQL_VERSION`)
to its newest. This release supports semantics 4 only and eligibility SQL 1 to 2
([rule semantics 4 and the version floor](#rule-semantics-4-and-the-version-floor))
{verified: RuleNegotiationTests.Support_Current_IsTheFloorToTheNewestVersionOfEachAxisAsync, RuleVersionLedgerTests.CodeSupport_IsTheLedgersFloorToNewestAsync}.
Every message's [rule fingerprint](#rule-fingerprint) keeps its existing fields, the version it was stamped under and
the type hashes in that version's form, so a release before #2615 reads it as before. It gains optional fields: the
oldest and newest version of each axis (`MinSemanticsVersion`, `MaxSemanticsVersion`, `MinEligibilitySqlVersion`,
`MaxEligibilitySqlVersion`) and `Forms`, the same types' hashes in every other supported semantics form. A message with
no range (a release before #2615) supports exactly the version it was stamped under; a range that does not hold the
stamped version, or a form that does not line up with the types, is not believed
{verified: RuleFingerprintWireTests.From_WithARangeAndForms_CarriesBoth_AndToStampReadsThemBackAsync, RuleFingerprintWireTests.ToStamp_OfAStampWithNoRange_HasNoRangeAndNoFormsAsync, RuleFingerprintWireTests.ToStamp_OfAMalformedRange_LeavesTheRangeOutAsync, RuleFingerprintWireTests.ToStamp_OfAFormThatDoesNotLineUpWithTheTypes_LeavesItOutAsync, RuleNegotiationTests.Stamp_WithoutARange_SupportsExactlyItsPrimaryVersionAsync}.

**A pair compares under the highest shared version.** The receiver takes the highest version both ranges hold on each
axis, then compares the shared types' rule hashes in that version's form. Each supported semantics version has a frozen
text form. While semantics 2 and 3 were supported (#2615 up to #2865), version 2 is the line releases before #2329 hashed, without `retired=`, so a hash computed today in that form
equals the one v0.4521.0 computed. A type retired on one side has no version 2 form; it hashes a marker no declared
type can match, so a version 2 peer that still declares it sees the type differ, and two sides that both retired it
agree
{verified: TypeRulesTests.Hash_InTheCurrentForm_IsTheCurrentHashAsync, CatalogRuleFingerprintSourceTests.For_ASupportedSemanticsVersion_HashesInItsForm_AndRejectsAnUnsupportedOneAsync}.

```mermaid {caption="Negotiation between a consumer on this release and an origin on a release before it: the first ask after a start is stamped at the consumer's newest version, the origin declines it and answers with its own version, and every later ask is stamped under that version and compared" tests=["TwoServiceRuleNegotiationTests.AnOriginOnAnOlderRelease_PausesTheFirstAsk_TeachesItsVersion_AndTheNextAskIsComparedAndRepairedAsync","IntegrityPairGuardTests.StampFor_BeforeAnyContact_IsTheNewestVersion_WithTheRangeAndEveryOtherFormAsync","IntegrityPairGuardTests.StampFor_AfterNegotiatingAnOlderVersion_IsStampedUnderIt_InItsForm_ForThatPairOnlyAsync"]}
sequenceDiagram
  participant C as Consumer (semantics 2..3, SQL 1..2)
  participant O as Origin on an older release (semantics 2, SQL 1)
  C->>O: Ask stamped at semantics 3, SQL 2 (nothing known yet)
  Note over O: It compares only the stamped version:<br/>no match, the pair is declined
  O-->>C: Answer with no digests, stamped semantics 2, SQL 1
  Note over C: Negotiates semantics 2, SQL 1<br/>and remembers it for this origin
  C->>O: Next ask stamped at semantics 2, SQL 1
  O-->>C: Digests, compared under semantics 2, SQL 1
```

The diagram and the examples below show the mechanism with the semantics 2 and 3 ranges of the releases from #2615 up
to #2865. Since semantics 4 dropped both, a pair negotiates on the eligibility SQL axis only, and a peer still on
semantics 2 or 3 is paused.

**The answerer stamps the version it chose.** An origin admits a request, negotiates, and answers stamped under the
negotiated version, so the requester learns it from the first answer. Every directed message is stamped under the
version last negotiated with that peer (`IntegrityPairGuard.StampFor(peer, side, eventTypes)`), or this service's
newest before anything is known, with the range and the other forms beside it
{verified: IntegrityPairGuardTests.StampFor_BeforeAnyContact_IsTheNewestVersion_WithTheRangeAndEveryOtherFormAsync, IntegrityPairGuardTests.StampFor_AfterNegotiatingAnOlderVersion_IsStampedUnderIt_InItsForm_ForThatPairOnlyAsync, IntegrityPairGuardTests.StampFor_APairThatSharesNoVersion_IsTheNewestVersionAsync}.
A peer on a release before #2615 compares only the stamped version. So when the peer is an origin, the consumer's first
ask after a start is stamped at the consumer's newest and the origin declines it: a release from #2588 on pauses the
pair with a Warning, an earlier one logs a halt. Either way it answers with its own version, the consumer learns it,
the next ask matches, and the origin resumes the pair. That happens once per pair per start of the newer side, and
only while older peers run. The version learned per peer is kept in memory only (owner decision N4)
{verified: TwoServiceRuleNegotiationTests.AnOriginOnAnOlderRelease_PausesTheFirstAsk_TeachesItsVersion_AndTheNextAskIsComparedAndRepairedAsync, V0_4521_0CompatibilityTests.OurStamp_AtTheNewestVersion_IsHaltedByTheOldCodeAsync, V0_4521_0CompatibilityTests.OurStamp_ToThatPeer_IsReadByTheOldCode_WhichHaltsTheComparisonAsync, V0_4521_0CompatibilityTests.AMessageFromTheOldRelease_IsUnderstood_AndPausesThePairAsync}.

**Checkpoints are stamped for the oldest consumer seen.** A checkpoint goes to every consumer, so no one peer's version
fits it. It is stamped (`StampBroadcast(eventTypes)`) under the lowest version negotiated with any consumer whose
message was admitted within `Whizbang:StreamIntegrity:PairGuard:BroadcastVersionLookback` (default 1 day), axis by
axis, and at this service's floor until a consumer is seen. A consumer on this release or later negotiates from the
range and forms; one on a release before #2615 reads the stamped version, so the oldest one recently seen agrees
(owner decision N3)
{verified: IntegrityPairGuardTests.Options_LookBackOneDayForTheCheckpointsVersionByDefaultAsync, IntegrityPairGuardTests.StampBroadcast_WithNoConsumerSeen_IsTheFloor_InItsFormAsync, IntegrityPairGuardTests.StampBroadcast_IsTheOldestVersionOfTheConsumersSeenWithinTheLookback_AxisByAxisAsync, IntegrityPairGuardTests.StampBroadcast_TakesEachAxisMinimum_FromDifferentConsumersAsync, V0_4521_0CompatibilityTests.OurCheckpoint_WithNoConsumerSeen_IsReadByTheOldCode_WhichHaltsItAsync}.
Two consumers on two different older releases cannot both read one stamp: the one above the stamp declines each
checkpoint (a pause or a halt, by its release) and resumes on each answer, so it keeps comparing manifests but skips checkpoint verification until it
upgrades.

**Nothing stored is recomputed.** Every step between supported versions is one whose older version is answered from
the same data (class A or B in [the standing rule](#rule-versions-stay-backward-compatible)): semantics 3 changed only
the hash's text form, and eligibility SQL 2 changes only what a receiver leaves out of its own comparison, never an
origin's answer. So stream digests, sealed epochs, the held fold, checkpoint counts and answers are the same under
every supported version, and the compare paths take no version parameter
{verified: IntegrityExclusionSqlTests.TheTwoEligibilityRuleVersions_DisagreeOnlyOnExcludedReceivedEvents_NeverOnOwnEventsAsync, TwoServiceRuleNegotiationTests.ACleanPair_UnderAnOlderVersion_FindsNothingToRepairAsync}.

**Seals are never lowered or re-checked for an older peer.** A seal records that a window matched; it does not record
the version it was reached under (owner decision N6). Negotiating down lowers no seal on either side and re-verifies no
sealed epoch, because the data under the seal is the same under every supported version. Seals still move only for
the reasons they always have: a rewrite, a change of this service's own rules, or a real divergence.

**Paused, halted, or agreed.**

| Verdict | When | Reported |
| --- | --- | --- |
| Agreed, under the negotiated version | A shared version exists and the shared types' rules match in its form | `pair_state` `agreed` (also when below this service's newest); `pair_rules_version` per axis |
| Paused (`no_shared_version`) | The two ranges share no version on an axis, or the peer claims a version without sending its form | Event 6 Warning naming both ranges and which side must upgrade, `pair_rules_version_pauses`, then the Warning reminder and `pair_rules_version_pause_alerts` past `PairGuard:HaltedAlertAfter` |
| Halted (`no_fingerprint`) | The peer sent no rule fingerprint: a release before #2362, whose implied semantics 1 is below every floor | Error, `pair_halts`, the Critical alert past `HaltedAlertAfter` |
| Halted (`type_rules`) | A shared version exists, and a shared type's rules differ in its form | As above, naming the types |

{verified: IntegrityPairGuardTests.Admit_APeerSharingNoRulesVersion_IsPausedWithAWarning_NotHaltedAsync, IntegrityPairGuardTests.Admit_AnOldPeersSharedTypeInItsFormDiffers_IsHaltedForTheType_UnderItsVersionAsync, IntegrityPairGuardTests.IsRulesVersionPause_IsTrueForEveryVersionReason_AndNoOtherAsync, RuleNegotiationTests.Negotiate_ASharedTypesRulesDiffer_IsTypeRules_UnderTheNegotiatedVersionAsync, TwoServicePairGuardTests.AnOriginWithNoFingerprint_IsNotCompared_AndThePairIsHaltedAsync}

The side that must upgrade is the peer when its newest version on either axis is below this service's floor, and this
service otherwise. A kept halt records the peer's range ([a halt survives a restart](#pair-halts-survive-a-restart),
migration 906)
{verified: IntegrityPairHaltSqlTests.AHalt_KeepsTheVersionsThePeerSupports_AndIsLoadedWithThemAsync, IntegrityPairHaltSqlTests.AHaltRecordedByTheOlderRecorder_LoadsWithNoPeerRangeAsync}.

**Logs and metrics.** Event 8 (Information) is logged once each time a pair's negotiated version changes, including a
first contact below this service's newest, never per message:

```text
Integrity for the pair with 'orders-svc' (this service is the Consumer) now compares under rule semantics 2, eligibility SQL 1: the highest version both support. This service supports semantics 2..3, eligibility SQL 1..2; the peer supports semantics 2, eligibility SQL 1
```

Event 6 (Warning) is logged once per pause:

```text
Integrity paused for the pair with 'orders-svc' (this service is the Consumer): the two services share no rules version (no_shared_version). This service supports semantics 2..3, eligibility SQL 1..2; the peer supports semantics 1, eligibility SQL 1, so the peer must upgrade. Nothing is compared, repaired or redelivered for the pair until they share a version, and it resumes on its own
```

`whizbang.stream_integrity.pair_rules_version{peer, side, axis}` reports the version each agreed pair compares under,
one series per axis, and `whizbang.stream_integrity.pair_rules_version_changes{side, direction}` counts each change,
`down` or `up`
{verified: IntegrityPairGuardTests.Admit_AnOldPeerWithinTheRange_AgreesUnderItsVersion_ReportsTheChangeOnce_AndGaugesItAsync, IntegrityPairGuardTests.Admit_APeerThatUpgrades_MovesThePairUp_AndOneOnAnOlderSqlRuleMovesItDownAsync, IntegrityPairGuardTests.Admit_APeerThatUpgradesItsSemantics_MovesThePairUpAsync, IntegrityPairGuardTests.Admit_APeerAtThisServicesNewest_ReportsNoChangeAsync}.

**Rolling a consumer back below #2588 while it has exclusions.** This is not a negotiation case, but it looks like
one. The schema keeps the eligibility SQL 2 rule (migrations do not roll back), and a binary from before
[integrity exclusions](./integrity-exclusions) does not subtract the exclusion adjustment, so a bucket holding an
excluded event the origin still holds compares as mismatched. Unmark the exclusions before rolling a consumer back
past that release ([rolling a consumer back](./integrity-exclusions#rolling-back-with-exclusions)).

**Upgrade.** A custom `IRuleFingerprintSource` implements `Supported` and `RulesFor(eventTypes, semanticsVersion)`;
the one-argument `RulesFor` is now an extension at the newest version. `IntegrityPairGuard.Stamp` is replaced by
`StampFor(peer, side, eventTypes)` for a message to one peer and `StampBroadcast(eventTypes)` for a checkpoint.

#### Rule semantics 4 and the version floor {#rule-semantics-4-and-the-version-floor}

{verified: TwoServiceRuleNegotiationTests.APeerOnADroppedVersion_PausesThePairCleanly_AndItResumesOnceThePeerRunsTheFloorAsync, V0_4521_0CompatibilityTests.AMessageFromTheOldRelease_IsUnderstood_AndPausesThePairAsync, V0_4521_0CompatibilityTests.OurStamp_ToThatPeer_IsReadByTheOldCode_WhichHaltsTheComparisonAsync, V0_4521_0CompatibilityTests.OurCheckpoint_WithNoConsumerSeen_IsReadByTheOldCode_WhichHaltsItAsync, CatalogRuleFingerprintSourceTests.For_ASupportedSemanticsVersion_HashesInItsForm_AndRejectsAnUnsupportedOneAsync, TypeRulesTests.Hash_InTheCurrentForm_IsTheCurrentHashAsync}

| Axis | Versions this release compares under | Floor | Dropped |
|---|---|---|---|
| Rule semantics | 4 | 4 (owner approval, 2026-12-06) | 1, 2, 3 |
| Eligibility SQL | 1, 2 | 1 | none |

Rule semantics 4 [counts a superseding key in each lane](../fundamentals/events/superseding-events#each-lane-counts-its-own-copy)
(#2865). That changes what every lane holding a key of more than one lane means across all history (a class D step in
`rule-versions.txt`), so the versions before it cannot be answered and were dropped with the owner's approval. A peer on
a release that runs semantics 2 or 3 shares no rules version with this release: the pair guard pauses the pair with a
Warning ([integrity paused for a service pair](../operations/diagnostics/error-reference#integrity-pair-paused)), nothing
is compared, reported, repaired or redelivered for the pair, no stored row moves, and the pair resumes on its own once
both sides run semantics 4. The rule's type hashes keep only the current form.

#### Rule versions stay backward compatible {#rule-versions-stay-backward-compatible}

{verified: RuleVersionLedgerTests.EachAxis_RecordsEveryVersion_TheCodesNewest_AndTheCodesApprovedFloorAsync, RuleVersionLedgerTests.EveryVersionAboveTheFloor_IsAStepAnOlderVersionCanStillBeAnsweredUnderAsync, RuleVersionLedgerTests.NoVersion_IsAnEnumerableDeltaStepYet_SoNoDeltaFunctionIsOwedAsync, RuleVersionLedgerTests.CodeSupport_IsTheLedgersFloorToNewestAsync, RuleVersionLedgerTests.EverySupportedSemanticsVersion_HasAHashFormAsync}

A standing rule, decided by the maintainer: integrity rule versions stay backward compatible. A release keeps
comparing under every older version it supported, and dropping one needs the maintainer's explicit approval for that
version. Every rule version is recorded in a ledger, `src/Whizbang.Rules/rule-versions.txt`, appended to and never
edited, with the **downgrade class** of the step from the version before it: what answering under the older version
costs.

| Class | The step | Cost of answering under the version before | Steps so far |
| --- | --- | --- | --- |
| A, form only | The digest fold is unchanged; only a type's rule text changed, which the type hash carries | Nothing: the same stored folds, the older hash form | semantics 2 to 3 (#2329) |
| B, receiver-local | Only what a receiver leaves out of its own comparison changed; an origin's answers are unchanged | Nothing | eligibility SQL 1 to 2 (#2588) |
| C, enumerable delta | The origin's answer changed for a set of events an index enumerates | Per answer, the delta rows inside the answered window folded in or out; never history | none yet |
| D, history-wide | What every digest means changed | Only a second fold on every write or a refold of history, both forbidden, so a class D step **drops** every older version on its axis | semantics 1 to 2 (#2363), semantics 3 to 4 (#2865) |

The ledger also records each axis's floor, with the approval that set it: today semantics 4 (approved 2026-12-06 for
#2865, after semantics 2 approved for #2615) and eligibility SQL 1, approved for #2615. A class D step counts as dropping the older versions, so it ships only with the maintainer's
approval and the floor raised past it on an approved line. A class C step ships with its delta function and a
compatibility test.

| A change to | Fails | Until |
| --- | --- | --- |
| A new rule version without its ledger line, or a floor the code does not match | `RuleVersionLedgerTests` | The version is recorded with its class, and the code's range equals the ledger's floor to newest |
| A step above the floor that is class D | `RuleVersionLedgerTests.EveryVersionAboveTheFloor_IsAStepAnOlderVersionCanStillBeAnsweredUnderAsync` | The floor is raised past it on a line carrying the maintainer's approval |
| A supported semantics version with no frozen hash form | `RuleVersionLedgerTests.EverySupportedSemanticsVersion_HasAHashFormAsync` | `TypeRules.Canonical(int)` writes its form |
| What a supported older version means | `TwoServiceRuleNegotiationTests`, for every supported older version from either end, and `V0_4521_0CompatibilityTests`, against the frozen v0.4521.0 compare code and wire shape | The older version is answered the same again |

#### Design choices {#rule-version-negotiation-design-choices}

Each choice with its reason and the test that fails if it flips. Design note:
[`plans/integrity-rule-negotiation.md`](https://github.com/whizbang-lib/whizbang/blob/develop/plans/integrity-rule-negotiation.md).

- **Ranges per axis, not one version or a list.** Each axis steps on its own, so any pair in the two ranges can
  occur, and versions are only ever dropped from the bottom, so a supported set stays contiguous. Locked by
  `RuleNegotiationTests.Support_HighestSharedWith_NegotiatesEachAxisOnItsOwn_AndNeedsBothAsync`.
- **Additive wire fields.** An older peer ignores members it does not know, and reads the stamped version and hashes
  exactly as before. Locked by `V0_4521_0CompatibilityTests.OurStamp_ToThatPeer_IsReadByTheOldCode_WhichHaltsTheComparisonAsync`,
  against fixtures serialized from the real v0.4521.0 types (owner decision N7).
- **The floor is semantics 4, eligibility SQL 1** (owner decision N1 set semantics 2; the owner raised it to 4 for
  #2865 on 2026-12-06, since semantics 4 is a class D step). A release with no fingerprint implies semantics 1, below
  the floor, so it keeps halting. Locked by `RuleVersionLedgerTests.CodeSupport_IsTheLedgersFloorToNewestAsync`.
- **No shared version pauses; no fingerprint halts** (owner decision N5). One side must upgrade, which a rollout
  expects; a peer with no rules may count another way. Locked by
  `IntegrityPairGuardTests.IsRulesVersionPause_IsTrueForEveryVersionReason_AndNoOtherAsync`.
- **A checkpoint is stamped for the oldest consumer seen recently** (owner decision N3), the floor before any. Locked by
  `IntegrityPairGuardTests.StampBroadcast_IsTheOldestVersionOfTheConsumersSeenWithinTheLookback_AxisByAxisAsync`.
- **The per-peer version is kept in memory only** (owner decision N4): the cost is one declined ask per pair per start,
  only while older peers run. Locked by
  `TwoServiceRuleNegotiationTests.AnOriginOnAnOlderRelease_PausesTheFirstAsk_TeachesItsVersion_AndTheNextAskIsComparedAndRepairedAsync`.
- **Seals stay version-free** (owner decision N6): no seal row records the version, and none is lowered for an older
  peer, because classes A and B leave the data under it unchanged. Locked by
  `TwoServiceRuleNegotiationTests.ACleanPair_UnderAnOlderVersion_FindsNothingToRepairAsync` and
  `IntegrityExclusionSqlTests.TheTwoEligibilityRuleVersions_DisagreeOnlyOnExcludedReceivedEvents_NeverOnOwnEventsAsync`.
- **Every rule version declares its downgrade class** (owner decision N2), so a step that would drop older versions is
  visible and approved, never shipped by accident. Locked by `RuleVersionLedgerTests`.

### How at-most-once events are excluded {#at-most-once-exclusion}

The delivery guarantee of a schedule occurrence lives on the outbox row's metadata, and the outbox
row is deleted once processed, so the integrity queries cannot read it there. Instead the occurrence
is flagged when it is spawned: `_wh_spawn_occurrence` sets `EventFlags.AtMostOnce` (bit 32) on the
outbox row, and the emit chain copies `flags` to `wh_event_store`. Every place that must leave
at-most-once events out tests `flags & 32` on the event-store row, exactly as ephemeral events are
tested with `flags & 8`, through the [one eligibility rule](#one-eligibility-rule). The bit costs no stored bytes, and the digest, checkpoint and verify
queries no longer join the event body at all.

Before migration 214 the exclusions read a metadata key that the event store never stored, so no
occurrence was ever excluded. Migration 214 backfills the bit on past occurrences (found through
`wh_schedule_runs`, taking the guarantee from the surviving outbox row or else the schedule's current
setting), removes them from the stream digests, refolds the sealed epochs that held them, and bumps
the origin generation (see [Origin generation](#origin-generation)) once. Consumers therefore see one deliberate history change and
reset their seals instead of reporting drift.

### Audit records are not digested {#audit-records-not-digested}

{verified: AuditDigestLaneSqlTests.InboxStoredAuditRecord_LeavesTheOriginsDigestLaneUntouched_WhileADomainEventFoldsAsync, AuditDigestLaneSqlTests.Reconciliation_AuditTraffic_OriginAndSubscriberAnswerTheSameAsync, AuditDigestLaneSqlTests.VerifyDigestTable_RemovesAnAuditBucketInsteadOfHealingItAsync, IntegrityCheckpointAdvanceTests.CheckpointCounts_LeaveAuditRecordsOut_OnBothSidesAsync}

`EventAudited` and `CommandAudited` are left out of every integrity fold: both emit chains, epoch seals, the type-level and windowed answers, the stream recomputes and the verification sweep, and the [prefix truncate](../fundamentals/events/event-streams#truncate-effects), which neither subtracts nor refolds them (migration 263). They are matched on the type-name part of `event_type` against `DigestExemptTypes.TypeNames` (the SQL constant `__DIGEST_EXEMPT_TYPES__`).

Audit records are a function of the origin's events and scope, and the origin does not store most of them, so folding them made the two sides disagree: a subscriber that stored fanned-out audit records counted them in the origin's lane, where the origin had nothing to match. Migration 216 removes the audit buckets and sealed epochs already stored, once.

The continuity checkpoints apply the same exclusion. The origin's checkpoint window and a subscriber's count of what it received from that origin both leave the audit types out, so audit traffic never reads as a count the origin did not declare.

Because audit records never take part in digest sync, a lost or incomplete audit ledger is not repaired by redelivery. It is [rebuilt](../fundamentals/security/audit-logging#rebuilding-the-audit-ledger) instead: `RequestAuditRebuildCommand` makes the origin run the redelivery selection over its stored events, keep the types audit eligibility admits, and queue their records again under the ids their live writers gave them, so the audit perspective converges on one row per audited event however often the rebuild runs.

{verified: AuditLedgerRebuildTests.RunAsync_Twice_YieldsOneRecordPerOriginEventAsync, AuditRebuildRequestReceptorTests.Rebuild_Twice_YieldsOneRecordPerOriginEventAsync}

### Direct appends are digested like emitted events {#direct-appends-digested}

{verified: DirectAppendStreamDigestTests.MixedPathStream_TableDigestEqualsARecomputationOverAllItsEventsAsync, DirectAppendStreamDigestTests.DirectAppend_FoldsByTenantIntoTheLocalBucketAsync, DirectAppendStreamDigestTests.DirectAppend_OfADigestExemptType_IsNotFoldedAsync, DirectAppendStreamDigestTests.CloseStream_AfterDirectAppends_TableStillMatchesTheRecomputeAsync}

An event stored with `IEventStore.AppendAsync` (either driver, through `wh_append_event`) is folded into `wh_stream_digests` in the same call and under the same per-stream lock as the store itself, with the emit chain's bucket and rules: the local origin, the scope's tenant, the stored event type, and the same two hash lanes. Ephemeral and at-most-once rows and the digest-exempt types are left out exactly as the chain leaves them out, so an audit record appended directly is never folded.

The stream recompute the verification sweep trusts has always counted directly-appended events in the local lane. Before migration 225 the incremental table did not, so a stream written by both paths (the global `$wb-system` stream, or any stream an application appends to directly) had a table digest that missed some of its events, and closing such a stream subtracted events that had never been added. Rows appended before migration 225 are not refolded by the migration; the verification sweep heals any bucket that still differs from the recompute.

### One digest fold {#one-digest-fold}

{verified: StreamDigestFoldGuardTests.EveryFunctionThatWritesOrHashesStreamDigests_FoldsThroughTheSharedHelperAsync, StreamDigestFoldGuardTests.NoCSharpSqlHashesAnEventIdOrWritesDigestLanesItselfAsync, StreamDigestFoldGuardTests.TheGuard_FlagsAFunctionThatWritesDigestsItself_AndPassesOneThatCallsTheHelperAsync, StreamDigestWritersTests.OutboxEmitChain_FoldsEveryLaneAsync, StreamDigestWritersTests.OutboxEmitChain_FoldingIntoARowWithoutIdLanes_KeepsThemNullAsync, StreamDigestWritersTests.InboxEmitChain_FoldsEveryLaneIntoTheOriginsBucketAsync, StreamDigestWritersTests.DirectAppend_FoldsEveryLaneAsync, StreamDigestWritersTests.TruncateStreamPrefix_SubtractsEveryLaneOfTheTruncatedEventsAsync, StreamDigestWritersTests.ReclassifyEphemeral_SubtractsEveryLaneOfTheReclassifiedEventsAsync, StreamDigestWritersTests.AdoptRedeliveredOrigin_MovesEveryLaneToTheOriginsBucketAsync, StreamDigestWritersTests.SeedStreamDigestsBatch_FoldsEveryLaneOfTheSeededStreamsAsync, StreamDigestFoldHelperSqlTests.Fold_ThenUnfold_EveryLaneRoundTripsAsync, StreamDigestFoldHelperSqlTests.Seed_WritesOnlyWhereNoBucketExistsAsync, StreamDigestFoldHelperSqlTests.UnderAGenericPlan_TheUnfoldFindsItsBucketsByPrimaryKeyAsync, StreamDigestFoldHelperSqlTests.Heal_ADriftedBucket_IsRewrittenWithEveryLane_AndReportedWithBothValuesAsync, StreamDigestFoldHelperSqlTests.Heal_APhantomBucketIsRemoved_AndAMissingOneAdded_EachReportedAsync, StreamDigestFoldHelperSqlTests.Heal_ABucketChangedInsideTheSettleWindow_IsLeftAloneAsync, StreamDigestIdLaneReadsSqlTests.TheTableRead_CarriesTheStoredIdLanesAsync, StreamDigestIdLaneReadsSqlTests.TheRecompute_CarriesTheIdLanesAsync}

Fifteen SQL functions write `wh_stream_digests`: both emit chains and `wh_append_event`, redelivered-origin adoption
and the bundle reconciles, re-attribution, refiling, the prefix truncate, the superseded-event reaper, ephemeral
reclassification, at-most-once flagging, archive restore and the seeding pass. Each used to carry its own copy of the
fold. A change to the digest made in one copy and missed in another corrupts the stored digests silently, and the
audit trusts those digests: the direct-append gap above is what such a miss looks like. Migration 336 gives the math
one home, three SQL helpers:

| Helper | Does |
| --- | --- |
| `_wh_digest_lane(event_id, lane)` | The only place an event id becomes a digest lane: lanes 0 and 1 are the 128-bit hash (`hashtextextended`, seeds 0 and 1, unchanged since 087), lanes 2 and 3 the id's two 64-bit halves. A single-expression SQL function, so the planner inlines it. |
| `_wh_fold_stream_digests(...)` | Folds a set of events into their buckets (`fold`), takes them out (`unfold`), or writes only buckets that do not exist yet (`seed`), every lane together, buckets in key order. |
| `_wh_heal_stream_digests(streams, settle, fill_id_lanes)` | Recomputes the settled buckets of the named streams (or all) from their events and rewrites what differs, returning each changed bucket with its stored and recomputed values: `drift_updated`, `drift_removed`, `drift_added`, and `filled` for id lanes it was asked to fill. |

Every writer was redefined with its digest statements replaced by a call to the fold helper, keeping its own
predicates, bucket deletes and lock order. The epoch folds, the windowed and type-level answers, the C# reads that
fold events live, and the verification sweep take each event's lanes from `_wh_digest_lane` or heal through
`_wh_heal_stream_digests`. The hash lanes and counts every writer stores are unchanged, so no digest a peer already
holds changes.

`wh_stream_digests` gained two **id lanes**, `id_lo` and `id_hi`: the XOR of each folded event id's two 64-bit halves,
which is what lets a repair [name the one missing event](#one-missing-event-is-named). They are NULL until computed,
and a fold keeps NULL as NULL (`NULL # x` is NULL), so a partly folded value never appears. A bucket the fold creates
is complete and carries its id lanes from the start.

A guard test reads every function in the schema and all C# SQL, and fails when any of them writes digest lanes or
hashes an event id outside the helpers. It is checked against a sample function that writes digests itself, so a
guard that stops finding anything also fails.

Why each choice:

- **Helpers, not one big function.** The writers differ in what they select, which buckets they may delete and the
  order they lock in. Those stay in each writer; only the arithmetic, the part that must never differ, moved.
- **Inlined lanes.** `_wh_digest_lane` is a plain SQL expression the planner inlines, so a fold costs what it cost
  before. Measured on the emit chain over 300 batches of 50 events: 25.49 ms per batch before and 25.08 ms
  after (p95 41.2 ms and 40.4 ms).
- **NULL stays NULL.** An id lane folded onto a value that was never computed would look complete and be wrong, and a
  wrong id lane names the wrong event. NULL makes the comparison fall back to whole-stream sync until the lane is
  filled.
- **Heal reports before it corrects.** Drift means a write path changed a bucket without the shared fold. Returning
  both values lets the caller say so before anything relies on the corrected value.

#### Buckets stored before the id lanes {#id-lane-backfill}

{verified: StreamDigestIdLaneBackfillSqlTests.Backfill_FillsEveryStreamsIdLanes_AndRecordsThatItIsDoneAsync, StreamDigestIdLaneBackfillSqlTests.Backfill_ADriftedBucket_IsReturnedWithBothValues_ThenCorrectedAsync, StreamDigestIdLaneBackfillSqlTests.Backfill_StoppedAfterOneBatch_ResumesAfterItsCursorAsync, StreamDigestIdLaneBackfillSqlTests.Backfill_WhileAnotherCallerHoldsTheCursor_ReportsBusyAndWritesNothingAsync, StreamDigestIdLaneBackfillSqlTests.Backfill_OnceDone_ReadsNothingAndChangesNothingAsync, StreamDigestIdLaneBackfillSqlTests.Backfill_WithItsCursorRowMissing_StartsFromTheBeginningAsync, StreamDigestIdLaneBackfillSqlTests.Run_FillsInBatches_ReportsDriftAtWarningAndOnTheMeter_AndFinishesAsync, StreamDigestIdLaneBackfillSqlTests.Run_StopsAtItsRoundLimit_AndWhenBusy_StepsAsideAsync, StreamDigestIdLaneBackfillSqlTests.ThePostgresDriver_RegistersTheStepAsync}

A bucket stored before 336 keeps NULL id lanes until something recomputes it from its events. That is a read of every
stream's events, which a migration must not do: it would hold every stream it touched until the migration committed.
So migration 337 only records whether there is anything to fill (`stream_digest_id_lanes_backfill_version` in
`wh_settings`, `1` at once on a store with nothing to fill), and the `stream-digest-id-lane-backfill`
[maintenance step](../fundamentals/workers/maintenance-steps#stream-digest-id-lane-backfill), which the EF Core
Postgres driver registers, calls `wh_backfill_stream_digest_id_lanes_batch` in batches:

- **Bounded.** A batch takes the next 500 digest streams after its cursor (one index probe per stream), and a
  maintenance cycle runs at most 20 batches, each its own transaction.
- **Exact.** A batch takes its streams' append locks, in the emit chain's order, before it reads, so no fold is in
  flight while it recomputes and no settle window is needed.
- **Resumable and idempotent.** The cursor (`stream_digest_id_lanes_backfill_cursor`) moves in the batch's own
  transaction; a failed batch is repeated, and a bucket already right is not rewritten. One instance walks the cursor
  at a time; another steps aside for the cycle.
- **Done once.** When a batch finds nothing left, the backfill is recorded as done and every later cycle costs one
  keyed read. A new database is done from its first start.
- **Drift is reported, never hidden.** A bucket whose hash lanes or count disagree with its events is corrected, and
  first logged at Warning with its stored and recomputed values, and counted on `stream_digest_drift_corrected`
  (tagged `kind`: `drift_updated`, `drift_removed`, `drift_added`). Sustained non-zero means some write path changes
  digests without the shared fold.

Measured on a store of 2.24 million events in 500,000 streams: 1,000 batches, 102.8 s of database time in all (a mean
of 103 ms per batch, p95 108 ms), and 234 MiB of WAL. Because the step is idle-gated like every maintenance step,
that time is spread over the service's quiet periods rather than spent at startup.

#### The heal is linear in its batch {#the-heal-is-linear-in-its-batch}

{verified: StreamDigestHealPlanSqlTests.TheHealStatement_NeverRescansASetPerRow_ForANamedBatchAsync, StreamDigestHealPlanSqlTests.TheHealStatement_NeverRescansASetPerRow_ForTheWholeStoreAsync, StreamDigestHealPlanSqlTests.TheHealFunction_RunsTheStatementItsHelperReturnsAsync}

`_wh_heal_stream_digests` compares two sets for the streams it is given: the buckets stored for them, and the buckets
their events fold to. The planner cannot estimate the event filters (the ephemeral and at-most-once flag bits, the
exempt audit types), so it believes the recomputed set is a single row. Any nested loop that rescans a materialized
set on its inner side is then quadratic in practice. Before migration 446 the heal had two:

- the removal of buckets with no events behind them was an anti join against the recomputed set, which the planner
  ran as a nested loop: a 500-stream batch of about 12 thousand buckets took 25.8 seconds;
- the result joined the update count, and the planner rescanned the update once per rewritten bucket.

Either one pushed a batch past the client's 30 second command timeout. The [id-lane backfill](#id-lane-backfill)
repeats a failed batch, so it repeated the same failure every cycle and never moved past it.

Migration 446 keeps what the heal returns and changes, and writes the statement so that no plan can be quadratic:

| Before | After | Why |
| --- | --- | --- |
| an inner join for drift, then an anti join for removal | one `FULL JOIN` of stored and recomputed buckets, read by both | PostgreSQL runs a full join only as a hash or merge join, never as a nested loop, so the cost follows the batch whatever the estimate says. The same batch now takes about 1 second. |
| `CROSS JOIN (SELECT count(*) FROM updated)` in the result | the result reads only the rewritten buckets | a data-modifying CTE runs to completion whether or not anything reads it, so the join did nothing except invite the rescan |

The statement lives in `_wh_heal_stream_digests_statement(named)`, and the heal runs exactly that text, so a test can
plan it on its own. The test plans it for a named batch and for the whole store, and fails on any nested loop whose
inner side scans a materialized CTE. A future change that brings such a loop back fails the test before it can stall
a database.

Why the plan is fixed by the statement's shape rather than by planner settings: turning nested loops off for the
function would also turn off the keyed lookups the update and the insert rely on, replacing them with scans of the
whole digest table. Better estimates are not available either: the filters are bit tests and a type-name list, which
PostgreSQL has no statistics for.

## Cleanup and integrity {#cleanup-and-integrity}

{verified: CleanupIntegrityMatrixTests.CleanupAndIntegrity_Converge_AndAGenuineLossBesideTheCleanupIsStillRepairedAsync}

Cleanup removes history; integrity compares digests across services. A deliberate removal on one side must never read as
damage on the other, or integrity sends the removed history back and cleanup removes it again, forever. The rule that
keeps the two apart: **the digest follows what should exist, never when it was deleted.** Physical deletion is timing,
local to each service, and it never changes a digest, a seal or the origin generation.

Cleanup comes in two shapes, and each has one way of staying invisible:

| Shape | Paths | How it stays invisible |
|---|---|---|
| Rule-shaped | the ephemeral body reap and pointer prune, at-most-once occurrences, audit records, superseded copies | the rule decides what counts, the same on every service, so a path removes only what was never counted, or, for a superseding type, a copy whose key is still counted ([superseding events](../fundamentals/events/superseding-events#the-digest-counts-the-key)) |
| Cut-shaped | a prefix truncate, close the books, an archive, a purge, an end-of-life cut | the cut [carries the digest](#cuts-carry-their-digest) of what it removes |

The [cleanup-and-integrity matrix](#cleanup-integrity-matrix) runs every cleanup path against every integrity mechanism
over two real stores and holds each combination to it.

### Cuts carry their digest {#cuts-carry-their-digest}

{verified: CutsCarryTheirDigestSqlTests.Truncate_CarriesWhatItRemoves_TheDigestStaysAndNothingIsRefoldedOrBumpedAsync, CutsCarryTheirDigestSqlTests.TypeAnswer_IsTheSameBeforeAndAfterACut_SealedOrOpenAsync, CutsCarryTheirDigestSqlTests.EpochRecheck_AfterACut_FindsNoDrift_AndStillFindsADamagedSealAsync}

A cut moves the digest contribution of what it removes instead of subtracting it:

- the stream's bucket keeps its digest, which is the **comparable digest**: the live events plus the carried part. The
  removed part is recorded beside it (`carried_lo`, `carried_hi`, `carried_count`, `carried_id_lo`, `carried_id_hi`,
  `carried_at`);
- the epoch each removed event sat in records it in `wh_digest_epoch_removed`, so an epoch's fold is its surviving
  events plus what was removed from it;
- nothing is refolded and the origin generation is not bumped.

Every answer therefore reads exactly what it read before the cut: the bucket tables, the sealed epochs, the open window
and the recomputed folds (which add the carried part). A service that cut its history and one that did not still answer
alike, whichever side cut.

| Choice | Reason | Verified |
|---|---|---|
| The carried part sits on the bucket that already exists, and the removed part on one row per lane, tenant, type and epoch. | The cost of "I no longer keep this" grows with cut streams and epochs, never with events. | {verified: CutsCarryTheirDigestSqlTests.Truncate_CarriesWhatItRemoves_TheDigestStaysAndNothingIsRefoldedOrBumpedAsync} |
| The removed rows are their own table, not columns on `wh_digest_epochs`. | A refold deletes and rewrites an epoch's rows, and an epoch not sealed yet has none; the removed part has to outlive both. | {verified: CutsCarryTheirDigestSqlTests.Refold_OfAnEpochACutTouched_KeepsTheRemovedPartInTheSealAsync} |
| The heal compares a bucket with its live fold plus its carried part, and keeps a bucket whose whole stream was cut. | Such a bucket is the stream's digest, not a phantom; an event lost without being carried is still drift. | {verified: CutsCarryTheirDigestSqlTests.Heal_FindsACarriedBucketTrue_AndStillFindsAnUnaccountedLossAsync, CutsCarryTheirDigestSqlTests.Heal_ABucketWhoseWholeStreamWasCut_IsKept_NotReportedAsAPhantomAsync} |
| A truncate records the stream's floor (`truncated_through_version`). | Nothing at or below it is held here, so nothing is stored below it again. | {verified: CutsCarryTheirDigestSqlTests.Truncate_WritesTheStreamsFloorAsync} |
| A restore takes its events back out of what their archive carried, and out of their epochs' removed rows; a stream archived before carrying existed folds them back in, as before. A bucket whose carried detail [rolled off](#carried-detail-rests-then-rolls-off) carried them all the same: its digest and its cleared detail stay, and its epochs give the events back. | The restore leaves every digest and seal where it was. | {verified: CutsCarryTheirDigestSqlTests.ArchiveWhole_KeepsTheBucketCarried_AndARestoreTakesItBack_NothingBumpedAsync, CutsCarryTheirDigestSqlTests.Restore_OfAStreamArchivedBeforeCutsCarried_FoldsItBackAsBeforeAsync, CutsCarryTheirDigestSqlTests.Restore_OfAStreamWhoseCarriedDetailRolledOff_GivesItsEventsBackAndLeavesTheBucketAsItWasAsync} |
| A purged stream keeps its buckets, carried, and its purge marker is its tombstone: a redelivered event of it is refused at the inbox (`repair refused: stream purged`). | The purge removes deduplication too, so without the tombstone a resend would bring the stream back. | {verified: CutsCarryTheirDigestSqlTests.Purge_KeepsTheBucketCarried_AndARedeliveryOfThePurgedStreamIsRefusedAsync} |
| The carried detail is never re-verifiable once its events are gone. | It is trusted like a sealed epoch, by design; the [seal gate](#a-cut-waits-for-the-seal) makes sure it was verified before it was removed. | {verified: CleanupIntegrityMatrixTests.CleanupAndIntegrity_Converge_AndAGenuineLossBesideTheCleanupIsStillRepairedAsync} |
| A bucket whose carried detail [rolled off](#carried-detail-rests-then-rolls-off) still adds what its cut removed to a whole-history recompute: its stored digest without its live events. | The bucket is the origin's exact record of what it cut, and after the roll-off its only one. | {verified: CutsCarryTheirDigestCoordinatorTests.ARolledOffBucket_StillAddsWhatItsCutRemoved_SoAWholeHistoryComparisonFindsNoSurplusAsync, TwoServiceCutHistoryRealShapeTests.AWholeHistorySurplusRowAnEarlierAuditRecorded_IsHealedByTheRecheckAsync} |

:::updated
**The rule for a rolled-off bucket changed ([#2927](https://github.com/whizbang-lib/whizbang/issues/2927)).** A
whole-history recompute (a stream's answer with no window, which also reads the carried part) used to add **nothing**
for a bucket whose carried detail had rolled off. It now adds the bucket's stored digest minus the fold of the live
events it still counts: exactly what the cut removed.

**Why.** Once the detail rolls off, the bucket's digest is the only record anywhere of what the cut removed. Adding
nothing answered a cut stream's whole history as its survivors alone, so every consumer that still held the cut events
read them as a surplus, and a surplus is never repaired: no redelivery or re-check could ever heal it. With the rule, a
stream cut here answers its whole history exactly as it did before the cut, within the resting period and after it,
and a surplus row an earlier audit recorded heals on the next re-check.

**Locked in.** `CutsCarryTheirDigestCoordinatorTests.ARolledOffBucket_StillAddsWhatItsCutRemoved_SoAWholeHistoryComparisonFindsNoSurplusAsync`
cuts two of a stream's four events, rolls the detail off, and requires the whole-history answer to equal the answer
from before the cut; with the earlier rule it fails, counting only the two survivors. A windowed answer is unchanged:
it reads the epochs, which keep the removed part ([a window over cut history follows the epochs](#a-window-over-cut-history-follows-the-epochs)).
Nothing to change on upgrade.
{verified: CutsCarryTheirDigestCoordinatorTests.ARolledOffBucket_StillAddsWhatItsCutRemoved_SoAWholeHistoryComparisonFindsNoSurplusAsync, TwoServiceCutHistoryRealShapeTests.AWholeHistorySurplusRowAnEarlierAuditRecorded_IsHealedByTheRecheckAsync}
:::

:::updated
**A restore after the carried detail rolled off ([#3037](https://github.com/whizbang-lib/whizbang/issues/3037), migration
1255).** A restore used to read a bucket whose carried detail had rolled off as one that carried nothing, the shape of a
stream archived before cuts carried their digest. It then folded the restored events into the bucket a second time
(their hashes cancel, their count doubles), left them in their epochs' removed rows, refolded those epochs over both
and bumped the origin generation. A consumer that restored such a stream to take a repair held every event, yet its
type-level fold of the sealed epoch still mismatched the origin's while every stream matched: the drill-down named no
stream, nothing more was asked, and its seal stayed below the epoch.

**Now.** A bucket whose detail rolled off (`carried_lo` cleared, `carried_at` kept) is a carried bucket: the restore
leaves its digest and its cleared detail as they are, takes the events out of their epochs' removed rows, refolds
nothing and bumps nothing. Only a bucket with no carried detail and no `carried_at` (a stream archived before 460, its
bucket removed outright) still folds its events back in. Nothing to change on upgrade.
{verified: CutsCarryTheirDigestSqlTests.Restore_OfAStreamWhoseCarriedDetailRolledOff_GivesItsEventsBackAndLeavesTheBucketAsItWasAsync, CutsCarryTheirDigestSqlTests.Restore_OfAStreamArchivedBeforeCutsCarried_FoldsItBackAsBeforeAsync}
:::

### A cut waits for the seal {#a-cut-waits-for-the-seal}

{verified: CutsCarryTheirDigestSqlTests.Truncate_OfHistoryAboveTheSeal_WaitsForIt_WhenTheGateIsOn_AndProceedsWhenItIsOffAsync, CutsCarryTheirDigestSqlTests.Truncate_OfReceivedHistory_WaitsForTheConsumersSeal_WhenItAuditsThatOriginAsync, CutsCarryTheirDigestSqlTests.Truncate_OfLocalHistory_WaitsForEveryConsumersReportedSeal_OnlyWhenThatSettingIsOnAsync, CutOfUnpositionedReceivedHistorySqlTests.Truncate_OfReceivedHistoryWithNoOriginSequence_IsNotHeld_EvenWithNothingSealedAsync, CutOfUnpositionedReceivedHistorySqlTests.ArchiveWhole_OfReceivedHistoryWithNoOriginSequence_IsNotHeld_AndTheOriginsAnswerStaysAsync, CutOfUnpositionedReceivedHistorySqlTests.Truncate_OfReceivedHistoryWithAPositionAboveTheSeal_IsStillHeldAsync, CutOfUnpositionedReceivedHistorySqlTests.Truncate_OfLocalHistoryTheStamperHasNotSequenced_IsStillHeldAsync, CutOfUnauditedOriginSqlTests.Archive_OfAPositionedEventFromAnOriginThisServiceNeverAudits_IsNotHeldByItsSealAtZeroAsync, CutOfUnauditedOriginSqlTests.Archive_OfAPositionedEventFromAnAuditedOrigin_IsStillHeldByItsSealAsync, CutOfUnauditedOriginSqlTests.Archive_OfAPositionedEventFromAKnownOriginWithNoRequestAddress_IsNotHeldAsync, CutOfUnauditedOriginSqlTests.Archive_FromAnUnauditedOrigin_StillWaitsForItsLanesSealedFrontierAsync}

A cut removes only history this service has sealed. Asked for above the seal, it removes nothing and returns
`awaiting_seal`; the end-of-life step tries it again later, after a wait that grows with each refusal in a row
([a held stream backs off](#a-held-stream-backs-off)).

- Every event the cut would remove sits below the sealed frontier of its lane.
- A received event also sits below this service's verified seal for its origin, when it audits that origin: the origin
  is a known origin (its checkpoint reached this service) with a request address. A seal for any other origin has no
  path to advance and holds no cut ([a seal nothing audits](#a-seal-nothing-audits), migration 560, #2544).
- With `Whizbang:StreamIntegrity:Sealing:CutWaitsForConsumers` on (off by default), a local event also sits below the
  lowest seal a consumer reported in the last 7 days. A consumer reports its seal with every windowed type-level audit
  request, recorded in `wh_integrity_consumer_seals`.
- A received event with no origin position (its origin's commit sequence was never recorded) holds a cut until the
  position fill supplies it, when this service audits its origin
  ([a cut waits for a received event's position](#a-cut-waits-for-a-received-events-position), migration 801, #2700).
  From an origin nothing audits it does not hold, as that origin's seal does not (migration 557, #2529): nothing would
  ever ask for the position.

| Choice | Reason | Verified |
|---|---|---|
| The gate follows `Sealing:Enabled`: the maintenance cycle writes it to the store (`integrity_cut_waits_for_seal`) every cycle, and the store rewrites it only when it changes. | Nothing is sealed while sealing is off, so a cut that waited would wait forever. A host without stream integrity writes nothing and its cuts never wait. | {verified: MaintenanceWorkerEpochClosureTests.SealingOn_ACutWaitsForTheSeal_AndForConsumersOnlyWhenAskedAsync, MaintenanceWorkerEpochClosureTests.SealingOff_ACutNeverWaits_AndNothingIsClosedAsync, MaintenanceWorkerEpochClosureTests.NoIntegrityOptionsRegistered_WritesNoCutGateAsync} |
| A purge never waits. | It is an operator's decision, made in the operator's transaction; what it removes is carried all the same, and the open window's answer keeps it through the removed rows. | {verified: CutsCarryTheirDigestSqlTests.TypeAnswer_IsTheSameBeforeAndAfterACut_SealedOrOpenAsync} |
| A received event with no origin position holds a cut only while its origin is audited here. | From an audited origin the position fill brings the position, so the cut waits for it ([below](#a-cut-waits-for-a-received-events-position)). From an origin nothing audits nothing would ever ask, so waiting meant waiting forever; what the cut removes is carried into the open window's removed row and recorded, so the answer stays the same and the event can still be placed if the origin is audited later. | {verified: CutOfUnpositionedReceivedHistorySqlTests.Truncate_OfReceivedHistoryWithNoOriginSequence_IsNotHeld_EvenWithNothingSealedAsync, CutOfUnpositionedReceivedHistorySqlTests.ArchiveWhole_OfReceivedHistoryWithNoOriginSequence_IsNotHeld_AndTheOriginsAnswerStaysAsync, CutWaitsForOriginPositionSqlTests.Archive_OfAReceivedEventWithNoPosition_FromAnOriginNothingAudits_IsNotHeld_AsItsSealIsNotAsync} |
| A seal counts only for an origin this service audits. | The audit asks only the origins whose checkpoints reached this service with a request address, so a seal for any other origin never advances, and a cut that waited for it waited forever. The lane's sealed frontier still holds the cut, so it removes only history whose part of this service's digest is fixed. Once the origin's checkpoints arrive, its seal holds cuts again. | {verified: CutOfUnauditedOriginSqlTests.Archive_OfAPositionedEventFromAnOriginThisServiceNeverAudits_IsNotHeldByItsSealAtZeroAsync, CutOfUnauditedOriginSqlTests.Archive_OfAPositionedEventFromAnAuditedOrigin_IsStillHeldByItsSealAsync, CutOfUnauditedOriginSqlTests.Archive_FromAnUnauditedOrigin_StillWaitsForItsLanesSealedFrontierAsync} |
| A local event the stamper has not sequenced yet still waits. | The stamper will give it a position, and the local answer leaves it out until then, so cutting it first would change that answer. | {verified: CutOfUnpositionedReceivedHistorySqlTests.Truncate_OfLocalHistoryTheStamperHasNotSequenced_IsStillHeldAsync} |
| Waiting for consumers is a setting, off by default. | It guarantees every consumer verified the history while the origin could still resend it, at the cost of making this service's cuts wait for its slowest consumer. Only reports from the last 7 days count, so a consumer that stopped asking holds nothing back for long. | {verified: CutsCarryTheirDigestSqlTests.Truncate_OfLocalHistory_WaitsForEveryConsumersReportedSeal_OnlyWhenThatSettingIsOnAsync, CutsCarryTheirDigestCoordinatorTests.AWindowedTypeAsk_RecordsTheConsumersSeal_OnTheOriginAsync} |

#### Lane positions and the cut gate {#lane-positions-and-the-cut-gate}

{verified: CutAtTheLanePositionSqlTests.Archive_OfAReceivedRowCountedAboveTheSeal_WaitsForTheSeal_ThoughItIsStoredBelowItAsync, CutAtTheLanePositionSqlTests.Truncate_OfALocalRowCountedAboveAConsumersSeal_WaitsForIt_ThoughItIsStoredBelowItAsync}

Seals, consumers' reported seals and sealed frontiers are positions in a lane: where the digest windows count a row.
That is the row's stored sequence (the commit sequence for this service's own events, the origin's commit sequence for
a received one), except for a superseding row that inherited its key's place from a deleted copy (`supersede_slot_at`):
the windows count it at that place. Where copies are ordered by stored version rather than by the origin's sequence,
the inherited place can be higher than the row's own sequence. The cut gate, and the record that names which seal holds
a cut, compare the higher of the two positions (migration 981, #2865), so a row is never cut while the window it is
counted in is unproven. The epoch refold triggers already touched both positions.

#### A cut waits for a received event's position {#a-cut-waits-for-a-received-events-position}

{verified: CutWaitsForOriginPositionSqlTests.Archive_OfAReceivedEventWithNoPosition_FromAnAuditedOrigin_WaitsForIt_AndTheClosedWindowAnswersTheSameAsync, CutWaitsForOriginPositionSqlTests.Archive_OfAReceivedEventWithNoPosition_FromAnOriginNothingAudits_IsNotHeld_AsItsSealIsNotAsync, CutWaitsForOriginPositionSqlTests.Record_OfACutHeldForAPosition_NamesTheOrigin_StaysHeldOnAnUnknownAnswer_AndLetsGoOnceExcludedAsync, CutWaitsForOriginPositionSqlTests.Fill_OfThePositionAHeldStreamWaitsOn_MakesItDueAtOnce_AndLeavesAStreamTheSealHoldsAsync, CutWaitsForOriginPositionSqlTests.ACutWithTheGateOff_RecordsWhatItCarriesUnplaced_TheAskAsksForIt_AndTheFillPlacesItInItsClosedWindowAsync, CutWaitsForOriginPositionSqlTests.ACarriedEventAnsweredUnknown_IsNotAskedAgain_StaysWaiting_AndKeepsCountingInTheOpenWindowAsync, CutWaitsForOriginPositionSqlTests.ACarriedEventAnsweredUnknown_IsAskedAgainAfterTheRecheckInterval_ButNeverByThePreviousReleasesFormAsync, CutWaitsForOriginPositionSqlTests.Restore_OfPlacedAndUnplacedCarriedEvents_LeavesTheAnswerAsBeforeTheArchive_AndForgetsTheirRecordsAsync, CutWaitsForOriginPositionSqlTests.Backfill_RecordsArchivedUnpositionedEventsACutCarried_NotABucketThatCarriedNothing_NorASupersedingOneAsync}

A received event stored without its origin position is counted only in its origin lane's open window
([events held without an origin sequence](#events-held-without-an-origin-sequence)). Before migration 801 a cut removed
it like any other event and carried it into the removed row at epoch -1, which only the open window adds back. That
kept the open answer, but every closed window the event belonged to then read short by it for good, while the
per-stream digests still matched, and repair could not heal the gap because the origin had nothing more to send.

Every such event is meant to get its position ([filling missing origin positions](#filling-missing-origin-positions)),
so a cut now waits for it (#2700):

- **The gate.** With the gate on, a digest-eligible received event with no position holds the cut while this service
  audits its origin (a known origin with a request address): that is the origin the fill asks. The cut answers
  `awaiting_seal`, and the stream backs off as any [held stream](#a-held-stream-backs-off) does.
- **The record.** The held stream's row in `wh_integrity_cuts_awaiting_seal` names that origin in
  `position_origin_service_id` (a stream the seal holds names its origin in `origin_service_id`, as before). The events
  themselves are counted on `whizbang.stream_integrity.origin_positions_unfilled`.
- **The release.** When an answer fills a position of an event of a held stream, that stream is made due at the time it
  was first held, so the next run retries it.
- **An origin that cannot answer.** An event its origin answered `unknown` is asked again only after the
  [recheck interval](#filling-missing-origin-positions) (`OriginPositionFill:UnknownRecheckAfter`), keeps holding its
  stream, and stays counted as waiting: nothing is held silently. Excluding the event from integrity
  ([integrity exclusions](./integrity-exclusions)) is what lets the stream go, because an excluded event is counted by no
  digest.

A received event that was cut without its position anyway (the gate off, an origin nothing audits, a purge, or a cut
made before migration 801) is recorded in `wh_unplaced_carried_events`. The walk asks its origin for it with the held
rows, and the gauge counts it. When the answer names its position, its part of the digest moves from the removed row at
epoch -1 into the removed row of the epoch that position falls in, and that epoch is refolded when sealed. The digest is
then exactly what it would have been had the event been positioned when it was cut: the closed window it belongs to
answers in full, and the lane's whole answer does not change. Until then it keeps counting in the open window, as
before. Migration 801 records, once, the events the database archive store (`wh_event_archive`) holds this way. Those an
object store holds are recorded as the maintenance step reads their objects back
([events archived to an object store without a position are placed](#events-archived-to-an-object-store-without-a-position-are-placed)).

| Choice | Reason | Verified |
|---|---|---|
| Wait for the position instead of carrying the event into every window's held totals. | The held totals answer "these could belong to any window"; a removed event that stayed there forever would be credited to windows it never belonged to. With its position, the event is counted once, in its own window, by the same removed rows every cut of positioned history uses. | {verified: CutWaitsForOriginPositionSqlTests.Archive_OfAReceivedEventWithNoPosition_FromAnAuditedOrigin_WaitsForIt_AndTheClosedWindowAnswersTheSameAsync} |
| Only an audited origin's events hold a cut. | The fill asks only an origin with a request address, so an event from any other origin would hold its stream forever; this is the rule a seal follows ([a seal nothing audits](#a-seal-nothing-audits)). | {verified: CutWaitsForOriginPositionSqlTests.Archive_OfAReceivedEventWithNoPosition_FromAnOriginNothingAudits_IsNotHeld_AsItsSealIsNotAsync} |
| An event answered `unknown` keeps holding its stream. | Cutting it would bring the closed-window gap back; the operator's exclusion is the decision that makes the gap acceptable, and the waiting count keeps it visible until then. | {verified: CutWaitsForOriginPositionSqlTests.Record_OfACutHeldForAPosition_NamesTheOrigin_StaysHeldOnAnUnknownAnswer_AndLetsGoOnceExcludedAsync, CutWaitsForOriginPositionSqlTests.ACarriedEventAnsweredUnknown_IsNotAskedAgain_StaysWaiting_AndKeepsCountingInTheOpenWindowAsync} |
| A placed record is kept until a restore. | A restore puts the event back without its position; the record says which epoch its part now sits in, so the restore takes it out of that epoch and refolds it instead of the removed row at epoch -1. | {verified: CutWaitsForOriginPositionSqlTests.Restore_OfPlacedAndUnplacedCarriedEvents_LeavesTheAnswerAsBeforeTheArchive_AndForgetsTheirRecordsAsync} |
| The backfill skips a bucket that carried fewer events than it would record, and a superseding event. | A stream archived before cuts carried left nothing in the removed row to move, and a superseding event's digest counts its key's slot, which the archive cannot name. | {verified: CutWaitsForOriginPositionSqlTests.Backfill_RecordsArchivedUnpositionedEventsACutCarried_NotABucketThatCarriedNothing_NorASupersedingOneAsync} |

```sql{title="Streams waiting for a position" description="Held streams whose cut waits on an origin's position, per origin" category="Operations" difficulty="INTERMEDIATE" tags=["Stream Integrity", "Sql", "Diagnostics"]}
SELECT position_origin_service_id, task, COUNT(*) AS streams, MIN(since) AS oldest
FROM wh_integrity_cuts_awaiting_seal
WHERE position_origin_service_id IS NOT NULL
GROUP BY 1, 2;
```

#### A held stream backs off {#a-held-stream-backs-off}

{verified: HeldStreamBackoffSqlTests.Step_MoreHeldStreamsThanABatch_StillReachesTheArchivableStreamsBehindThem_WithinBoundedRunsAsync, HeldStreamBackoffSqlTests.Record_CountsEachRefusalInARow_NamesTheOriginWhoseSealHoldsIt_AndForgetsOnAnyOtherAnswerAsync, HeldStreamBackoffSqlTests.Record_OfAPrefix_NamesOnlyThePositionsTheCutWouldRemove_AndALaneHoldNamesNoOriginAsync, HeldStreamBackoffSqlTests.AdvancingTheSeal_PastAHeldStream_MakesItDueAtOnce_AndTheNextRunArchivesIt_AndLeavesOneStillHeldAsync, StreamDispositionStepTests.HeldBackoff_IsTheBaseDoubledPerRefusalAfterTheFirst_CappedAtADay_OrAtTheBaseWhenThatIsLongerAsync, StreamDispositionStepTests.AWholeStreamArchiveTheSealHolds_BacksOffByItsRefusalsInARow_DoublingUpToTheCapAsync, StreamDispositionStepTests.TheVersionCap_ACutTheSealHolds_BacksOffByItsRefusalsInARowAsync}

The [end-of-life step](../fundamentals/events/stream-end-of-life#scheduled-disposition) picks idle streams oldest first,
a batch per run. A stream whose cut the gate holds backs off by its own refusals in a row: the base retry backoff
(`MaintenanceWorkerOptions.DestructionRetryBackoffSeconds`, 300 s by default) for the first, doubled for each further
refusal, at most a day (or the base backoff, when that is longer). Held streams therefore stop filling the batch, and
the streams behind them are reached. This applies to a whole-stream archive and a version-cap prefix alike (#2666).

Each refusal is counted on the held stream's row in `wh_integrity_cuts_awaiting_seal` (`refusals`), which also names
the audited origin whose seal holds it (`origin_service_id`, the one whose seal is lowest when several do) and the
highest of that origin's positions the cut would remove (`held_through`), migration 795. A stream held only by its
lane's open epoch, or by a consumer's seal, names no origin. Any answer other than `awaiting_seal` forgets the row.

When that origin's seal advances past `held_through`, `wh_release_cuts_held_by_seal` makes the stream due at once (at
the time it was first held), and the next run retries it instead of waiting out its backoff. The selection queries
(`wh_stream_policy_candidates`, `wh_due_stream_dispositions`) are unchanged: a backed-off stream is skipped by the due
time they already check.

A held archive is logged at Debug, not Warning: a Warning per stream per run said nothing new. What holds the streams
is reported per origin instead ([a seal repair gave up on](#a-seal-repair-gave-up-on)) and counted per origin on
`whizbang.maintenance.eligible_not_yet_deleted_by_origin` ([integrity instruments](#integrity-instruments)).

**Limit.** With the one-day cap, a stream held for good still takes one batch slot a day. With 2,000 such streams and a
run every 30 minutes, that is about 42 of 500 slots per run.

| Choice | Reason | Verified |
|---|---|---|
| Back off per stream, not skip while the seal has not moved. | It adds nothing to the selection queries: skipping would join the seal and held tables into every pick, while a backed-off stream is excluded by the due time those queries already read. | {verified: HeldStreamBackoffSqlTests.Step_MoreHeldStreamsThanABatch_StillReachesTheArchivableStreamsBehindThem_WithinBoundedRunsAsync, StreamDispositionStepTests.HeldBackoff_IsTheBaseDoubledPerRefusalAfterTheFirst_CappedAtADay_OrAtTheBaseWhenThatIsLongerAsync} |
| The backoff is capped at a day. | A seal advance releases a held stream at once, so the cap bounds only how often a stream held for good is asked again. | {verified: StreamDispositionStepTests.AWholeStreamArchiveTheSealHolds_BacksOffByItsRefusalsInARow_DoublingUpToTheCapAsync} |
| The refusal count lives on the held row, not on the schedule. | The retry clears the stream's schedule when it reads the stream as no longer sealed, so a count kept there would reset every time. | {verified: HeldStreamBackoffSqlTests.Record_CountsEachRefusalInARow_NamesTheOriginWhoseSealHoldsIt_AndForgetsOnAnyOtherAnswerAsync} |
| A seal advance releases only the held streams of that origin it now passes, through a partial index on `(origin_service_id, held_through)`. | The release runs only when a seal advances and touches only the streams it can now let through. | {verified: HeldStreamBackoffSqlTests.AdvancingTheSeal_PastAHeldStream_MakesItDueAtOnce_AndTheNextRunArchivesIt_AndLeavesOneStillHeldAsync} |

#### A seal nothing audits {#a-seal-nothing-audits}

{verified: CutOfUnauditedOriginSqlTests.UnauditedSeals_NameEachOriginWithASealThatNothingAudits_AndNotTheAuditedOnesAsync, CutOfUnauditedOriginSqlTests.Step_WarnsNamingEachUnauditedOrigin_AndGaugesHowManyThereAreAsync, CutOfUnauditedOriginSqlTests.ThePostgresDriver_RegistersTheUnauditedSealReportStepAsync}

A seal row (`wh_integrity_seals`) advances only through this service's audit of its origin, and the audit asks only the
origins in `wh_integrity_known_origins` that announced a request address. An origin whose checkpoints never reach this
service, for example because it does not publish them to this consumer, still sends its events, so this service holds
positioned history from it and may hold a seal row for it that will never move.

Since migration 560 (#2544) such a seal holds no cut (above), and the maintenance cycle names it:
`UnauditedSealReportStep` reads `wh_integrity_unaudited_seals()`, logs a Warning per origin ("Integrity seal vs origin
... cannot advance: this service does not audit that origin"), and publishes the count on
`whizbang.stream_integrity.unaudited_seals`. The fix is on the route: once the origin's checkpoints reach this service,
it is audited, its seal advances, and the gauge falls.

```sql{title="Seals nothing audits" description="Seal rows whose origin this service does not audit" category="Operations" difficulty="INTERMEDIATE" tags=["Stream Integrity", "Sql", "Diagnostics"]}
SELECT origin_service_id, sealed_through, updated_at, known
FROM wh_integrity_unaudited_seals();
```

#### An origin no longer audited is forgotten {#an-origin-no-longer-audited-is-forgotten}

{verified: UnauditedOriginForgettingTests.Forget_AnOriginWithASealNothingAudits_SilentPastTheBound_ForgetsItsStateAsync, UnauditedOriginForgettingTests.Forget_AnUnauditedOriginHeardFromInsideTheBound_IsKeptAsync, UnauditedOriginForgettingTests.Forget_AnAuditedOrigin_IsNeverForgotten_HoweverLongItIsSilentAsync, UnauditedOriginForgettingTests.Forget_AReturningOrigin_StartsFreshAsync, UnauditedOriginForgettingTests.Forget_WithNoRetention_ForgetsNothingAsync, UnauditedOriginForgettingTests.FromServices_ReadsTheRetentionFromTheOptions_AndTheClockFromTheHostAsync, UnauditedOriginForgettingTests.Run_ForgetsFirst_ThenWarnsAboutWhatIsLeftAsync}

A service audits only the origins whose checkpoints announced a request address. A seal for any other origin cannot
advance and holds no cut ([a seal nothing audits](#a-seal-nothing-audits)). Once nothing has been heard from such an
origin for `Whizbang:StreamIntegrity:UnauditedOriginRetentionDays` (default 30; its last checkpoint, or its seal's last
move when no checkpoint was recorded), the maintenance cycle forgets it: its seal row, drill cursors, pending checkpoint
gaps, [narrowing pin](#a-pinned-seal-is-not-narrowed-again) and known-origin row are removed
(`wh_integrity_forget_unaudited_origins`, migrations 977 and 982, #2866), and one Information line names each origin
forgotten. The forgetting runs before the unaudited-seal report, so the report warns only about what is left. An origin
this service audits is never forgotten, however long it is silent. An origin that returns starts fresh: its next
checkpoint makes it known again and its audit verifies from the beginning. 0 or less never forgets.

| Setting | Default | Meaning |
|---|---|---|
| `Whizbang:StreamIntegrity:UnauditedOriginRetentionDays` | `30` | Days an unaudited origin's integrity state is kept after it was last heard from; 0 or less keeps it forever |

#### A seal repair gave up on {#a-seal-repair-gave-up-on}

{verified: SealPinReportSqlTests.Pins_NameTheLowestDiscrepancyRepairGaveUpOn_AtOrAboveTheSeal_OfEachAuditedOriginAsync, SealPinReportSqlTests.Step_WarnsOncePerPinnedOrigin_NotPerStreamOrRun_AndAgainOnlyOnceThePinClearedAndReturnedAsync, SealPinReportSqlTests.Step_WithNoIntegrityOptions_CountsTheDefaultRepairBudget_AndFromServicesUsesTheHostsMemoryAsync, SealPinReportSqlTests.ThePostgresDriver_RegistersTheSealPinReportStep_OverOneMemoryAsync}

An origin's seal advances only over a window that starts at it and matches. A discrepancy repair gave up on (unhealable,
or exhausted: `exhausted_at` set or its repair budget spent) at or above the seal never will match, so it pins the seal
[just below itself](#a-seal-advances-below-a-gap), and the gate then holds every stream holding that origin's events at
or above the seal.

`SealPinReportStep` (`seal-pin-report`, registered by the EF Core Postgres driver) reads `wh_integrity_seal_pins()`
each maintenance cycle (migration 796) and logs one Warning per pinned origin ("Integrity seal vs origin ... cannot
advance past ..."), naming the origin, the lowest such discrepancy's tenant, type and positions, how many such
discrepancies there are, and how many streams the seal holds. It does not repeat per stream or per run: it warns again
only after the pin clears and returns, or after a restart or a handover of the maintainer duty, because the origins it
has warned about are remembered in process.

`wh_integrity_seal_pins(p_max_attempts, p_cap)` returns one row per audited origin (a known origin with a request
address) whose seal is pinned:

- `p_max_attempts`: a ledger row at this many repair attempts counts as exhausted. The step passes
  `StreamIntegrityOptions.MaxRepairAttemptsPerBucket` (8 by default).
- `p_cap`: the held streams are counted up to this many (`held_capped` is true when the count stopped there). The step
  passes 100,000.

Each row names the origin (`pin_origin_service_id`, `pin_origin_service_name`: its id when no checkpoint named it), the
seal (`pin_sealed_through`), the lowest pinning discrepancy (one compared over the whole history first, then by its
window's floor) with its `pin_tenant_scope`, `pin_event_type`, `pin_window_from`, `pin_window_until` and `pin_state`
(`unhealable` or `exhausted`), and `pinning_buckets`, `held_streams` and `held_capped`.

```sql{title="Seals a repair gave up on" description="Origins whose seal a discrepancy repair gave up on pins, with the streams each holds" category="Operations" difficulty="INTERMEDIATE" tags=["Stream Integrity", "Sql", "Diagnostics"]}
-- 8 repair attempts count as exhausted; count held streams up to 100,000
SELECT * FROM wh_integrity_seal_pins(8, 100000);
```

**What to do.** Resolve the discrepancy the Warning names. Repair it once its cause is fixed, for example with an
[operator redelivery](#operator-redelivery): events arriving here move this store's digest of the bucket, which
[resets its repair ladder](#what-resets-the-repair-ladder). When it cannot be resolved, exclude its stored events
explicitly with an [integrity exclusion](integrity-exclusions#selections) (`Unhealed`). The events a bucket is missing are
not stored here and cannot be excluded yet ([#2616](https://github.com/whizbang-lib/whizbang/issues/2616)). Once no
such discrepancy is left at or above the seal, the next audit advances it, the [released streams](#a-held-stream-backs-off)
are made due, and `whizbang.maintenance.eligible_not_yet_deleted_by_origin` falls.

A seal never advances past such a gap on its own; it advances up to it ([below](#a-seal-advances-below-a-gap)).

#### A seal advances below a gap {#a-seal-advances-below-a-gap}

{verified: IntegrityManifestReceptorTests.ManifestReceptor_AWindowHoldingAGapRepairGaveUpOn_AsksForTheHistoryBelowIt_AndSealsOnlyThatFarAsync, IntegrityManifestReceptorTests.ManifestReceptor_AGapAtTheSeal_KeepsTheSealWhereItIs_AndAsksNothingBelowItAsync, IntegrityManifestReceptorTests.ManifestReceptor_AGapThatWasHealed_LetsTheNextWindowSealPastWhereItWasAsync, SealAdvancesBelowGapSqlTests.Floor_IsTheLowestWindowRepairGaveUpOn_ThatReachesTheSeal_OfThatOriginOnlyAsync, SealAdvancesBelowGapSqlTests.Floor_CountsUnhealableExhaustedAndTheBudget_EachOnItsOwnAsync, SealAdvancesBelowGapSqlTests.Floor_OfARowComparedOverTheWholeHistory_IsTheStart_AndAnOriginWithNoSealIsReadFromZeroAsync, SealAdvancesBelowGapSqlTests.Floor_MovesUp_WhenTheLowestGapIsHealedOrReArmed_AndTheSealAdvancesToItAsync, SealAdvancesBelowGapSqlTests.Floor_LeavesOutAGapWhoseStoredEventsAnOperatorExcludedAsync}

The seal advances through matched history up to, but never past, the lowest discrepancy repair gave up on (#2668).

An audit compares windows from the seal, and a window holding such a gap does not match, so before this the seal stayed
at that window's start however much of the window matched. Now, when a window that starts at the seal does not match,
the consumer reads where the lowest such discrepancy begins (`wh_integrity_lowest_unresolved_floor`, migration 797).
When that floor lies above the seal and inside the window, it asks the origin for the window from the seal to the
floor. That answer is compared like any other window, and when it matches, the seal advances to the floor.

- **A gap at the very start keeps the seal where it is.** When the lowest gap reaches the seal, or was compared over the
  whole history (its position is then unknown and counts as 0), there is nothing below it to seal. Repair it or
  [exclude](integrity-exclusions#selections) its events.
- **Only a given-up discrepancy counts.** A ledger row that is unhealable, exhausted or at its repair budget
  (`MaxRepairAttemptsPerBucket`), and that reaches the seal: its window ends at or above it, or it has none. A difference
  repair is still working on heals on its own; the seal then advances over it as over any clean window.
- **Excluded events never pin.** An [integrity exclusion](integrity-exclusions) removes the ledger rows of the buckets it
  touched, so a gap whose stored events were excluded is no longer read.
- **A healed or re-armed gap stops pinning.** The ledger forgets a healed bucket, and a re-armed one is being repaired
  again, so the next audit seals past where the gap was, up to the next one if any.
- **The streams the seal holds follow it.** A stream whose received events from that origin all sit below the new seal
  can be cut, and the [held streams](#a-held-stream-backs-off) it passes are made due at once. A stream holding events at
  or above it keeps waiting.
- **The pin stays visible.** `wh_integrity_seal_pins()` and the [seal pin report](#a-seal-repair-gave-up-on) still name
  the gap, and `whizbang.maintenance.eligible_not_yet_deleted_by_origin` still counts the streams it holds.

| Choice | Why |
|---|---|
| The seal advances only on a compare that proves it. | The floor says where to cut the window, never that the history below it matched. The narrowed window is compared like any other; if it does not match, the seal stays and that difference is repaired as usual. |
| Never past the gap, whatever matches above it. | Nothing is archived past an unconfirmed gap without an operator's decision: a repair, or an explicit exclusion. |
| Only a window that starts at the seal asks, and only when the floor is inside it. | A window starting above the seal cannot advance it, and a floor at or past the window's end means the window failed for another reason, which repair handles. |
| One ask per answer, never one per chunk, and its answer walks no further. | A multi-chunk answer arrives as several messages; the window that did not match already continues the walk. |
| Read only when such a window did not match. | A clean audit costs nothing more; the read is one probe of the ledger by origin. |

#### A seal advances through the proven prefix {#a-seal-advances-through-the-proven-prefix}

{verified: IntegrityManifestReceptorTests.ManifestReceptor_AWindowThatDoesNotMatch_AsksForItsFirstHalfFromTheSealAsync, IntegrityManifestReceptorTests.ManifestReceptor_ANarrowedWindowThatMatches_SealsIt_AndNarrowsTheRestAsync, IntegrityManifestReceptorTests.ManifestReceptor_ANarrowedWindowThatDoesNotMatch_HalvesItAgain_AndAsksForNoRepairAsync, IntegrityManifestReceptorTests.ManifestReceptor_AnUnmatchedWindowOfOnePosition_AsksNothingMoreAsync, IntegrityManifestReceptorTests.ManifestReceptor_NarrowingAWindow_SealsExactlyThroughTheLastPositionBeforeTheFirstUnprovenOneAsync, IntegrityManifestReceptorTests.ManifestReceptor_AGapRepairGaveUpOnInsideTheRestOfTheRange_IsWhereTheNextNarrowedWindowEndsAsync, IntegrityManifestReceptorTests.ManifestReceptor_ANarrowedWindowThatReachesAGapRepairGaveUpOn_StopsThereAsync, IntegrityManifestReceptorTests.ManifestReceptor_AGapAtOrAboveTheWindowsEnd_AsksForTheWindowsFirstHalf_NotTheGapAsync, IntegrityManifestReceptorTests.ManifestReceptor_NoGapRepairGaveUpOn_HalvesTheWindow_AndTheWindowIsRepairedAsBeforeAsync, IntegrityManifestReceptorTests.ManifestReceptor_AQuietAnswerOverWhatThisServiceHolds_IsNotProven_AndIsNarrowedAsync, IntegrityManifestReceptorTests.ManifestReceptor_AShortenedNarrowedAnswerThatMatches_SealsWhatItCovered_AndNeverWalksOnAsync, IntegrityManifestReceptorTests.ManifestReceptor_ANarrowedAnswerBelowWhichTheSealFell_SealsNothing_AndAsksNothingAsync, IntegrityManifestReceptorTests.ManifestReceptor_ANarrowedWindowThatMatchesWithoutTheOriginsAddress_SealsIt_AndAsksNothingAsync, IntegrityManifestReceptorTests.ManifestReceptor_AnUnmatchedWindowThatEndsAtOrBelowTheSeal_AsksNothingAsync, IntegrityManifestReceptorTests.RequestReceptor_ANarrowedAsk_IsEchoed_AndRecordsTheSealItCarriesAsync, IntegrityManifestReceptorTests.RequestReceptor_AnAskThatNarrowsNothing_EchoesNothingAsync, TwoServiceProvenPrefixTests.AnEventTheConsumerNeverReceived_HoldsTheSealExactlyAtItsPositionAsync, TwoServiceProvenPrefixTests.OnceTheLostEventArrives_TheNextAuditSealsPastItAsync, TwoServiceProvenPrefixTests.PositiveControl_WithNothingLost_TheWholeWindowSealsWithoutNarrowingAsync}

A consumer's seal on an origin is how far it has verified that origin's history: **sealed through N means every
position below N is proven**. A position (of the origin's lane, the order its answers are windowed by) is proven when a
type-level compare of a window that holds it found every (tenant, type) roll-up of the consumed surface equal on both
sides, the window started at or below the seal, and the origin [answered it in one chunk](#a-window-is-answered-in-one-chunk)
(a quiet answer proves its window only when this service holds nothing there either).

A window that does not match as a whole still has a proven prefix. Its first unproven position is the lowest position
at which some bucket's fold differs, or is undecided, between the two sides: the minimum, over the window's mismatched
and undecided buckets, of each one's earliest differing position. Because a fold over [seal, m) matches exactly when m
is at or below that position, the consumer finds it by halving (#2865):

1. The window [seal, end) did not match: the consumer asks the origin for [seal, middle).
2. A part that matches is sealed, and the rest of the range, [middle, end), is halved in turn.
3. A part that does not match is halved in turn: the first unproven position lies inside it.
4. A range of one position is the first unproven position: the seal stays there and nothing more is asked.

```mermaid{caption="Narrowing a window that did not match: each matching part is sealed, each mismatching part is halved, and the seal stops exactly at the first unproven position." tests=["IntegrityManifestReceptorTests.ManifestReceptor_NarrowingAWindow_SealsExactlyThroughTheLastPositionBeforeTheFirstUnprovenOneAsync", "TwoServiceProvenPrefixTests.AnEventTheConsumerNeverReceived_HoldsTheSealExactlyAtItsPositionAsync"]}
sequenceDiagram
  participant C as Consumer (seal at 0)
  participant O as Origin
  C->>O: window [0, 1000)
  O-->>C: does not match (an event at 700 is missing here)
  C->>O: part [0, 500), NarrowingUntil 1000
  O-->>C: matches: seal moves to 500
  C->>O: part [500, 750), NarrowingUntil 1000
  O-->>C: does not match
  C->>O: part [500, 625), NarrowingUntil 750
  O-->>C: matches: seal moves to 625
  Note over C,O: halving continues until a range of one position: the seal stops at 700
```

The seal ends exactly at the first unproven position, after at most log2 of the window's width in asks. When a
discrepancy repair gave up on lies inside the range ([a seal advances below a gap](#a-seal-advances-below-a-gap)), the
first part asked for ends at that gap's floor instead of the middle, and a gap at the seal stops the narrowing.

Each part is an ordinary windowed ask with an optional `NarrowingUntil` (the end of the range the first unproven
position lies in), which the origin echoes. A part:

- never walks on to further windows, and never drills down or asks for a repair (the window it narrows already did);
- when it matches, is not remembered as a full match (the next audit still asks: the window above the seal did not
  match) and heals no type lane (a gap recorded above it is not proven closed).

Cuts and archives that [wait for the seal](#a-cut-waits-for-the-seal) move sooner, and never past a position that is not
proven. Each ask carries the seal the consumer holds, so the origin's record of it
([a consumer reports the seal it holds](#a-consumer-reports-the-seal-it-holds)) is the proven prefix.

**Rolling deploys.** An origin that predates the field answers a part as a bounded window, which seals what matched; the
consumer then narrows no further from it until the next audit. An older consumer that receives an answer to a newer
instance's part treats it the same way. No eligibility or fingerprint computation changed, so no rule version was added.

##### A pinned seal is not narrowed again {#a-pinned-seal-is-not-narrowed-again}

{verified: IntegrityManifestReceptorTests.ManifestReceptor_NarrowingThatStopsAtTheSeal_PinsIt_WithThisServicesFoldOfThePositionAsync, IntegrityManifestReceptorTests.ManifestReceptor_AWindowStoppedAtAPinThatStillHolds_IsNotNarrowedAgainAsync, IntegrityManifestReceptorTests.ManifestReceptor_APinWhosePositionMovedOrAgedOut_AsksThatPositionAloneAsync, IntegrityManifestReceptorTests.ManifestReceptor_APinAtAnotherSeal_IsIgnored_AndTheWindowIsHalvedAsync, IntegrityManifestReceptorTests.ManifestReceptor_APinWhoseFoldCannotBeRead_IsAskedAgain_AndNoneIsKeptWithoutOneAsync, IntegrityManifestReceptorTests.ManifestReceptor_WithNoMaximumSkip_APinNeverHolds_AndThePositionIsAskedEveryAuditAsync, SealPinSqlTests.APin_IsKeptPerOrigin_TheLaterReplacingTheEarlierAsync, IntegrityExclusionAgreementTests.AMarkSettledAtThePinnedPosition_LetsTheNextAuditSealPastIt_WithoutWaitingForThePinToAgeAsync}

When narrowing stops, the first unproven position is the seal itself. The consumer keeps a narrowing pin per origin
(`wh_integrity_seal_narrowing_pins`, migration 982; a different thing from the pins that the
[seal repair gave up on](#a-seal-repair-gave-up-on) report, `wh_integrity_seal_pins()`, names): the seal, its own fold of that one position (both digest lanes and
the count), and what its [integrity exclusions](integrity-exclusions) remove there or leave pending. The origin's settled
history below its head does not change without a new generation, which lowers the seal, so only this side can change
the answer there. While the seal and the fold are unchanged and the pin is younger than
`Whizbang:StreamIntegrity:MaxAskSkipMinutes` (0 or less: never), the next audit asks nothing to narrow the window again;
the window still drills down and repairs as before. When either moved (a repair landed, a position was filled, an event
was excluded, a mark was settled) or the pin aged out, the audit asks that one position first, and a match narrows the
rest from there.

### Carried detail rests, then rolls off {#carried-detail-rests-then-rolls-off}

{verified: CutsCarryTheirDigestSqlTests.CarriedDetail_PastItsRestingPeriod_RollsOff_AndTheHealThenLeavesTheBucketAloneAsync, MaintenanceWorkerOperationalRetentionTests.TheCycle_RollsOffCarriedDetail_WithItsOwnRest_InBoundedBatches_AndCountsItAsync}

The per-stream carried detail is operational data: it is kept so a recent cut can be investigated and its bucket
re-checked, for the `CarriedDetail` resting period of [operational retention](../operations/infrastructure/operational-retention#categories)
(14 days by default), then cleared by the maintenance cycle in bounded batches. The bucket's comparable digest stays, so
the stream still answers as it did, and the epochs keep the removed part. The heal leaves a bucket whose detail rolled
off alone: its events can no longer account for its digest. A whole-history recompute still adds the bucket's part:
its stored digest without its live events, which is what the cut removed
([the rule since #2927](#cuts-carry-their-digest)). A restore of such a stream leaves the bucket as it is and gives its
events back to their epochs (migration 1255, #3037).

### A cut that carried nothing is announced {#a-cut-that-carried-nothing-is-announced}

{verified: IntegrityUncarriedCutSqlTests.Record_ACutThatCarriedNothing_IsRecordedWithItsFloor_AndACarriedOneIsNotAsync, IntegrityUncarriedCutSqlTests.Record_ACutWhoseFloorNoRecordHolds_IsCountedNotRecordedAsync, IntegrityUncarriedCutSqlTests.Floors_AreAnnouncedOnlyWhileTheCutStands_ForTheStreamsAskedAsync, IntegrityUncarriedCutSqlTests.Floors_NameTheLowestPositionTheOriginStillHolds_AndNoneForAStreamCutWholeAsync, IntegrityUncarriedCutSqlTests.CutPrefix_FoldsOnlyThisServicesEventsAtOrBelowTheFloor_SplitAsTheComparisonCountsThemAsync, IntegrityManifestReceptorTests.RequestReceptor_ATypeLevelAnswer_AnnouncesEveryUncarriedCutAsync, IntegrityManifestReceptorTests.RequestReceptor_AStreamLevelAnswer_AnnouncesTheCutsOfTheStreamsEachPageNamesAsync, IntegrityManifestReceptorTests.RequestReceptor_AnAnswerWithNoCutThatApplies_AnnouncesNothing_AndAnEmptyPageAsksNoneAsync, IntegrityManifestReceptorTests.TypeLevel_AnAnnouncedCut_LeavesThisServicesPrefixOutOfTheRollUp_AndTheWindowSealsAsync, IntegrityManifestReceptorTests.StreamLevel_AnAnnouncedCut_LeavesThePrefixOut_SoOnlyAGapAboveItIsADeficitAsync, IntegrityManifestReceptorTests.StreamLevel_APrefixThatIsAllOfABucketHeldWithoutSequence_LeavesNothingHeldThereAsync, IntegrityManifestReceptorTests.StreamLevel_WhenThePrefixCannotBeFolded_NothingIsLeftOut_AndTheSurplusStaysAsync, TwoServiceSurplusAfterOriginCutTests.AStreamTheOriginCutButTheConsumerHoldsWhole_DoesNotHoldTheSealForeverAsync, TwoServiceSurplusAfterOriginCutTests.AGapAboveACutTheOriginCouldNotCarry_IsStillFoundAndRepairedAsync, TwoServiceSurplusAfterOriginCutTests.AnOriginThatAnnouncesNoCut_LeavesTheSurplusVisible_AndTheSealHeldAsync, TwoServiceCutHistoryRealShapeTests.AnAnnouncedCutFloor_IsAppliedByTheOriginsPositions_NotTheConsumersVersionsAsync}

Since migration 460 every cut [carries its digest](#cuts-carry-their-digest). A cut made before that (a truncate or an
archive) subtracted what it removed from the stream's bucket and refolded its epochs: the origin's store describes only
the survivors, and nothing anywhere holds the digest of what went. A consumer that kept the whole stream read it as a
permanent surplus, and no window that contained the stream could seal
([#2927](https://github.com/whizbang-lib/whizbang/issues/2927)). The removed events cannot be digested again, so the
origin says instead where its history of each such stream now starts.

1. **The origin records each uncarried cut once** (migration 1033). A stream is an uncarried cut when its lifecycle
   ledger records a cut (a truncation floor, an archive, or archive manifest rows) and no digest bucket of it was ever
   carried. Its floor is the furthest stream version a cut reached: the truncation floor, the last archived version, or
   the stream's last version when it was archived whole. The one-time backfill runs on migration, is idempotent (a floor
   only rises), and counts a cut whose floor no record holds in the setting `integrity_uncarried_cuts_floor_unknown`
   instead of guessing one.
2. **Its answers announce them** (`IntegrityManifest.CutFloors`, one `StreamCutFloor` per stream). A type-level answer
   announces every uncarried cut, up to 5,000 per answer; a stream-level page announces those of the streams it names.
   A cut is announced only while it stands: a stream restored since holds its history again and is not announced. Each
   floor names the version the cut reached (`ThroughVersion`) and, since migration 1035, the lowest position of the
   origin's own events of the stream it still holds (`BelowSequence`), or none when the stream was cut whole.
3. **The consumer leaves the cut history out of what it compares** (`IWorkCoordinator.ComputeCutPrefixDigestsAsync`).
   From each bucket it compares with that origin it subtracts the fold of its own events of the stream that the cut
   removed: an event it holds with the origin's position when that position is below `BelowSequence` (every such event
   when the stream was cut whole), and an event held without that position only when it carries the origin's stream
   version at or below the floor. A bucket the prefix was all of drops out. Events above the floor are compared as
   before, so a gap there is still found and repaired.

| Choice | Why | Verified |
|---|---|---|
| Announce a floor rather than reconstruct a digest. | The removed events are gone and their digest was subtracted; nothing can recompute it. What both sides still hold can be compared exactly. | {verified: TwoServiceSurplusAfterOriginCutTests.AStreamTheOriginCutButTheConsumerHoldsWhole_DoesNotHoldTheSealForeverAsync} |
| The consumer judges by the origin's positions, never by its own stream versions. | A consumer numbers a stream its own way: one that appends an audit event of its own beside each received one holds the origin's version v at about 2v, so comparing its versions with the floor left out about half of the cut history. Every kept event is at or above `BelowSequence`, so nothing the origin still holds is ever left out. | {verified: TwoServiceCutHistoryRealShapeTests.AnAnnouncedCutFloor_IsAppliedByTheOriginsPositions_NotTheConsumersVersionsAsync, IntegrityUncarriedCutSqlTests.Floors_NameTheLowestPositionTheOriginStillHolds_AndNoneForAStreamCutWholeAsync} |
| A gap above the floor is still a deficit. | Only the cut prefix is left out; the rest of the stream is compared as any other. | {verified: TwoServiceSurplusAfterOriginCutTests.AGapAboveACutTheOriginCouldNotCarry_IsStillFoundAndRepairedAsync, IntegrityManifestReceptorTests.StreamLevel_AnAnnouncedCut_LeavesThePrefixOut_SoOnlyAGapAboveItIsADeficitAsync} |
| An unannounced cut stays visible. | A cut past the per-answer bound, an origin on an earlier release, or a prefix this engine cannot fold leaves the surplus where it is: it can hold a seal, never mask a gap. | {verified: TwoServiceSurplusAfterOriginCutTests.AnOriginThatAnnouncesNoCut_LeavesTheSurplusVisible_AndTheSealHeldAsync, IntegrityManifestReceptorTests.StreamLevel_WhenThePrefixCannotBeFolded_NothingIsLeftOut_AndTheSurplusStaysAsync} |

A removed event is usually below every kept one, though not always (an import writes history out of commit order). Such
a removed event above `BelowSequence` stays visible as a surplus, as an unannounced cut does; the rule never errs toward
leaving out an event the origin still holds.

**Rolling deploys.** The field is optional. An origin on an earlier release announces nothing, and a consumer on one
ignores the announcement; either way the surplus stays visible, as before.

### The cleanup-and-integrity matrix {#cleanup-integrity-matrix}

{verified: CleanupIntegrityMatrixTests.CleanupAndIntegrity_Converge_AndAGenuineLossBesideTheCleanupIsStillRepairedAsync}

`CleanupIntegrityMatrixTests` runs each (cleanup path, side, integrity mechanism) pair over two real Postgres stores, an
origin and a consumer, with the real integrity receptors and the real receive path between them. Each case seeds the
same history on both sides, seals it and audits it clean, runs the cleanup on the origin, the consumer or both, then
runs the mechanism for three cycles with the cleanup run again between cycles. It asserts that the cleanup is invisible
(no repair request, no divergence report, no redelivered event stored again, no drift found by the heal or the epoch
re-check) and, beside it, a **positive control**: a genuine loss of the same type is found and, where the mechanism
repairs, repaired. Every case also checks the invariant: each stored digest equals a fresh fold over the events still
eligible to count, plus what cuts carried.

| Cleanup | Outcome on every side and mechanism |
|---|---|
| Ephemeral body reap, pointer prune, at-most-once occurrences, audit records | never counted, so never seen |
| Superseded reap | the key is counted once, whichever copies each side still holds |
| Retired type | a rule change, like a reclassification: one side alone halts the pair; once both retire it the type is compared by neither, so a stream one side's purge must wait for (a destruction hold) is never reported or sent back, in either direction |
| Reclassify to ephemeral, rewind bookkeeping | a rule change: while only one side has made it, the [pair guard](#the-pair-guard) halts the pair and nothing is compared, not even the control loss; once both sides run the same rule the pair resumes on its own and the case converges like a both-sides cleanup |
| Prefix truncate, close the books, prefix archive, whole archive, purge | carried: every answer and seal is what it was before the cut |
| Archive then restore | nothing changes |

The pairs that cannot meet are left out, with the reason: a never-counted kind has no sealed epoch to check, and the
rewind bookkeeping records live on the local lane and never travel, so only the origin's own heal and epoch re-check
apply to them.

### Retired event types {#retired-event-types}

{verified: CleanupIntegrityMatrixTests.CleanupAndIntegrity_Converge_AndAGenuineLossBesideTheCleanupIsStillRepairedAsync, ReceiveConsumerGateTests.ARetiredType_IsUnconsumed_EvenWhenARegistryStillNamesAConsumerAsync, CatalogRuleFingerprintSourceTests.For_CoversEachRetiredName_AsRetired_ThoughTheCatalogNoLongerDeclaresItAsync}

A [retired event type](../fundamentals/events/retired-event-types) is neither rule-shaped cleanup in the usual sense nor a
cut: it is a **rule change**. Retiring a type changes what should be counted, so the purge unfolds the type from the
digests, refolds the sealed epochs it sat in and bumps the origin generation once, as a reclassification does; a cut,
which is timing, carries instead.

Integrity never reports as missing, or restores, history that was retired on purpose:

| How | Reason | Verified |
|---|---|---|
| `retired` is part of the type's rule hash. | Until both sides of a pair have retired the type, the pair guard halts the pair for it, so a rollout in progress compares nothing instead of repairing a deliberate difference. | {verified: TypeRulesTests.Hash_ChangesWithEveryRuleFieldAsync, CatalogRuleFingerprintSourceTests.For_CoversEachRetiredName_AsRetired_ThoughTheCatalogNoLongerDeclaresItAsync} |
| The receive boundary turns a retired type away, ahead of every registry. | Integrity compares only what the boundary keeps, and a redelivery bundle's children pass the same decision, so the type is never compared, asked for or stored again. | {verified: ReceiveConsumerGateTests.ARetiredType_IsUnconsumed_EvenWhenARegistryStillNamesAConsumerAsync, MessageDiscardPolicyTests.EvaluateReceive_ARetiredType_IsDiscardedAsRetired_EvenWhenConsumedOrAbsorbedAsync} |
| Each side purges on its own timing. | A held stream waits on one side while the other has purged it; since neither compares the type, the difference is invisible, as the matrix's held row proves in both directions. | {verified: CleanupIntegrityMatrixTests.CleanupAndIntegrity_Converge_AndAGenuineLossBesideTheCleanupIsStillRepairedAsync} |

### An archived stream is healed by its stored digest {#an-archived-stream-is-healed-by-its-stored-digest}

{verified: ArchiveAppendPolicySqlTests.InboxAppend_ARepairChildOfAStreamArchivedUnderRefuse_IsSettledAsRefused_NotDeadLetteredAsync, ArchiveAppendPolicySqlTests.InboxAppend_ARepairChildOfAStreamArchivedUnderAutoRestore_StillQueuesTheRestoreAsync, IntegrityArchivedStreamRepairSqlTests.ARepairOfAStreamArchivedHere_IsNotDeadLettered_AndHealsTheWindowedRowWhoseStoredDigestMatchesAsync, IntegrityArchivedStreamRepairSqlTests.ARepairOfAStreamArchivedHere_WhoseStoredDigestDiffers_IsAnswered_NotHealedNorMarkedAsync, IntegrityArchivedStreamRepairSqlTests.StoredDigestsMatch_AnswersPerBucket_ByTheStoredWholeStreamDigestAsync, IntegrityManifestReceptorTests.ManifestReceptor_ARecheckAnswer_HealsAWindowedRowWhoseStoredWholeStreamDigestEqualsTheOriginsAsync, IntegrityManifestReceptorTests.ManifestReceptor_ARecheckAnswer_KeepsTheRow_WhenTheStoredWholeStreamDigestDiffersAsync, IntegrityManifestReceptorTests.ManifestReceptor_AnAuditAnswer_DoesNotReadTheStoredWholeStreamDigestAsync, IntegrityGivenUpRearmSqlTests.ClaimLedgerRecheck_AGivenUpRowOnAStreamArchivedHere_WhoseStoredDigestMatches_IsHealed_WindowOrNotAsync, IntegrityGivenUpRearmSqlTests.ClaimLedgerRecheck_OnlyAGivenUpRowOnAnArchivedStreamWithAnEqualStoredDigest_IsHealedAsync}

A receiver that [archived](../fundamentals/events/archive-store) a stream keeps the stream's digest but not its events.
Before [#2722](https://github.com/whizbang-lib/whizbang/issues/2722), a repair of such a stream could never succeed: the
origin answered, the archived stream refused every redelivered event, each was dead-lettered, and the repair record
spent its attempts and ended exhausted, adding dead letters on every attempt.

- **The redelivery is settled, not dead-lettered, when the archive already holds it.** A redelivered event that repair
  asked for, on a stream archived here, that the database archive already holds is settled on receipt with the reason
  `repair refused: stream archived` (migration 855), as a [purged stream's](#cuts-carry-their-digest) is. Before
  [#2993](https://github.com/whizbang-lib/whizbang/issues/2993) this applied to every repair of a stream archived under
  a type whose [`AppendToArchived`](../fundamentals/events/archive-store#appending-to-an-archived-stream) policy is
  `Refuse`; a repair of history the stream never had now [waits for the stream's restore](#a-repair-into-an-archived-stream-waits-for-its-restore).
- **The stored digest decides the heal.** The answer, and later the [idle re-check](#idle-ledger-recheck), remove the
  stream's repair record when the stored digest of the whole stream equals the origin's digest of the record's window:
  the receiver then holds exactly that window's events, so nothing in it is missing. A stored digest that differs leaves
  the record in place. A record repair already gave up on, which is never asked again and so never answered, is healed
  by the same rule when the re-check claims it, against the origin digest the record recorded
  ([#2742](https://github.com/whizbang-lib/whizbang/issues/2742),
  [a repair given up on is asked again](#a-repair-given-up-on-is-asked-again-on-a-back-off)).
- **A row that joins several windows is proven by their combined digest** (migrations 1030 and 1034,
  [#2926](https://github.com/whizbang-lib/whizbang/issues/2926)). A windowed audit compares overlapping windows (one
  starting at the seal, the next at a narrowed start), so a row often [joins several windows](#a-row-covers-every-window-it-diverged-in)
  and has no single window digest. The digests fold by XOR, so the row is proven when the stored digest of the whole
  stream equals the XOR of the origin's digests of its windows, each distinct set of events counted once: windows
  carrying identical digests (origin and local) hold the same events seen through a shifted window and form one group,
  and one window per group is chosen so that no two chosen windows overlap. When no such choice exists (windows of
  different digests that overlap however they are chosen may share events, which would cancel), or a window's origin
  digest was never stated, the row is judged as before. The same rule serves the re-check of a row given up on and the
  refused redelivery of a stream archived here.

{verified: ArchivedMultiWindowLedgerRowSqlTests.Recheck_AGivenUpArchivedRowWhoseStoredDigestIsTheXorOfItsWindows_IsHealedAsync, ArchivedMultiWindowLedgerRowSqlTests.RecordBundleAnswer_ARefusalBecauseTheStreamIsArchivedHere_ResolvesTheRowItsStoredDigestProvesAsync, ArchivedMultiWindowLedgerRowSqlTests.Floor_AnExhaustedArchivedRowStartingAtZero_ThatItsStoredDigestProves_DoesNotPinTheSealAsync, ArchivedMultiWindowLedgerRowRealShapeSqlTests.Recheck_AnExhaustedRowHoldingFourOverlappingWindows_IsHealedWithoutANewStampAsync, ArchivedMultiWindowLedgerRowRealShapeSqlTests.RecordBundleAnswer_AnOpenRowHoldingFourOverlappingWindows_IsHealedByTheArchivedRefusalAsync, ArchivedMultiWindowLedgerRowRealShapeSqlTests.Recheck_TheRealRowAfterOnlyOneShiftedStamp_IsStillProvenAsync, ArchivedMultiWindowLedgerRowRealShapeSqlTests.Floor_TheRealRowsPinTheSealAtZero_UntilTheRecheckHealsThemAsync}

Before #2926 such a row could never be proven on a stream archived here, where every redelivery is refused: it spent
its attempts, was given up on, re-armed and repeated, and a given-up row whose window started at position 0 held the
seal at 0. A row an earlier release stamped with pairs of shifted windows (for example `[0, 500000)` and
`[16, 500016)` with the same digests) is proven by the same rule without waiting for a later audit to stamp it again.

The receive path adds one primary-key probe of the stream's lifecycle row only for a repair child the store does not
hold; ordinary traffic reads nothing new. Received events in an object-store archive written before
[positions were kept](#events-archived-to-an-object-store-keep-their-position) are placed into their windows as the
maintenance step reads their objects back
([events archived to an object store without a position are placed](#events-archived-to-an-object-store-without-a-position-are-placed)).

### A repair into an archived stream waits for its restore {#a-repair-into-an-archived-stream-waits-for-its-restore}
{verified: ArchiveAppendPolicySqlTests.ARedrive_OfAMessageStillPendingInTheInbox_StillLeavesItsDeadLetterAloneAsync, ArchiveAppendPolicySqlTests.InboxAppend_ARepairChildOfAStreamArchivedHere_WaitsForTheStreamsRestore_WhateverItsTypesPolicyAsync, ArchiveAppendPolicySqlTests.InboxAppend_ARepairChildArrivingTwice_WaitsForTheRestoreOnceAsync, ArchiveAppendPolicySqlTests.InboxAppend_ARepairChildOfAStreamArchivedUnderRefuse_IsSettledAsRefused_NotDeadLetteredAsync, ArchiveAppendPolicySqlTests.InboxAppend_ARepairChildOfAStreamArchivedUnderAutoRestore_StillQueuesTheRestoreAsync, ArchiveAppendPolicySqlTests.ARefusedAppend_IsRestored_RedrivenAndStoredInTheStream_WhileItsRefusedRowIsStillHeldAsync, IntegrityArchivedStreamRepairSqlTests.ARepairOfHistoryAStreamArchivedHereNeverHad_WaitsForTheRestore_AndTheRowIsAnswered_NotHealedNorMarkedAsync}

A consumer can archive a stream while it is still missing earlier events from an origin. Repair then brings history the
stream never had. Before [#2993](https://github.com/whizbang-lib/whizbang/issues/2993), a type whose `AppendToArchived`
policy is `Refuse` (the default) settled that repair as refused, and the stored digest could not prove a stream that
was missing events. The row stayed answered, and the next audit found the same gap at every audit: nothing gave up, and
the consumer's seal against that origin could never pass it. A type that starts a new generation could append the
repair at the stream's last version, which is not where earlier history belongs.

A repair into a stream archived here now takes the path an `AutoRestore` append takes, whatever the type's policy
(migration 1190):

1. **On receipt.** The repaired event, which neither the event store nor the database archive holds, is stored settled
   and dead-lettered `AwaitingRestore`, and the stream's restore request is queued, in the same transaction.
2. **The restore.** The maintenance step [restores the stream](../fundamentals/events/archive-store#restore-requests)
   and makes its waiting dead letters due.
3. **The redrive.** The dead-letter recovery worker sends each one back to the inbox, and the drain stores it in the
   restored stream.
4. **Archived again.** The stream's end of life archives it again, with its history complete.

```mermaid{caption="A repair into a stream archived here is parked on receipt, the stream is restored, the repair is redriven into it, and the audit that finds it whole heals the row." tests=["ArchiveAppendPolicySqlTests.ARefusedAppend_IsRestored_RedrivenAndStoredInTheStream_WhileItsRefusedRowIsStillHeldAsync", "IntegrityArchivedStreamRepairSqlTests.ARepairOfHistoryAStreamArchivedHereNeverHad_WaitsForTheRestore_AndTheRowIsAnswered_NotHealedNorMarkedAsync"]}
sequenceDiagram
  participant O as Origin
  participant I as Consumer inbox
  participant D as Dead letters
  participant M as Restore step
  participant S as Event store
  O->>I: repair: the event the stream never had
  I->>D: AwaitingRestore, restore request queued
  Note over I: the answer reads the event as absent: the row stays answered
  M->>S: restore the stream (at most 20 requests a cycle)
  M->>D: the waiting dead letters are due
  D->>I: redrive
  I->>S: stored in the restored stream
  Note over S: the next audit finds the stream whole and heals the row
```

| Case | What happens |
| --- | --- |
| A repair of history the archived stream never had | Waits for the stream's restore, then is stored in it, under any policy |
| A second answer carrying the same event | Finds it waiting; no second dead letter or request |
| A repair of an event the database archive holds | Settled with `repair refused: stream archived`; the [stored digest heals the row](#an-archived-stream-is-healed-by-its-stored-digest); the stream is not restored |
| A redrive while the refused row is still in the inbox | Replaces the refused row and lands |
| A sealed stream | The seal's refusal, as before |
| An ordinary append to an archived stream | Its type's policy, as before |

Why each choice:

- **Restore, never seal over.** Writing the missing events into the archive would need a write path into every
  archive format. Counting a refused repair as settled for the seal would seal over missing history, which the
  integrity rules never do. The restore reuses the existing path, and the stream ends up complete.
- **Whatever the type's policy.** The policy decides what a new append to a finished stream means. A repair is not a
  new append: it is history the stream should have held before it was archived, so no policy that refuses it or starts
  a new generation for it is right.
- **On receipt.** Only the receive still knows the event is a repair; the drain and the redrive see an ordinary
  append. Parking it there also leaves the drain's hot path untouched.
- **Not for an event the archive holds.** That event is not missing, and restoring a stream for it would only cost a
  restore and a later archive. It keeps the stored-digest heal.
- **The row stays open until the repair lands.** At the answer, the repaired event is not stored yet, so the answer
  reads it as absent: the row is answered, never healed or marked as one repair cannot change. The audit that finds
  the stream whole heals it.

**The redrive replaces the refused row.** An append an archived stream refused leaves its inbox row behind, completed in
place, until the completed-inbox purge removes it. The purge waits while the service is busy and never runs under debug
mode. The recovery that redrives the append used to find that row, take it for a concurrent arrival of the same message,
and leave the dead letter due. Each try spent a recovery attempt, so a restored stream's waiting append could be held for
review without ever landing. This applied to every `AutoRestore` append the inbox refused, not only to repairs. A
recovery now replaces a row that an archived stream refused (failure reason `StreamArchived` or `AwaitingRestore`) and
lands at once. A pending row of the same message is still a concurrent arrival and is left alone.

**Bounded.** One restore request per stream, however many repairs wait on it. The restore step claims at most 20
requests a cycle under the maintainer duty, so a backlog of hundreds of archived streams is restored over a few dozen
cycles, never at once. A stream that waits for a replay is not archived again before it lands, and a stream restored
`MaxRestoresForWaitingAppends` times for the same waiting appends is held for review
([restore requests](../fundamentals/events/archive-store#restore-requests)).

**Rolling deploys.** Nothing changes on the wire. The migration redefines the receive for every instance of the
consumer, and an instance on the previous release redrives an `AwaitingRestore` dead letter as it always has.

### An archived stream is healed by the events placed in its windows {#an-archived-stream-is-healed-by-the-events-placed-in-its-windows}
{verified: ArchivedPartialWindowLedgerRowSqlTests.Recheck_ARowOverTwoWindowsHoldingPartOfTheStream_IsProvenWhenEachWindowsPlacedEventsFoldToItsDigestAsync, ArchivedPartialWindowLedgerRowSqlTests.Recheck_AWindowWhoseOriginDigestIsZero_ProvesNothing_EvenWhereThisServiceHoldsNothingEitherAsync, ArchivedPartialWindowLedgerRowSqlTests.Recheck_ARowWhoseWindowHoldsAnEventThisServiceNeverPlacedThere_StaysAsync}

A stream archived here keeps its events only as carried events, each placed at its origin's position. The stored-digest
proof compared the digest of the whole stream with the origin's digest of the row's windows, equal only when the windows
together hold the whole stream, so a row over a window holding part of the stream exhausted and pinned the seal at its
window's start ([#2969](https://github.com/whizbang-lib/whizbang/issues/2969)). Since migration 1173 a row is also
proven when, for every window it holds, the events this service holds inside it (stored, or carried and placed there)
fold to the origin's digest of that window. The given-up re-check and the refused redelivery of an archived stream both
reach the rule.

| Choice | Why | Verified |
|---|---|---|
| Every window is judged on its own. | Overlapping windows need no choice: every event the origin counts in any of them is held there. | {verified: ArchivedPartialWindowLedgerRowSqlTests.Recheck_ARowOverTwoWindowsHoldingPartOfTheStream_IsProvenWhenEachWindowsPlacedEventsFoldToItsDigestAsync} |
| A window whose origin digest is zero proves nothing. | A zero digest records no event (migration 974's rule). | {verified: ArchivedPartialWindowLedgerRowSqlTests.Recheck_AWindowWhoseOriginDigestIsZero_ProvesNothing_EvenWhereThisServiceHoldsNothingEitherAsync} |
| A window holding an event never placed here stays. | That is a genuine gap. | {verified: ArchivedPartialWindowLedgerRowSqlTests.Recheck_ARowWhoseWindowHoldsAnEventThisServiceNeverPlacedThere_StaysAsync} |

A windowed audit still records the row before the proof heals it; a windowed fold that counts placed carried events is
tracked in [#2978](https://github.com/whizbang-lib/whizbang/issues/2978).

## Scheduling, startup, and the repair policy ladder

### How the phases unfold from a cold start

A restarted service reconciles in **layers** — the local layer immediately, the cross-service
layer as soon as it knows its origins. The origins and their pending gaps are kept in the store
([the gap tracker survives a restart](#the-gap-tracker-survives-a-restart)), so a restarted service audits the origins
it already knew on its first cycle. Only a service that has never recorded a checkpoint (a new database, or a store
that keeps no tracker state) starts with an empty origin set and waits for its origins to checkpoint.

**A cycle that reached no origins re-arms the startup window instead of the steady interval.**
That matters because the interval defaults to a day. On a cold fleet start the audit can fire
before any peer has checkpointed — its origin set is still empty, so the cross-service half has
nobody to ask and audits nothing. Sleeping out the full interval before looking again would be
indistinguishable from never discovering the fleet at all, and it fails worst in exactly the
situation that most needs the audit: when peers are slow to start, their checkpoints are late,
and cross-service divergence is most likely. The retry keeps the same jitter, so a fleet whose
instances all reached nobody do not then all retry in unison.

The distinction is between *nobody to ask* and *nothing to ask about*. A deployment with no
cross-service transport configured is a configuration rather than a cold start, and retrying
sooner would never help — it keeps the steady interval. So does a cycle another instance already
claimed. Only a service that has cross-service infrastructure and reached none of its origins
retries early, and it logs that it is doing so.

```mermaid {caption="One reconcile cycle: checkpoints warm the origin tracker, the audit exchanges digest manifests, divergence drills down to an exact re-delivery" tests=["IntegrityCheckpointWorkerTests.RunCheckpointOnce_WithTransport_PublishesToOwnEventTopicsAsync","IntegrityAuditWorkerTests.KnownOrigins_GetDirectedManifestRequestsAsync","ControlPlaneSessionIntegrationTests.ControlPlanePublish_SessionRequiredSubscription_DeliversAsync"]}
sequenceDiagram
    autonumber
    participant O as Origin service
    participant B as Broker (origin's event topics)
    participant C as Consumer service

    Note over C: boot: runtime receptors register,<br/>workers start
    Note over C: AUDIT #1 (t+30s…jitter):<br/>LOCAL half — coverage gaps →<br/>capped reports + rebuilds.<br/>Origin set still empty →<br/>cross-service half skipped.
    loop every checkpoint interval (60s)
        O->>B: IntegrityCheckpoint (session = origin's checkpoint stream)
        B->>C: delivered on the topics C already subscribes to
        C->>C: track origin + verify fresh-window counts (Phase B)
    end
    Note over C: AUDIT #2 (next cycle):<br/>origin tracker is warm
    C->>O: RequestIntegrityManifest (directed, type-level)
    O->>C: IntegrityManifest — per-type digests (chunked, one session)
    C->>C: compare vs own received-lane digests
    alt type digests disagree
        C->>O: drill-down request (stream-level)
        O->>C: stream-level manifest
        C->>O: RequestRedeliveryCommand (exact missing window)
        O->>B: re-publish missing events (per-stream sessions)
        B->>C: conflict-skip idempotent landing → perspectives fold
    else all types agree
        Note over C: nothing lost — cycle complete
    end
```

```mermaid {caption="A consumer's first minutes after a deploy — local repair immediately, cross-service exchange once the origin tracker is warm" tests=["IntegrityAuditWorkerTests.FirstAuditDelay_OnStartupDefault_IsJitteredStartupWindowAsync","IntegrityCheckpointWorkerTests.RunCheckpointOnce_PublishesWindowWithOriginIdentityAsync"]}
timeline
    title One consumer's first minutes after deploy
    t+0s : boot — receptors registered, workers start
    t+30s…5m : AUDIT #1 (jittered) — local gaps repaired; origin set empty
    every 60s : checkpoints flow — origin tracker fills, fresh-window verify active
    t+~24h : AUDIT #2 (one AuditIntervalMinutes later — only the first cycle is jittered) — manifest exchange per known origin → divergence → repair
```

**Scheduling (as built): a plain background loop.** The deep audit and the local audit run from
the `IntegrityAuditWorker` — a `BackgroundService` whose first cycle waits a jittered startup
window and whose subsequent cycles `Task.Delay` for `AuditIntervalMinutes` (default 1440 —
daily). There is no work-pump-depth check and no grace deadline yet: dogfooding the temporal
engine — recurring `ScheduleDefinition`s with a **pre-fire hook** supplying idle-or-force
semantics (defer while busy, a configurable weekly **grace deadline** forcing the run
regardless) — remains design intent, not yet wired as of a64ba9a. Continuity checkpoints
are continuous (default interval 60s). Each audit cycle runs only on the instance holding the
maintainer duty and only once the housekeeping idle gate admits integrity work, forced through
after `Whizbang:Housekeeping:MaxDeferral` (see
[integrity work runs on the maintainer](#integrity-work-runs-on-the-maintainer)). Everything is
standard options-pattern configuration:

```csharp{title="StreamIntegrityOptions" description="The shipped self-healing defaults and their storm caps" category="Configuration" difficulty="INTERMEDIATE" tags=["Resilience","StreamIntegrity"] tests=["StreamIntegrityOptionsDefaultsTests.Defaults_SelfHealingOutOfTheBoxAsync","StreamIntegrityOptionsDefaultsTests.Defaults_StormCapsBoundEveryRepairRungAsync"]}
services.Configure<StreamIntegrityOptions>(o => {
  // Phase B — continuity checkpoints (fast drop detection)
  o.CheckpointsEnabled = true;               // ON by default
  o.CheckpointIntervalSeconds = 60;
  o.GapDetectionEnabled = true;

  // Phases A + L — the scheduled deep audit
  o.AuditEnabled = true;                     // ON by default
  o.AuditOnStartup = true;                   // first audit ~30s + jitter after boot
  o.StartupAuditMaxJitterSeconds = 300;      // de-synchronizes a fleet rollout
  o.AuditIntervalMinutes = 1440;             // daily
  o.AuditSettleWindowMinutes = 60;           // in-flight deliveries are not gaps
  o.FullSweepEveryNthAudit = 7;              // trust-but-verify digest sweep (weekly at daily cadence)

  // Repair posture + storm caps (always enforced)
  o.RepairMode = IntegrityRepairMode.AutoRepairCapped;  // ladder: ReportOnly is the opt-down/dry-run
  o.RepairTopic = null;                      // topic repair requests publish to AND bundles return on
                                             // (null = this service's own command inbox, else its first
                                             //  consumed destination; see Directed integrity traffic)
  o.MaxAutoRepairRequestsPerCheckpoint = 10;
  o.MaxAutoRepairRequestsPerAudit = 25;     // burst path (drain off): requests per manifest comparison; see "Repair caps" below
  o.MaxRepairDrainBacklog = 10_000;          // total bound on the paced repair drain's ledger
  o.MaxRepairDrainAdmissionsPerComparison = 500; // drain on: most new deficit buckets one comparison admits
  o.MaxAutoRebuildsPerAudit = 5;
  o.MaxCoverageGapReportsPerAudit = 100;     // both the query and the report loop are bounded
  o.MaxDrillDownTypesPerAudit = 10;
  o.MaxDigestsPerManifest = 500;
  o.MaxAuditWindowSequences = 500_000;      // the widest window one audit answer covers (five epochs)
  o.MaxAuditWindowsPerAudit = 5;             // capped windows one audit walks against one origin

  // Convergence bounding (the IntegrityRepairLedger's dials)
  o.DivergenceReportCooldownMinutes = 60;    // unchanged divergence re-reports once per hour, not per cycle
  o.RepairRequestBackoffSeconds = 300;       // per-bucket retry base; each attempt doubles the wait
  o.MaxRepairAttemptsPerBucket = 8;          // then the bucket is exhausted: no more asks (reports continue) until a local change or a grown deficit
  o.RepairAnswerTimeoutMinutes = 180;        // a requested bucket waits this long for its answer before it may be asked for again
  o.LedgerRecheckEnabled = true;             // idle re-check of stale ledger rows (see "Idle ledger re-check")
  o.LedgerRecheckIntervalSeconds = 60;
  o.LedgerRecheckRowsPerTick = 500;
  o.LedgerRecheckAfterMinutes = 120;         // twice the settle window
  o.LedgerRecheckAnswerWaitMinutes = 10;     // an answered row whose re-check answer was never compared is asked again

  // The maintainer's integrity delivery drain (see "Integrity work runs on the maintainer")
  o.IntegrityDeliveryIntervalSeconds = 15;   // how often the drain runs
  o.IntegrityDeliveryBatchSize = 50;         // deliveries leased per round trip
  o.MaxIntegrityDeliveriesPerPass = 500;     // bound on one admitted (or forced) pass
  o.IntegrityDeliveryLeaseSeconds = 300;     // covers a duty failover that briefly overlaps two drains
  o.MaxIntegrityDeliveryAttempts = 5;        // then the delivery is dropped with a warning
  o.IntegrityDeliveryRetryBackoffSeconds = 30;  // doubles per attempt, capped at one hour

  // Phase S: subscription growth, backfilled in paced windows (see "Paced backfill")
  o.BackfillOnSubscriptionGrowth = true;
  o.BackfillWindowSize = 1_000;              // events one window asks an owner for
  o.BackfillEventsPerMinute = 6_000;         // the pace, across every type
  o.BackfillMaxConcurrentWindows = 2;        // windows awaiting an answer at once
  o.BackfillMaxWindowAttempts = 3;           // unanswered requests of one window before the type stops
});
```

**Startup activity is configurable and on by default** — the boot-time reconciler work (consumption-
set diff, pending-backfill registration, digest-table presence checks) runs unless explicitly
disabled, mirroring the detect-by-default / act-by-opt-in convention — except that Phase S's *act*
defaults on too, because its action is additive and idempotent (delivering history a service has
declared it needs).

:::updated
**Startup audit (as built): the deep audit ALSO runs at startup by default.** The original
interval-first scheduling (first audit a full interval after boot, to avoid deploy-time audit
storms) predates A1c — with the type-level exchange an audit costs O(types) on the wire, so the
storm rationale no longer holds. `AuditOnStartup` (default true) fires the first audit after a
30-second floor plus a random splay of up to `StartupAuditMaxJitterSeconds` (default 300), so a
fleet deploy's audits de-synchronize; subsequent cycles follow `AuditIntervalMinutes`. The
consequence that motivated the change: historical divergence (a consumer that drifted BEFORE the
current boot — e.g. a read model missing events from an origin) now heals minutes after a deploy
instead of a day later. Opting out restores interval-first.
:::

**Repair is a ladder, not a reflex.** `ReportOnly` is the default release posture: typed integrity
events + metrics (a dedicated integrity health source is still planned; none is registered as of
a64ba9a), no writes, with `AutoRepairCapped` as the opt-in. The industry lesson (repair storms taking
down clusters that were merely *suspected* of divergence) is encoded twice: caps always on and every
repair loudly attributed, and the mutation itself behind an explicit opt-in.

:::updated
**Default history.** For a period the shipped default was `AutoRepairCapped`, on the reasoning that a
capped repair of a provably-missing delivery is additive and idempotent (the same event id folds
once), so the risk that made auto-repair dangerous elsewhere (destructive repair of *suspected*
divergence) would not apply to confirmed-gap, identity-preserving re-delivery. The warning below
records why that premise fails for a consumer that is merely behind, and the default returned to
`ReportOnly`. The caps (`MaxAutoRepairRequestsPerAudit` / `MaxAutoRepairRequestsPerCheckpoint` per
batch, `RepairRequestBackoffSeconds` / `MaxRepairAttemptsPerBucket` per bucket across occurrences)
still bound every rung of `AutoRepairCapped`; they are why the opt-in is safe to take, not a reason to
take it unasked. `ReportOnly` states exactly what auto-repair would have done, so it is also the dry
run.
:::

:::warning
**The confirmed-gap premise fails when a consumer is BEHIND.** The reasoning above rests on repair
acting only on a gap that is provably real. Confirmation is two-cycle: a deficit seen on one
checkpoint, still short when the origin's next checkpoint arrives. That window is the checkpoint
cadence — `CheckpointIntervalSeconds`, **60 seconds** by default.

A consumer running minutes or hours behind reports the same shortfall on BOTH checks and confirms a
gap while nothing has been lost. The events are not missing; they are queued. Repair then requests
redelivery, those events land at the back of the same backlog, they cannot arrive within the next
cadence either, the deficit re-confirms, and repair fires again. **Each cycle adds load, which
increases lag, which manufactures more false gaps.**

Neither protection above holds in this state:

- *"additive and idempotent — the same event id folds once"* assumes the redelivered event carries
  the original identity. A consumer whose receptors raise their own events in response mints NEW
  ids, so nothing folds and the volume compounds.
- *"every rung hard-capped"* used to bound a SINGLE checkpoint and nothing more. Checkpoints keep
  arriving on cadence, pendings are re-added from the current window as fast as they are drained, so
  every individual checkpoint was capped while the aggregate rate was unbounded. **Fixed:** the
  checkpoint rung now consults the repair ledger before requesting, the same guard the manifest rung
  has always used, so `RepairRequestBackoffSeconds` and `MaxRepairAttemptsPerBucket` bound how often
  the SAME bucket may be re-requested. The ledger is the memory that was missing. A per-batch cap
  bounds the storm's rate; only the per-bucket ledger bounds its size, and both are needed.

Measured in a real deployment: one consumer left on the default emitted roughly **thirty times**
the events its producer did, for a workload that had previously completed in minutes. Its five
peers, pinned to `ReportOnly`, were unaffected. Pinning that consumer to `ReportOnly` dropped its
event production by more than two orders of magnitude and drained its queue to empty.

### Repair caps {#repair-caps}

Repairs are capped per **manifest comparison**: one received manifest chunk. A window followed across
several pages, or several origins audited in one cycle, each get their own allowance. Which cap applies
depends on who sends the repairs.

| Mode | Who sends | What one comparison may add | What bounds the total |
| --- | --- | --- | --- |
| Paced repair drain on (`RepairDrainEnabled`, the default) | The drain worker, from the repair ledger, at `RepairDrainRatePerSecond` | **New** deficit buckets up to the drain's free room (the headroom under `MaxRepairDrainBacklog`), at most `MaxRepairDrainAdmissionsPerComparison` (default 500) | `MaxRepairDrainBacklog` (default 10,000 ledger rows) |
| Burst path (`RepairDrainEnabled = false`) | The comparison itself | `MaxAutoRepairRequestsPerAudit` (default 25) repair requests | The per-bucket backoff and attempt cap |

With the drain on, a ledger row **is** a queued repair: the drain claims rows, not requests. A
comparison therefore decides, for each deficit bucket in manifest order, whether it may have a row:

```mermaid {caption="Drain admission: which deficit buckets one comparison may add to the repair ledger" tests=["IntegrityManifestDrainAdmissionTests.DrainOn_TrackedDeficits_AreRefreshedWithoutSpendingTheCapAsync","IntegrityManifestDrainAdmissionTests.DrainOn_BacklogAtTheBound_AdmitsNoNewDeficit_ButRefreshesTrackedOnesAsync","IntegrityManifestDrainAdmissionTests.DrainOn_NewDeficitsPastThePerComparisonCap_AreNotAddedToTheLedgerAsync","IntegrityManifestDrainAdmissionTests.DrainOn_ThePerAuditRepairCap_DoesNotBoundAdmission_TheDrainsFreeRoomDoesAsync"]}
flowchart TD
  D[Deficit bucket] --> T{Already tracked<br/>by the ledger?}
  T -- yes --> R[Refresh the row<br/>does not count]
  T -- no --> B{Backlog below<br/>MaxRepairDrainBacklog?}
  B -- no --> DB[Defer: backlog_cap]
  B -- yes --> C{Fewer than MaxRepairDrainAdmissionsPerComparison<br/>new rows from this comparison?}
  C -- no --> DC[Defer: per_audit_cap]
  C -- yes --> A[Add the row<br/>the drain will dispatch it]
```

- **A tracked bucket never counts.** Re-admitting it adds nothing to the backlog, and counting it would
  let a few stuck buckets at the head of every manifest take the whole allowance forever.
- **Deferred is not dropped.** Nothing is written for a deferred bucket, so it stays divergent and a
  later audit re-detects it once the drain has made room. Each comparison that defers logs one warning
  with the counts and the current backlog, and `repairs_deferred` counts the buckets by origin and
  `reason` (`per_audit_cap`, which since #2931 means the admission ceiling and keeps its name, and
  `backlog_cap`). Deferred buckets still count in `divergences_detected`.
- **Only deficits are admitted this way.** An identity mismatch or a local surplus is never repaired, so
  it is recorded as before, and the drain never claims its row (see
  [which rows the drain claims](#drain-claims-deficits-only)).
- **The backlog is read once per comparison**, in the same round trip that says which buckets are
  already tracked, and counted only up to the bound so the read stays cheap on a large ledger. It
  counts exactly the rows the drain's claim can take: deficits on a per-stream lane, every origin,
  leaving out the bulk-backfill lane, mismatches, surpluses, rows of unknown kind and buckets marked as
  ones repair cannot change. "Already tracked" means the ledger holds the bucket as a deficit. Comparisons on
  several replicas can each add up to `MaxRepairDrainAdmissionsPerComparison` past the bound before they see
  each other's rows.
- **Without a backlog reading** (an engine that cannot provide one, or a read that failed, which is
  logged) the per-comparison ceiling alone applies and every bucket counts as new.

**Admission follows the drain's free room** ([#2931](https://github.com/whizbang-lib/whizbang/issues/2931)).
With the drain on, one comparison used to admit at most `MaxAutoRepairRequestsPerAudit` (25) new buckets
and defer the rest to a later audit, even when the drain was idle. Nothing records a deferred bucket between
audits, so a 2,300-bucket backfill took about 92 hourly audits to enter repair while the seal waited. A
comparison now admits new buckets while the drain has room, up to `MaxRepairDrainAdmissionsPerComparison`
(default 500, one full manifest chunk, so with the default options the free room is the only bound). The
drain's own pace (`RepairDrainRatePerSecond`) still bounds what the origin is asked for; the ceiling only
bounds what one comparison adds before replicas see each other's rows. `MaxAutoRepairRequestsPerAudit` keeps
bounding the requests a comparison sends itself on the burst path.
{verified: IntegrityManifestDrainAdmissionTests.DrainOn_ThePerAuditRepairCap_DoesNotBoundAdmission_TheDrainsFreeRoomDoesAsync, TwoServiceRepairAdmissionTests.WithAnIdleDrain_SixtyDivergentBuckets_AreAllRepairedWithinTwoAuditsAsync, TwoServiceRepairAdmissionRealShapeTests.OneAuditOfManyPages_AdmitsEveryDivergentBucketTheDrainHasRoomForAsync, StreamIntegrityOptionsValidatorTests.Defaults_TheDrainAdmissionCeiling_IsOneManifestChunkAsync}

**Upgrade:** a host that lowered `MaxAutoRepairRequestsPerAudit` to slow the drain's intake sets
`Whizbang:StreamIntegrity:MaxRepairDrainAdmissionsPerComparison` instead.

`MaxRepairDrainBacklog` and `MaxRepairDrainAdmissionsPerComparison` must each be at least 1; host start
fails otherwise, naming the key, because a bound of zero would admit nothing to repair while every
comparison logged a deferral.
{verified: StreamIntegrityOptionsValidatorTests.Validate_ADrainAdmissionCeilingBelowOne_FailsNamingTheKeyAsync} At the default drain rate of 5 rows
per second, 10,000 rows is a little over half an hour of dispatch. The admission rule applies only at
`AutoRepairCapped` with the drain on: at `ReportOnly` the drain sends nothing, and the burst path keeps
its own cap.

These caps bound what is **queued**. What the drain is **waiting for** has its own cap: the drain claims nothing while
`MaxOutstandingRepairAnswers` (default 500) requested buckets await their answer, because answers can land hours after
their requests. See [outstanding repair answers are capped](#outstanding-repair-answers-are-capped).

:::updated
**Before this was fixed ([#1792](https://github.com/whizbang-lib/whizbang/issues/1792)),** the cap was
consulted only on the burst path. With the drain on, a comparison wrote every deficit bucket of every
chunk into the ledger, so an operator who set the cap to 25 still had every divergent stream queued,
and the ledger grew with the number of divergent streams and accumulated across audits. A field
environment that had just upgraded across many migrations, with a large unstamped history, filled the
ledger faster than the drain could empty it.
:::

### Which rows the drain claims {#drain-claims-deficits-only}

A manifest comparison writes a ledger row for every divergence it reports, whatever its kind, because
the ledger is the operator's record of what is divergent. The drain claims only the rows a redelivery
can repair:

| Divergence | Recorded kind | Claimed by the drain | Counted in the drain backlog |
| --- | --- | --- | --- |
| Deficit: this store holds fewer events than the origin | deficit | Yes | Yes |
| Identity mismatch: equal counts, different folds | not a deficit | Never | No |
| Local surplus: more events than the origin | not a deficit | Never | No |
| Kind unknown (see below) | unknown | Never | No |
| Deficit a redelivery [could not change](#unhealable-buckets) | deficit | Never, until its local digest changes, its deficit grows, or it heals | No |
| Deficit whose request is out, awaiting its [answer](#repair-waits-for-its-answer) | deficit | Not until the answer lands or `RepairAnswerTimeoutMinutes` passes | Yes |
| Deficit a redelivery [answered](#repair-waits-for-its-answer), awaiting the next comparison | deficit | Not until a comparison sights it again (a type-lane row: after its backoff, [asked again](#an-unanswered-whole-type-ask-is-asked-again)) | No |
| Deficit past `MaxRepairAttemptsPerBucket` ([exhausted](#what-resets-the-repair-ladder)) | deficit | Never, until its local digest changes or its deficit grows | No |

The comparison states the kind when it reports the bucket, because the ledger row cannot work it out:
it holds each side's fold digest, which is a hash of the event set, not a count. The kind follows the
latest sighting, so a deficit that turns into a surplus leaves the drain, and returns to it if it
becomes a deficit again.

A row's kind is **unknown**, and the row is never claimed, in two cases:

- **Rows recorded before the kind was** (an upgrade from a version without it). No backfill is
  possible, for the reason above. The next comparison that sees the bucket records its kind; until
  then the bucket is reported but not redelivered. After an upgrade, the drain therefore resumes for
  existing deficits on the first audit that covers them, admitted under the [repair caps](#repair-caps).
- **A report that does not carry the kind moved the bucket's signature.** That is the per-bucket
  fallback the ledger takes when its batch call fails, and the only report a version older than this
  one sends during a rolling upgrade. An unchanged signature keeps the kind already recorded, because
  the kind is a property of the two event sets and the signature is their digest.

The claim and the backlog count read a partial index that holds only the claimable rows, in the
claim's order, so their cost does not grow with the number of mismatches and surpluses in the ledger.

:::updated
**Before this was fixed ([#1842](https://github.com/whizbang-lib/whizbang/issues/1842)),** the drain
claimed every per-stream ledger row past its backoff, whatever its kind. Identity mismatches and local
surpluses were re-requested from the origin at `RepairDrainRatePerSecond` on every backoff step, a
redelivery that could not change them, and they counted toward `MaxRepairDrainBacklog`, so a store
with many of them could fill the backlog and defer real deficits.
:::

### Idle ledger re-check {#idle-ledger-recheck}
{verified: LedgerRecheckWorkerTests.RecheckTick_AStaleRow_IsAskedForAgainAsAStreamLevelRecheck_NeverARepairAsync, LedgerRecheckWorkerTests.RecheckTick_ClaimsTheStalestRows_BoundedPerTick_OlderThanTheThresholdAsync, LedgerRecheckWorkerTests.RecheckTick_RowsThatShareAWindow_AreAskedInOneRequest_OthersInTheirOwnAsync, LedgerRecheckWorkerTests.RecheckTick_WhileTheServiceIsBusy_ClaimsAndSendsNothingAsync, LedgerRecheckWorkerTests.RecheckTick_ARowWithNoWindow_IsAskedForAWholeHistoryRecomputeAsync, LedgerRecheckWorkerTests.RecheckTick_DisabledOrAuditOff_DoesNothingAsync, LedgerRecheckWorkerTests.RecheckTick_WithNoOriginWhoseAddressIsKnown_ClaimsNothingAsync, LedgerRecheckWorkerTests.RecheckTick_NothingStale_SendsNothingAsync, LedgerRecheckWorkerTests.ExecuteAsync_ATickThatFails_IsLogged_AndTheNextTickRunsAsync, LedgerRecheckWorkerTests.TheWorker_IsRegisteredWithTheIntegrityWorkersAsync, StreamIntegrityOptionsValidatorTests.LedgerRecheck_DefaultsAreOn_EveryMinute_FiveHundredRows_TwoHoursAsync, StreamIntegrityOptionsValidatorTests.Validate_ALedgerRecheckBoundBelowOne_FailsNamingTheKeyAsync, LedgerRecheckWorkerTests.RecheckTick_ClaimsReArmRowsRepairGaveUpOn_OnTheConfiguredBackOffAsync, LedgerRecheckWorkerTests.RecheckTick_AnAskWhoseAnswerIsNeverCompared_IsAskedAgainOnceTheAnswerWaitHasPassedAsync, LedgerRecheckWorkerTests.RecheckTick_ByDefault_AsksAgainAfterTenMinutesAsync}

A ledger row clears only when a comparison sees its bucket again, and the routine audit compares a bucket at most once
a day. After an upgrade that changes the compare rule, rows written under the old rule otherwise wait for that daily
audit and can linger for days, and with automatic repair on the paced drain turns them into repair requests for
buckets that are not divergent at all. The idle ledger re-check compares those rows again as soon as the
service is quiet.

**Where and when.** `IntegrityLedgerRecheckWorker` ticks every `LedgerRecheckIntervalSeconds` (default 60) on the
instance holding the maintainer duty, and each tick asks the housekeeping idle gate first through `IntegrityAdmission`
(see [the idle gate](#integrity-idle-gate)), so a busy service spends nothing but that question. It does nothing when
`LedgerRecheckEnabled` or `AuditEnabled` is off, and nothing until a checkpoint has taught it an origin's request
address: like every integrity request, a re-check is directed or not sent.

**What one tick does.**

1. It claims up to `LedgerRecheckRowsPerTick` rows (default 500) (`wh_integrity_claim_ledger_recheck_rearming`,
   migration 881, re-created by migration 996; before it `wh_integrity_claim_ledger_recheck`, migration 348, re-created
   by migration 375 to claim [rows with no window](#recheck-rows-with-no-window) too, and by migration 404).
   [Answered rows come first](#answered-rows-are-rechecked-first): a row whose repair was answered and that has not
   been re-checked since, whatever its report's age, oldest answer first, and a row asked about since its answer whose
   [answer was never compared](#an-answer-never-compared-is-asked-again) once `LedgerRecheckAnswerWaitMinutes`
   (default 10) has passed since that ask. The rest of the bound is filled with rows
   whose last report is older than `LedgerRecheckAfterMinutes` (default 120), oldest report first. A claimed row that
   repair gave up on is healed by its stored digest or re-armed on a back-off by the claim itself:
   see [a repair given up on is asked again on a back-off](#a-repair-given-up-on-is-asked-again-on-a-back-off).
2. Rows of one origin, type and window are asked in one request, because one stream-level answer covers every tenant
   and stream of a type over a window: a directed, windowed, stream-level `RequestIntegrityManifest` over the row's
   window, marked `Recheck`, at background priority. A row with no window is asked over the whole history instead:
   an unwindowed request answered from the origin's recompute. A tick therefore sends at most that many requests,
   usually far fewer.
3. The origin answers as it answers any stream-level request and echoes the flag (`IntegrityManifest.Recheck`); a
   followed page of the answer is a re-check too.
4. The comparison removes the rows that now match or are undecided **exactly as the audit removes them**, and a
   bucket still divergent is reported again. A re-check answer **never leads to a repair request**, whatever the repair
   mode: it is a compare, and a repair it caused would be a second repair path beside the drain.

For the surplus rows it asks about, a request also names the events this store holds under that origin in those
buckets, so the origin can prove which of them were written here: see
[an origin proves what was written here](#an-origin-proves-what-was-written-here).

When no row is that old, the claim returns nothing and the tick sends nothing: the re-check has caught up.

#### Answered rows are re-checked first {#answered-rows-are-rechecked-first}

{verified: IntegrityAnsweredRecheckSqlTests.Claim_ARecentlyReportedRowWhoseRepairWasAnswered_IsClaimedBeforeOlderStaleRowsAsync, IntegrityAnsweredRecheckSqlTests.Claim_ARowReCheckedBeforeItsAnswer_IsClaimedAgainOnTheNextPassAsync, IntegrityAnsweredRecheckSqlTests.Claim_AnAnsweredRowReCheckedSinceItsAnswer_WaitsLikeAnyOtherRowAsync, IntegrityAnsweredRecheckSqlTests.Claim_AnsweredRows_ComeOldestAnswerFirst_AndOnlyForTheOriginsAskedAsync, IntegrityAnsweredRecheckSqlTests.Claim_TheAnsweredLane_UsesItsIndex_OnAWideLedgerAsync}

A repair answer stores the redelivered events and stamps the row answered (`answered_at`), but the bucket clears only
when it is compared again. Before migration 392 the re-check walked rows oldest report first, and only rows whose report
and last re-check were older than `LedgerRecheckAfterMinutes`. An answered row therefore waited behind every unrelated
stale row, or for its own threshold to pass, while its data had already healed, and `ledger_open_buckets` stayed in
state `answered` for hours after the repair landed (#2259).

The claim now reads an **answered lane** first: every per-stream row of an origin that can be asked, whose repair was
answered and that has not been re-checked since that answer (`rechecked_at IS NULL OR rechecked_at < answered_at`). It
is claimed whatever its report's age, oldest answer first. The rest of the bound is filled from the stale rows exactly
as before. Since migration 996 the lane also takes a row whose answer was asked about but never compared; see
[an answer never compared is asked again](#an-answer-never-compared-is-asked-again).

| Choice | Why |
| --- | --- |
| The answered lane ignores the report's age | An answer is new information about the bucket; the threshold exists to avoid repeating a comparison that has nothing new to see |
| A claimed answered row is stamped `rechecked_at = GREATEST(now, answered_at)` | An answer stamped by a clock ahead of this one cannot keep the row in the lane forever |
| Once asked about after its answer, a row waits for that ask's answer | The comparison removes it, moves its window, or reports it again (which clears `answered_at`); a row is asked again for the same answer only when that ask's answer was [never compared](#an-answer-never-compared-is-asked-again), after `LedgerRecheckAnswerWaitMinutes` |
| A partial index, `idx_integrity_ledger_answered`, covers the lane | The lane is read on every tick; the index lets it reach its rows without walking the origin's whole ledger. A row enters it when an answer stamps it and leaves when its answer is cleared or the row is removed. Migration 996 replaced 404's `idx_integrity_ledger_answered_unrechecked`, which held only the rows not asked about since their answer |

#### An answer never compared is asked again {#an-answer-never-compared-is-asked-again}
{verified: IntegrityAnsweredRecheckSqlTests.Claim_AnAnsweredRowReCheckedSinceItsAnswer_WaitsLikeAnyOtherRowAsync, IntegrityAnsweredRecheckSqlTests.Claim_AnAnsweredRowAskedSinceItsAnswer_WaitsTheAnswerWait_ThenIsAskedAgainWithNoComparisonInBetweenAsync, IntegrityAnsweredRecheckSqlTests.Claim_AnAnsweredRowWhoseReAskIsAnswered_IsHealed_AndNotClaimedAgainAsync, IntegrityAnsweredRecheckSqlTests.Claim_AnAnsweredRowAComparisonJudged_IsNotAskedAgainAfterTheAnswerWaitAsync, IntegrityAnsweredRecheckSqlTests.Claim_AnAnsweredRowOlderThanTheThreshold_IsLeftToTheStaleLaneAsync, IntegrityAnsweredRecheckSqlTests.Claim_WithoutAnAnswerWait_AsAnOlderReleaseCallsIt_AnAnsweredRowAskedSinceItsAnswer_IsNotAskedAgainAsync, IntegrityAnsweredRecheckSqlTests.Claim_TheAnsweredLane_UsesItsIndex_OnAWideLedgerAsync, LedgerRecheckWorkerTests.RecheckTick_AnAskWhoseAnswerIsNeverCompared_IsAskedAgainOnceTheAnswerWaitHasPassedAsync, LedgerRecheckWorkerTests.RecheckTick_ByDefault_AsksAgainAfterTenMinutesAsync, WorkCoordinatorDefaultsTests.IntegrityClaimLedgerRecheckAsync_WithAnAnswerWait_WithoutProviderSupport_ClaimsAsTheOlderOverloadDoesAsync, StreamIntegrityOptionsValidatorTests.Validate_ALedgerRecheckBoundBelowOne_FailsNamingTheKeyAsync}

The claim stamps `rechecked_at` when it **sends** the ask, and that takes the row out of the answered lane. A compared
answer always settles the row: it removes it, moves its window, or reports it again, which clears `answered_at`
(`wh_integrity_report_outcome`). But an answer can also never be compared:

- the consumer's compare gate declines it;
- the [pair guard](#the-pair-guard) refuses a mixed-version answer during a rolling deploy;
- the generation guard drops it;
- the origin stays silent;
- either service restarts between the ask and the answer.

Before [#2903](https://github.com/whizbang-lib/whizbang/issues/2903) nothing returned such a row to the lane. It waited
`LedgerRecheckAfterMinutes` (120) for the stale lane, every lost answer repeated the wait, and a row the repair had
already healed counted as an open deficit the whole time.

So a row that is still answered after an ask is one whose answer was never judged, and the answered lane takes it
again (migration 996) when:

1. its last ask (`rechecked_at`) is at or before now minus `LedgerRecheckAnswerWaitMinutes` (default 10), and
2. its answer (`answered_at`) is younger than `LedgerRecheckAfterMinutes`.

A re-asked row is stamped with the clock, so it waits the answer wait again before a third ask. A row whose answer is
older than the threshold is left to the stale lane, which re-checks it as it re-checks every row, and the stale lane
leaves out every row the answered lane takes, so the two lanes never claim the same row.

```mermaid{caption="An answered row is asked again after the answer wait while its answer has not been compared and is younger than the threshold." tests=["IntegrityAnsweredRecheckSqlTests.Claim_AnAnsweredRowAskedSinceItsAnswer_WaitsTheAnswerWait_ThenIsAskedAgainWithNoComparisonInBetweenAsync", "IntegrityAnsweredRecheckSqlTests.Claim_AnAnsweredRowAComparisonJudged_IsNotAskedAgainAfterTheAnswerWaitAsync", "IntegrityAnsweredRecheckSqlTests.Claim_AnAnsweredRowOlderThanTheThreshold_IsLeftToTheStaleLaneAsync"]}
flowchart TD
  A[Repair answer stores the events and stamps answered_at] --> B[Re-check claims the row and asks: rechecked_at = now]
  B --> C{Answer compared?}
  C -- yes --> D[Row removed, window moved, or reported again: answered_at cleared]
  C -- no --> E{Last ask older than LedgerRecheckAnswerWaitMinutes?}
  E -- not yet --> E
  E -- yes --> F{Answer younger than LedgerRecheckAfterMinutes?}
  F -- yes --> B
  F -- no --> G[Stale lane re-checks it with every other row]
```

**Rolling deploys.** The claim takes one more parameter, `p_answer_wait_before TIMESTAMPTZ DEFAULT NULL`, at the end of
its existing signature, so there is still one overload: a release that predates it calls the claim with its seven
arguments and claims exactly as before. `IWorkCoordinator` has a new overload of `IntegrityClaimLedgerRecheckAsync`
that takes the answer wait; a driver that does not implement it claims as its older overload does.

**Cost.** The lane reads the origin's answered rows through the partial index `idx_integrity_ledger_answered`
(origin, answer time), which replaces 404's `idx_integrity_ledger_answered_unrechecked`. A row leaves the index when its
answer is cleared or the row is removed, and leaves the lane when its answer grows older than the threshold. The index is built
inline, because the ledger holds one row per divergent bucket.

| Choice | Why |
| --- | --- |
| A short wait of its own, not the threshold | The threshold exists so a comparison is not repeated when nothing is new; an answer that was never compared is still new, so only the time an answer normally takes to arrive needs to pass |
| Ten minutes by default | Well above the time an ask is normally answered and compared, and a twelfth of the threshold, so a healed row stops counting as open within minutes of a lost answer instead of within hours |
| Only while the answer is younger than the threshold | After that the stale lane re-checks the row anyway, so a lost answer costs at most what any row costs |
| `answered_at` still set after an ask means "not judged" | Every judged answer clears it, deletes the row or moves its window, so no new column is needed to tell the cases apart |
| A defaulted trailing parameter, not a new function | One overload keeps an older release's call working during a rolling deploy, with no second claim to keep in step |

#### A re-check counts what the answer stored {#recheck-counts-what-the-answer-stored}

{verified: IntegrityManifestReceptorTests.ManifestReceptor_ARecheckAnswer_HealsABucketWhoseAnsweredEventIsInsideTheSettleWindowAsync, IntegrityManifestReceptorTests.ManifestReceptor_ARecheckAnswer_OverAWindowFromTheStart_FoldsWhatTheAnswerStoredFromTheStartAsync, IntegrityManifestReceptorTests.ManifestReceptor_ARecheckAnswer_KeepsTheRow_WhenEvenWhatTheAnswerStoredDoesNotMatchAsync, IntegrityManifestReceptorTests.ManifestReceptor_ARecheckAnswer_KeepsTheRow_WhenTheUnsettledFoldHasNoRowForTheBucketAsync, IntegrityManifestReceptorTests.ManifestReceptor_ARecheckAnswer_OnAnEngineThatCannotFoldTheChunk_KeepsTheRowAsync, IntegrityManifestReceptorTests.ManifestReceptor_AnOrdinaryAnswer_StillSettlesTheEventsAnAnswerStoredAsync}

A comparison folds only the events stored before the settle window (`AuditSettleWindowMinutes`, an hour by default),
judged by their **local arrival time**, so events still in flight from the origin are not read as missing. A repair
answer stores the missing events now, so that fold left out exactly the events the answer had just brought, and the
healed bucket kept reading short until the window passed.

A re-check answer now takes a second look at the buckets it still finds divergent: it folds them again over the same
range (the manifest's window, or the whole history) **with the window's events counted**, and closes each bucket whose
fold then equals its origin's digest. Only an equal fold closes a row. An event the origin has not settled yet makes
the fold differ, so the bucket stays as the settled fold read it, and an engine that cannot fold the chunk leaves every
bucket as it was. The audit's own comparisons keep the settle window unchanged; only a re-check answer takes the
second look.

**The claim.** Migration 348 adds `wh_integrity_ledger.rechecked_at`. A claim stamps it and nothing else: no repair
attempt is spent, no backoff moves and no pending answer is set, so a re-check cannot push a real deficit toward
exhaustion. A row is claimed again only once its stamp, like its last report, is older than the threshold, so a row a
re-check finds still divergent is reported again and waits the threshold before its next re-check instead of being
asked every tick. The one exception is an answered row whose ask was never compared, which is asked again after
`LedgerRecheckAnswerWaitMinutes` ([an answer never compared is asked again](#an-answer-never-compared-is-asked-again)). `last_touched` could not serve, because every report, drain claim and pending mark moves it. Rows
with a stamped window and rows with none are claimed alike, never the synthetic type lane (a type-level match
[heals that row](#a-matching-type-heals-its-type-lane) instead), and concurrent claimers skip each other's locked
rows. The stale lane needs no index: the ledger is bounded by `MaxRepairDrainBacklog` and the report caps, and the
claim runs at most once a tick on an idle service. The answered lane has its partial index (above).

#### Rows with no window {#recheck-rows-with-no-window}
{verified: LedgerRecheckWorkerTests.RecheckTick_ARowWithNoWindow_IsAskedForAWholeHistoryRecomputeAsync, IntegrityLedgerRecheckSqlTests.Claim_ARowWithNoWindow_IsClaimed_AndComesBackWithoutOneAsync, IntegrityLedgerRecheckSqlTests.Claim_SkipsRowsItCannotAsk_AndSpendsNothingAsync, IntegrityLedgerUnconfirmedHoldSqlTests.Hold_ALegacyRowWithNoWindow_WaitsForAComparisonBeforeTheDrainRepairsIt_OnceAsync}

A per-stream row with no window (`window_from` and `window_until` both null) was compared over the whole history: a
full-history answer, or a row written before windows were stamped. Many such rows were written by older releases under
compare rules since fixed, most of them while this service held nothing of the stream, and the consumer now holds
every event. Before [#2208](https://github.com/whizbang-lib/whizbang/issues/2208) the re-check claimed only windowed
rows, so these were never compared again, and the paced drain kept claiming them and asking origins to redeliver
events already held.

**The whole-history ask.** The re-check now claims such a row like any other (still bounded, oldest report first, never
the type lane) and returns it without bounds. The worker asks its origin for a full-history answer computed fresh: an
unwindowed, stream-level request from the origin's recompute, with no digest cap. It is deliberately not a window
opened from sequence 0, because the origin [caps a windowed answer](#audit-window-cap) at `MaxAuditWindowSequences`
and the slice it returned would prove only itself. The normal comparison then removes every stream the consumer holds
completely and reports again the ones it does not. A row the answer never mentions stays as it was, and is asked again
once its stamp is older than `LedgerRecheckAfterMinutes` (every 120 minutes by default) while the service is idle.

**The one-time hold.** Migration 375 runs `wh_integrity_hold_unconfirmed_rows` once per database (gated by the
`integrity_hold_unconfirmed_rows_version` setting): every per-stream deficit row with no window that the ledger holds
at the upgrade is marked answered (`answered_at`). The drain already skips an [answered](#repair-waits-for-its-answer)
row until a comparison sights its bucket again or a heal deletes it, which is exactly the confirmation these rows
lack. Rows already answered, [unhealable](#unhealable-buckets) or exhausted are left alone, since the drain does not
claim them either, and rows reported after the upgrade were compared under the current rule and are repaired as
before. The hold runs in the migration, not in maintenance, because maintenance is idle-gated and a busy service is
where needless repairs cost most.

**What it does to the gauges.** A held row counts on `repair_answered_buckets`, so that gauge
[jumps at the upgrade](#integrity-gauges) by the number of rows held, then falls as the re-check and the daily audit
reach each type. `unhealed_buckets` does not move at the upgrade; it falls as the comparisons clear the rows.

**Why reuse the answered mark rather than add a column.** "Answered, waiting for the next comparison" is precisely the
state these rows are in: their last comparison is not trusted, and only a fresh one should send them back to the drain.
The answered mark already has that meaning, is already skipped by the drain claim, is already
cleared by every report (`wh_integrity_try_begin_report`) and deleted by every heal, and is already counted on a gauge.
A new column would have needed its own claim condition, index change, clearing rule and gauge to say the same thing,
and every one of those is a place for the two marks to disagree. The cost is that the answered gauge mixes held rows
with rows a redelivery answered for a while after the upgrade, which is why the jump is documented here.

A row that is not a deficit (an identity mismatch or a local surplus) is not held, because the drain never claims it;
the re-check compares it like any other no-window row.

**Why each default.**

| Option | Default | Why |
| --- | --- | --- |
| `LedgerRecheckEnabled` | `true` | Stale rows are noise in the operator's record and, with automatic repair on, needless repair traffic; the re-check costs nothing on a busy service |
| `LedgerRecheckIntervalSeconds` | `60` | Each tick asks the idle gate first, so a short interval reacts to a quiet spell quickly at no cost while busy |
| `LedgerRecheckRowsPerTick` | `500` | Up to 30,000 rows an hour at the default interval, which clears an upgrade's worth of stale rows within a few idle hours without turning one tick into a burst of answers |
| `LedgerRecheckAfterMinutes` | `120` | Twice the default `AuditSettleWindowMinutes`: a row reported within the last two hours was compared recently and settled history has not moved under it since, so re-checking it would only repeat that answer |
| `LedgerRecheckAnswerWaitMinutes` | `10` | How long an answered row's re-check ask waits for its answer to be compared before the row is asked again; see [an answer never compared is asked again](#an-answer-never-compared-is-asked-again) |

Each is bound from `Whizbang:StreamIntegrity`, and a bound below 1 fails at host start naming the key: below one second
the loop spins, below one row nothing is re-checked, below one minute a row just reported is asked again, and an
answer wait below one minute asks an answered row again on every tick.

**Watching it.** `whizbang.stream_integrity.ledger_rows_rechecked` counts the rows claimed and asked again, and
`ledger_rows_recheck_cleared` the rows a re-check answer removed, both tagged by `origin`. After an upgrade both rise
together while the stale rows clear, then fall to near zero. Rechecked rising with cleared flat means the buckets are
still divergent under the current rule: the rows are real, and the drain and audit handle them as before.
{verified: IntegrityLedgerRecheckSqlTests.Claim_TakesTheStalestRowsFirst_BoundedAsync, IntegrityLedgerRecheckSqlTests.Claim_ARowItClaimed_IsNotClaimedAgainUntilTheThresholdPassesAsync, IntegrityLedgerRecheckSqlTests.Claim_SkipsRowsItCannotAsk_AndSpendsNothingAsync, IntegrityManifestReceptorTests.ManifestReceptor_ARecheckAnswer_RemovesTheRowWhoseBucketNowMatches_AndCountsItAsync, IntegrityManifestReceptorTests.ManifestReceptor_ARecheckAnswer_RemovesAnUndecidedRow_AndCountsItAsync, IntegrityManifestReceptorTests.ManifestReceptor_ARecheckAnswer_WithADeficit_NeverAsksForARepairAsync, IntegrityManifestReceptorTests.ManifestReceptor_AnOrdinaryAnswer_DoesNotCountAsARecheckAsync, IntegrityManifestReceptorTests.ManifestReceptor_ARecheckPage_FollowsItsCursorAsARecheckAsync, IntegrityManifestReceptorTests.RequestReceptor_EchoesTheRecheckFlag_OnItsAnswerAsync}

#### A bucket absent on both sides is healed {#a-bucket-absent-on-both-sides-is-healed}
{verified: IntegrityManifestReceptorTests.Recheck_ACompleteAnswer_HealsTheRowsWhoseBucketIsAbsentOnBothSides_AndCountsThemAsync, IntegrityManifestReceptorTests.Recheck_ACompleteAnswerWithNoDigests_HealsTheAbsentRows_AndComparesNothingAsync, IntegrityManifestReceptorTests.Recheck_AnUnwindowedCompleteAnswer_HealsTheRowsWithNoWindowAsync, IntegrityManifestReceptorTests.Recheck_AnswerThatIsNotComplete_HealsNothingAsync, IntegrityManifestReceptorTests.Recheck_AnAnswerThatDoesNotNameItsTypes_HealsNothingAsync, IntegrityManifestReceptorTests.Recheck_AnOrdinaryAnswer_HealsNothingByAbsenceAsync, IntegrityManifestReceptorTests.Recheck_TypesThisServiceDoesNotCompare_AreLeftOutOfTheHealAsync, IntegrityHealPathsSqlTests.HealBucketsAbsentOnBothSides_ForgetsOnlyTheCoveredRowsNeitherSideHoldsAsync}

A comparison only walks the buckets the origin's answer names. A ledger row whose bucket exists on neither side was
therefore never healed by a re-check: the origin named no digest for it and this service held none, so nothing ever
read it as matched. The usual cause is a stream whose every event is ephemeral, which no digest counts on either side.
Such a row kept `unhealed_buckets` up and, as a gap repair could not close, pinned the origin's seal
([#2702](https://github.com/whizbang-lib/whizbang/issues/2702)).

**What heals.** A re-check answer that is **complete** (stream level, one chunk, no paging cursor, and naming the
types it was asked for in `RequestedEventTypes`) is also read for what it leaves out. Of the asked types this service
compares (it keeps them and the origin is authoritative for them), every per-stream row the answer covered whose stream
the answer did not name, and of which this service holds no digest, is removed
(`IWorkCoordinator.IntegrityHealBucketsAbsentOnBothSidesAsync`, `wh_integrity_heal_absent_buckets`, migration 798).
A windowed answer covers a row whose window lies inside the answer's window; an answer over the whole history covers a
row with no window. A row wider than one answer is walked slice by slice
([a re-check walks a wide window](#a-recheck-walks-a-wide-window)). Each removal counts on `ledger_rows_recheck_cleared` and `bucket_heal_seconds`, and an answer with no
digest at all heals and compares nothing else.

**What heals nothing.** A page of a longer answer or one chunk of several (the stream may be on another), an ordinary
audit answer, an answer from an origin that does not echo the asked types, a row whose window reaches past the answer's
watermark, a stream the answer named (the comparison judges it), and a stream this service holds any digest of (that is
a surplus, not an absence).

**Why absence is proof here.** A complete answer lists every stream of the asked types that holds a settled event in the
window, so a stream it leaves out holds none at the origin. A gap the ledger recorded for it can only be a gap in events
that no longer count on either side, and nothing a repair could ship would change that.

#### A re-check walks a wide window {#a-recheck-walks-a-wide-window}
{verified: IntegrityRecheckWindowSqlTests.ADeficitHealedPastTheFirstSlice_IsWalkedToItsEnd_AndClosesAsync, IntegrityRecheckWindowSqlTests.ASliceProvesOnlyTheRowsItCovers_AndLeavesTheRestAsync, IntegrityRecheckWindowSqlTests.AStreamOutsideThePagesBounds_IsNotJudgedAsync, IntegrityRecheckWindowSqlTests.WithoutPageBounds_NoUnnamedRowIsJudgedAsync, IntegrityRecheckWindowSqlTests.WithOnlySomeStreamsAsked_OnlyTheirRowsAreJudgedBySilenceAsync, IntegrityRecheckWindowSqlTests.TheByStreamWindowFold_EqualsThePagedFoldForTheAskedStreams_AndNamesNoOtherAsync, IntegrityManifestReceptorTests.Recheck_ASliceOfAWideRow_ProvesTheSlice_InsteadOfHealingTheRowAsync, IntegrityManifestReceptorTests.Recheck_ARowProvenOverItsWholeWindow_IsCountedAsClearedAsync, IntegrityManifestReceptorTests.Recheck_AnEmptyPageWithItsBounds_ProvesTheStreamsItDidNotName_AndFollowsItsCursorAsync, IntegrityManifestReceptorTests.Recheck_OneChunkOfSeveral_ProvesOnlyItsMatchedBucketsAsync, IntegrityManifestReceptorTests.RequestReceptor_AWindowedStreamPage_StatesTheStreamItStartsAfterAsync, IntegrityManifestReceptorTests.RequestReceptor_ARecheckNamingItsStreams_IsAnsweredForThoseStreamsAlone_InOnePageAsync, IntegrityManifestReceptorTests.RequestReceptor_ARecheckNamingItsStreams_OnAnEngineThatCannotFoldByStream_IsAnsweredPagedAsync, IntegrityManifestReceptorTests.Recheck_AnAnswerForNamedStreams_JudgesOnlyThoseStreamsByItsSilenceAsync}

The idle re-check asks over a row's recorded window, and the origin answers at most
[`MaxAuditWindowSequences`](#audit-window-cap) positions of it, from the window's start. A row recorded over a wider
window was therefore asked for its first slice on every re-check and never further, so a deficit whose repair landed
past that slice stayed open for good. A matched bucket in such a slice also closed the row outright, though the slice
said nothing of the rest of its window ([#2815](https://github.com/whizbang-lib/whizbang/issues/2815)).

A re-check answer now proves only the slice it covered (`wh_integrity_prove_recheck_window`, migration 907). Of the
origin's per-stream rows whose window starts inside the slice, a row is proven when its bucket matched there, or, on a
page that states its stream bounds, when its stream lies inside the page, the page did not name it, and the row is a
deficit or this service holds nothing of the stream. A proven row whose window ends inside the slice is healed. One
whose window reaches past the slice has its window start moved to the slice's end, so the next re-check asks for what
is left of it. A wide row is walked to its end, one slice per re-check.

```mermaid{caption="A row recorded over a window wider than one answer is walked slice by slice: each re-check proves its slice and moves the row's start, and the row closes on the slice that holds its end." tests=["IntegrityRecheckWindowSqlTests.ADeficitHealedPastTheFirstSlice_IsWalkedToItsEnd_AndClosesAsync", "IntegrityRecheckWindowSqlTests.ASliceProvesOnlyTheRowsItCovers_AndLeavesTheRestAsync"]}
sequenceDiagram
  participant C as Consumer (re-check)
  participant L as Ledger row [0, W)
  participant O as Origin
  C->>O: re-check over [0, W)
  O-->>C: slice [0, cap): the row's stream matches
  C->>L: proven, but W lies past the slice: start moves to cap
  C->>O: re-check over [cap, W)
  O-->>C: slice [cap, 2 cap): the repaired event is here, it matches
  C->>L: start moves to 2 cap
  C->>O: re-check over [2 cap, W)
  O-->>C: slice [2 cap, W): matches, and W lies inside it
  C->>L: healed, counted on ledger_rows_recheck_cleared
```

- **A page states where it starts.** A stream-level page states the stream it starts after
  (`IntegrityManifest.PageAfterStreamId`, the empty id on a window's first page). With its resume cursor that bounds the
  streams the page's silence covers, so a stream outside the page is never judged by it.
- **A re-check names its rows' streams.** A windowed stream-level re-check names the streams of the rows it re-checks
  (`RequestIntegrityManifest.StreamIds`). The origin answers exactly those streams, in one page, from a by-stream window
  fold (`wh_compute_stream_digests_window_streams`, migration 924) whose digests equal the paged fold's for the same
  streams, and echoes them (`IntegrityManifest.RequestedStreamIds`). The slice then judges silence only for those
  streams. So every open row is compared however many streams its type has in the window, where a paged answer stopped
  after `MaxManifestPagesPerAudit` pages. An origin that predates the field answers paged, as before.
- **What heals nothing.** An answer without its page bounds proves only its matched buckets; one chunk of several proves
  only its own; a slice with nothing matched and no bounds proves nothing.
- **After the upgrade.** Open rows heal on their own as the re-check walks them; nothing is repaired or rewritten. A row
  whose start was moved keeps the shorter window if the migration is rolled back, and a later comparison re-stamps it.

#### A row covers every window it diverged in {#a-row-covers-every-window-it-diverged-in}
{verified: IntegrityLedgerWindowUnionSqlTests.Stamp_ABucketThatDivergesInTwoWindows_KeepsOneWindowCoveringBothAsync, IntegrityLedgerWindowUnionSqlTests.RecordBundleAnswer_ARedeliveryOfOneWindowsStoredSlice_DoesNotMarkABucketThatDivergedInTwoAsync, IntegrityLedgerWindowUnionSqlTests.ProveRecheckWindow_ASliceCoveringOneWindow_KeepsARowThatDivergedInTwoAsync, IntegrityLedgerWindowUnionSqlTests.ProveRecheckWindow_AWindowWidenedWhileTheProofWaitsOnTheRow_KeepsTheRowAsync, IntegrityLedgerWindowUnionSqlTests.RecordBundleAnswer_TheNamedMissingEventOfOneComparison_DoesNotMarkARowWhoseWindowJoinsTwoAsync, IntegrityLedgerWindowUnionSqlTests.RecordBundleAnswer_TheNamedMissingEventOfARowWithOneComparisonsWindow_StillMarksItAsync, IntegrityLedgerWindowUnionSqlTests.RecordMissingEvents_ARowWhoseWindowJoinsTwoComparisons_KeepsNoNamedEventAsync, IntegrityLedgerWindowUnionSqlTests.Stamp_AWindowThatJoinsTheRowsWindow_ClearsTheNamedEvent_AndAWindowThatContainsItKeepsItsDigestAsync, IntegrityLedgerWindowUnionSqlTests.ForgetUndecided_RemovesOnlyARowRecordedInsideTheWindow_AndCountsItAsync, IntegrityLedgerWindowUnionSqlTests.ClaimLedgerRecheck_AnArchivedRowWhoseWindowJoinsTwo_IsNotHealedByTheLatestWindowsDigestAsync, IntegrityLedgerWindowUnionSqlTests.RecordBundleAnswer_AnArchivedRefusal_DoesNotHealARowWhoseWindowJoinsTwoAsync, IntegrityLedgerWindowUnionSqlTests.Stamp_TheDeficitOfARowShortInTwoWindows_CountsBoth_AndAProvenWindowDropsItsShareAsync, IntegrityLedgerWindowUnionSqlTests.Stamp_ARowAWholeHistoryComparisonRecorded_KeepsItsWholeHistory_AndAFreshRowTakesTheWindowAsync, IntegrityManifestReceptorTests.ManifestReceptor_AnAuditWindowInWhichABucketMatches_ProvesThatWindow_InsteadOfHealingTheRowAsync, IntegrityManifestReceptorTests.ManifestReceptor_AnUndecidedBucketInAWindow_IsForgottenByTheStore_OnlyWithinTheWindowAsync, IntegrityManifestReceptorTests.ManifestReceptor_DrainMode_StampsEachDeficitWithTheOriginsDigestOfTheWindowAsync, EFCoreWorkCoordinatorIntegrityLedgerDegradationTests.IntegrityForgetUndecidedWithinWindow_WithTheLedgerUnavailable_ReturnsNullAsync}

The integrity ledger keeps one row per bucket: an origin, a tenant, an event type and a stream. A windowed audit
compares the origin's history one window at a time, so the same bucket can be short in several windows. The row's
window is the union of every window it was found short in, not the last one (#2861, migrations 973 and 978):

| Audit window | Bucket compared | Row's window after the stamp |
|---|---|---|
| [375,000, 625,000) | short | [375,000, 625,000) |
| [625,000, 875,000) | matches | [375,000, 625,000) (unchanged; the match proves only this window) |
| [875,000, 1,125,000) | short | [375,000, 1,125,000) |

Every decision that ends a row's repair is held to that whole window:

- **The mark.** An answer that brings nothing new marks the bucket as one repair cannot change only when the answer
  covered the row's whole window. An answer for one window's slice leaves the row repairable.
- **The heal.** A re-check, or an audit window in which the bucket matches, proves only the slice it compared. A row
  whose whole window lies inside the slice is healed; a row whose window starts inside it has its window start moved to
  the slice's end, so the next re-check asks for the rest; a row whose window starts before the slice is not touched.
  The row is judged as it stands when the heal reaches it, so a comparison that widened it meanwhile keeps its gap.
- **The named missing event.** When a comparison finds a bucket short by exactly one event it
  [names the event](#one-missing-event-is-named), and the repair asks for that event alone. That name describes one
  comparison's window, so a row whose window joins several comparisons keeps none, and the repair asks for the window.
- **The undecided window.** A window that cannot decide a bucket (events held without their origin position fill the
  count but not the fold) forgets the bucket's row only when the row's whole window lies inside it.
- **The archived stream.** A stream archived here keeps its digest but not its events, so its row is
  [healed by the stored whole-stream digest](#an-archived-stream-is-healed-by-its-stored-digest) only when that digest
  equals the digest of the row's whole window (or, for a row with no window, the digest it recorded). A row whose window
  joins several comparisons is proven when that digest equals the XOR of the origin's digests of its windows, each
  distinct set of events counted once (migrations 1030 and 1034,
  [#2926](https://github.com/whizbang-lib/whizbang/issues/2926)).
- **The deficit.** The row keeps each comparison window it joins with that window's deficit; `deficit_events` is their
  sum, and a re-check that proves a window drops its share. A stamped window replaces a window it overlaps when both
  carry the same origin digest and the same stated local digest (migration 1030): the same events seen through a
  shifted window are one divergence, so a five-event stream short in `[0, 500000)` and again in `[16, 500016)` counts
  its deficit once, not twice. Overlapping windows whose digests differ are different evidence and both are kept.
  {verified: ArchivedMultiWindowLedgerRowSqlTests.Stamp_OverlappingWindowsOfAFiveEventStream_CountTheDeficitOnceAsync, ArchivedMultiWindowLedgerRowRealShapeSqlTests.Stamp_BothShiftedWindowsOverTheRealRow_CountTheDeficitOnce_AndTheRowHealsAsync}
- **A whole-history row.** A row a whole-history comparison recorded keeps no window when a later windowed comparison
  stamps it: its gap may lie anywhere. A row the stamping comparison itself recorded (its first sighting is that
  comparison's report) takes the window.

**Why one row with a widening window rather than one row per window.** The row is found and locked by the bucket in
every ledger operation, and a release still running during a rolling deploy writes by it. A window that only widens
keeps the key, so every release lands on the same rows under the corrected rule.

If the undecided-window forget cannot run (the ledger is unavailable), a Warning names the origin and the comparison
forgets its undecided keys as before; the next audit decides them again.

#### Each window keeps its own state {#each-window-keeps-its-own-state}
{verified: IntegrityLedgerWindowUnionSqlTests.Report_AlternatingWindowsOfABucketShortInTwo_NeitherResetTheLadderNorReportAgain_AndAWindowsOwnChangeDoesAsync, IntegrityLedgerWindowUnionSqlTests.RecordBundleAnswer_AnAnswerCoveringOneWindow_MarksThatWindow_AndTheRowWhenTheOtherIsProvenAsync, IntegrityLedgerWindowUnionSqlTests.RecordBundleAnswer_OneWindowHealsWhileTheOtherIsMarked_InOneAnswerAsync, IntegrityLedgerWindowUnionSqlTests.ClaimLedgerRecheck_ReArmingAGivenUpRow_ClearsEveryWindowsMarkAsync, IntegrityLedgerWindowUnionSqlTests.Correction_ReArmsWindowedRowsMarkedUnhealable_AndClearsWindowedNamedEvents_OnceAsync}

Each window a row joins keeps the digests its comparison reported (the origin's and this service's) and its own
given-up mark (migrations 979 and 980):

- **The report.** A report whose digests are the state the row holds for one of its windows is that window unchanged:
  it neither [resets the repair ladder](#what-resets-the-repair-ladder) nor reports the bucket again inside the
  cooldown. Only a window whose own local digest moved, or a window the row did not hold, is a fresh incident.
  Comparisons of two windows taking turns used to reset the ladder on every audit, so such a bucket was never given up
  on.
- **The heal.** Before an answer that brought nothing marks the row, each window of a bucket the answer carried whole is
  folded over itself; a window whose fold equals its origin digest had closed and leaves the row.
- **The mark.** An answer gives up on the windows it covered. The row is given up on, and holds the seal, only when
  every window it holds is given up on. The repair attempts and the exhausted mark stay the row's, since the drain asks
  for the row's whole window.
- **The re-arm.** A row [asked again after its back-off](#a-repair-given-up-on-is-asked-again-on-a-back-off) clears
  every window's mark.

**After an upgrade.** Rows an earlier release marked unhealable on one window's evidence are asked again, once (migration
975), and rows it removed while a gap was open are found again by the next audit (the seal never advanced past a window
that did not compare clean).

### A matching type heals its type lane {#a-matching-type-heals-its-type-lane}
{verified: IntegrityManifestReceptorTests.TypeLevel_AFullHistoryMatch_HealsTheTypeLaneRow_AndRecordsTheHealAsync, IntegrityManifestReceptorTests.TypeLevel_AWindowAtTheSeal_ThatReachedTheSettledHead_HealsTheTypeLaneRowAsync, IntegrityManifestReceptorTests.TypeLevel_AMatchingWindowAboveTheSeal_LeavesTheTypeLaneRowAsync, IntegrityManifestReceptorTests.TypeLevel_AMatchingWindowTheOriginCapped_LeavesTheTypeLaneRowAsync, IntegrityManifestReceptorTests.TypeLevel_AnUndecidedType_LeavesTheTypeLaneRowAsync, IntegrityManifestReceptorTests.TypeLevel_OneTypeMatchesAndAnotherDiverges_HealsOnlyTheMatchingTypesLaneAsync, IntegrityManifestReceptorTests.TypeLevel_AnUnstampedWindowStartWithNoMetrics_StillHealsTheTypeLaneRowAsync, IntegrityManifestReceptorTests.TypeLevel_AFullHistoryMatch_ForgetsEveryStreamRowOfTheType_AndRecordsEachHealAsync, IntegrityManifestReceptorTests.TypeLevel_AWindowAtTheSeal_ThatReachedTheSettledHead_ForgetsTheTypesStreamRowsAsync, IntegrityManifestReceptorTests.TypeLevel_AStreamGenuinelyMissing_KeepsEveryStreamRowOfTheTypeAsync, IntegrityManifestReceptorTests.TypeLevel_AMatchingWindowAboveTheSeal_KeepsTheTypesStreamRowsAsync, IntegrityManifestReceptorTests.TypeLevel_AMatchingWindowTheOriginCapped_KeepsTheTypesStreamRowsAsync, IntegrityManifestReceptorTests.TypeLevel_AnUndecidedType_KeepsTheTypesStreamRowsAsync, IntegrityManifestReceptorTests.TypeLevel_OneTypeMatchesAndAnotherDiverges_ForgetsOnlyTheMatchingTypesStreamRowsAsync}

A bulk backfill or a checkpoint gap records its deficit for a whole (tenant, type) on the **type lane**: the ledger row
whose stream id is the empty uuid. Before [#2207](https://github.com/whizbang-lib/whizbang/issues/2207) that row was
deleted only by a later checkpoint window heal for the same type. The type-level comparison moved on after a match
without touching it, and the [idle re-check](#idle-ledger-recheck) skipped the type lane, so a type with no new traffic
kept its row, often written under an older compare rule, in `unhealed_buckets` for good.

**What heals.** When the type-level comparison finds a (tenant, type) whose roll-up matches, it deletes that type's
type-lane row and records the heal's age on `bucket_heal_seconds`, like every other heal. It does so only when the
whole history of the type was counted on both sides:

- a **full-history answer** (no window, as the daily sweep asks), or
- a **window that starts at or below this service's seal** for the origin (everything beneath the seal was already
  verified) **and was not capped** (`IntegrityManifest.WindowCapped` is false, so the answer reached the origin's
  settled head).

A window with no recorded start counts as starting at 0, and the heal is recorded whether or not the metrics are
registered.

**What heals nothing.**

| Case | Why it is not proof |
| --- | --- |
| A matching window that starts above the seal | It proves only its own slice; the recorded deficit may lie below it, in history no comparison has verified |
| A matching window the origin [capped](#audit-window-cap) | It stopped short of the settled head; the deficit may lie past where it stopped |
| An undecided type ([events held without the origin's sequence](#events-held-without-an-origin-sequence) fill the count but not the fold) | The verdict is not a match, so nothing is proven |
| A diverging type | Its type-lane row is the true record; a matching neighbor in the same answer heals only its own lane |

**Why only whole-history counts heal a type lane.** A type-lane row carries no stream and often no window that bounds
where its deficit sits: a backfill or a gap request asks for the whole type. Deleting it on a narrower match would turn
"this slice agrees" into "the type agrees", the exact mistake a reconciliation ledger exists to avoid, and the row would
vanish while events were still missing below or beyond the window. A count over the whole history on both sides is the
only answer that covers wherever the deficit might be. A genuinely missing stream tail makes the type roll-up mismatch,
so the type lane never heals while events are actually missing.

#### A proven type forgets its per-stream rows too {#a-proven-type-forgets-its-per-stream-rows}
{verified: IntegrityTypeHealSqlTests.MarkTypesHealed_ForgetsTheTypeLaneAndEveryStreamRow_OfTheProvenTypesOnly_WithTheirAgesAsync, IntegrityTypeHealSqlTests.MarkTypesHealed_NothingTracked_IsAnEmptyAnswerAsync, IntegrityTypeHealSqlTests.MarkTypesHealed_UnreachableStore_AnswersUnsupportedAsync, CoordinatorIntegrityRepairLedgerTypeHealTests.MarkTypesHealed_WhenTheStoreSupportsIt_ForgetsEveryRowOfTheTypesInOneCallAsync, CoordinatorIntegrityRepairLedgerTypeHealTests.MarkTypesHealed_WhenTheStoreCannot_ForgetsTheTypeLanesThroughTheBatchHealAsync, CoordinatorIntegrityRepairLedgerTypeHealTests.MarkTypesHealed_WhenTheCallFails_ForgetsTheTypeLanesThroughTheBatchHealAsync, CoordinatorIntegrityRepairLedgerTypeHealTests.MarkTypesHealed_WhenCanceled_PropagatesAsync, CoordinatorIntegrityRepairLedgerTypeHealTests.MarkTypesHealed_WithNoCoordinator_ForgetsTheTypeLanesTheBatchWayAsync, CoordinatorIntegrityRepairLedgerTypeHealTests.MarkTypesHealed_WithNoKeys_AsksNothingAsync, IntegrityRepairLedgerTypeHealTests.MarkTypesHealed_ForgetsTheTypeLaneAndEveryStreamOfTheType_AndKeepsTheRestAsync, IntegrityRepairLedgerTypeHealTests.MarkTypesHealed_ByDefault_ForgetsTheTypeLanesOnlyAsync}

The same proof covers every stream of the type: equal roll-ups over the whole history mean no stream of the type is
missing anything. So since [#2224](https://github.com/whizbang-lib/whizbang/issues/2224) the heal also deletes every
per-stream ledger row of that (origin, tenant, type), not only the type lane, and records each deleted row's age on
`bucket_heal_seconds`. Such rows are phantoms: written under an older compare rule, or by a comparison whose deficit
healed without the stream being compared again. They kept `unhealed_buckets` up and, where they were deficits, kept the
paced drain asking origins for events this service already held.

- **One round trip.** `wh_integrity_mark_types_healed` (migration 384) deletes every row of the given (tenant, type)
  pairs of one origin, reading the ledger through its primary key prefix, and returns each row's age, clamped at zero
  for clock skew, as the batch heal does. The ledger entry point is `IIntegrityRepairLedger.MarkTypesHealedWithAgesAsync`.
- **The in-memory ledger behaves the same way.** It removes every entry of the proven types, whatever its stream.
- **A store that cannot do it clears only the type row.** If the store does not support the call, cannot be reached or
  fails, the durable ledger falls back to the batch heal of the type lanes alone (`MarkHealedBatchWithAgesAsync`), so
  the type lane still clears as before and the per-stream rows wait for the next proven match. A cancellation is
  passed on, not treated as a failure.

**Nothing is removed while data is missing.** The caller decides the proof and the function deletes what it is given;
only types that met the whole-history conditions above are passed. A stream genuinely missing at this service makes
the type roll-up disagree, so the type never reaches the heal and every per-stream row of it is kept for the
drill-down and the drain to repair.

**Why the per-stream rows go with the type lane.** The proof is about the type over its whole history, which contains
every one of its streams, so keeping a per-stream row after it keeps a claim the comparison just disproved. A type that
agrees is never drilled into, so without this its rows would wait for the [idle re-check](#idle-ledger-recheck), which
reaches them a bounded batch at a time, while the drain keeps asking for those that record a deficit.

### A proven surface heals every type lane {#a-proven-surface-heals-every-type-lane}
{verified: IntegrityManifestReceptorTests.TypeLevel_AFullMatchFromTheSeal_HealsEveryTypeLaneThroughItsWatermark_AndRecordsTheHealsAsync, IntegrityManifestReceptorTests.TypeLevel_AFullMatchTheOriginCapped_HealsNoTypeLaneAsync, IntegrityManifestReceptorTests.TypeLevel_AFullMatchAboveTheSeal_HealsNoTypeLaneAsync, IntegrityManifestReceptorTests.TypeLevel_AFullMatchInSeveralChunks_HealsNoTypeLaneAsync, IntegrityManifestReceptorTests.TypeLevel_AMismatchFromTheSeal_HealsNoTypeLaneAsync, IntegrityManifestReceptorTests.TypeLevel_NothingSettledAboveAWindowFromTheSeal_HealsEveryTypeLaneThroughItsStartAsync, IntegrityManifestReceptorTests.TypeLevel_NothingSettledAboveAWindowAboveTheSeal_HealsNoTypeLaneAsync, IntegrityManifestReceptorTests.TypeLevel_AProvenSurfaceWithNoMetricsRegistered_StillHealsAsync, IntegrityHealPathsSqlTests.HealTypeLanesThrough_ForgetsTheOriginsTypeLanesTheProofCovers_AndNothingElseAsync}

[A matching type](#a-matching-type-heals-its-type-lane) heals only the types its answer names. A type whose whole
history sits below the seal has nothing in the window above it, so it is in no windowed answer, and the
[idle re-check](#idle-ledger-recheck) claimed no type lane before
[#2723](https://github.com/whizbang-lib/whizbang/issues/2723): such a type's type-lane row had no heal path at all,
whether open, [unhealable](#unhealable-buckets) or out of attempts
([#2699](https://github.com/whizbang-lib/whizbang/issues/2699)). The re-check now claims a type lane repair
[gave up on](#a-type-lane-repair-gave-up-on-is-rechecked-over-the-whole-history); an open one still heals here.

**What heals.** The type-level audit asks for the whole consumed surface. When its answer proves that surface through a
watermark, every type-lane row of the origin whose window ends at or below the watermark, or that has no window, is
removed and each heal recorded on `bucket_heal_seconds`
(`IWorkCoordinator.IntegrityHealTypeLanesThroughAsync`, `wh_integrity_heal_type_lanes_through`, migration 798). The
answer proves the surface when:

- it is a window that **starts at or below the seal**, **was not capped**, came in **one chunk** with no paging cursor,
  and **every bucket matched** (the same conditions that advance the seal, plus reaching the settled head): proven
  through its watermark; or
- the origin had **nothing settled above** a window that starts at or below the seal: everything it settled lies
  below the window's start, which the seal certifies, so the surface is proven through that start.

**What heals nothing.** A window above the seal, a capped window, one chunk of several, a mismatch, an undecided type,
and a type-lane row whose window reaches past the watermark (its gap may lie in history the proof did not see). A
per-stream row is not touched here; the [seal advance](#a-seal-advance-heals-the-stream-rows-below-it) heals those.

**Why this design.** The audit already makes the proof on its own schedule, so healing from it costs one statement per
proving answer and asks the origin for nothing. The alternative, letting the idle re-check claim type lanes and ask each
one's origin for a full-history type-level answer, would add a request kind, an answer path and a claim lane to reach
the same conclusion the seal already holds. The one exception is a type lane repair gave up on: it can pin the seal
itself, so no proof from the seal ever reaches it, and the re-check asks for it
([#2723](https://github.com/whizbang-lib/whizbang/issues/2723),
[below](#a-type-lane-repair-gave-up-on-is-rechecked-over-the-whole-history)).

### A seal advance heals the stream rows below it {#a-seal-advance-heals-the-stream-rows-below-it}
{verified: IntegrityHealPathsSqlTests.HealStreamRowsThrough_ForgetsTheOriginsStreamRowsBelowTheSeal_AndNothingElseAsync, TwoServicePerStreamRowBelowSealTests.APerStreamRowWhoseCountsAgree_IsHealedOnceTheSealPassesItsWindowAsync, TwoServicePerStreamRowBelowSealRealShapeTests.RowsWhollyBelowASealAlreadyFarAboveThem_AreHealedByTheNextAdvance_AndARowAboveItStaysAsync, WorkCoordinatorDefaultsTests.IntegrityHealStreamRowsThroughAsync_WithoutProviderSupport_HealsNothingAsync, EFCoreWorkCoordinatorIntegrityLedgerDegradationTests.IntegrityHealStreamRowsThrough_WithTheLedgerUnavailable_ReturnsNullAsync}

The seal moves past a position only when a type-level comparison of a window starting at or below it matched in every
bucket, so every stream of every compared type agrees with the origin below the seal. Its advance used to heal type
lanes only, and only on a window that reached the origin's settled head. A per-stream row whose window lay wholly
below the seal stayed open for good although both sides agreed on its window: a row a repair had answered was never
removed, and one given up on was re-armed again and again
([#2930](https://github.com/whizbang-lib/whizbang/issues/2930)).

Every seal advance now removes the origin's per-stream rows whose recorded window ends at or below the new seal
(`IWorkCoordinator.IntegrityHealStreamRowsThroughAsync`, `wh_integrity_heal_stream_rows_through`, migration 1031),
whether the advance came from a narrowed, a capped or a head-reaching window, and records each heal on
`bucket_heal_seconds`.

| Kept | Why |
|---|---|
| A row with no window | A whole-history comparison recorded it: its gap may lie anywhere, so no seal covers it. |
| A row whose window reaches above the seal | Part of its window is not proven yet. |
| The type lanes | They heal by [the proven surface](#a-proven-surface-heals-every-type-lane), as before. |

The heal is one read of the origin's ledger rows through the primary key's origin prefix per advance; without a ledger
it heals nothing and the rows stay for their own comparison or re-check.

### A type lane is asked for the window it is short in {#a-type-lane-is-asked-for-the-window-it-is-short-in}
{verified: IntegrityManifestReceptorTests.TypeLevel_ABulkDeficit_ReArmsTheTypeLaneForTheWindowItIsShortIn_BeforeAskingAsync, IntegrityManifestReceptorTests.TypeLevel_ADeficitBelowTheBulkThreshold_ReArmsNothingAsync, IntegrityTypeLaneRearmSqlTests.Rearm_AnExhaustedTypeLaneShortInAnotherWindow_TakesThatWindow_AndIsGrantedAgainAsync, IntegrityTypeLaneRearmSqlTests.Rearm_AnUnhealableTypeLaneShortInAnotherWindow_IsReopenedAsync, IntegrityTypeLaneRearmSqlTests.Rearm_InTheWindowTheRowAlreadyHolds_LeavesItAsItIsAsync, IntegrityTypeLaneRearmSqlTests.Rearm_LeavesARowStillBeingRepaired_APerStreamRow_AndAnotherTypeAloneAsync, IntegrityTypeLaneRearmSqlTests.Rearm_WithNoKeys_ReArmsNothingAsync, EFCoreWorkCoordinatorIntegrityLedgerDegradationTests.IntegrityRearmTypeLanesForWindow_WithTheLedgerUnavailable_ReArmsNothingAsync, EFCoreWorkCoordinatorIntegrityLedgerDegradationTests.IntegrityRearmTypeLanesForWindow_WhenTheHostStops_PropagatesTheCancellationAsync}

A type's repair record (its type-lane row) holds one window. Before
[#2723](https://github.com/whizbang-lib/whizbang/issues/2723), a record repair had given up on for one window (marked
unhealable, exhausted, or at its attempt budget) was never asked again when a later comparison found the type short in
another window: only a grown deficit re-arms a row, and a smaller, real gap elsewhere in the type's history is not larger
than the deficit the record holds.

Now, when a comparison finds the type short by at least `BulkBackfillThresholdEvents` in a different window than the
one a given-up record holds, the record takes that window and a fresh attempt budget before the repair is granted, so
the grant that follows asks for it (`wh_integrity_rearm_type_lanes_for_window`, migration 856). A record already holding
that window, a record still being repaired, and a per-stream row are left alone. The re-arm reads and writes only the
type lanes a bulk-sized deficit names, by primary key.

### A type lane repair gave up on is rechecked over the whole history {#a-type-lane-repair-gave-up-on-is-rechecked-over-the-whole-history}
{verified: IntegrityTypeLaneRearmSqlTests.ClaimTypeLaneRecheck_ClaimsTheTypeLanesRepairGaveUpOn_OncePerIntervalAsync, LedgerRecheckWorkerTests.RecheckTick_TypeLanesRepairGaveUpOn_AreAskedForTheirTypesRollUpOverTheWholeHistoryAsync, LedgerRecheckWorkerTests.RecheckTick_StaleRowsAndTypeLanes_AreEachAskedForAsync, LedgerRecheckWorkerTests.RecheckTick_WithoutMetrics_StillAsksForTheTypeLanesAsync, IntegrityManifestReceptorTests.TypeLevel_ARecheckOverTheWholeHistory_HealsEachMatchingTypeLane_AndAsksForNothingAsync}

A type lane repair gave up on also stayed unhealable or exhausted after its gap had closed: its heal needs a
[type-level proof](#a-matching-type-heals-its-type-lane) from an uncapped window at or below the seal, and these same
records hold the seal, so neither moved. The per-stream claim of the [idle re-check](#idle-ledger-recheck) never claims
a type lane, and [a proven surface](#a-proven-surface-heals-every-type-lane) needs the seal to reach them.

So once per `LedgerRecheckAfterMinutes` the idle re-check also claims the type records repair gave up on
(`wh_integrity_claim_type_lane_recheck_rearming`, migration 881, re-created by migration 997 to claim
[answered type records](#an-answered-type-lane-is-rechecked-over-the-whole-history) too; before it
`wh_integrity_claim_type_lane_recheck`, migration 856) and asks the origin for each type's roll-up over its whole history. A matching (tenant, type) heals its
record by the existing whole-history heal, whatever the seal and the other types, so the seal can advance. The answer is
a compare only: like every re-check answer, it never leads to a repair request. The claim reads the origin's type lanes
once per re-check tick and writes only the rows it claims. A record whose roll-up still differs is not left given up:
the claim re-arms it on a back-off, in the window it holds
([#2742](https://github.com/whizbang-lib/whizbang/issues/2742),
[below](#a-repair-given-up-on-is-asked-again-on-a-back-off)).

### A re-armed type lane is asked again by the drain {#a-re-armed-type-lane-is-asked-again-by-the-drain}
{verified: IntegrityReArmedTypeLaneDrainSqlTests.ALaneTheComparisonNeverAsked_IsLeftToTheComparisonAsync, IntegrityReArmedTypeLaneDrainSqlTests.AReArmedLaneFoundASurplus_IsNeverAskedAsync, IntegrityReArmedTypeLaneDrainSqlTests.ManyReArmedWholeHistoryLanes_AreStillAskedOnePerOriginAtATimeAsync}

The re-check re-arms a type lane repair gave up on with a fresh ladder, which clears its last ask. The paced drain's
type-lane branch asks again only a lane that was asked once, so nothing asked a re-armed lane: only a new windowed
comparison escalating the same tenant and type could, and a lane above a seal held below it is reached by no audit
window ([#2966](https://github.com/whizbang-lib/whizbang/issues/2966)). Since migration 1171 the drain also takes a lane
re-armed at least once with no ask since, under every rule the branch applies (a deficit or an unanswered checkpoint
gap, never a surplus; the attempt budget; no answer pending; one whole-history ask per origin), at once, and then on its
ordinary ladder.

| Choice | Why | Verified |
|---|---|---|
| A lane neither asked nor re-armed is left to the comparison. | The comparison asks first; the drain only asks again. | {verified: IntegrityReArmedTypeLaneDrainSqlTests.ALaneTheComparisonNeverAsked_IsLeftToTheComparisonAsync} |
| A re-armed surplus is never asked. | There is nothing to fetch. | {verified: IntegrityReArmedTypeLaneDrainSqlTests.AReArmedLaneFoundASurplus_IsNeverAskedAsync} |
| Re-armed whole-history lanes keep the one-per-origin hold. | A whole-history ask re-ships a whole type. | {verified: IntegrityReArmedTypeLaneDrainSqlTests.ManyReArmedWholeHistoryLanes_AreStillAskedOnePerOriginAtATimeAsync} |

### An answered type lane is rechecked over the whole history {#an-answered-type-lane-is-rechecked-over-the-whole-history}
{verified: IntegrityAnsweredTypeLaneRecheckSqlTests.ClaimTypeLaneRecheck_ATypeLaneACheckpointGapRepaired_IsClaimedOnceItsAnswerLandsAsync, IntegrityAnsweredTypeLaneRecheckSqlTests.ClaimTypeLaneRecheck_AnAnsweredTypeLane_IsReCheckedOncePerInterval_AndANewerAnswerAtOnceAsync, IntegrityAnsweredTypeLaneRecheckSqlTests.ClaimTypeLaneRecheck_ATypeLaneAwaitingAnAnswer_OrNeverAnswered_IsLeftAloneAsync, IntegrityAnsweredTypeLaneRecheckSqlTests.ClaimTypeLaneRecheck_APerStreamRowAnswered_IsNotATypeLaneAsync, TwoServiceRepairedTypeLaneTests.Recheck_ATypeLaneWhoseCheckpointGapWasRepaired_IsComparedOverTheWholeHistory_AndHealsAsync}

A checkpoint gap that confirms opens its type's repair record (the type lane) through the repair grant and stamps the
window it asks for as awaiting an answer. The checkpoint path then stops tracking the gap, because checkpoint windows
are consecutive and that window is never counted again. When the redelivery brings the events, the answer stamps the
record answered and nothing more. Before [#2905](https://github.com/whizbang-lib/whizbang/issues/2905) no path
compared such a record again:

- the per-stream claim of the [idle re-check](#idle-ledger-recheck) never claims a type lane;
- the type-lane re-check claimed only records repair had [given up on](#a-type-lane-repair-gave-up-on-is-rechecked-over-the-whole-history);
- the paced drain's type-lane branch needs a reported deficit, and the checkpoint path reports none;
- the [answer-time heals](#an-answer-heals-a-gap-already-closed) need either no window or the window's digest, and the
  checkpoint path records no window digest;
- [a proven surface](#a-proven-surface-heals-every-type-lane) needs an uncapped window from the seal, which in practice
  means a seal at the origin's head.

An answer that brought nothing was marked and re-checked; the answer that worked was the one that stayed open. The
record kept the unhealed, unknown-kind and oldest-unhealed gauges raised, and a later real gap of the same tenant and
type inherited its spent attempts, because stamping a new window does not reset them. Once the budget was spent, repair
of that tenant and type was refused and the record counted toward the [seal floor](#a-seal-repair-gave-up-on).

Now the type-lane re-check also claims an answered type lane that is not awaiting another answer (migration 997):

1. **At once**, when its answer is newer than its last re-check (`rechecked_at IS NULL OR rechecked_at < answered_at`).
2. **Then at most once per `LedgerRecheckAfterMinutes`**, so an answer to the re-check that never comes is asked for
   again on the interval, not on every tick.

A type lane whose latest ask is still awaiting its answer, and one nothing has answered, are left alone, and a
per-stream row is never claimed here. A claimed record is asked for its type's roll-up over the whole history, as a
record repair gave up on is, and a matching (tenant, type) heals it by the existing whole-history heal, so the seal can
advance. A record whose roll-up still differs stays open, and the drain and the audit handle it as before. Records
already stuck at the upgrade are claimed on the first idle tick after it.

```mermaid{caption="A type lane a checkpoint gap's repair answered is compared over the whole history by the next idle re-check, and healed when its roll-up matches." tests=["IntegrityAnsweredTypeLaneRecheckSqlTests.ClaimTypeLaneRecheck_ATypeLaneACheckpointGapRepaired_IsClaimedOnceItsAnswerLandsAsync", "TwoServiceRepairedTypeLaneTests.Recheck_ATypeLaneWhoseCheckpointGapWasRepaired_IsComparedOverTheWholeHistory_AndHealsAsync"]}
flowchart TD
  A[Checkpoint gap confirms] --> B[Type lane granted, window awaiting its answer]
  B --> C[Redelivery stores the events, type lane stamped answered]
  C --> D{Awaiting another answer?}
  D -- yes --> W[Left alone until it lands]
  D -- no --> E[Idle re-check claims it: answer newer than last re-check, or interval passed]
  E --> F[Ask the origin for the type's roll-up over the whole history]
  F --> G{Roll-up matches?}
  G -- yes --> H[Type lane healed]
  G -- no --> I[Stays open; drain and audit as before]
```

| Choice | Why |
| --- | --- |
| Claimed by the type-lane re-check | It already asks for the whole-history roll-up, the one comparison that can prove a type lane, and its answer already heals; no new request or heal is needed |
| At once after an answer, then once per interval | A new answer is new information and is compared straight away; a re-check whose answer is lost is asked for again without asking on every tick |
| A lane awaiting an answer is left alone | Its ask is still on its way, and comparing before it lands would only find the gap still open |

### A type neither side holds heals its lanes {#a-type-neither-side-holds-heals-its-lanes}
{verified: IntegrityHealPathsSqlTests.HealTypesAbsentOnBothSides_ForgetsOnlyTheRowsOfTypesThisServiceHoldsNothingOfAsync, TwoServiceEphemeralTypeLaneTests.Recheck_ATypeLaneOverEventsBothSidesHoldAlike_HealsWhateverTheTypesFlagsAsync, TwoServiceEphemeralTypeLaneRealShapeTests.Recheck_EphemeralLanesOfSeveralTenantsAndTypes_InEveryState_AreClosed_AndADurableLaneWithAGapStaysAsync, IntegrityManifestReceptorTests.RequestReceptor_ATypeLevelRecheck_WithNoDigestToAnswer_IsAnsweredNamingTheTypesAsync, IntegrityManifestReceptorTests.ManifestReceptor_ACompleteTypeRecheck_AsksTheStoreToCloseTheAskedTypesItNamesNoDigestOfAsync, IntegrityManifestReceptorTests.ManifestReceptor_ACompleteTypeRecheck_NamingADigestOfEveryAskedType_ClosesNothingByAbsenceAsync, IntegrityManifestReceptorTests.ManifestReceptor_ATypeRecheckThatIsNotTheWholeAnswer_ClosesNothingByAbsenceAsync, IntegrityManifestReceptorTests.ManifestReceptor_ATypeRecheckThatNamesNoAskedType_ClosesNothingByAbsenceAsync}

A [checkpoint](#phase-b-continuity-checkpoints-fast-drop-detection) counts ephemeral events and a digest leaves them
out ([one eligibility rule](#one-eligibility-rule)), so a checkpoint gap on an ephemeral type opens a type lane that no
digest comparison can reach. The re-check asked the origin for the type's whole-history roll-up, the origin held no
digest of it and stayed silent, and the lane was asked about again on every re-check interval, for good
([#2928](https://github.com/whizbang-lib/whizbang/issues/2928)).

Both sides now judge the lane by the rule they both fold by:

1. **The origin answers a type-level re-check whatever it finds.** With no digest of a type it was asked about, it
   still answers, naming the types it was asked (`IntegrityManifest.RequestedEventTypes`), in one chunk with no
   window. A type it names no digest of holds nothing digest-eligible there.
2. **The consumer closes what neither side holds.** On such a complete, whole-history answer, for each asked type the
   answer names no digest of, the consumer removes the origin's rows of that type when it holds no stored digest of it
   either (`IWorkCoordinator.IntegrityHealTypesAbsentOnBothSidesAsync`, `wh_integrity_heal_types_absent_on_both_sides`,
   migration 1032): the type lane when no stream of its tenant and type has one, a per-stream row when its stream has
   none. Each heal is recorded on `bucket_heal_seconds`.

| Choice | Why |
|---|---|
| Judge by the digest rule, not the checkpoint's count. | The checkpoint still counts ephemeral events and still asks for the repair of a missed one; once that repair has answered and nothing a digest counts differs, the two sides agree on everything a comparison can see. |
| Close only on a complete answer. | A re-check answer that is not the whole answer, or names none of the asked types, cannot say what the origin lacks, so it closes nothing by absence. |
| A durable type with a real gap stays open. | Its events are digest-eligible, so one side holds a digest of it and the rule does not apply. |

**Rolling deploys.** An origin on an earlier release stays silent, and the lane stays open, as before.

### A repair given up on is asked again on a back-off {#a-repair-given-up-on-is-asked-again-on-a-back-off}
{verified: IntegrityGivenUpRearmSqlTests.ClaimLedgerRecheck_AnExhaustedRowPastItsBackOff_IsReArmed_AndRepairAsksAgainAsync, IntegrityGivenUpRearmSqlTests.ClaimLedgerRecheck_AnUnhealableRowPastItsBackOff_IsReArmed_AndCountedReopenedAsync, IntegrityGivenUpRearmSqlTests.ClaimLedgerRecheck_ARowAtTheBudgetWithNoMark_IsReArmedAsync, IntegrityGivenUpRearmSqlTests.ClaimLedgerRecheck_ARowReArmedBefore_WaitsTwiceAsLongPerReArm_UpToTheCapAsync, IntegrityGivenUpRearmSqlTests.ClaimLedgerRecheck_LeavesARowStillBeingRepaired_ARowAwaitingItsAnswer_AndOneInItsBackOffAloneAsync, IntegrityGivenUpRearmSqlTests.ClaimLedgerRecheck_AnAnsweredRowRepairGaveUpOn_IsReArmedFromTheAnsweredLaneAsync, IntegrityGivenUpRearmSqlTests.ClaimLedgerRecheck_AGivenUpRowOnAStreamArchivedHere_WhoseStoredDigestMatches_IsHealed_WindowOrNotAsync, IntegrityGivenUpRearmSqlTests.ClaimLedgerRecheck_AnUnhealableRowOnAStreamArchivedHere_IsHealed_WithoutClosingItAgainAsync, IntegrityGivenUpRearmSqlTests.ClaimLedgerRecheck_OnlyAGivenUpRowOnAnArchivedStreamWithAnEqualStoredDigest_IsHealedAsync, IntegrityGivenUpRearmSqlTests.ClaimTypeLaneRecheck_AGivenUpTypeLanePastItsBackOff_IsReArmed_InTheWindowItHolds_AndGrantedAgainAsync, IntegrityGivenUpRearmSqlTests.ClaimTypeLaneRecheck_AGivenUpTypeLaneInItsBackOff_IsReCheckedButNotReArmedAsync, IntegrityGivenUpRearmSqlTests.Migration881_GivesEveryRowGivenUpBeforeTheFixOneFreshAttempt_OnceAsync, LedgerRecheckWorkerTests.RecheckTick_ClaimsReArmRowsRepairGaveUpOn_OnTheConfiguredBackOffAsync, StreamIntegrityOptionsValidatorTests.GivenUpRearm_DefaultsToAnHourDoublingToADayAsync, StreamIntegrityOptionsValidatorTests.Validate_AGivenUpRearmWaitBelowOneMinute_FailsNamingTheKeyAsync, StreamIntegrityOptionsValidatorTests.Validate_AGivenUpRearmCapBelowTheFirstWait_FailsNamingTheKeyAsync}

A repair record that repair gave up on (marked unhealable or exhausted, or at `MaxRepairAttemptsPerBucket`) used to
stay given up for good. The [idle re-check](#idle-ledger-recheck) reached it, but when the record was still short it
left it as it was: nothing asked the origin again, even after a release fixed the reason repair gave up. A type record
whose whole-history roll-up still differed kept its marks, and a per-stream record that exhausted on a stream
[archived here](#an-archived-stream-is-healed-by-its-stored-digest) before that heal shipped was never asked again, so
it never reached the heal. A record that holds the seal kept archiving blocked
([#2742](https://github.com/whizbang-lib/whizbang/issues/2742)).

Now the re-check's own claim decides, for each record it claims that repair gave up on (migration 881):

1. **Healed by its stored digest.** A per-stream record on a stream archived here whose stored digest of the whole
   stream equals the origin digest it recorded is removed as healed, window or not, by the same rule the
   [answer heal](#an-archived-stream-is-healed-by-its-stored-digest) applies. It needs no answer and no re-arm.
2. **Re-armed on a back-off.** Otherwise, once its back-off has passed, the record takes a fresh repair ladder: no
   attempts, neither mark, no pending or recorded answer, no history walk. It keeps its window and the event it is
   missing, so the paced drain asks the origin for the same gap again. A type record is still asked for its
   whole-history roll-up, which heals it if the gap has closed.
3. **Left alone.** A record still being repaired (under its budget, or with an answer still awaited) and a record
   still in its back-off are only stamped as re-checked.

**The back-off.** A record gave up at the latest of its exhausted mark, its unhealable mark and its last repair. It is
re-armed once `GivenUpRearmAfterMinutes` (default 60) has passed since then. Each re-arm it has had before doubles that
wait, up to `GivenUpRearmMaxMinutes` (default 1440, one day): 1 hour, 2, 4, 8, 16, then a day. The count lives on the
record (`wh_integrity_ledger.given_up_rearms`) and is never reset while the record exists, so a gap that stays
unrepairable is asked for at most once a day, and one that becomes repairable is asked for within a day.

**Upgrading.** Migration 881 gives every record marked unhealable or exhausted, and not awaiting an answer, one fresh
attempt, once per database: a `wh_settings` marker (`integrity_given_up_rows_rearmed`) keeps a re-run of the
migration from re-arming them again. A record at its budget with no mark (it predates the exhausted mark) is not known
to the migration, because the budget is an option; the re-check re-arms it once its back-off passes.

**Accounting.** Lifting an unhealable mark counts a reopened bucket, and a heal of a record that was still open counts a
healed close, on `whizbang.stream_integrity.ledger_buckets_opened` and `ledger_buckets_closed`, so opened and closed
stay exact. The upgrade's one-time re-arm runs in the migration and is not counted on those counters.

**Cost.** Nothing per claimed record. The per-stream claim reads its two lanes' keys as before and writes them in one
statement (a delete of the healed records and an update of the rest, by primary key); the judgment adds, only for a
claimed record that gave up, one primary-key probe of the stream's lifecycle row and, for an archived stream, one
primary-key read of its stored digest. The type-record claim folds the re-arm into the update it already made.

| Choice | Why |
| --- | --- |
| The claim re-arms, not the answer | The claim already locks and writes the record, so the re-arm is part of a write that happens anyway; an answer that then finds the gap closed removes the record as before |
| A doubling back-off with a cap | A gap that cannot be repaired is not asked for on every re-check, and a record does not bounce between asking and giving up; the cap bounds how long a repairable gap waits |
| The heal needs a stream archived here | A stream this service still holds is proven by its comparison's fold; the stored digest is the only evidence an archived stream has left |
| A record still being repaired is never re-armed or healed by the claim | Its ladder is its own; the answer it is waiting for applies the same heal |

### A given-up row is re-checked whatever its last report {#a-given-up-row-is-rechecked-whatever-its-last-report}
{verified: IntegrityGivenUpReReportedRecheckSqlTests.Claim_AGivenUpRowReCheckedWithinTheThreshold_InItsBackOff_WaitsAsync, IntegrityGivenUpReReportedRecheckSqlTests.Claim_AGivenUpRowReCheckedWithinTheThreshold_WhoseReArmIsDue_IsReArmedAsync, IntegrityGivenUpReReportedRecheckSqlTests.Claim_ARowStillBeingRepaired_TheAuditKeepsReReporting_IsLeftToItsRepairAsync, IntegrityGivenUpReReportedRecheckSqlTests.Claim_TheGivenUpLane_ReadsOnlyGivenUpRows_OnAWideLedgerAsync}

Only the idle re-check judges a per-stream ledger row that repair gave up on (marked unhealable or exhausted): it heals
the row by the stored digest when the stream is archived here, or re-arms it once its back-off has passed. The
re-check's stale lane takes a row only once its last report is older than `LedgerRecheckAfterMinutes` (120), and the
hourly audit re-reports a divergence it still sees every 60 to 80 minutes. So a given-up row the audit kept seeing was
never judged, and its window pinned the seal ([#2965](https://github.com/whizbang-lib/whizbang/issues/2965)).

The re-check now has a **given-up lane** between the answered and the stale lanes (migration 1170): a marked row whose
last re-check is older than the threshold, or whose re-arm is due, whatever its last report.

| Choice | Why | Verified |
|---|---|---|
| A given-up row is re-checked at most once per threshold. | The same cadence as a stale row; it never turns into a busy loop. | {verified: IntegrityGivenUpReReportedRecheckSqlTests.Claim_AGivenUpRowReCheckedWithinTheThreshold_InItsBackOff_WaitsAsync} |
| A due re-arm does not wait for the threshold. | Its back-off already bounds it. | {verified: IntegrityGivenUpReReportedRecheckSqlTests.Claim_AGivenUpRowReCheckedWithinTheThreshold_WhoseReArmIsDue_IsReArmedAsync} |
| A row still being repaired keeps the report-age rule. | The drain asks for it and the audit sees it. | {verified: IntegrityGivenUpReReportedRecheckSqlTests.Claim_ARowStillBeingRepaired_TheAuditKeepsReReporting_IsLeftToItsRepairAsync} |
| The lane reads only the marked rows (partial index `idx_integrity_ledger_given_up`). | It runs every tick; a ledger of rows still being repaired is never read. | {verified: IntegrityGivenUpReReportedRecheckSqlTests.Claim_TheGivenUpLane_ReadsOnlyGivenUpRows_OnAWideLedgerAsync} |

A row at the attempt budget without a mark predates migration 320 and is left to the stale lane, as before.

### Report-only is bilateral {#report-only-is-bilateral}

`ReportOnly` means a service takes no part in repair in either direction, not only that it stops
asking:

- **As an origin** it declines `RequestRedeliveryCommand`: the request completes without a selection
  and is never retried. Serving a request is the repair act on the origin side, and the memory-heavy
  one.
- **As a consumer** it completes a `RedeliveryComposite` without fanning it out: no child rows, no
  pre-fanout receptors, the same terminal shape as a `Skip` directive. A bundle can reach a consumer
  that never asked for it (a peer on the same topic did, or this service did before the operator
  opted down), and folding it in would be the unasked-for mutation the mode exists to prevent.
- **In maintenance** it sweeps parked repair rows (unleased requests and bundles waiting out a retry
  backoff) every cycle through `IWorkCoordinator.DiscardPendingInboxMessagesAsync`, so a row that
  failed while the service was still repairing does not come back when its schedule arrives. Leased
  rows are left to the dispatch seam, which applies the same check.

Detection is untouched: checkpoints, manifests and gap reports still flow, so report-only still
reports. The consequence for operators is that healing needs the opt-in on both sides: an
`AutoRepairCapped` consumer asking a `ReportOnly` origin gets a declined request, logged at the
origin and counted on `whizbang.stream_integrity.repair_traffic_discarded` (tag `role`:
`origin_request`, `consumer_bundle`, `maintenance_sweep`; tag `table`: `inbox`, `outbox`).

**Operator-requested redelivery is the exception.** Report-only opts a service out of *automatic* repair. A
request an operator makes for named streams (see [operator redelivery](#operator-redelivery)) carries
`OperatorRequested`, and so do the bundles that answer it: the origin serves it and the consumer applies them
whatever either side's `RepairMode`. A parked operator bundle is still swept in maintenance like any other repair
row on a report-only consumer; send the request again if one was.

### Operator redelivery: repairing events lost in transport {#operator-redelivery}

{verified: StreamRedeliveryRequesterTests.Request_SendsOneDirectedOperatorRequestPerChunkOfStreamsAsync, RedeliveryRequestReceptorTests.Receptor_UnderReportOnly_ServesAnOperatorRequest_AndMarksItsBundlesAsync, InboxDispatchWorkerTests.OperatorRequestedBundle_UnderReportOnly_FansOutAsync, StreamRedeliveryEndpointsTests.Post_SendsTheRequest_AndAnswersAcceptedWithTheReceiptAsync}

The ledger drives redelivery only for what it tracked. Events lost before the ledger was enabled, and traffic
that carries no `origin_service_id`, can be repaired without custom code in the origin by naming the streams:
the receiving service asks the origin to republish their stored events, and then:

- the origin's built-in receptor selects the streams' stored events, in version order, and publishes them back
  as `RedeliveryComposite` bundles directed at the receiving service, with their **original event ids**;
- the receiving service's inbox expands each bundle, **stores the events it lacks and skips the ones it already
  has** by event id, and its perspectives apply what was missing, so the projection catches up and nothing is
  applied twice.

From code, on the receiving service:

```csharp{title="Request origin redelivery for named streams" category="Operations" difficulty="INTERMEDIATE" tags=["Resilience", "Stream Integrity", "Redelivery"] tests=["StreamRedeliveryRequesterTests.Request_SendsOneDirectedOperatorRequestPerChunkOfStreamsAsync"]}
var receipt = await requester.RequestAsync(new StreamRedeliveryRequest {
  OriginService = "order-service",
  StreamIds = lostStreamIds,
  OriginRequestTopic = "order-service-requests", // omit when learned from the origin's checkpoints
});
```

Over HTTP, after the host mounts the endpoint (behind its own authorization):

```csharp{title="Mount the operator endpoint" category="Operations" difficulty="BEGINNER" tags=["Resilience", "Stream Integrity", "Redelivery"] tests=["StreamRedeliveryEndpointsTests.Post_SendsTheRequest_AndAnswersAcceptedWithTheReceiptAsync"]}
app.MapWhizbangStreamRedeliveryEndpoints().RequireAuthorization("operators");
// POST /whizbang/redelivery/streams
// { "originService": "order-service", "streamIds": ["..."], "originRequestTopic": "order-service-requests" }
```

and from the command line, which posts to that endpoint:

```bash{title="Request a redelivery from the command line" description="Posts the stream list to the receiving service's redelivery endpoint." category="Operations" difficulty="BEGINNER" tags=["cli", "Resilience", "Stream Integrity", "Redelivery"]}
whizbang redeliver --service https://receiver.internal --origin order-service \
  --streams-file lost-streams.txt --origin-topic order-service-requests
```

`202 Accepted` returns what was sent: the origin, the request and reply topics, how many streams and how many
requests. `400` means the request named no origin or no stream; `409` means this service cannot send it, with
the reason (most often an origin request topic it has not learned).

- **Topics.** The request goes on the origin's request topic: the one learned from its integrity checkpoints, or
  the one named. The republished events come back on `StreamIntegrityOptions.RepairTopic`, else the service's
  own command inbox, else its first consumer destination, or a reply topic named in the request (see
  [directed integrity traffic](#directed-integrity-traffic)).
- **Filters.** `TenantScope` and `EventTypes` narrow the selection; `StateOnly` stores and projects the events
  without running trigger receptors again, for a backfill rather than a missed delivery.
- **Bounds.** Streams are sent 500 to a request. The origin still caps each request at its
  `RedeliveryPumpOptions.MaxEventsPerRequest` and builds one request at a time, so a long list is served in turn.
- **Repair mode.** An operator's request is served and applied whatever either side's `RepairMode`
  ([report-only](#report-only-is-bilateral) opts out of automatic repair only), and is counted on
  `whizbang.stream_integrity.repairs_requested` with `source` = `operator`.

### A feature that is off leaves nothing behind {#feature-off-leaves-nothing-behind}

The same sweep covers every stream-integrity feature, not only repair. Each control-plane message
belongs to one feature; when that feature is off, pending rows of that type are work the service has
decided not to do (minted before the operator opted out, or delivered by a peer that does not know),
and every maintenance cycle discards them from the inbox and the outbox
(`IWorkCoordinator.DiscardPendingInboxMessagesAsync` / `DiscardPendingOutboxMessagesAsync`, both
drivers):

| Feature off | Swept from the outbox (minted here, never published) | Swept from the inbox (received, nobody consumes) |
|-------------|------------------------------------------------------|--------------------------------------------------|
| `RepairMode = ReportOnly` | `RequestRedeliveryCommand`, `RedeliveryComposite` | `RequestRedeliveryCommand`, `RedeliveryComposite` |
| `CheckpointsEnabled = false` | `IntegrityCheckpoint` | |
| `GapDetectionEnabled = false` | | `IntegrityCheckpoint` |
| `AuditEnabled = false` | `RequestIntegrityManifest` | `IntegrityManifest` (answers to this service's own audits) |
| `PublishReportEvents = false` | `IntegrityGapDetected`, `IntegrityDivergenceDetected`, `PerspectiveCoverageGapDetected` | |

Two deliberate omissions. Requests from peers (`RequestIntegrityManifest` in the inbox) are still
answered when this service's own audit is off: a service that does not audit can still be audited.
And `RebuildPerspectiveCommand` is never swept, because an operator issues the same command by hand;
a stale auto-rebuild left over from an `AutoRepairCapped` period (before #2344 the audit's repair was sent as that
command) is indistinguishable from one. Since #2344 the audit repairs in its own service and sends nothing; see
[the integrity audit repairs in its own service](/v1.0.0/fundamentals/perspectives/rebuild#auto-repair-is-local).

A feature that is on is never touched: the sweep names only the types of features that are off, so
with everything enabled it does nothing, and with the defaults it drops repair traffic (report-only)
and unpublished report events (publishing them is opt-in). Leased rows are skipped either way; the
dispatch seams apply the same checks to the rows they reach.

### The repair decision pipeline (as wired) {#the-repair-decision-pipeline-as-wired}

Every confirmed gap on the checkpoint path now passes through gates in strict order, cheapest
first. The pipeline is implemented by `IntegrityCheckpointReceptor` consulting
`IntegrityRepairPolicy` and the repair ledger:

```
confirmed gap
  |
  |- 1. mode == AutoRepairCapped, per-checkpoint budget left    (cheap flags)
  |
  |- 2. policy.Evaluate(observation)                            (pure; no side effects)
  |       |- settledness: depth / lag / leases; ANY one vetoes  -> ConsumerBehind
  |       |- this window's attempt budget spent?                -> AttemptsExhausted
  |       |- too many windows already under repair?             -> GlobalBudgetExhausted
  |
  |- 3. ledger.TryBeginRepair                                   (durable; RECORDS an attempt)
  |
  |- 4. send the request -> policy.RecordRequested              (charged only if actually sent)
```

The ordering is the design. The policy is pure evaluation, so asking it costs nothing. The
ledger's grant IS its accounting: a grant that is then discarded burns that bucket's budget on a
request never sent, so the ledger is consulted last, after everything that could still say no.

**Why three settledness signals.** Each alone is fooled, so any one vetoes:

| signal | catches | fooled by |
| --- | --- | --- |
| depth (unprocessed rows) | a queued backlog | reads zero in the gap between claim cycles, even mid-storm |
| lag (age of the oldest unprocessed row) | a small queue holding a row stuck for an hour | looks healthy on a service idle for unrelated reasons |
| live leases | a sibling replica dispatching the "missing" events right now | neither of the above sees it |

All three are measured SERVICE-wide, never per instance. An instance that finished its own claimed
streams looks idle from the inside while its peers are still draining; deciding from that local
view re-requests events its own siblings are actively processing, and the storm returns through
whichever replica happened to be free.

The insight behind the veto: a big apparent gap on a backlogged consumer is the STRONGEST evidence
of lag, not the strongest case for repair. Treating it as urgent is what turns a slow consumer
into a storm, because repair re-delivers into the very queue that is behind, which adds load,
deepens lag, and manufactures more false gaps.

**The two budgets.** Per window: a bounded number of requests, and the count RESETS whenever the
window's received count has risen since the last request. Healing counts as working, and a budget
must not expire mid-recovery. Globally: a bound on how many windows may be under repair at once.
This is the cap that was missing everywhere; per-checkpoint caps reset every cadence, so they
bound one batch while the aggregate series is infinite. Only a concurrent-windows bound limits the
total rate at which repair adds load to a struggling system. When a window heals between
checkpoints its slot is released, so healed windows cannot starve genuinely stuck ones.

**Policy and ledger overlap on purpose.** The policy is in-memory and per process: the richer
decision (lag, global budget, heal-reset), lost on restart. The ledger is database-backed and
shared across replicas: per-bucket backoff and attempts that survive restarts, which matters
because restarts are frequently CAUSED by storms, so boot-time state loss used to clear exactly
the memory that would have suppressed one. Composed, each covers the other's blind spot.

**What the pipeline deliberately does not do.** Detection is never gated: `GapsDetected` fires and
the confirmation is logged before any repair decision, on every checkpoint. When repair is vetoed
or exhausted, the system slows or stops ASKING, never stops KNOWING. A vetoed repair is not asked
for at all; an exhausted one is not asked for again until a change repair can act on resets it
([what resets the repair ladder](#what-resets-the-repair-ladder)), and a bucket a redelivery could
not change is not asked for again. A gap that survived
its attempt budget is unlikely to be fixed by one more request; it needs an operator, and it keeps
surfacing in reports and metrics until someone acts.

**Note the asymmetry with the deep audit,** which already guarded against exactly this:
`AuditSettleWindowMinutes` (default 60) exists so that an in-flight delivery never reads as
divergence. The checkpoint path originally had no equivalent; it now has a stronger one, described
in [the repair decision pipeline](#the-repair-decision-pipeline-as-wired). That was the defect
tracked as
[#582](https://github.com/whizbang-lib/whizbang/issues/582).

**Settledness is a property of the SERVICE, never of one instance.** A service runs many instances
against one shared inbox. An instance that has finished its own claimed streams looks completely
idle from the inside while peers are still draining, so an instance deciding from its LOCAL view
re-requests events its own siblings are actively processing — the storm returning through whichever
replica happened to be free. Any gate must read the shared store: unprocessed rows across the whole
inbox, consumer lag (depth alone reads zero between claim cycles), and rows currently leased by ANY
instance.

**Until that lands:** set `RepairMode = ReportOnly` on any consumer that can fall meaningfully
behind its producers — bulk imports, batch jobs, anything with a fan-out multiplier. Repair is
background self-healing; waiting for genuine quiet costs nothing, and not waiting is what produced
the storm.
:::

**Observability (as built): meter `Whizbang.StreamIntegrity`.** Self-healing by default demands
visibility into what the healer does. Counters:
`checkpoints_published` / `checkpoints_received` (the liveness beat), `gaps_detected` +
`divergences_detected` + `coverage_gaps_detected` (the three detection surfaces — sustained
non-zero means deliveries are being lost; find the infrastructure cause),
`repairs_requested` (tagged `source=checkpoint|audit`) + `rebuilds_requested` (what the healer
did about it), `manifests_requested` / `manifest_chunks_sent` / `drill_downs_requested` (audit
wire activity), `backfills_requested` (Phase S), `redelivery_requests_received` (re-delivery
requests served as an origin — repair + backfill flows), and `digest_buckets_verified` +
`digest_drift_healed` (the trust-but-verify sweep — any drift healed means an unaccounted write
path touched audited rows and warrants investigation).

### Repair that cannot change a bucket {#unhealable-buckets}

{verified: IntegrityLedgerUnhealableSqlTests.TryBeginRepair_AnUnhealableBucket_IsRefusedPastItsTerminalCadenceAsync, IntegrityLedgerUnhealableSqlTests.ClaimRepairDrain_SkipsAnUnhealableBucketAsync, IntegrityLedgerUnhealableSqlTests.TryBeginReport_ASignatureChange_LiftsTheMarkAndRepairResumesAsync, RedeliveryReconcilerTests.Reconcile_EveryEventAlreadyPresentAndNothingAdopted_MarksTheBucketUnhealableOnceAsync}

A bucket whose origin never answered has spent its attempt budget against an origin that may simply
have been down: it is [exhausted](#what-resets-the-repair-ladder), not marked. A bucket whose origin did
answer is different. When a redelivery bundle commits and every event it carries was already stored
under its origin, with nothing to adopt, the redelivery changed nothing, and the next one would ship the
same events again.

The receiver records that on the bucket's ledger row (`wh_integrity_ledger.unhealable_at`) when the
bundle's children commit ([below](#unhealable-recorded-at-commit)), but only when the answer covered what the bucket is
missing: an answer for a narrower window than the bucket's deficit cannot say the older gap is unrepairable, so it
leaves the bucket repairable ([an answer marks only what it covered](#an-answer-marks-only-what-it-covered)). From
then on:

- neither the burst grant (`wh_integrity_try_begin_repair`) nor the paced drain
  (`wh_integrity_claim_repair_drain`) asks for the bucket again;
- the divergence cooldown stops re-reporting it;
- one Warning names the bucket (event type, tenant, stream, origin) when it is marked, and the
  `repairs_unhealable` counter counts it once.

A change in this store's digest of the bucket, or a deficit that grew, is a fresh incident: it lifts the
mark, resets the attempt budget and reports again. New events at the origin alone do not lift it; see
[what resets the repair ladder](#what-resets-the-repair-ladder). A heal deletes the row. Only buckets the ledger already tracks are
marked, so a redelivery nobody asked this ledger for leaves nothing behind. The usual causes of a bucket
repair cannot change are an event stored under another origin or another stream; compare the stream on
both sides. A bucket is also marked when the store refused to restore one of its events because the stream's
earlier history was truncated here ([events deduplication remembers but the store lost](#remembered-but-missing)).
An answer that finds its events present only because another answer, or delivery, stored them after the deficit was
recorded is not such a bucket: it heals the row instead
([an answer heals a gap another answer filled](#an-answer-heals-a-gap-another-answer-filled)).

The checkpoint path keys its ledger rows by type and window rather than by stream, and its
[repair policy](#the-repair-decision-pipeline-as-wired) already stops a window whose count stopped
improving. A whole-type request's own row (the type lane) is marked only by a covering answer that stored nothing; see
[a whole-type answer that brings nothing stops the asking](#a-whole-type-answer-that-brings-nothing-stops-the-asking).

### Repair answers bundle across streams {#repair-answers-bundle-across-streams}

{verified: RedeliveryPumpAnswerBundlingTests.PublishAnswer_FiftyOneEventStreams_AnswerInOneBundle_EachChildNamingItsStreamAsync, RedeliveryPumpAnswerBundlingTests.PublishAnswer_AStreamLargerThanTheBound_SpansBundlesInOrder_OnOneSessionAsync, RedeliveryPumpAnswerBundlingTests.PublishAnswer_MixedScopes_NeverShareABundle_AndEachScopeHasItsOwnSessionAsync, RedeliveryPumpAnswerBundlingTests.PublishAnswer_TwoPagesOfOneServe_ShareTheSession_SoAStreamSplitAcrossPagesStaysInOrderAsync, RedeliveryPumpAnswerBundlingTests.PublishAnswer_ForARequesterThatFilesOneStreamPerBundle_KeepsOneStreamPerBundleAsync, RedeliveryPumpAnswerBundlingTests.PublishAnswer_ForABackfill_TheBackfillSessionWinsOverTheAnswerKeyAsync, RedeliveryWindowAnswerTests.OrdinaryRequest_FromARequesterThatAcceptsStreamSpanningBundles_AnswersFiftyStreamsInOneBundleAsync, StreamIntegrityRedeliveryE2ETests.DroppedDeliveriesOnTwoStreams_RepairInOneBundleAcrossStreams_EachChildFiledUnderItsOwnStreamAsync}

A redelivery request from the [paced repair drain](#drain-claims-deficits-only) names up to a drain batch of streams,
most of them an event or two short. The origin used to answer each stream with its own bundle: about one broker
message per missing event, competing with application traffic on a broker with a per-namespace message-rate ceiling.

The origin now bundles an answer the way the [paced backfill](#paced-backfill) already does (#2092, #2268):

- **Events group by scope only**, up to `RedeliveryPumpOptions.MaxInnerEventsPerComposite` (500) events and
  `MaxBytesPerComposite` (192,000 bytes) per bundle. Each child names the stream it is stored on, and each stream's
  events are contiguous and in (stream, version) order.
- **Two tenants never share a bundle.** A scope is a tenant; mixing them would put one tenant's events on another's
  session.
- **The receiver files each child under its own stream** and answers each stream's ledger bucket, as before.

| Answer shape | Messages per answered bucket |
| --- | --- |
| 50 one-event streams, one tenant | 1.0 before, 0.02 now |
| 50 one-event streams over five tenants | 1.0 before, 0.1 now |
| A 500-event page of one-event streams | 1.0 before, 0.002 now |
| 10 streams of 120 events | 1.0 before, 0.3 now |

{verified: RedeliveryPumpAnswerBundlingTests.Measurement_MessagesPerAnsweredBucket_BeforeAndAfterAsync}

#### One session per answer {#answer-session-key}

A stream larger than one bundle, or one split across two selection pages, must still arrive in order. Every bundle of
an answer therefore rides one broker session, `RedeliveryPump.AnswerSessionFor(origin, replyTopic, requester, scope)`:
a [name-based id](../fundamentals/identity/whizbang-ids#name-based-ids) of the answering origin, the reply topic, the
requester the answer is directed at, and the scope.

| Part of the key | Why it is there |
| --- | --- |
| Derived, not minted | Every page of one selection and every instance of the origin derive the same session, so a stream's bundles keep FIFO on the receiver |
| The scope | Tenants get separate sessions, so one tenant's answer never waits behind another's |
| The origin and the requester | Answers from different origins, or to different requesters, are not serialized behind each other |
| The reply topic | An answer on one topic never shares a session with one on another |

Answers to one requester for one tenant are serialized behind each other, which costs little: one bundle now carries
what was up to hundreds of messages. A backfill keeps its own session (`BundleStreamId`), which wins over the answer key.

Bundles leave in the order they were selected. Since #2311 the origin publishes an answer through
`RedeliveryPump.BeginAnswer`, which holds back each page's last bundle until the next page is selected or the answer
ends, then sends it ahead of the next page's bundles, so the order on the session is unchanged and only the answer's
last bundle says nothing more follows ([a whole-type answer is judged as a whole](#a-whole-type-answer-is-judged-as-a-whole)).
{verified: RedeliveryPumpWindowTests.BeginAnswer_OverSeveralPublishes_HoldsBackEachLastBundle_AndEndsOnlyOnCompleteAsync, RedeliveryRequestReceptorTests.Receptor_AnAnswerWhoseLastPageIsFull_StillEndsWithItsLastBundleAsync}

{verified: RedeliveryPumpAnswerBundlingTests.AnswerSessionFor_IsDerived_AndSeparatesOrigins_Requesters_Topics_AndScopesAsync, RedeliveryPumpAnswerBundlingTests.AnswerSessionFor_WithoutATopic_ThrowsAsync, RedeliveryWindowAnswerTests.OrdinaryRequest_SelectedInPages_ShipsEveryPageOnOneSession_SoAStreamSplitAcrossPagesStaysInOrderAsync}

#### Only a requester that asks gets the new shape {#accepts-stream-spanning-bundles}

A requester on an earlier release files every child of a bundle under the bundle's own stream, so a stream-spanning
bundle would land every child on one wrong stream. The shape is therefore gated by the requester:
`RequestRedeliveryCommand.AcceptsStreamSpanningBundles` is set on every request this release sends (the repair drain,
the audit's repairs, a checkpoint gap's repair and operator redelivery; a paced backfill keeps its own session), and the origin answers across streams only when it is set
(`RedeliveryPump.BundleAcrossStreams`). A request from an earlier release has no such field, reads as false, and is
answered one stream per bundle as before.

:::warning
**Rolling deploy of the requesting service.** An instance still on a release before v0.2626.0 that receives a
stream-spanning answer requested by an upgraded instance files its children under the answer's session key. Finish
the rollout of a requesting service before the next repair cycle.
:::

#### What a stream-spanning answer marks {#stream-spanning-answer-marks}

{verified: IntegrityRepairAnswerSqlTests.RecordBundleAnswer_ABundleSpanningStreams_AnswersEveryStreamsBucketAsync, IntegrityRepairAnswerSqlTests.RecordBundleAnswer_ABundleSpanningStreams_MarksUnchangedOnlyWhenTheWholeBundleChangedNothingAsync}

A bundle answers the bucket of every stream it carried. A bundle that changed nothing still marks its buckets
[unchangeable at commit](#unhealable-recorded-at-commit), under the [coverage rule](#an-answer-marks-only-what-it-covered).
A bundle that changed anything marks none of them: a stream whose events were all present, bundled with a stream the
answer repaired, is answered, and is marked by the next answer to it that changes nothing.

### A repair answer fits the transport {#a-repair-answer-fits-the-transport}

{verified: RedeliveryPumpTransportLimitTests.Publish_AnEventLargerThanTheTransportLimit_IsRefused_AndEveryOtherEventShipsAsync, RedeliveryPumpTransportLimitTests.Publish_ABundleOverTheTransportLimit_IsSplitUntilEachPartFits_InOrderAsync, RedeliveryPumpTransportLimitTests.Publish_WithoutATransportLimit_ShipsTheOversizedEvent_AsBeforeAsync, RedeliveryPumpTransportLimitTests.Publish_WhenTheServiceOffloadsBodies_TheOversizedEventShipsAsAClaimAsync, RedeliveryPumpTransportLimitTests.PublishAnswer_ARefusedEvent_NamesItsStreamPartial_AndTheAnswerStillCompletesAsync, RedeliveryWindowAnswerTests.Ordinary_AnEventLargerThanTheTransportLimit_IsRefusedAndCounted_AndTheRestIsAnsweredAsync, RedeliveryWindowAnswerTests.Ordinary_WithBodyOffloadConfigured_TheOversizedEventShipsThroughTheHookChainAsync}

`MaxBytesPerComposite` bounds a bundle by the raw length of the stored bodies it carries. That bounds the origin's
memory, but it is not what the broker measures: the serialized envelope adds the children's type names, ids, streams
and positions, the hop and the answer's own fields, and a single body can be larger than the budget on its own. A bundle
could therefore serialize over the transport's message size limit (Azure Service Bus standard: 256 KB), the broker
refused it, the send was retried until the serve failed, and the request was never answered, so every event it named,
not only the large one, stayed missing (#2704).

When the transport reports a limit (`ITransport.MaxMessageSizeBytes`), the origin now measures each planned bundle as it
serializes it and fits it to the limit less `TransportHeadroomBytes` (16 KB by default, for the broker's headers and the
answer fields stamped at publish):

1. **Split.** A bundle over the limit is split in half, and each half again, until each part fits. Order is kept: a
   stream's events stay contiguous and in version order, on the answer's one session.
2. **Offload.** An event too large to fit alone ships when the service offloads message bodies (a body store is
   configured, see [the message body store](/v1.0.0/fundamentals/offloads/message-body-store)): every bundle runs through
   the same post-serialize hooks the outbox's publishes run, so the body-offload hook sends it as a claim, which the
   receiver rehydrates on receive.
3. **Refuse.** Without a body store, an event too large to fit alone is left out of the answer. The rest of the answer
   ships; the event's stream is named partial on the answer's bundle (`AnsweredPartialStreamIds`), so the receiver
   never marks its bucket covered by an answer that did not carry it, and the refusal is counted on
   `whizbang.stream_integrity.redelivery_events_refused` (tag `reason`: `too_large`) and logged at Warning with the
   first event's id. A selection whose every event is refused publishes nothing, and the answer still ends with the
   bundles it has.

A transport with no limit (RabbitMQ, the in-process transport) is not measured, and every bundle ships as before. The
receiver needs no change: a split answer is more bundles of the same answer, a claim is rehydrated like any other, and a
partial stream is the shape [an answer that covers only part of a stream](#an-answer-marks-only-what-it-covered) already
has.

**Design choice: measure the serialized bundle, rather than tighten the raw-byte budget.** Any fixed allowance for the
envelope is wrong for some bodies (an escaped or non-ASCII body serializes larger than its stored length), and no budget
fits a single body that is itself over the limit. Measuring costs one serialization per bundle, and only on a transport
with a limit.

| Setting (`Whizbang:Redelivery:`) | Default | Meaning |
| --- | --- | --- |
| `TransportHeadroomBytes` | `16384` | Bytes kept free under the transport's message size limit for broker headers and the answer's own fields |

### Repair reads the archive through {#repair-reads-the-archive-through}
{verified: ThreeServiceArchivedRedeliveryTests.AConsumerMissingPartOfAStreamTheOriginArchived_IsRepairedFromTheArchive_AndItsSealPassesItAsync, ThreeServiceArchivedRedeliveryTests.AnArchivedEventTheOriginCanNoLongerRead_StaysADeficit_AndTheSealNeverPassesItAsync, ThreeServiceArchivedRedeliveryTests.TheRepairedEvents_CarryThePositionsAndVersionsTheOriginRecordedAtArchiveTime_AsLiveRedeliveryWouldAsync, RedeliveryArchiveReadThroughTests.Ordinary_ShipsTheArchivedEventsItWrote_BeforeItsLiveOnes_WithTheirPositionsAndVersionsAsync, RedeliveryArchiveReadThroughTests.Window_MergesArchivedAndLiveEventsInCommitOrder_AndAnswersWhereItStoppedAsync, RedeliveryArchiveReadThroughTests.Ordinary_WithTheReadThroughOff_NeverAsksTheArchive_AndAnswersFromTheLiveStoreAsBeforeAsync, RedeliveryArchiveReadThroughTests.Ordinary_AtTheArchiveBudget_ShipsWhatItRead_LeavesTheRest_AndSaysSoAsync, RedeliveryArchiveReadThroughTests.Ordinary_TheArchiveBudgetInBytes_StopsAtTheObjectPastIt_ButAlwaysReadsTheFirstAsync, RedeliveryArchiveReadThroughTests.Ordinary_AnArchiveObjectThatCannotBeRead_IsLeftOut_ItsStreamNamedPartial_AndCountedAsync, RedeliveryArchiveReadThroughTests.Window_StoppedByTheArchiveBudget_EndsJustBelowWhatItLeft_AndTheNextWindowReadsOnAsync, RedeliveryArchiveReadThroughTests.Window_AnArchivedEventThatCannotBeRead_IsPassed_NotShipped_AndItsStreamNamedPartialAsync}

A repair answer selected from the origin's live event store only. Once an origin archived a stream, an answer for any
of its events brought nothing, so a consumer that had missed part of the stream held a deficit no repair could fill,
and its seal on that origin stayed below the stream for good
([#2970](https://github.com/whizbang-lib/whizbang/issues/2970)).

An origin now reads its archive through for the events **it wrote** and has archived: rows of the archive table
(`wh_event_archive`, written by the table store and the archiving truncate), and events in the objects of an
[object store](#events-archived-to-an-object-store-keep-their-position), found through the positions the archive
recorded for them (`wh_archived_event_positions`) and read through the archive coordinator, with its location check,
its replicas and its checksum. A repaired event carries the position and version the origin recorded when it archived
the event, exactly as a live redelivery would.

- **An ordinary answer** (named events, streams or types) selects the archived part of its selection first, the older
  history, in commit order up to the request's bound, and ships it before the live part. It reads the archive in pages
  of whole objects, so each object is read at most once per answer.
- **A window answer** ([paced backfill](#paced-backfill)) merges the archived and the live events of the window in
  commit order. The archive is selected no further than the live page reached, so neither runs past the other.
- **A selection reads positions only**, never a body: one index range per named event, stream or type, in commit
  order under the selection's limit. A request that names no event, stream or type selects nothing from the archive,
  because no index bounds it.

```mermaid{caption="An origin answering a repair reads its archive first, within the answer's archive budget, then its live store; an archived event it cannot read is reported and stays a deficit at the consumer." tests=["ThreeServiceArchivedRedeliveryTests.AConsumerMissingPartOfAStreamTheOriginArchived_IsRepairedFromTheArchive_AndItsSealPassesItAsync", "ThreeServiceArchivedRedeliveryTests.AnArchivedEventTheOriginCanNoLongerRead_StaysADeficit_AndTheSealNeverPassesItAsync", "RedeliveryArchiveReadThroughTests.Ordinary_AtTheArchiveBudget_ShipsWhatItRead_LeavesTheRest_AndSaysSoAsync", "RedeliveryArchiveReadThroughTests.Ordinary_AnArchiveObjectThatCannotBeRead_IsLeftOut_ItsStreamNamedPartial_AndCountedAsync"]}
sequenceDiagram
    autonumber
    participant C as Consumer
    participant O as Origin (redelivery receptor)
    participant P as Archive positions
    participant S as Archive table and objects
    participant L as Live event store
    C->>O: redelivery request (events, streams or types)
    O->>P: select archived positions it wrote, in commit order, up to the bound
    O->>S: read each object once, while the archive budget admits it
    S-->>O: events, or unreadable (missing, failed check, not held)
    O->>L: select the live part of the selection
    O-->>C: bundles: archived events first, then live, and streams left partial are named
    Note over C: an event never shipped stays a deficit, and the seal never passes it
```

**The budget.** One answer reads at most `Whizbang:Redelivery:MaxArchiveObjectsPerAnswer` archive objects (default
32) and `MaxArchiveBytesPerAnswer` stored bytes (default 64 MiB), measured from the sizes the archive recorded before
any object is read. An object holds a run of one stream's events and is read whole however few of them the answer
needs, so the budget bounds what one answer costs storage and memory. The answer's first object is always read,
whatever its size, so an answer always makes progress. An answer that reaches the budget stops there, names the streams
it left partial, and is counted on `whizbang.stream_integrity.redelivery_answers_capped` with `kind=archive_budget`;
the next ask goes on from there. A window stopped by the budget ends just below the position it left. Setting
`MaxArchiveObjectsPerAnswer` to 0 turns the read-through off: answers select from the live store only, as before.

**What is never shipped.** An event whose object is missing, cannot be read, fails its check, or is recorded in a
location this service is not configured for, and an event its object does not hold although the index places it there,
is left out, logged once per object, and counted on `whizbang.stream_integrity.redelivery_events_refused` with
`reason=archive_unreadable`. Its stream is named partial, and the event stays a deficit at the consumer, which never
seals over it. An object that no manifest row names any more was restored or deleted since the selection: its events
are live again or gone for good, and are not reported. An object still awaiting the read-back of its positions cannot
be selected yet; its stream is named partial when the request named it.

**Four indexes**, [built concurrently after the migrations](../operations/infrastructure/migrations#indexes-built-after-the-migrations),
serve the selection. Until they are built the same read answers, more slowly.

| Index | On | Serves |
|---|---|---|
| `idx_event_archive_written_type_commit` | `wh_event_archive (event_type, commit_sequence)`, partial on rows this service wrote with a commit sequence | a named type's archived history |
| `idx_event_archive_written_stream_commit` | `wh_event_archive (stream_id, commit_sequence)`, same predicate | a named stream's archived history |
| `idx_archived_event_positions_type_commit` | `wh_archived_event_positions (event_type, commit_sequence)` | a named type's events archived into objects |
| `idx_archived_event_positions_stream_commit` | `wh_archived_event_positions (stream_id, commit_sequence)` | a named stream's events archived into objects |

| Choice | Why | Verified |
|---|---|---|
| Archived events ship before live ones in an ordinary answer. | The archive holds the older history; shipping it first keeps a stream's repair in commit order. | {verified: RedeliveryArchiveReadThroughTests.Ordinary_ShipsTheArchivedEventsItWrote_BeforeItsLiveOnes_WithTheirPositionsAndVersionsAsync} |
| A window merges both sources in commit order. | A window answers a range of commit order; it must stop at one point of it so the next window reads on from there. | {verified: RedeliveryArchiveReadThroughTests.Window_MergesArchivedAndLiveEventsInCommitOrder_AndAnswersWhereItStoppedAsync, RedeliveryArchiveReadThroughTests.Window_StoppedByTheArchiveBudget_EndsJustBelowWhatItLeft_AndTheNextWindowReadsOnAsync} |
| Only events the origin wrote are read through. | An origin answers only for its own events ([redelivery ships only what the origin wrote](#redelivery-ships-only-what-the-origin-wrote)). | {verified: ArchivedRedeliverySourceTests.Select_AReceivedEvent_AndAnotherTenantsEvent_AreNotSelectedAsync} |
| The budget is decided before a byte is fetched, and the first object is always read. | An object is read whole, so its cost is known from the manifest; one oversized object must not stall a repair forever. | {verified: RedeliveryArchiveReadThroughTests.Ordinary_TheArchiveBudgetInBytes_StopsAtTheObjectPastIt_ButAlwaysReadsTheFirstAsync, ArchivedRedeliverySourceTests.Read_TheBudget_LeavesTheObjectsPastIt_ForTheNextAnswerAsync} |
| An unreadable object is reported, never sealed over. | The event still exists at the origin's digest; shipping nothing and staying a deficit is the truth, and a seal over it would hide a loss. | {verified: ThreeServiceArchivedRedeliveryTests.AnArchivedEventTheOriginCanNoLongerRead_StaysADeficit_AndTheSealNeverPassesItAsync, ArchivedRedeliverySourceTests.Read_AMissingObject_IsReportedUnreadable_AndTheRestIsReadAsync, ArchivedRedeliverySourceTests.Read_AnObjectThatFailsItsCheck_IsReportedUnreadableAsync} |
| A cancellation is never taken for an unreadable object. | A canceled answer says nothing about the object; reporting it would raise a false loss. | {verified: ArchivedRedeliverySourceTests.Read_CanceledWhileReadingAnObject_IsNotTakenForAnUnreadableObjectAsync} |
| A selection that names nothing reads nothing. | No index bounds it; it would read the whole archive. | {verified: ArchivedRedeliverySourceTests.SelectSql_ForARequestNamingNoEventStreamOrType_IsRefusedAsync} |
| `MaxArchiveObjectsPerAnswer = 0` turns the read-through off. | An operator can return to live-only answers without a deploy. | {verified: RedeliveryArchiveReadThroughTests.Ordinary_WithTheReadThroughOff_NeverAsksTheArchive_AndAnswersFromTheLiveStoreAsBeforeAsync} |

```json{title="Bound the archive read-through" description="The per-answer archive budget, shown with its defaults (67108864 bytes = 64 MiB); 0 objects turns the read-through off." category="Configuration" difficulty="ADVANCED" tags=["stream-integrity", "redelivery", "archive", "configuration"] tests=["RedeliveryArchiveReadThroughTests.Ordinary_AtTheArchiveBudget_ShipsWhatItRead_LeavesTheRest_AndSaysSoAsync", "RedeliveryArchiveReadThroughTests.Ordinary_WithTheReadThroughOff_NeverAsksTheArchive_AndAnswersFromTheLiveStoreAsBeforeAsync"]}
{
  "Whizbang": {
    "Redelivery": {
      "MaxArchiveObjectsPerAnswer": 32,
      "MaxArchiveBytesPerAnswer": 67108864
    }
  }
}
```

**Rolling deploys.** Nothing on the wire changes: a consumer on any release receives the archived events as ordinary
repair bundles. An origin on an earlier release still answers from its live store only.

### An answer marks only what it covered {#an-answer-marks-only-what-it-covered}

{verified: IntegrityAnswerCoverageSqlTests.RecordBundleAnswer_AWindowedAnswer_LeavesAWholeHistoryBucketRepairable_ButAnsweredAsync, IntegrityAnswerCoverageSqlTests.RecordBundleAnswer_AWholeHistoryAnswerThatStoredNothing_MarksAWholeHistoryBucketAsync, IntegrityAnswerCoverageSqlTests.RecordBundleAnswer_AWindowedBucket_IsMarkedOnlyByAnAnswerThatCoversItsWindowAsync, IntegrityAnswerCoverageSqlTests.RecordBundleAnswer_AnAnswerCarryingTheNamedMissingEvent_MarksHoweverNarrowItsWindowAsync, IntegrityAnswerCoverageSqlTests.MarkUnhealable_WithAWindow_MarksOnlyTheRowsTheAnswerCoveredAsync, RedeliveryAnswerCoverageTests.Reconcile_AWindowedAnswerThatChangedNothing_LeavesTheBucketRepairableAsync, RedeliveryAnswerCoverageTests.Reconcile_AWholeHistoryAnswerThatChangedNothing_MarksTheBucketAsync}

A redelivery answer is a reply to one request, and a request names a window of the origin's commit sequences. Audit
repairs and bulk backfills ask for the window their comparison looked at, often the recent one. An answer for a recent
window carries only the stream's recent events, and a consumer that is missing older events usually holds the recent
ones already. Such an answer stores nothing, which says only that nothing **inside its window** was missing. It says
nothing about events before the window.

Before this rule, a bundle that stored nothing marked every bucket it touched as [unhealable](#unhealable-buckets). A
bucket whose missing events lay outside the window was marked too, and most of those were whole-history deficits (a
ledger row with no stamped window) that had never had a repair request of their own: another request's answer had
passed through their stream. Repair then stopped on real gaps, and the buckets stayed marked until a local change happened to re-arm
them.

**The origin says which window it answered.** Every bundle of an answer echoes the requested window:
`RedeliveryComposite.AnswersWindow` is true, and `AnsweredFromCommitSequence` (exclusive, null = from the beginning)
and `AnsweredToCommitSequence` (inclusive, null = to the head) carry the bounds, in the request's units. The origin
publishes answers through `RedeliveryPump.PublishAnswerAsync`, which stamps the window on every bundle it builds. A
[paced backfill](#paced-backfill) page echoes the commit sequences that page covered: from the previous page's last
event through its own last event, or through the window's ceiling when the page ran out. Each bundle also says
whether more of its answer follows (`RedeliveryComposite.AnswerContinues`, read back as
`RedeliveryAnswerWindow.Continues`, #2311): true on every bundle of an answer but its last. Per-stream buckets are
judged by each bundle as below whatever it says; the flag matters for the
[type lane](#a-whole-type-answer-is-judged-as-a-whole). A bundle from an origin on an earlier release reads as the
answer's last.
{verified: RedeliveryPumpWindowTests.PublishAnswer_EveryBundleButTheLast_SaysTheAnswerContinuesAsync, RedeliveryPumpWindowTests.Publish_ThatAnswersNoWindow_SaysNothingContinuesAsync, RedeliveryPumpWindowTests.PublishAnswer_EchoesTheAnsweredWindowOnEveryBundle_AndPublishSaysNoneAsync, RedeliveryWindowAnswerTests.OrdinaryRequest_EveryBundleEchoesTheRequestedWindowAsync, RedeliveryWindowAnswerTests.OrdinaryRequest_NamingEvents_EchoesTheRequestedWindowOnTheNamedAndTheFallbackBundlesAsync, RedeliveryWindowAnswerTests.Window_EachPagesBundlesEchoTheSequencesThatPageCoveredAsync, RedeliveryAnswerCoverageTests.Composite_SaysItsWindow_OnlyWhenTheOriginEchoedOneAsync, RedeliveryAnswerCoverageTests.Window_IsWholeHistory_OnlyWithNeitherBoundAsync}

**The coverage rule.** For a bundle that changed nothing, the receiver marks a bucket unhealable only when one of these
holds:

| The answer | Marks the bucket |
| --- | --- |
| Its window includes the ledger row's compared window (`window_from`, `window_until`) | Yes |
| The row is whole-history (no stamped window) and the answer is whole-history too (neither bound set) | Yes |
| It carried the row's [named missing event](#one-missing-event-is-named) (`missing_event_id`), however narrow its window | Yes |
| The store refused to restore one of its events because the stream was truncated here | Yes, always: the refusal itself is the proof |
| Anything else: a window narrower than the row's, or a windowed answer to a whole-history row | No: answered, still repairable |

```mermaid{caption="How a bundle that stored nothing judges each bucket it touched: only an answer that covered the bucket's deficit marks it; any other bucket is answered and stays repairable." tests=["IntegrityAnswerCoverageSqlTests.RecordBundleAnswer_AWindowedAnswer_LeavesAWholeHistoryBucketRepairable_ButAnsweredAsync", "IntegrityAnswerCoverageSqlTests.RecordBundleAnswer_AWholeHistoryAnswerThatStoredNothing_MarksAWholeHistoryBucketAsync", "IntegrityAnswerCoverageSqlTests.RecordBundleAnswer_AWindowedBucket_IsMarkedOnlyByAnAnswerThatCoversItsWindowAsync", "IntegrityAnswerCoverageSqlTests.RecordBundleAnswer_AnAnswerCarryingTheNamedMissingEvent_MarksHoweverNarrowItsWindowAsync", "RedeliveryAnswerCoverageTests.Reconcile_AnAnswerThatDoesNotSayItsWindow_MarksAsBeforeAsync"]}
flowchart TD
  B[A bundle that changed nothing touches a bucket] --> R{Restore refused: stream truncated here?}
  R -- yes --> M[Marked unhealable]
  R -- no --> K{Did the origin say its window?}
  K -- no, an older origin --> M
  K -- yes --> N{Carried the row's named missing event?}
  N -- yes --> M
  N -- no --> C{Window includes the row's compared window?}
  C -- yes --> M
  C -- no --> A[Answered, still repairable]
  classDef stopped fill:#f8d7da,stroke:#dc3545,stroke-width:2px
  classDef open fill:#d4edda,stroke:#28a745,stroke-width:2px
  class M stopped
  class A open
```

Why each choice:

- **Coverage, not presence, decides.** "Every event the answer carried was already here" proves the bucket is beyond
  repair only for the events the answer could have carried. Requiring the answer's window to include the row's
  compared window keeps the mark for the case it was built for, an answer that covered the gap and still changed
  nothing, and drops it everywhere else.
- **A whole-history row needs a whole-history answer.** A row with no stamped window records a deficit somewhere in
  the stream's history, so no bounded window can be shown to include it.
- **The named missing event counts as coverage (#2103).** A row that names its one missing event is fully answered by
  a bundle that carried that event: if it still stored nothing, the event is held under another origin or stream, and
  asking again cannot change that.
- **The answer is still recorded.** A bucket left repairable is marked answered all the same, so it stops
  [waiting for its answer](#repair-waits-for-its-answer) and is claimed again only after the next comparison sights it.
  Recording it costs nothing extra, and not recording it would leave the row waiting out `RepairAnswerTimeoutMinutes`
  for an answer that already came.
- **An origin that does not say its window marks as before.** A bundle from an origin on an earlier release has
  `AnswersWindow` false (a missing field reads as false), and the receiver cannot tell what it covered, so it judges the
  bucket as it always did. Guessing "not covered" would leave a real unhealable bucket asking forever; marking as before
  keeps the existing behavior until the origin upgrades.
  {verified: RedeliveryAnswerCoverageTests.Reconcile_AnAnswerThatDoesNotSayItsWindow_MarksAsBeforeAsync, RedeliveryAnswerCoverageTests.TheDrain_APayloadRecordedBeforeTheWindow_MarksAsBeforeAsync}
- **The window travels with the deferred reconcile.** The commit-time answer and the maintainer's
  [deferred reconcile](#unhealable-recorded-at-commit) both judge with the same window, so neither marks what the other
  left repairable. A reconcile queued by an earlier release carries no window and marks as before.
  {verified: RedeliveryAnswerCoverageTests.Reconcile_GivesTheCommitTimeRecordTheAnsweredWindowAsync, RedeliveryAnswerCoverageTests.TheDrain_ReadsTheWindowBack_AndAWindowedAnswerLeavesTheBucketRepairableAsync, CoordinatorIntegrityRepairLedgerUnhealableTests.MarkUnhealable_WithAWindow_GivesTheStoreTheWindowAndTheEventsAsync}
- **Older pods keep working during a rolling upgrade.** Migration 357 adds the window to
  `wh_integrity_record_bundle_answer` as trailing parameters with defaults, so a call from an earlier release still
  resolves and marks as before. The reconcile's mark goes through a new function,
  `wh_integrity_mark_unhealable_covered_batch`, rather than a second arity of `wh_integrity_mark_unhealable_batch`,
  because the framework keeps exactly one overload per function. The rule itself lives in one helper,
  `_wh_integrity_answer_covers`, which both call. It is evaluated only on ledger rows the call already found by primary
  key, so the plan of the hot statement is unchanged.

**The one-time correction.** Rows an earlier release marked this way do not repair themselves: an unhealable row is
never asked for again until a local change re-arms it. Migration 357 therefore runs
`wh_integrity_rearm_narrow_answers()` once per database (a `wh_settings` marker, `integrity_rearm_narrow_answers_version`,
makes later runs change nothing). It clears the mark and the answer on every per-stream, whole-history row that is
marked unhealable with no repair attempt of its own: such a row was marked by another request's answer, which never
had to cover it. The paced drain then claims it and asks for its whole history; a whole-history answer that still
stores nothing marks it again, correctly. Which answer marked a row is not recorded, so a row with attempts of its own,
or a windowed row, is left alone; a wrongly marked one of those is re-armed by its next local change.
{verified: IntegrityAnswerCoverageSqlTests.Correction_ReArmsWholeHistoryRowsMarkedWithoutAnAttemptOfTheirOwn_OnceAsync}

The correction is a migration step, not a [maintenance](../operations/workers/housekeeping-arbitration.md#the-settledness-gate) step, on
purpose. Maintenance waits for an idle service, and a service whose repair stalled this way, with a backlog of real gaps, may never be idle,
which is exactly when the rows matter. The pass is bounded by the ledger, which is capped, reads it once and writes only
the rows it re-arms.

**A bundle that carried a stream only in part never marks it (#2149).** An answer is split: across bundles by the
origin's count and byte bounds, across the pages of its (stream, version) selection, and at its `MaxEventsPerRequest`
cap. Every bundle claims the answer's window, so a bundle that carried only part of a stream, all of it already stored,
used to mark the stream's bucket although the stream's missing events were in another bundle or past the cap. Each
bundle now names the streams it carries only in part (`RedeliveryComposite.AnsweredPartialStreamIds`, read back as
`RedeliveryAnswerWindow.PartialStreamIds`): the pump names a stream it split across bundles, including bundles that
span streams, and an ordinary answer names a stream that runs across a page or stops at the cap. Such a stream's bucket
is recorded as answered and stays repairable, in the commit-time record (migration 410 adds the partial streams to
`wh_integrity_record_bundle_answer`) and in the deferred reconcile, whose record carries them. A bundle holding a
partial stream of a type does not mark that type's [whole-type request](#a-whole-type-answer-that-brings-nothing-stops-the-asking)
either. A refused bucket is still marked, and a stream carried whole is judged by the window as before. A paced backfill
page's window already stops at the commit sequence the page reached, so only its bundle splits name partial streams.
A full page names its last stream even when that stream happened to end there; that only leaves the bucket repairable
for another try. A bundle from an origin on an earlier release names none and is judged as before.
{verified: RedeliveryPumpWindowTests.PublishAnswer_AStreamSplitAcrossBundles_IsNamedPartialInEach_AWholeStreamInNoneAsync, RedeliveryPumpWindowTests.PublishAnswer_AStreamTheCallerSaysContinues_IsNamedPartialInTheBundleThatCarriesItAsync, RedeliveryRequestReceptorTests.Receptor_AStreamThatRunsAcrossPages_IsNamedPartialOnEveryPageItIsOnAsync, RedeliveryRequestReceptorTests.Receptor_AStreamCutAtTheOriginsCap_IsNamedPartialAsync, RedeliveryRequestReceptorTests.Receptor_StreamsThatEndInsideTheLastPage_AreNotNamedPartialAsync, IntegrityAnswerCoverageSqlTests.RecordBundleAnswer_AStreamTheBundleCarriedOnlyInPart_IsAnsweredButStaysRepairableAsync, IntegrityAnswerCoverageSqlTests.RecordBundleAnswer_AnotherStreamCarriedInPart_DoesNotStopTheMarkOfAStreamCarriedWholeAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_ABundleThatCarriedAStreamOfTheTypeInPart_LeavesTheTypeLaneRepairableAsync, RedeliveryAnswerCoverageTests.TheDrain_ReadsThePartialStreamsBack_AndLeavesTheirBucketsRepairableAsync}

### An answer heals a gap already closed {#an-answer-heals-a-gap-already-closed}
{verified: IntegrityHealPathsSqlTests.RecordBundleAnswer_AWholeTypeRowWhoseEventsAreStoredHere_IsHealedByAnAnswerThatBringsNothingAsync, IntegrityHealPathsSqlTests.RecordBundleAnswer_AWholeTypeAnswerJudgedOnceAllOfItIsIn_HealsTheTypeLaneItSettlesAsync, IntegrityHealPathsSqlTests.RecordBundleAnswer_AWholeTypeRowWhoseLocalFoldDiffers_IsStillMarkedAsync, IntegrityHealPathsSqlTests.RecordBundleAnswer_APerStreamRowComparedOverTheWholeHistory_IsHealedWhenItsFoldMatchesAsync, IntegrityHealPathsSqlTests.RecordBundleAnswer_ARowAlreadyMarked_IsHealedWhenItsFoldMatches_WithoutClosingItTwiceAsync, IntegrityHealPathsSqlTests.RecordBundleAnswer_ARowWithAWindow_IsNotHealedByTheWholeHistoryFoldAsync, IntegrityHealPathsSqlTests.RecordBundleAnswer_ABucketTheAnswerBroughtAnEventFor_IsNotHealedAtCommitAsync, IntegrityHealPathsSqlTests.LocalMatchesOrigin_AnOriginDigestOfZero_MatchesNothingAsync, RedeliveryAnswerCoverageTests.Reconcile_ABucketTheAnswerFoundHealed_IsReportedAsHealed_NotMarkedAsync}

An answer that brings nothing new used to [mark](#unhealable-buckets) its row as one repair cannot change without
comparing the bucket again. When this service already held the events (the gap closed through ordinary delivery, or a
checkpoint overtook data still in transit), the row then stayed open for good and pinned the origin's seal
([#2699](https://github.com/whizbang-lib/whizbang/issues/2699)).

**What heals.** Before the commit-time record marks anything, it folds again every row compared over the whole history
(no window) whose bucket the bundle carried whole with every event already present: a per-stream bucket, a type lane
whose (tenant, type) had every event present in the bundle, or a type lane a completed
[whole-type answer](#a-whole-type-answer-is-judged-once-all-of-it-is-in) settles. When this service's stored digest of
the bucket (the stream, or every stream of the type for a type lane) equals the origin digest the row recorded, the
row is removed as healed instead of marked (`wh_integrity_record_bundle_answer_with_heals`, migration 798). The answer lists it in
`IntegrityBundleAnswer.Healed`, the reconcile logs it once at Information, and a row that was still open counts once on
`ledger_buckets_closed` with `how=healed` (a row a mark had already closed is not closed again).

**What still marks.** A fold that disagrees with the origin, a row with a window that a whole-history fold does not
measure (a row with a window is folded over its window when its origin digest is known; see
[a windowed gap already closed is healed](#a-windowed-gap-already-closed-is-healed)), a bucket the bundle brought an event for (its fold changes once the
event is stored, and the next comparison judges it), and an origin digest of zero (an empty bucket folds to zero, so
equality would prove nothing).

**Why fold again rather than count.** Equality of the fold with the origin's own digest is proof: it says this service
holds exactly the events the origin counted. A count, such as "the answer carried at least the deficit", is not: the
events can be present here under another origin's lane, or uncounted by this side's digest, and the next comparison
would report the deficit again, ask again, and heal again, the loop the mark exists to stop. A windowed row with no single window digest is left to
the paths that compare windows: a per-stream row is re-checked once answered
([answered rows first](#answered-rows-are-rechecked-first)), and a type lane is healed by a
[proven surface](#a-proven-surface-heals-every-type-lane).

**Cost.** The fold runs only for those rows, reading `wh_stream_digests` by its primary key (a stream) or its
(origin, tenant, type) prefix (a type lane), and the rows it removes are locked in primary key order only when one is
found, so a bundle with nothing to heal takes the single lock it took before.

#### A windowed gap already closed is healed {#a-windowed-gap-already-closed-is-healed}
{verified: IntegrityLedgerWindowUnionSqlTests.RecordBundleAnswer_AWindowedRowWhoseGapAlreadyClosed_IsHealedNotMarkedAsync, IntegrityLedgerWindowUnionSqlTests.RecordBundleAnswer_AWindowedRowWhoseWindowFoldDiffers_IsStillMarkedAsync, IntegrityLedgerWindowUnionSqlTests.RecordBundleAnswer_ARowWhoseWindowJoinsTwoComparisons_IsNotFoldedByEitherDigestAsync, IntegrityLedgerWindowUnionSqlTests.WindowMatchesOrigin_IsTheComparisonsFoldOfTheWindow_AndZeroMatchesNothingAsync}

When one comparison compared a row's whole window, the row keeps the origin's digest of that window. Before an answer
that brought nothing marks such a row, this service folds the bucket again over the window, with the comparison's own
rule and no settle wait, and removes the row as healed when the fold equals the origin's digest: the gap closed through
ordinary delivery before the answer came (migration 974). A row whose window
[joins several comparisons](#a-row-covers-every-window-it-diverged-in) has no single digest, so no fold can prove it; an
answer that covers all of it and brings nothing marks it.

```mermaid{caption="Before an answer that brought nothing marks a row, the row is folded over what its origin digest describes: the whole stream, or its one comparison's window." tests=["IntegrityLedgerWindowUnionSqlTests.RecordBundleAnswer_AWindowedRowWhoseGapAlreadyClosed_IsHealedNotMarkedAsync", "IntegrityLedgerWindowUnionSqlTests.RecordBundleAnswer_ARowWhoseWindowJoinsTwoComparisons_IsNotFoldedByEitherDigestAsync"]}
flowchart TD
  A[Answer brings nothing new] --> B{Row has a window?}
  B -- no --> C[Fold the whole stream; heal when equal]
  B -- yes --> D{Window digest known?}
  D -- yes --> E[Fold the window; heal when equal]
  D -- no --> F{Answer covers the whole window?}
  E -- not equal --> F
  C -- not equal --> F
  F -- yes --> G[Mark unhealable]
  F -- no --> H[Answered; stays repairable]
```

### An answer heals a gap another answer filled {#an-answer-heals-a-gap-another-answer-filled}
{verified: IntegrityAnswerStoredByAnotherAnswerSqlTests.RecordBundleAnswer_ASecondAnswerFindingTheEventsTheFirstStored_HealsTheBucket_AndMarksNothingAsync, IntegrityAnswerStoredByAnotherAnswerSqlTests.RecordBundleAnswer_TwoAnswersCommittedConcurrently_HealTheBucket_AndNeitherMarksItAsync, IntegrityAnswerStoredByAnotherAnswerSqlTests.RecordBundleAnswer_EventsReceivedBeforeTheDeficitWasRecorded_StillMarkTheBucketUnchangedAsync, IntegrityAnswerStoredByAnotherAnswerSqlTests.MarkUnhealableBatch_ABucketWhoseEventAnAnswerStoredAfterTheDeficit_IsNotMarkedAsync, IntegrityAnswerStoredByAnotherAnswerSqlTests.MarkUnhealableBatch_ABucketWhoseEventsAllPredateTheDeficit_IsMarkedAsync}

Two answers can carry the same missing events: a deficit asked for twice, or a commit that failed (for example on the
deadlock the inbox store's [lock order](../fundamentals/work-coordinator/handler-commit#lock-order) now prevents) and
was retried while another answer landed. The first answer stores the events. The second finds every one of them
present, and before [#2897](https://github.com/whizbang-lib/whizbang/issues/2897) it was judged to have changed
nothing: the bucket was [marked](#unhealable-buckets) as one repair cannot change, stopped being requested, and a
Warning said `Repair cannot change ...` although repair had just filled it. The fold of
[an answer heals a gap already closed](#an-answer-heals-a-gap-already-closed) does not catch every such bucket: a row
whose window joins several comparisons has no digest to fold, a row whose origin digest is unknown has nothing to
fold against, and a fold can differ from the digest the row recorded although the gap is filled.

**The evidence is when the events arrived.** The ledger row records when a comparison first found the deficit
(`wh_integrity_ledger.first_seen_at`), and deduplication records when this service first received each event
(`wh_message_deduplication.first_seen_at`). An event of the bucket first received at or after the row was recorded
shows that the gap was being filled after the comparison found it, so an answer that finds that event present is
proof that the repair worked (`_wh_integrity_filled_since_recorded`, migration 995).

- **At commit.** A per-stream row whose bucket the bundle carried whole, with every event already present, is removed
  as healed when one of the bundle's events arrived at or after the row was recorded
  (`wh_integrity_record_bundle_answer_with_heals`). It is listed in `IntegrityBundleAnswer.Healed`, logged once at
  Information (`A redelivery from origin ... found ... already complete here ...`), and a row that was still open
  counts once on `ledger_buckets_closed` with `how=healed`, exactly as a fold heal does.
- **At the reconcile.** The reconcile's mark (`wh_integrity_mark_unhealable_covered_batch`) leaves such a row unmarked.

**What still marks.** A bucket whose events were all received before its row was recorded is a true "cannot change":
those events were already here when the comparison counted the bucket short, so the answer brought nothing, and the
row is marked and the Warning logged as before. An event with no deduplication entry (one this service wrote itself,
or one whose entry retention removed) counts as received before. A type lane keeps its own rules, since it covers
every stream of the type and an event arriving on one stream says nothing about the rest. The mark used only for an
origin that predates [#2143](https://github.com/whizbang-lib/whizbang/issues/2143), which has no answered window,
names no events and keeps its rule.

```mermaid{caption="An answer that finds every event of a bucket present heals the row when the stored digest equals the origin's, or when one of its events arrived after the deficit was recorded; only otherwise is the bucket marked." tests=["IntegrityAnswerStoredByAnotherAnswerSqlTests.RecordBundleAnswer_ASecondAnswerFindingTheEventsTheFirstStored_HealsTheBucket_AndMarksNothingAsync", "IntegrityAnswerStoredByAnotherAnswerSqlTests.RecordBundleAnswer_EventsReceivedBeforeTheDeficitWasRecorded_StillMarkTheBucketUnchangedAsync"]}
flowchart TD
  A[Bundle carried the bucket whole, every event present] --> B{Fold equals the origin digest?}
  B -- yes --> H[Healed: Information, one close]
  B -- no, or nothing to fold --> C{Per-stream row, and an event first received at or after the row was recorded?}
  C -- yes --> H
  C -- no --> D{Answer covered the deficit?}
  D -- yes --> M[Marked: repair cannot change, Warning]
  D -- no --> R[Answered; stays repairable]
```

**Upgrading.** A bucket marked this way before the upgrade is healed by the next answer that carries it, or re-checked
on [its back-off](#a-repair-given-up-on-is-asked-again-on-a-back-off) as before. Every caller keeps its name and
result, so a release still running during a rolling deploy reaches the new rule through its existing calls.

**Cost.** Only an answer that carried a bucket whole with every event present reaches the check, and only for the rows
of those buckets: one primary-key probe of the event store and one of deduplication per event. This is integrity
traffic, never the hot path.

| Choice | Why |
| --- | --- |
| Arrival time, not another fold | A fold needs a digest that describes exactly the row's range; a row whose window joins several comparisons has none, and arrival time needs none |
| At or after the row was recorded | An event already here when the comparison counted the bucket short was part of what it counted, so it cannot be the repair; one that came later can only have been delivered or redelivered since |
| An event with no deduplication entry counts as before | With no arrival time there is no evidence of a repair, so the rule falls back to the mark rather than guessing |
| Per-stream rows only | A type lane spans every stream of its type; one stream filled says nothing about the others, which the type lane's own heals judge |

### A whole-type answer that brings nothing stops the asking {#a-whole-type-answer-that-brings-nothing-stops-the-asking}
{verified: IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_AnAnswerThatStoredNothing_CoveringTheTypeLanesRequest_MarksTheTypeLaneAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_AnAnswerThatStoredSomething_LeavesTheTypeLaneRepairableAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_AnAnswerNarrowerThanTheTypeLanesRequest_LeavesItRepairableAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_AnAnswerThatDoesNotSayItsWindow_LeavesTheTypeLaneRepairableAsync}

A bulk backfill or a confirmed checkpoint gap asks the origin for every event of one (tenant, type) in a window, and is
recorded on the type's *type lane*: the ledger row with the empty stream id. When the request leaves, the type lane keeps
the window it asked for (migration 383, #2211). A committed answer bundle that stored nothing and says the window it
answered marks the type lane as one repair cannot change when that window covered the requested one, as a per-stream
bucket is marked, so the same whole-type request is not granted again and the origin does not re-ship events this
service already holds. An answer that stored something, one narrower than the request, or one that does not say its
window leaves the type lane repairable; so does a bundle that carried one of the type's streams only in part (#2149). A
stream of the type that is genuinely missing is still compared and repaired on its own by the stream-level drill-down.

The mark is the whole answer's, not one bundle's (#2311): only the answer's last bundle can mark the type lane, and only
when no bundle before it brought anything. A bundle that stored something answers the type lane, which then no later
bundle of that answer can mark. See [a whole-type answer is judged as a whole](#a-whole-type-answer-is-judged-as-a-whole).

### A whole-type answer is judged as a whole {#a-whole-type-answer-is-judged-as-a-whole}
{verified: IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_AMultiBundleAnswerWhoseFirstBundleChangedNothing_DoesNotMarkTheTypeLaneBeforeItsLastBundleAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_AMultiBundleAnswerThatChangedNothingAnywhere_MarksTheTypeLaneOnItsLastBundleAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_AnEarlierBundleThatStoredSomething_LeavesTheTypeLaneUnmarkedByTheLastAsync, RedeliveryPumpWindowTests.PublishAnswer_EveryBundleButTheLast_SaysTheAnswerContinuesAsync, RedeliveryPumpWindowTests.BeginAnswer_OverSeveralPublishes_HoldsBackEachLastBundle_AndEndsOnlyOnCompleteAsync, RedeliveryPumpWindowTests.BeginAnswer_ThatPublishesNothing_EndsWithoutABundleAsync, RedeliveryRequestReceptorTests.Receptor_AnAnswerOverSeveralPages_EndsOnlyWithItsLastBundleAsync, RedeliveryRequestReceptorTests.Receptor_AnAnswerWhoseLastPageIsFull_StillEndsWithItsLastBundleAsync, RedeliveryWindowAnswerTests.Window_OverSeveralPages_OnlyItsLastBundleEndsTheAnswerAsync}

A whole-type answer is split into bundles by the origin's count and byte bounds and across the pages of its selection,
and every bundle echoes the whole requested window. Before #2311 the first bundle to commit cleared the type lane's wait
and, when it changed nothing, marked the type lane, although later bundles of the same answer still had events to
store. The type then stopped being repaired on a real gap, even when every stream in that first bundle was carried
whole, which the [partial-stream rule](#an-answer-marks-only-what-it-covered) (#2149) does not catch.

**The origin says where the answer ends.** Each bundle carries `AnswerContinues`: true while more of the answer
follows. The origin publishes through `RedeliveryPump.BeginAnswer`, which returns a `RedeliveryAnswerPublication`.
Each page's bundles are sent at once except the last, which is held back until the next page shows the answer goes on
(it is then sent as continuing) or the answer ends (`CompleteAsync` sends it as the last). So a last page that is
exactly full, which only the next, empty, selection shows to be the last, still ends on the right bundle. The held
bundle is bounded like any bundle, so the origin holds about one page of bodies, as before, and needs no extra
selection. Ordinary answers and paced backfill windows both publish this way; `PublishAnswerAsync` is one such answer
in a single call.

**The receiver judges the type lane by the whole answer** (migration 431 adds `p_answer_continues` to
`wh_integrity_record_bundle_answer`):

| The bundle | The type lane |
| --- | --- |
| Continues the answer and changed nothing | Left waiting for the rest: neither answered nor marked |
| Brought something, whether or not the answer continues | Answered, so no later bundle of the answer can mark it |
| The answer's last, changed nothing, window covers the request, no partial stream of the type | Marked, as before |

Why each choice:

- **Wait, rather than mark and lift later.** Lifting a wrong mark when a later bundle stores something would still let
  the type lane read as unchangeable between the two bundles. Leaving it waiting keeps it out of the grant paths for the
  same reason any [answer pending](#repair-waits-for-its-answer) does, and the answer timeout covers an answer whose
  last bundle never comes.
- **No answer state on the receiver.** The rule needs nothing per answer: an earlier bundle that brought something
  answers the type lane, and an answered type lane is no longer awaiting, which is exactly what stops the last bundle's
  mark. That held only while the bundles committed in order; a whole-type answer now records its progress, see
  [below](#a-whole-type-answer-is-judged-once-all-of-it-is-in).
- **Per-stream buckets are unchanged.** A stream carried whole in one bundle is judged by that bundle as before.
- **Older origins are judged as before.** A bundle without the field reads as the answer's last.

Answer bundles that travel on several sessions, and so commit out of order, are judged once the whole answer is in:
see [a whole-type answer is judged once all of it is in](#a-whole-type-answer-is-judged-once-all-of-it-is-in) (#2340).
An answer to a request for named streams never marks a type lane:
see [only a whole-type answer marks the type lane](#only-a-whole-type-answer-marks-the-type-lane) (#2341).

### A whole-type answer is judged once all of it is in {#a-whole-type-answer-is-judged-once-all-of-it-is-in}
{verified: IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_AOneBundleWholeTypeAnswerThatChangedNothing_MarksTheTypeLaneAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_AWholeTypeAnswerThatChangedNothing_MarksTheTypeLaneOnlyOnceAllItsBundlesAreInAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_AWholeTypeAnswerWithABundleThatBroughtSomething_NeverMarksTheTypeLaneAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_AnAnswerWhoseBundlesCarryDifferentScopes_MarksEveryTenantsLaneOnlyOnceAllOfItIsInAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_AnAnswerThatBroughtSomethingForOneTenant_MarksOnlyTheOtherTenantsLaneAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_ABundleCommittedTwice_DoesNotStandInForAMissingOneAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_AnAnswerWithABundleNeverCommitted_LeavesTheTypeLaneWaitingAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_PagesThatEachAnswerPartOfTheWindow_AreJudgedByTheWindowTheyAnsweredTogetherAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_AnAnswerThatCoveredLessThanTheRequest_AnswersTheTypeLaneWithoutMarkingItAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_ALastBundleThatCarriedAStreamInPart_LeavesTheTypeLaneUnmarkedAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_AnEarlierBundleThatCarriedAStreamInPart_StillLetsTheWholeAnswerMarkAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_AnAnswerLeftIncompleteForADay_IsForgottenWhenAnotherAnswerStartsAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_ConcurrentBundlesOfOneAnswer_JudgeTheAnswerOnceBothHaveCommittedAsync, RedeliveryPumpWindowTests.BeginAnswer_StampsOneAnswerIdOnEveryBundle_WithItsPlace_AndTheCountOnTheLastAsync, RedeliveryPumpWindowTests.PublishAnswer_IsOneAnswer_AndTwoPublishesAreTwoAnswersAsync, RedeliveryPumpWindowTests.Publish_ThatAnswersNoRequest_NamesNoAnswerAsync, RedeliveryPumpWindowTests.AnsweredWindow_CarriesTheBundlesPlaceInItsAnswer_OrNoneFromAnOlderOriginAsync, RedeliveryRequestReceptorTests.Receptor_AWholeTypeRequest_StampsOneAnswerOnEveryBundle_CountedOnTheLastAsync, RedeliveryRequestReceptorTests.Receptor_TwoRequests_AreTwoAnswersAsync, RedeliveryWindowAnswerTests.Window_OverSeveralPages_IsOneWholeTypeAnswer_CountedOnItsLastBundleAsync}

The origin splits a whole-type repair answer into bundles, and the bundles can travel on several broker sessions. That
happens when the requester does not accept [bundles that span streams](#accepts-stream-spanning-bundles) (one session
per stream), or when the answer's events carry different scopes (one session per scope). So the bundles can commit in
any order, and the bundle that says it is the last can commit first. The rule in
[a whole-type answer is judged as a whole](#a-whole-type-answer-is-judged-as-a-whole), which trusted the last bundle to
commit last, could then mark a type lane while other bundles of the answer still had events to store (#2340).

Each bundle therefore names its answer and its place in it, and the last bundle also says how many bundles the answer
has. The receiver records each bundle of a whole-type answer as it commits (migration 530,
`wh_integrity_answer_progress`, locked before any ledger row, so two bundles of one answer committing at once judge it
once). Only when every bundle is in does it judge the type lanes the answer carried.

A lane is marked as one repair cannot change only when all of the following hold:

- no bundle of the answer brought anything for that type;
- the answer's last bundle carried every stream of the type whole;
- the lane was still waiting for this answer;
- the bundles' windows together cover the window the request asked for.

The last rule means a backfill answered over several pages, each with part of the window, can mark the lane once the
pages together cover the request. A bundle committed twice counts once, so it never stands in for a missing one.

A bundle that brings something answers its lanes immediately, as before. If some bundles never arrive, for example
because they expired at the broker, the lanes wait out their [answer timeout](#repair-waits-for-its-answer) and are
asked for again. The answer's progress is removed a day after its last bundle arrived. Bundles from an origin on an
older version carry none of this and are judged one at a time, as before.

Why each choice:

- **Count the bundles, rather than trust the order.** The broker gives no order across sessions, and splitting an
  answer by stream or by scope is what the requester and the scopes require, so the receiver cannot rely on order.
- **A lost bundle leaves the lane waiting, never marked.** Marking on a partial answer is the bug this fixes; waiting
  costs one more request after the timeout.
- **Progress is kept a day, not forever.** An answer whose bundles never all arrive would otherwise leave its row for
  good. A day is well past the default three-hour answer timeout, by which the lanes have been asked for again.

### Only a whole-type answer marks the type lane {#only-a-whole-type-answer-marks-the-type-lane}
{verified: IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_ANamedStreamAnswerThatChangedNothing_LeavesAWaitingWholeTypeLaneUnmarkedAndWaitingAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_ANamedStreamAnswerThatBroughtSomething_LeavesAWaitingWholeTypeLaneWaitingAsync, IntegrityTypeLaneAnswerSqlTests.RecordBundleAnswer_AMultiBundleNamedStreamAnswerThatChangedNothing_NeverMarksTheTypeLaneAsync, RedeliveryPumpWindowTests.BeginAnswer_ForNamedStreams_SaysOnEveryBundleThatItIsNotAWholeTypeAnswerAsync, RedeliveryRequestReceptorTests.Receptor_ARequestForNamedStreams_SaysItsAnswerIsNotForTheWholeTypeAsync, RedeliveryRequestReceptorTests.Receptor_ARequestForNamedEvents_SaysItsAnswerIsNotForTheWholeTypeAsync, RedeliveryRequestReceptorTests.Receptor_ARequestWithEmptyStreamAndEventLists_IsAWholeTypeRequestAsync, RedeliveryWindowAnswerTests.Window_ThatNamesStreams_IsNotAWholeTypeAnswerAsync}

A type lane records a request for a whole type: a bulk backfill or a checkpoint gap. An answer to a separate request
that names particular streams or events says nothing about the type's other streams. Such an answer is still applied,
and its per-stream buckets are judged as usual. But it neither answers nor marks the type lane, even when it changed
nothing while a whole-type request on that type is waiting (#2341). Before, such an answer could mark the lane and stop
the whole-type request from being granted again, although the streams it never looked at were still missing events.

The origin states on every bundle whether its answer is to a whole-type request. A request with empty stream and event
lists is a whole-type request; one that names streams or events is not. Code that publishes an answer directly passes
this to `RedeliveryPump.BeginAnswer`, and it is required:

```csharp{title="Publishing an answer directly" description="BeginAnswer requires answersWholeType" category="Architecture" difficulty="ADVANCED" tags=["Resilience", "Stream Integrity", "Redelivery"] tests=["RedeliveryPumpWindowTests.BeginAnswer_ForNamedStreams_SaysOnEveryBundleThatItIsNotAWholeTypeAnswerAsync", "RedeliveryPumpWindowTests.BeginAnswer_StampsOneAnswerIdOnEveryBundle_WithItsPlace_AndTheCountOnTheLastAsync"]}
// answersWholeType: true only when the request named no streams and no events
var answersWholeType = request.StreamIds is not { Count: > 0 } && request.EventIds is not { Count: > 0 };
var answer = pump.BeginAnswer(request.Topic, request.RequesterService, answersWholeType, originServiceId);
```

**Upgrading.** `answersWholeType` is a new required parameter of `RedeliveryPump.BeginAnswer`, so a caller that
publishes answers itself does not compile until it passes it. `PublishAnswerAsync`, the one-call form, takes it as an
optional parameter that defaults to `false`, so an answer published that way never marks a type lane unless the caller
says it answers a whole-type request. The built-in request receptor states it for every answer it sends, ordinary or
paced backfill window.

### Repair waits for its answer {#repair-waits-for-its-answer}

{verified: IntegrityRepairAnswerSqlTests.Claim_ABucketWithItsAnswerPending_IsNotClaimed_UntilTheAnswerTimeoutPassesAsync, IntegrityRepairAnswerSqlTests.TryBeginRepair_WhileItsOwnAnswerIsPending_IsRefusedAsync, IntegrityRepairAnswerSqlTests.RecordBundleAnswer_ClearsThePending_AndTheBucketWaitsForTheNextComparisonAsync, IntegrityRepairAnswerSqlTests.Claim_PastTheAttemptBudget_StopsForGood_AndCountsAsExhaustedAsync, IntegrityRepairAnswerSqlTests.TryBeginRepair_PastTheAttemptBudget_IsRefusedForGoodAsync, RepairDrainWorkerTests.DrainTick_MarksTheDispatchedBucketsAnswerPending_AndWithdrawsAGroupWhoseSendFailedAsync, StreamIntegrityOptionsValidatorTests.RepairAnswerTimeout_DefaultsToThreeHoursAsync}

A repair request is answered by a redelivery bundle, and the answer takes time to arrive: the origin
records the request for its maintainer, which handles it under the housekeeping idle gate, and the bundle
then waits in this service's inbox like any other message. A request is not a reason to ask again, so
every repair ledger row moves through explicit states:

| State | How a bucket gets there | What repair does with it |
| --- | --- | --- |
| **Claimable** | A comparison reported a deficit, the bucket is under its attempt budget, and its backoff has passed | The paced drain may claim it (or the burst path may grant it) and send a request |
| **Answer pending** | A request for the bucket was sent (`wh_integrity_ledger.answer_pending_until`) | Neither the drain nor the burst grant asks again until the answer lands or `RepairAnswerTimeoutMinutes` passes |
| **Answered** | A redelivery bundle for the bucket committed (`answered_at`) | The drain does not claim it until the next comparison sights the bucket again; a heal deletes the row. A type-lane row is [asked again](#an-unanswered-whole-type-ask-is-asked-again) after its backoff instead |
| **Exhausted** | The claim or grant that spent the last of `MaxRepairAttemptsPerBucket` attempts (`exhausted_at`) | Never asked for again until a [reset](#what-resets-the-repair-ladder) |
| **Unhealable** | A bundle for the bucket [changed nothing](#unhealable-buckets) and [covered its deficit](#an-answer-marks-only-what-it-covered) | Never asked for again until a [reset](#what-resets-the-repair-ladder) |

The paced drain moves a bucket to **answer pending** just before it sends the request, not after, because the answer can
arrive before the send returns; a send that fails puts the bucket back as **claimable**, with its attempt returned and
its backoff kept (#2223, migration 395).
{verified: RepairDrainRecordsBeforeSendingTests.AnAnswerThatLandsBeforeThePublishReturns_IsKept_AndTheBucketIsNotLeftAwaitingAnotherAsync, RepairDrainRecordsBeforeSendingTests.ASendThatFails_IsWithdrawn_AndCostsNoAttemptAsync, RepairDrainRecordsBeforeSendingTests.Withdraw_OfTheClaimThatSpentTheLastAttempt_LiftsTheExhaustionAsync, RepairDrainRecordsBeforeSendingTests.Withdraw_OfAnotherRecord_LeavesItStandingAsync}

```mermaid{caption="The repair ladder of one ledger row: a request waits for its answer, an answered bucket waits for the next comparison, and only a local change or a grown deficit re-arms a bucket that spent its budget or that repair cannot change." tests=["IntegrityRepairAnswerSqlTests.Claim_ABucketWithItsAnswerPending_IsNotClaimed_UntilTheAnswerTimeoutPassesAsync", "IntegrityRepairAnswerSqlTests.RecordBundleAnswer_ClearsThePending_AndTheBucketWaitsForTheNextComparisonAsync", "IntegrityRepairAnswerSqlTests.RecordBundleAnswer_ABundleWhoseEventsWereAllStoredAlready_MarksTheBucketAtCommitAsync", "IntegrityRepairAnswerSqlTests.Claim_PastTheAttemptBudget_StopsForGood_AndCountsAsExhaustedAsync", "IntegrityRepairAnswerSqlTests.Report_TheLocalDigestMoved_ResetsTheLadder_AndLiftsTheMarkAsync", "IntegrityRepairAnswerSqlTests.Report_TheDeficitGrew_ResetsTheLadder_AndLiftsTheMarkAsync", "IntegrityRepairAnswerSqlTests.Report_OnlyTheOriginsDigestMoved_KeepsTheAttempts_AndTheMarkAsync"]}
stateDiagram-v2
  [*] --> Claimable: a comparison reports a deficit
  Claimable --> AnswerPending: request sent (an attempt is spent)
  AnswerPending --> Claimable: RepairAnswerTimeoutMinutes passes with no answer
  AnswerPending --> Answered: a redelivery bundle commits
  Answered --> Claimable: the next comparison still sees a deficit
  Answered --> Unhealable: the bundle changed nothing and covered the deficit (judged at commit)
  AnswerPending --> Exhausted: the last attempt is spent and the bucket is not healed
  Exhausted --> Claimable: re-armed by a local change or a grown deficit
  Unhealable --> Claimable: re-armed by a local change or a grown deficit
  Claimable --> Healed: a comparison finds both sides equal
  Answered --> Healed: a comparison finds both sides equal
  Healed --> [*]: the ledger row is deleted
  classDef stopped fill:#f8d7da,stroke:#dc3545,stroke-width:2px
  classDef healed fill:#d4edda,stroke:#28a745,stroke-width:2px
  class Exhausted,Unhealable stopped
  class Healed healed
```

**Recording an answer costs in proportion to the bundle.** When a bundle's children commit,
`wh_integrity_record_bundle_answer` finds the ledger rows the bundle covered (each bucket and its type lane) by primary
key, never by reading the ledger, and leaves a row already answered with no answer pending untouched: `answered_at` is
read only as set or not set, and the type lane row is shared by every bundle of its type, so rewriting it made
concurrent answers queue on it. One consequence: `last_touched` is not refreshed on a row that was already answered.
The rows a call writes are locked first, in primary key order, so two bundles covering the same buckets wait for each
other instead of deadlocking.
{verified: IntegrityBundleAnswerPlanShapeTests.RecordBundleAnswer_UnderAGenericPlan_FindsTheCoveredLedgerRowsByPrimaryKey_NotALedgerScanAsync, IntegrityBundleAnswerPlanShapeTests.RecordBundleAnswer_LocksTheRowsItWrites_InPrimaryKeyOrderAsync, IntegrityBundleAnswerPlanShapeTests.RecordBundleAnswer_ARowAlreadyAnswered_IsNotRewrittenAsync, IntegrityBundleAnswerPlanShapeTests.RecordBundleAnswer_ARowWithItsAnswerPending_IsStillAnsweredAsync}

**Answer pending.** The drain records every bucket of a request that left, and only those: a group
whose send failed is not marked and is claimed again after its backoff. The mark lasts
`Whizbang:StreamIntegrity:RepairAnswerTimeoutMinutes` (default **180**). The default is three hours
because the answer can wait in the origin's integrity queue for up to `Whizbang:Housekeeping:MaxDeferral`
(one hour by default) before a forced pass, and then in this service's inbox, so three hours covers both
with room to spare. It also stays well inside the daily audit (`AuditIntervalMinutes`, 1440), so a
request that was lost on the way is asked for again the same day rather than the next. The timeout must
be at least one minute; host start fails otherwise, naming the key, because a timeout below a minute
makes every requested bucket claimable again at once, which is the re-asking the timeout exists to
stop. The attempt was spent when the request was sent, so a timeout followed by a new request counts
against the budget like any other attempt.

**Answered.** When a redelivery bundle's children commit, every ledger row it covered stops waiting and
is marked answered, together with the type lane of its type. The drain then leaves the bucket alone
until a comparison sights it again: either both sides now agree and the heal deletes the row, or the
deficit remains and the bucket becomes claimable on its ladder. A received answer used to stop nothing,
and the drain kept asking for the bucket on its backoff until the next audit healed it. The price of
waiting is that a bundle that repaired only part of a bucket is asked for again after the next
comparison, not before.

**The budget is a real cap.** The claim or grant that spends the last of `MaxRepairAttemptsPerBucket`
(default 8) attempts marks the bucket exhausted, and neither path asks for it again. It still re-reports
at the divergence cooldown and counts in `repair_exhausted_buckets`. The last request still waits for its
answer, and a bundle that lands for it can still heal the bucket. Before this, a bucket past its
budget was asked for again at a terminal cadence (the backoff base doubled six times, every 5 h 20 m at
the default base) for as long as it stayed divergent.

**The type lane stands down for its streams.** A bulk backfill and a checkpoint gap request ask for a
whole type over a window, on the type lane (the row with the empty stream id), and re-ship every stream
of that type inside it. So:

- while per-stream rows of the type await their answers, a type-lane grant is refused: those answers
  already re-ship the events;
- when a type-lane request is granted and sent, it marks its own row and every per-stream row of the
  type whose window lies inside the request's window as answer pending, so the drain does not ask for
  the same events stream by stream;
- the checkpoint path's type-lane row is forgotten when its gap heals, and any type-lane row is healed by a
  [type-level match over the whole history](#a-matching-type-heals-its-type-lane);
- a type-lane row whose answer never came, or left it short, is
  [asked again by the paced drain](#an-unanswered-whole-type-ask-is-asked-again) on the same attempt budget, so it
  ends healed, exhausted or unhealable instead of waiting for a comparison that may not recur.

**One request per window.** The drain groups the rows it claims by origin, tenant, event type and window,
and sends one request per group. Before, it sent one request per origin, tenant and type over the union
of the group's windows, which re-shipped every stream over the widest range any of them needed. Rows one
comparison stamped share their window, so the change costs few extra requests. A row recorded before
windows were (a null window) asks for the stream's whole history on its own, without widening its
windowed neighbors.

### An unanswered whole-type ask is asked again {#an-unanswered-whole-type-ask-is-asked-again}

{verified: IntegrityTypeLaneRetrySqlTests.Claim_AWholeTypeAskWhoseAnswerNeverCame_IsAskedAgainOverItsWindow_OnceTheWaitLapsesAsync, IntegrityTypeLaneRetrySqlTests.Claim_AWholeTypeAskThatNeverLeft_IsAskedAgainOverWholeHistory_AfterItsBackoffAsync, IntegrityTypeLaneRetrySqlTests.Claim_WholeHistoryAsks_AreOnePerOriginAtATime_WindowedOnesAreNotHeldAsync, IntegrityTypeLaneRetrySqlTests.Claim_AWholeTypeAskThatWasNeverMade_OrIsNotADeficit_IsLeftToTheComparisonAsync, IntegrityTypeLaneRetrySqlTests.Claim_AWholeTypeAsk_StandsDown_WhilePerStreamAsksOfItsTypeAwaitTheirAnswersAsync, IntegrityTypeLaneRetrySqlTests.Claim_AnAnsweredWholeTypeAsk_IsAskedAgainAfterItsBackoff_UntilTheBudgetEndsItAsync, IntegrityTypeLaneRetrySqlTests.Claim_AnUnhealableOrExhaustedWholeTypeAsk_IsNotAskedAgainAsync, RepairDrainWorkerTests.DrainTick_AWholeTypeAskClaimedAgain_ReShipsItsTypeStateOnly_OverItsWindow_ApartFromItsStreamsAsync}

A whole-type ask (a bulk backfill of one tenant and type over a compared window, or a confirmed checkpoint gap) is
recorded on the type lane: the ledger row with the empty stream id. Only the type-level comparison that found the
deficit used to grant it: the paced drain left the type lane out, as the [idle re-check](#idle-ledger-recheck) still
does for an open type lane (it claims only one repair [gave up on](#a-type-lane-repair-gave-up-on-is-rechecked-over-the-whole-history)). So an ask whose answer never came, or whose answer left the bucket short, was asked again only if a later
type-level comparison of the same window sighted the bucket again. Once that comparison stopped recurring (the window
was sealed past, or fell out of the windows an audit asks for), nothing asked again and nothing marked the row
exhausted or [unhealable](#unhealable-buckets). The row stayed open for good, and
`whizbang.stream_integrity.unhealed_buckets` could not fall to zero
([#2658](https://github.com/whizbang-lib/whizbang/issues/2658)).

The paced drain now asks again for such a row itself. Its claim (`wh_integrity_claim_repair_drain`, migration 791) has
two lanes, and the type lane goes first:

```mermaid{caption="One drain claim: the type lane is asked first, whole-history asks one per origin at a time, and the per-stream lane fills the rest of the bound as before." tests=["IntegrityTypeLaneRetrySqlTests.Claim_AWholeTypeAskWhoseAnswerNeverCame_IsAskedAgainOverItsWindow_OnceTheWaitLapsesAsync", "IntegrityTypeLaneRetrySqlTests.Claim_AWholeTypeAskThatNeverLeft_IsAskedAgainOverWholeHistory_AfterItsBackoffAsync", "IntegrityTypeLaneRetrySqlTests.Claim_WholeHistoryAsks_AreOnePerOriginAtATime_WindowedOnesAreNotHeldAsync", "IntegrityTypeLaneRetrySqlTests.Claim_AWholeTypeAsk_StandsDown_WhilePerStreamAsksOfItsTypeAwaitTheirAnswersAsync", "RepairDrainWorkerTests.DrainTick_AWholeTypeAskClaimedAgain_ReShipsItsTypeStateOnly_OverItsWindow_ApartFromItsStreamsAsync"]}
flowchart TD
  start([Drain claim, bounded by the tick's limit]) --> probe{Any open type-lane deficit<br/>asked at least once?}
  probe -- no --> streams
  probe -- yes --> due{Past its backoff, under the budget,<br/>no wait running?}
  due -- no --> streams
  due -- yes --> held{Per-stream asks of the type<br/>awaiting their answers?}
  held -- yes --> streams
  held -- no --> window{Window recorded?}
  window -- yes --> windowed[Ask again over that window]
  window -- no --> whole{Another whole-history ask of<br/>this origin waiting or picked?}
  whole -- yes --> streams
  whole -- no --> history[Ask again over the whole history]
  windowed --> stamp[Attempt spent, answered cleared,<br/>exhausted on the last attempt]
  history --> stamp
  stamp --> streams[Per-stream lane fills the rest of the bound]
  streams --> send([One request per group, recorded<br/>as awaiting its answer before it is sent])
```

**What the type lane claims.** A type-lane deficit row that the comparison has asked for at least once, is neither
unhealable nor exhausted, is under `MaxRepairAttemptsPerBucket` and past its backoff, and has no wait still running.
An answered row is claimed too, since the comparison that would judge its answer may never come: the attempt budget is
what ends it. A row is never claimed while a per-stream row of the same type awaits its answer, because those asks
already re-ship the type's events. The claim stamps the attempt exactly as the per-stream lane does, clears
`answered_at` as the grant path does, and the claim that spends the last attempt marks the row exhausted. So every
type-lane deficit ends healed, exhausted or unhealable, on the same ladder as a per-stream row
([repair waits for its answer](#repair-waits-for-its-answer)).

**An ask a checkpoint gap made.** A confirmed checkpoint gap opens its type lane without reporting a deficit, so its
row reads neither deficit nor surplus. The type lane claims that row too once its answer's wait lapses with no answer,
on the same attempt budget and backoff, until it is answered and then compared by the
[idle re-check](#an-answered-type-lane-is-rechecked-over-the-whole-history), or its budget is spent and it is given up
(migration 998, [#2907](https://github.com/whizbang-lib/whizbang/issues/2907)). A row a comparison found to be a
surplus is still never asked for.

**Windowed and windowless rows.** A row with a recorded window is asked again over that window. A row without one is
asked over the whole history, as one step of a [walk](#a-whole-history-ask-walks-the-history), at most one such ask
per origin at a time, and none while one of the origin's whole-history asks is still waiting for its answer, because
each one re-ships a whole type. Windowed rows are not held by each other.

At most one whole-history ask per origin is in flight. An ask whose answer is still pending holds the origin's next one
until its answer timeout, even when the claim that sent it spent the row's last attempt and marked it exhausted
(migration 793, through `idx_integrity_ledger_whole_history_pending`;
[#2665](https://github.com/whizbang-lib/whizbang/issues/2665)).
{verified: IntegrityTypeLaneWalkSqlTests.Claim_AnExhaustedWholeHistoryAsk_StillAwaitingItsAnswer_HoldsTheOriginsNextOneUntilItsTimeoutAsync}

**What is sent.** The drain re-sends the ask as it was first made: a state-only bulk backfill that names no stream,
sent on its own rather than grouped with per-stream rows. It records the wait over the window it asks for, which also
covers the per-stream rows of the type inside that window; a whole-history ask covers every row of the type.

**A whole-type ask is granted only once it can leave.** The bulk backfill and the checkpoint gap paths now spend an
attempt only once the origin's request address is known (it is taught by the origin's checkpoint), and they record the
ask as awaiting its answer before sending it, as the drain does
([#2223](https://github.com/whizbang-lib/whizbang/issues/2223)). Before, a grant whose send was then skipped spent an
attempt and recorded neither a wait nor a window, which left the row where nothing would ask again. A send that fails
now leaves the type lane its window and a wait that lapses, after which the drain asks again over that window. One
visible change follows: a confirmed checkpoint gap that cannot be addressed yet reports `AutoRepairRequested = false`.
{verified: IntegrityCheckpointReceptorTests.AConfirmedGapWithoutTheOriginsAddress_SpendsNoAttemptAsync, IntegrityCheckpointReceptorTests.AConfirmedGapWhoseSendFails_IsAlreadyRecordedAwaitingItsAnswer_OverItsWindowAsync, IntegrityManifestReceptorTests.ManifestReceptor_ABulkBackfillThatCannotBeAddressed_SpendsNoAttemptAsync, IntegrityManifestReceptorTests.ManifestReceptor_ABulkBackfillWhoseSendFails_IsAlreadyRecordedAwaitingItsAnswer_OverItsWindowAsync}

**What it costs.** A new partial index, `idx_integrity_ledger_type_lane_open`, holds exactly the open type-lane
deficit rows, so one probe decides whether the type lane runs at all and most drain passes skip it. The holds are
probes per candidate, never a join over the ledger.

**After upgrading.** Rows already stuck need no data step and no action: the first drain pass after the upgrade claims
them through the type lane.

**Larger than the origin's cap.** A whole-history ask is answered at most `MaxEventsPerRequest` events at a time, so
the drain asks it as one window of a walk that continues from where the last answer stopped: see
[a whole-history ask walks the history](#a-whole-history-ask-walks-the-history).

### A whole-history ask walks the history {#a-whole-history-ask-walks-the-history}

{verified: RepairDrainWorkerTests.DrainTick_AWholeHistoryTypeLane_AsksAsAWalkStep_FromWhereItsLastAnswerStoppedAsync, BackfillWindowAnswerReceptorTests.AnAnswerToNoBackfill_IsOfferedToTheWholeHistoryRepairWalk_AndCountsNothingAsync, BackfillWindowAnswerReceptorTests.AnAnswerToABackfill_IsNotOfferedToTheWalkAsync, IntegrityTypeLaneWalkSqlTests.Walk_AnAnswerThatStoppedAtTheOriginsCap_IsWhereTheNextAskStartsAsync, IntegrityTypeLaneWalkSqlTests.Walk_AnAnswerThatReachedTheHead_StartsTheNextWalkFromTheBeginningAsync, IntegrityTypeLaneWalkSqlTests.Walk_AnAnswerToAStepNoLongerAwaited_MovesNothingAsync, TwoServiceTypeLaneWalkTests.Drain_AWindowlessTypeLaneDeficitLargerThanTheOriginsCap_IsWalked_AndHealsWithinTheBudgetAsync, TwoServiceTypeLaneWalkTests.Drain_AWindowlessTypeLaneDeficitTheOriginNoLongerHolds_EndsExhaustedAsync, WorkCoordinatorDefaultsTests.IntegrityMarkAnswerPendingAsync_WithAWalkRequest_WithoutProviderSupport_MarksAsTheOverloadWithoutItAsync, WorkCoordinatorDefaultsTests.IntegrityRecordTypeLaneWalkAsync_WithoutProviderSupport_TakesNothingAsync}

A type-level deficit recorded with no window is asked over the type's whole history. The origin answers at most its
per-request event cap (`RedeliveryPumpOptions.MaxEventsPerRequest`), and an ordinary request selects from the start
with no continuation, so every attempt used to re-ship the same first events and a gap larger than the cap ended
exhausted with the rest still missing ([#2664](https://github.com/whizbang-lib/whizbang/issues/2664)).

The paced drain now asks such a deficit as one window of a walk, reusing the [paced backfill](#paced-backfill) window:
the origin selects the type's events in commit order after the walk's position and answers with a window answer
(`BackfillWindowAnswer`) saying [where it stopped and whether more remains](#answers-say-where-they-stopped). The
ledger row keeps that position (`walk_after`) and the next attempt continues from it. Each attempt spends one of the
bucket's `MaxRepairAttemptsPerBucket`. A walk that reaches the origin's head starts again from the beginning, so a
deficit whose events the origin no longer holds still ends exhausted, or [unhealable](#unhealable-buckets) when a whole
answer brought nothing new. An answer to an earlier step, or to a row since asked another way, moves nothing.

```mermaid{caption="Two steps of a whole-history walk: each attempt asks one window after the row's walk position, and the window answer moves the position or, at the origin's head, clears it." tests=["RepairDrainWorkerTests.DrainTick_AWholeHistoryTypeLane_AsksAsAWalkStep_FromWhereItsLastAnswerStoppedAsync", "IntegrityTypeLaneWalkSqlTests.Walk_AnAnswerThatStoppedAtTheOriginsCap_IsWhereTheNextAskStartsAsync", "IntegrityTypeLaneWalkSqlTests.Walk_AnAnswerThatReachedTheHead_StartsTheNextWalkFromTheBeginningAsync", "TwoServiceTypeLaneWalkTests.Drain_AWindowlessTypeLaneDeficitLargerThanTheOriginsCap_IsWalked_AndHealsWithinTheBudgetAsync"]}
sequenceDiagram
  participant D as Asker (paced drain)
  participant L as Ledger row (type lane)
  participant O as Origin
  D->>L: Claim (attempt 1), walk_after is empty
  D->>L: Record the wait and the walk step it awaits (walk_request_id)
  D->>O: Window request, from the beginning
  O-->>D: Events in commit order, up to its cap
  O-->>D: BackfillWindowAnswer (stopped at sequence N, more remains)
  D->>L: walk_after = N, the step is no longer awaited
  D->>L: Claim (attempt 2), after its backoff
  D->>O: Window request, after N
  O-->>D: The rest of the type's events
  O-->>D: BackfillWindowAnswer (reached the head, nothing remains)
  D->>L: walk_after cleared: a next walk starts from the beginning
  Note over D,L: The next comparison judges the bucket, and it heals
```

**How the row keeps its place.** Migration 793 adds two columns to `wh_integrity_ledger`: `walk_after`, the origin
commit sequence the walk continues after (empty: from the beginning), and `walk_request_id`, the walk step whose answer
the row awaits. The drain records the step with the wait, in the same `wh_integrity_mark_answer_pending` update (its
new `p_walk_request_id` parameter defaults to none, and any other ask of the row clears the step). The step's window
answer is applied by `wh_integrity_record_type_lane_walk`, found in one probe through
`idx_integrity_ledger_walk_request`: it moves `walk_after` to where the answer stopped when more remains, and clears
it when the answer reached the head. The window-answer receptor offers it only answers that no subscription backfill
awaits.

**What is not walked.** The walk selects by commit sequence, so events never stamped with one
([history the stamper has not reached](#unstamped-history)) are not walked.

**Served like a backfill window.** A walk step is a backfill window request, so the origin serves it as it serves any
request carrying a backfill id, without the [pair guard](#the-pair-guard) check. That is safe because the bundles are
state-only and are deduplicated by event id, so a step re-shipping events the asker already holds changes nothing.

**Rolling deploys.** A provider without the walk marks the wait as before and takes no walk answer, so a row asks from
the beginning on each attempt, as it did before this release. A walk in progress when 793 is reversed starts again
from the beginning.

### Outstanding repair answers are capped {#outstanding-repair-answers-are-capped}

{verified: RepairDrainWorkerTests.DrainTick_AtTheOutstandingAnswerCap_ClaimsNothing_AndSaysSoOnceAsync, RepairDrainWorkerTests.DrainTick_UnderTheCap_ClaimsNoMoreThanTheRoomLeftAsync, RepairDrainWorkerTests.DrainTick_WhenThePendingCountFallsUnderTheCap_ResumesAndSaysSoOnceAsync, RepairDrainWorkerTests.DrainTick_WithTheCapOff_NeverCountsTheAnswersAsync, RepairDrainWorkerTests.DrainTick_AtTheCap_OnAHostWithoutMetrics_StillHoldsAsync, RepairDrainWorkerTests.Options_MaxOutstandingRepairAnswers_DefaultsTo500Async, IntegrityAnswerPendingCountSqlTests.Count_TheBucketsAwaitingAnAnswer_AtTheDrainsInstantAsync, IntegrityAnswerPendingCountSqlTests.Count_ReadsNoFurtherThanTheCapAsync, IntegrityAnswerPendingCountSqlTests.Count_OnceTheIndexIsBuilt_IsAnsweredFromItAsync, StreamIntegrityOptionsValidatorTests.Validate_ANegativeOutstandingAnswerCap_FailsNamingTheKeyAsync}

`RepairDrainRatePerSecond` paces the **requests**. It does not pace the **answers**: a redelivery bundle can land up to
`RepairAnswerTimeoutMinutes` (three hours by default) after its request, because it waits in the origin's idle-gated
integrity queue and then in this service's inbox. Answers to requests sent over hours can therefore arrive together,
and every one of them is written into this service's store. At the default 5 rows a second, three hours of requests is
54,000 buckets whose answers could land at once, however slowly they were asked for.

So the drain also bounds what it is waiting for. Before each claim it counts the ledger buckets whose answer is on its
way (a request left, and neither the answer landed nor the timeout passed: the same rows `repair_answer_pending_buckets`
reports), and:

- **at the cap**, it claims nothing this tick and sends nothing;
- **under the cap**, it claims at most the room left (`MaxOutstandingRepairAnswers` minus the count), and never more
  than its tokens and `RepairDrainBatchSize` already allow;
- **with the cap off** (`MaxOutstandingRepairAnswers = 0`), it does not count at all, and runs as before.

```mermaid {caption="One drain tick with the outstanding-answer cap: the count is read only up to the cap, a full cap claims nothing, and otherwise the claim is bounded by the room left" tests=["RepairDrainWorkerTests.DrainTick_AtTheOutstandingAnswerCap_ClaimsNothing_AndSaysSoOnceAsync","RepairDrainWorkerTests.DrainTick_UnderTheCap_ClaimsNoMoreThanTheRoomLeftAsync","RepairDrainWorkerTests.DrainTick_WhenThePendingCountFallsUnderTheCap_ResumesAndSaysSoOnceAsync","RepairDrainWorkerTests.DrainTick_WithTheCapOff_NeverCountsTheAnswersAsync"]}
flowchart TD
  T[Drain tick with at least one token] --> O{MaxOutstandingRepairAnswers<br/>is 0?}
  O -- yes --> C[Claim up to tokens and batch size]
  O -- no --> N[Count buckets awaiting an answer,<br/>reading no further than the cap]
  N --> F{Count at the cap?}
  F -- yes --> H[Claim nothing<br/>first held tick: Warning + repair_drain_holds]
  F -- no --> R[Claim up to the room left<br/>first tick after a hold: Information]
  R --> C
```

**The default is 500.** At the default rate, 500 answers is 100 seconds of requests. A drain whose answers land within
that never meets the cap and runs at `RepairDrainRatePerSecond`. When answers lag, the drain is paced to the rate they
land at instead, and the load late answers put on the store is bounded by the cap, not by how long they lagged. The cap
counts **every origin**, because every answer lands in this service's store, whoever sent it.

**A hold is visible once, not every second.** The tick that first finds the cap reached logs a Warning naming the count
and the cap and adds one to `whizbang.stream_integrity.repair_drain_holds`; the ticks after it stay silent while the
hold lasts. The first tick that finds the count back under the cap logs an Information line saying the drain resumed. A
rising `repair_drain_holds` means answers lag their requests; read it alongside `repair_answer_pending_buckets`, which
sits at the cap during a hold.

**The count is bounded and indexed.** `wh_integrity_count_answer_pending` (migration 371) reads no further than the cap,
because the drain only needs to know whether the cap is reached. It is answered from the partial index
`idx_integrity_ledger_answer_pending` (`answer_pending_until`, only rows with a request out). That index is not created
by the migration: it is one of the framework indexes [built concurrently after the migrations](../operations/infrastructure/migrations#indexes-built-after-the-migrations),
so no write to the ledger waits on the build. Until it is built, the bounded count reads the ledger, which
`MaxRepairDrainBacklog` and the admission rule keep small.

**A count that cannot be read claims nothing.** The count is not best-effort: when it fails, the tick fails, is logged,
and claims nothing; the next tick tries again. The cap never opens because the store could not say how many answers are
out.

`MaxOutstandingRepairAnswers` must not be negative; host start fails otherwise, naming the key. Zero is allowed and
turns the cap off.

#### Design choices {#outstanding-repair-answers-design-choices}

Each choice below is locked by the test beside it, which fails if the behavior flips.

| Choice | Why | Verified |
|---|---|---|
| Cap the answers awaited, not only the request rate | Answers land up to the answer timeout after their requests, so the rate alone does not bound what arrives together | {verified: RepairDrainWorkerTests.DrainTick_AtTheOutstandingAnswerCap_ClaimsNothing_AndSaysSoOnceAsync} |
| Under the cap, claim at most the room left | A tick with a full token bucket could otherwise overshoot the cap by a whole batch | {verified: RepairDrainWorkerTests.DrainTick_UnderTheCap_ClaimsNoMoreThanTheRoomLeftAsync} |
| Default 500, which is 100 seconds of requests at the default rate | A drain whose answers keep up never notices the cap; only lagging answers hold it | {verified: RepairDrainWorkerTests.Options_MaxOutstandingRepairAnswers_DefaultsTo500Async} |
| 0 turns the cap off and skips the count | An operator who wants the old behavior pays no read for it | {verified: RepairDrainWorkerTests.DrainTick_WithTheCapOff_NeverCountsTheAnswersAsync, StreamIntegrityOptionsValidatorTests.Validate_AnOutstandingAnswerCapOfZeroOrMore_SucceedsAsync} |
| A negative cap fails host start | A negative value has no meaning, and silently treating it as off would hide a typo | {verified: StreamIntegrityOptionsValidatorTests.Validate_ANegativeOutstandingAnswerCap_FailsNamingTheKeyAsync} |
| One Warning and one count per hold, one Information when it ends | A hold lasts many one-second ticks; a line per tick would bury the signal | {verified: RepairDrainWorkerTests.DrainTick_AtTheOutstandingAnswerCap_ClaimsNothing_AndSaysSoOnceAsync, RepairDrainWorkerTests.DrainTick_WhenThePendingCountFallsUnderTheCap_ResumesAndSaysSoOnceAsync} |
| The hold does not depend on metrics | A host without the integrity meter still must not over-claim | {verified: RepairDrainWorkerTests.DrainTick_AtTheCap_OnAHostWithoutMetrics_StillHoldsAsync} |
| The count reads no further than the cap | The drain asks every tick it has tokens; a full count would grow with the ledger | {verified: IntegrityAnswerPendingCountSqlTests.Count_ReadsNoFurtherThanTheCapAsync} |
| Its index is built concurrently after the migrations | A `CREATE INDEX` in a migration would block every ledger write until it committed | {verified: IntegrityAnswerPendingCountSqlTests.Count_OnceTheIndexIsBuilt_IsAnsweredFromItAsync} |
| An engine with no ledger counts nothing | Nothing awaits an answer where nothing is requested | {verified: WorkCoordinatorDefaultsTests.IntegrityCountAnswerPendingAsync_WithoutProviderSupport_CountsNothingAsync} |

### Idle pollers back off {#idle-pollers-back-off}

{verified: RepairDrainWorkerTests.ExecuteAsync_AnIdleLedger_WaitsLongerUpToTheCeiling_AndAClaimReturnsItToOneSecondAsync, SubscriptionBackfillWorkerTests.ExecuteAsync_WithNothingRunning_WaitsLongerUpToTheCeiling_AndARunningBackfillReturnsItToOneSecondAsync, RepairDrainWorkerTests.Options_IdlePollCeilingSeconds_DefaultsTo60Async}

The paced repair drain and the subscription backfill both tick once a second on the maintainer, because their pacing
(a token bucket of rows or events per second) needs a one-second step while they have work. Without work, that step
only reads: the drain counts the buckets awaiting an answer and claims nothing, and the backfill reads an empty list of
running backfills. On a measured 16-service deployment with no work anywhere those two reads were about 26 statements a
second, a cost that grows with the number of services, not with the work.

So each one waits longer while it finds nothing: one second, then two, four and so on, doubling up to
`IdlePollCeilingSeconds` (60 by default, under `Whizbang:StreamIntegrity`). The first tick that finds work returns the
wait to one second, and the pacing from then on is exactly as before. A ceiling of 1 or less keeps the one-second tick.
A tick that fails is not known to be idle, so it keeps the one-second step.

| Poller | Finds work when | Probe name |
|---|---|---|
| Paced repair drain | it claims a row, or buckets are still awaiting their answer | `repair-drain` |
| Subscription backfill | a backfill is running (not yet completed or ended) | `subscription-backfill` |

**Why a ceiling and not a wake-up signal.** A new deficit or backfill is recorded by a comparison or a subscription
change that may run on another instance, so there is no in-process signal that reliably reaches the maintainer. The
ceiling bounds the delay instead: new work waits at most `IdlePollCeilingSeconds` to start, which is small next to the
time a repair answer takes anyway. An idle service then reads once a minute per poller, not once a second.

**Each tick is counted.** `whizbang.probes.ticks{probe, outcome}` (meter `Whizbang.Probes`) counts every tick as `work`
or `idle`, so a dashboard shows each poller's rate and how much of it is idle.

**Not changed, and why.** Role leases are renewed on `RenewInterval` because a renewal must land inside the lease; a
longer wait while idle would let leases lapse, so their cadence is the lease's to set, not the idle state's. The
doorbell ring runs only after a write that queued a doorbell, and checks the queue before ringing, so it does not poll.

### What resets the repair ladder {#what-resets-the-repair-ladder}

{verified: IntegrityRepairAnswerSqlTests.Report_TheLocalDigestMoved_ResetsTheLadder_AndLiftsTheMarkAsync, IntegrityRepairAnswerSqlTests.Report_TheDeficitGrew_ResetsTheLadder_AndLiftsTheMarkAsync, IntegrityRepairAnswerSqlTests.Report_OnlyTheOriginsDigestMoved_KeepsTheAttempts_AndTheMarkAsync, IntegrityManifestReceptorTests.ManifestReceptor_StreamLevelReport_CarriesEachDeficitsSize_SoTheLedgerCanTellAGrowingDeficitAsync}

A bucket's ladder is its attempt count, its last attempt, its exhausted and unhealable marks and any
pending answer. Three things reset all of them:

1. **This store's digest of the bucket moved.** Events arrived here, or were lost here, so what a
   redelivery can do here has changed.
2. **The deficit grew.** Each comparison records how many events the origin holds that this store does
   not (`wh_integrity_ledger.deficit_events`); a later comparison that reports a larger deficit is a new
   incident. An unknown size keeps the size already recorded.
3. **Its back-off passed after repair gave up on it.** The [idle re-check](#idle-ledger-recheck) re-arms a bucket that
   is exhausted, unhealable or at its budget once `GivenUpRearmAfterMinutes` (doubling per earlier re-arm, up to
   `GivenUpRearmMaxMinutes`) has passed since it gave up
   ([a repair given up on is asked again](#a-repair-given-up-on-is-asked-again-on-a-back-off)). The in-memory ledger
   has no re-check and keeps the first two only.

**New events at the origin alone do not reset it.** An active origin's digest moves with every event it
appends, and that says nothing about whether a redelivery can repair this store. Before, a change on
either side reset the ladder and lifted the unhealable mark, so every audit of a busy, still-divergent
stream started a fresh ladder and the budget never ran out. Reporting is unchanged: a changed signature
on either side is still reported at once, so detection does not wait for the cooldown.

The in-memory ledger, used only when no durable store is registered, keeps the same ladder, and one shared
contract test runs against both ledgers so they cannot drift apart:

- **The cap.** It is exhausted by the grant that spends the budget, with no terminal cadence.
- **The pending answer.** It is kept until the answer arrives or the timeout passes.
- **What resets it.** Only a local digest change or a grown deficit, and a reset clears the pending answer
  too.
- **The type-lane stand-down.** It applies while per-stream buckets of the type are pending.

Two things differ, because only the durable store has them:

- **Windowed type-lane marks.** In-memory buckets carry no window, so a type-lane mark with a window
  marks none.
- **The separate answered state.** Only the paced drain reads it, and the in-memory ledger has no drain.
  There, an answer simply clears the pending answer.

The integrity gauges are always read from the durable store.

A reset also clears a pending answer, so a bucket whose local digest moved is claimable at once instead
of waiting out the timeout for an answer to a question about a store that has since changed. Any
sighting by a comparison, changed or not, clears the answered state: the comparison has judged the
answer.

:::updated
**Behavior change ([#2742](https://github.com/whizbang-lib/whizbang/issues/2742)).** An exhausted or unhealable bucket
is re-armed by its next local change, by a grown deficit, or by time: the idle re-check gives it a fresh ladder once its
back-off passes (an hour, doubling per re-arm up to a day by default). A bucket whose budget burned against an origin
that was unreachable is asked again after the origin comes back, without an operator. Raising
`MaxRepairAttemptsPerBucket` still does not revive an exhausted bucket by itself, because the mark keeps it out; the
back-off does.
:::

#### Unhealable is recorded at commit {#unhealable-recorded-at-commit}

{verified: IntegrityRepairAnswerSqlTests.RecordBundleAnswer_ABundleWhoseEventsWereAllStoredAlready_MarksTheBucketAtCommitAsync, IntegrityRepairAnswerSqlTests.RecordBundleAnswer_ChildrenTheBundleJustBrought_AreAbsentAtCommit_ThoughAReconcileAfterTheyAreStoredFindsThemPresentAsync, IntegrityRepairAnswerSqlTests.RecordBundleAnswer_AStoredEventWithoutItsOrigin_IsLeftForTheReconcile_NotMarkedAtCommitAsync, RedeliveryReconcileCommitTimeTests.Reconcile_RecordsTheAnswerAtCommit_AndReportsTheBucketsItMarked_BeforeDeferringTheRestAsync, RedeliveryReconcileCommitTimeTests.TheDrain_ChildrenAbsentAtCommit_AreNotJudgedUnchanged_ThoughStoredWhenTheReconcileRunsAsync, RedeliveryReconcileCommitTimeTests.Reconcile_RecordingTheAnswerFails_IsLogged_AndTheReconcileIsStillDeferredAsync}

A redelivery bundle's answer is recorded when its children commit, with one small query keyed by the
bundle's event ids: for each bucket, how many of its events the store already held, how many it did not
(the bundle stores them), how many the store refused to restore, and how many present events could still
take an origin. The covered rows become answered, and the buckets of a bundle that changed nothing are
marked unhealable at once when the answer [covered their deficit](#an-answer-marks-only-what-it-covered), each named in one Warning and counted once in `repairs_unhealable`. Adopting
origins and moving digests stay with the maintainer's deferred reconcile; an event stored without its
origin is left for that reconcile to adopt, not marked.

Before, the mark waited for the deferred reconcile, which runs under the housekeeping idle gate and can
wait up to `MaxDeferral` on a busy service, while the drain kept asking for the bucket.

"Changed nothing" is judged on what the store held **at commit**, on purpose. By the time the deferred
reconcile runs, the bundle's own children are stored, and they read as present: judged then, a bundle
that had just repaired a bucket would look like one that changed nothing, and the bucket would be marked
unhealable for the repair that worked. The commit-time view travels with the deferred reconcile, which
uses it instead of its own reading. A reconcile recorded by a version without the commit-time answer
judges by presence as before. If recording the answer fails, a Warning says so, the buckets wait out
their answer timeout, and the reconcile judges the bundle without the commit's view.

The commit-time view cannot tell a bundle's events from the same events another answer stored a moment
earlier: both read as present at commit. Such a bucket is judged by when its events arrived, and healed
rather than marked ([an answer heals a gap another answer filled](#an-answer-heals-a-gap-another-answer-filled)).

#### Recording or reconciling an answer creates no temporary table {#per-bundle-work-table}

{verified: RedeliveryBundleCatalogChurnSqlTests.RecordBundleAnswer_AfterTheSessionIsReset_WritesNothingToTheSystemCatalogAsync, RedeliveryBundleCatalogChurnSqlTests.RecordBundleAnswer_ASecondCallOnTheConnection_WritesNothingToTheSystemCatalogAsync, RedeliveryBundleCatalogChurnSqlTests.RecordBundleAnswer_TwiceInOneTransaction_AnswersEachBundleForItsOwnEventsAsync, RedeliveryBundleCatalogChurnSqlTests.ReconcileBundle_ASecondCallOnTheConnection_WritesNothingToTheSystemCatalogAsync, RedeliveryBundleCatalogChurnSqlTests.ReconcileBundle_TwiceInOneTransaction_StartsFromAnEmptyWorkingTableAsync, RedeliveryBundleCatalogChurnSqlTests.ReconcileBundle_AfterTheSessionIsReset_WritesNothingToTheSystemCatalogAsync, RedeliveryBundleCatalogChurnSqlTests.ReconcileBatch_AfterTheSessionIsReset_WritesNothingToTheSystemCatalogAsync, RedeliveryBundleCatalogChurnSqlTests.AdoptRedeliveredOrigin_AfterTheSessionIsReset_WritesNothingToTheSystemCatalogAsync, RedeliveryReconcileEquivalenceSqlTests.ReconcileBundles_GivesWhatTheWorkTableVersionGaveAsync, RedeliveryReconcileEquivalenceSqlTests.ReconcileBundleByFirstHop_GivesWhatTheWorkTableVersionGaveAsync, RedeliveryReconcileEquivalenceSqlTests.AdoptRedeliveredOrigin_GivesWhatTheWorkTableVersionGaveAsync, PerCallFunctionsCreateNoTemporaryTableTests.NoFunctionCreatesATemporaryTable_OutsideTheExemptOnesAsync}

The commit-time answer runs once for every redelivery bundle a consumer absorbs, and answers to repair
requests can arrive in bulk long after the requests left, since [repair waits for its
answer](#repair-waits-for-its-answer). So the receive side, not the request rate, is where repair spends the
database, and a cost paid per call that bears no relation to the bundle's size multiplies by every bundle.

Since migration 369 the answer gathers the bundle's children into arrays with one statement, and writes
nothing to the system catalog. Its logic and its results are unchanged; the array form was checked against
the table form on 1,500 recorded bundles with identical answers.

Before, the answer gathered the children in a temporary working table. Migration 321 kept that table for
the life of the database connection instead of creating and dropping it per call, but a pooled connection
is reset each time the pool hands it out (`DISCARD ALL`), and the reset drops every temporary table the
session made. In practice the table was created again on almost every bundle, and each creation:

- wrote and later deleted about 70 system catalog rows;
- sent a cache invalidation to every other session of the database;
- planned every statement that read the table again, because each call's table was a new one;
- added a new statement-statistics entry for each of those statements, since the table's identity changed
  every time, which keeps an extension that tracks statements evicting entries for the whole server.

Measured on one call, recording an answer went from 1.443 ms to 0.705 ms, and from about 70 catalog rows
written to none.

**The rule (design choice): a function the framework calls per message, per bundle or per commit does not
create a temporary table.** It holds its working set in arrays, a CTE or a single statement. Why: the
framework does not own the session. Behind a connection pool or a transaction pooler, any session state
(temporary tables, prepared plans tied to them) can be discarded between two calls, so a temporary table
"kept for the connection" is a temporary table created per call, with catalog writes and invalidations that
reach every other session. The test that holds the rule resets the session between two calls, as the pool
does, and fails if the second call writes a single catalog row.

**The reconciles follow the same rule.** Since migration 420 the three functions that reconcile redelivered
history with the event store, `wh_reconcile_redelivered_bundles` (the deferred reconcile, [a batch of
bundles](#redelivery-reconciles-run-as-a-batch) per call), `wh_reconcile_redelivered_bundle_by_first_hop` (one
bundle) and `wh_adopt_redelivered_origin`, gather a bundle's stored events into arrays with one statement and
read them back with `unnest`. Before, each kept them in a temporary table (321 kept two of them for the
connection), and the pool's reset made each a table created per bundle or per batch, with the costs above.
Their locks, predicates, digest folds, epoch refolds and results are unchanged.

A side-by-side test holds that last claim. It installs the definitions migration 336 shipped beside the
current ones under another name, runs varied bundles from a seeded generator through both from the same
state, each under a savepoint rolled back afterward, and compares what each returned and what each left in
the event store, the stream digests, the sealed epochs and the settings. It also fails unless the trials
adopted events, refused them by the first hop and as truncated, and refolded a sealed epoch, so a comparison
over bundles that changed nothing cannot pass.

**The rule is enforced across the schema, not per function.** A guard reads every migration the library
ships, takes each function's last definition (the one a database runs), and fails when one creates a
temporary table. Four are exempt by name, each because it never runs per message or per bundle: the
association registration at startup, two one-time data migrations, and the operator's refile. A new function
that creates a temporary table fails the build the day it is written, instead of being found by measuring a
deployed service, as the answer and the reconciles were.

---

## Directed integrity traffic {#directed-integrity-traffic}
{verified: RepairTopicResolverTests.Unset_ServiceControlInbox_IsPreferredOverCommandInboxesAndSharedTopicsAsync, RepairTopicResolverTests.Unset_NoControlInbox_ACommandInboxIsNotChosenOverASharedTopicAsync, RepairTopicResolverTests.Unset_NoOwnCommandInbox_KeepsTheFirstDestination_AndSaysOnceThatItIsSharedAsync, RepairTopicResolverTests.Configured_WinsAsync, IntegrityControlDestinationTests.ADirectedMessage_ToTheAddresseesAdvertisedTopic_ReachesOnlyTheAddresseeAsync}

Most integrity traffic is addressed to one service: a manifest request and its answer, a drill-down, a page follow, a
redelivery request and the bundle that answers it. Each service advertises the address it wants that traffic on in
its [checkpoint](#ownership-is-exchanged-on-the-checkpoint) and in the reply address of every request it sends, and
every peer sends to that address.

The address is resolved in this order:

| Order | Address | When |
|---|---|---|
| 1 | `StreamIntegrityOptions.RepairTopic` | Configured explicitly |
| 2 | This service's own [control inbox](../fundamentals/dispatcher/routing#service-control-inbox), `inbox.whizbang.service.<service>` | The namespace inbox strategy provisions it for every service. Only this service subscribes to it |
| 3 | The first shared destination this service consumes | No control inbox (a strategy that does not provision one). A command inbox is never chosen. Usually a topic other services read too, so the service logs once that its integrity traffic is on a shared topic |

```mermaid{caption="A directed integrity request reaches only its addressee's own control inbox, even when another service reads the addressee's command inbox; a broadcast backfill still rides the shared topic." tests=["IntegrityControlDestinationTests.ADirectedMessage_ToTheAddresseesAdvertisedTopic_ReachesOnlyTheAddresseeAsync","RepairTopicResolverTests.Broadcast_IsNeverTheServicesOwnControlInboxAsync"]}
flowchart LR
  C[Consumer] -->|manifest request, TTL| OI[(Origin's control inbox)]
  OI --> O[Origin]
  O -->|answer, TTL| CI[(Consumer's control inbox)]
  CI --> C
  C -->|broadcast backfill| S[(Shared broadcast inbox)]
  S --> O
  S --> P[Every other service]
  X[Service handling one of the origin's commands] -.->|type-filtered: commands only| N[(Origin's command inbox)]
```

**Why the control inbox.** The default used to be the first destination a service consumes, usually the shared
broadcast inbox every service reads, so every directed integrity message was copied to every service. The next default
was the service's own command inbox, but a command inbox is read by every service that handles a command of its
namespace, so directed traffic still reached services it was not addressed to; and command inbox subscriptions are now
[filtered to command types](../fundamentals/dispatcher/routing#command-inbox-type-filter), which would drop control
traffic. The control inbox is subscribed by exactly one service, so a directed message reaches exactly one. A
[subscription-expansion backfill](#phase-s-subscription-expansion-backfill) for a type with no known owner is a
broadcast by design, so it still goes on the shared broadcast inbox, never on a control inbox.
{verified: RepairTopicResolverTests.Broadcast_IsNeverTheServicesOwnControlInboxAsync, SubscriptionBackfillWorkerTests.Tick_ABackfillWithNoKnownOwner_BroadcastsItsWindow_OnTheSharedTopicAsync, NamespaceInboxStrategyTests.SecondServiceHandlingACommandInTheAddresseesNamespace_NeverReceivesItsIntegrityTrafficAsync}

**Services on an earlier version.** Senders answer on whatever address a receiver advertised, so a service that still
advertises a command inbox or the shared broadcast inbox keeps receiving where it did. When it upgrades, its next
checkpoint advertises its control inbox. Messages a peer sends to the old address before it sees that checkpoint expire
(see below) and are regenerated on the next cycle.

### Integrity control messages expire {#integrity-control-message-ttl}
{verified: IntegrityControlDestinationTests.For_StampsTheIntegrityTimeToLive_ByDefaultAnHourAsync, IntegrityControlDestinationTests.For_StampsTheConfiguredTimeToLiveAsync, IntegrityAuditWorkerBranchCoverageTests.RunAuditOnce_TheManifestRequest_ExpiresWithTheIntegrityTimeToLiveAsync, StreamIntegrityOptionsValidatorTests.Validate_AControlMessageTimeToLiveBelowOneMinute_FailsNamingTheKeyAsync}

Every directed integrity message carries a time to live, `Whizbang:StreamIntegrity:ControlMessageTimeToLiveMinutes`
(default 60). The transports lift it to the broker's own expiry (see the
[control-plane rail](../fundamentals/dispatcher/routing#service-control-inbox)), so a message nobody reads in time is dropped
by the broker instead of piling up. Integrity requests are regenerated every cycle, so an expired one costs nothing:
the next checkpoint, audit or repair pass asks again. The value must be at least 1; a smaller one fails at host start
naming the key.

```json{title="Shorten the integrity time to live" description="Directed integrity messages expire at the broker after 15 minutes" category="Configuration" difficulty="INTERMEDIATE" tags=["stream-integrity","time-to-live","configuration"]}
{
  "Whizbang": {
    "StreamIntegrity": {
      "ControlMessageTimeToLiveMinutes": 15
    }
  }
}
```

**Mixed versions.** The address is advertised on the checkpoint, so an upgraded service sends to whatever each peer
advertises. A peer that has not upgraded advertises the shared topic and keeps receiving its integrity traffic there
until it upgrades; nothing needs to be deployed in a particular order.

## Integrity work runs on the maintainer {#integrity-work-runs-on-the-maintainer}

{verified: IntegrityTimerWorkersOnTheMaintainerTests.TheAudit_OnAnInstanceThatDoesNotHoldTheMaintainerDuty_DoesNothingAsync, IntegrityTimerWorkersOnTheMaintainerTests.TheRepairDrain_OnAnInstanceThatDoesNotHoldTheMaintainerDuty_ClaimsNothingAsync, IntegrityTimerWorkersOnTheMaintainerTests.Checkpoints_OnAnInstanceThatDoesNotHoldTheMaintainerDuty_AreNotPublishedAsync, IntegrityDeliveryWorkerTests.OnAnInstanceThatDoesNotHoldTheMaintainerDuty_ThePassDoesNothingAsync, IntegrityDeliveryWorkerTests.WithoutRoleAssignment_EveryInstanceDrainsAsync, IntegrityReceptorRegistrationEnforcementTests.EveryIntegrityReceptor_IsRegisteredDeferred_AtEveryStageAsync}

Stream-integrity work is fleet-wide background work, and it runs where the rest of that work runs: on the instance
holding the [maintainer duty](../operations/startup/capabilities-and-duties#the-maintainer-duty-governs-fleet-wide-work).
When role assignment does not manage that duty (no duty loop, or a loop without the `maintainer` role), every instance
does the work, as the maintenance sweep does: there is no holder to defer to, and a gate that waited for one would
disable what it gates. Every caller asks the same question through one helper, `MaintainerDuty.IsThisInstancesTurn`.

The deferrable parts are also **idle-gated**: they ask the
[housekeeping coordinator](../operations/workers/housekeeping-arbitration#integrity-is-idle-gated) for the integrity
slot, are deferred while the service is busy or cooling down, and are forced through once they have been deferred for
`Whizbang:Housekeeping:MaxDeferral` (one hour by default).

| Integrity activity | Where it runs | Idle-gated |
| --- | --- | --- |
| Draining integrity deliveries (received checkpoints, manifest requests, manifest chunks, redelivery requests, bundle reconciles) | The maintainer, in the `IntegrityDeliveryWorker` | Yes |
| The deep and local audit (`IntegrityAuditWorker`) | The maintainer | Yes |
| The paced repair drain (`RepairDrainWorker`) | The maintainer | Yes |
| Asking for subscription backfill windows (`SubscriptionBackfillWorker`) | The maintainer | Yes, see [paced backfill](#paced-backfill) |
| Re-checking stale ledger rows (`IntegrityLedgerRecheckWorker`) | The maintainer | Yes, see [idle ledger re-check](#idle-ledger-recheck) |
| Correcting events stored under an origin that does not own their type (`MisattributedOriginCorrectionStep`) | The maintainer, in the maintenance cycle | Yes, see [an origin that does not own the type](#misattributed-origin-correction) |
| Asking origins for missing origin positions (`OriginPositionFillStep`) | The maintainer, in the maintenance cycle | Yes, see [filling missing origin positions](#filling-missing-origin-positions) |
| Naming seals for origins this service does not audit (`UnauditedSealReportStep`) | The maintainer, in the maintenance cycle | Yes, see [a seal nothing audits](#a-seal-nothing-audits) |
| Publishing continuity checkpoints (`IntegrityCheckpointWorker`) | The maintainer | **No**, see [checkpoints are not gated](#checkpoints-are-not-idle-gated) |
| Storing a redelivery bundle's events | Whichever instance receives the bundle | No: that is ordinary event storage |

**Why.** Nothing in stream integrity reads the same data twice: checkpoint windows are won by compare-and-swap, audit
cycles and repair-drain rows are claimed, and each integrity message is leased to one instance. But with N instances,
N instances put integrity work on the database at once, and the receive side is the expensive part: reconciling a
redelivery bundle, comparing a manifest chunk, building a redelivery for another service. Each ran on whichever
instance leased the message, alongside that instance's ordinary traffic and with no regard for how busy the service
was. Integrity work verifies and repairs history; none of it has a deadline measured in seconds, and all of it
competes for the same database as the traffic it verifies. The maintainer duty and the idle gate already existed for
exactly this kind of work.

### Integrity deliveries are queued {#integrity-deliveries-are-queued}

{verified: IntegrityDeliveryDeferralTests.Registration_WrapsTheReceptorAtAllThreeStagesAsync, IntegrityDeliveryDeferralTests.OutsideTheDrain_EveryStageRecordsTheDelivery_AndDoesNotRunTheReceptorAsync, IntegrityDeliveryDeferralTests.OneMessageAtEveryStage_IsRecordedOnceAsync, IntegrityDeliveryDeferralTests.TheDeliveryId_IsAFunctionOfTypeAndPayloadAsync, IntegrityDeliveryDeferralTests.InsideTheDrain_TheWrapperRunsTheReceptorAsync, RedeliveryReconcileDeferralTests.Reconcile_WithTheQueue_IsRecordedForTheMaintainer_NotRunHereAsync, RedeliveryReconcileDeferralTests.TheDrain_ReconcilesWithExactlyWhatTheInlineReconcilePassesAsync, RedeliveryReconcileDeferralTests.Reconcile_ARedeliveredBundle_IsRecordedOnceAsync, IntegrityDeliverySqlTests.Enqueue_TheSameDeliveryTwice_RecordsItOnceAsync}

Every integrity receptor (received checkpoints, manifest requests, manifest chunks, redelivery requests) is registered
wrapped, through `IntegrityDeliveryRegistration.RegisterIntegrityReceptor`, at all three stages a framework receptor
runs at: local dispatch, the sending service's outbox copy, and a copy received from another service. Invoked
anywhere other than the maintainer's drain, the wrapper records the message as a row in `wh_integrity_deliveries`
(migration 302) and returns without running the receptor. Inside the drain it runs the receptor it wraps.

Reconciling a committed redelivery bundle is recorded the same way, under the delivery type
`whizbang:redelivery-reconcile`, with the bundle's origin, the origin's name, the children's event ids and their origin
sequences. The drain reconciles with exactly those, as the inline reconcile would have. The bundle's events are still
stored at receipt, so only the reconcile waits.

**A delivery is recorded once.** Its id is derived from its type and payload bytes (SHA-256 over the length-prefixed
type and the payload, truncated to a version 8 UUID), and recording an id that is already present does nothing. The
inbox, outbox and local copies of one message, a delivery retried after a failed commit, and a redelivered bundle with
the same children all land as one row.

A registration enforcement test finds every integrity receptor registrar in the Postgres driver by shape and fails,
naming the receptor, if any integrity message is registered without the wrapper at any of the three stages. A receptor
added the ordinary way would run its integrity work inline on whichever instance received the message, which is the
load this design removes.

### The integrity delivery drain {#the-integrity-delivery-drain}

{verified: IntegrityDeliveryWorkerTests.TheDrain_HandlesDeliveriesInArrivalOrder_InsideTheDrain_AndCompletesEachAsync, IntegrityDeliveryWorkerTests.AFailedDelivery_IsRetriedAfterAnExponentialBackoffAsync, IntegrityDeliveryWorkerTests.TheBackoff_IsCappedAtAnHourAsync, IntegrityDeliveryWorkerTests.ADeliveryThatHasSpentItsAttempts_IsDropped_WithAWarningNamingItsTypeAndErrorAsync, IntegrityDeliveryWorkerTests.ADeliveryNoHandlerIsRegisteredFor_IsDropped_WithAWarningAsync, IntegrityDeliveryWorkerTests.APass_IsBoundedByMaxDeliveriesPerPass_LeasedInBatchesAsync, IntegrityDeliveryWorkerTests.APass_StopsWhenALeaseComesBackShortAsync, IntegrityDeliveryWorkerTests.EveryOutcome_IsCountedAsync, IntegrityDeliverySqlTests.Lease_ReturnsDueDeliveriesInArrivalOrder_AndPushesThemOutByTheLeaseAsync, IntegrityDeliverySqlTests.Lease_SkipsADeliveryAnotherDrainHoldsLockedAsync, IntegrityDeliverySqlTests.Fail_CountsTheAttempt_KeepsTheError_AndHoldsItForTheBackoffAsync, IntegrityDeliveryWorkerLoopTests.TheLoop_RunsAPass_AndStopsCleanlyAsync, IntegrityDeliveryWorkerLoopTests.AFailedPass_IsLogged_AndTheNextIntervalRunsAgainAsync}

The `IntegrityDeliveryWorker` is hosted at Accept commands, so it starts once the instance is eligible for work, and runs a pass every `IntegrityDeliveryIntervalSeconds`
(15 by default). A pass does nothing on an instance that is not the maintainer, and nothing while the idle gate defers
integrity work. Once admitted, or forced through after `MaxDeferral`, it:

1. leases due deliveries in arrival order, `IntegrityDeliveryBatchSize` at a time, skipping rows another drain holds
   locked and pushing each leased row out of view for `IntegrityDeliveryLeaseSeconds`, so a drain that overlaps this
   one during a maintainer-duty failover does not take the same rows;
2. handles them one at a time, each in its own scope and inside the drain context, so the wrapped receptor does the
   work instead of recording it again; when a lease holds more than one delivery of a type with a batch handler (the
   redelivery reconcile), those are handled together instead, at the position of the first of them (see
   [redelivery reconciles run as a batch](#redelivery-reconciles-run-as-a-batch));
3. deletes each delivery it handled;
4. stops at `MaxIntegrityDeliveriesPerPass` deliveries, or as soon as a lease comes back short, and leaves the rest for
   the next pass.

**Failures back off, then drop.** A handler that throws is retried after `IntegrityDeliveryRetryBackoffSeconds`
(30 by default), doubled on each further attempt and capped at one hour; the row keeps the latest error in
`last_error` for an operator. A delivery that has spent `MaxIntegrityDeliveryAttempts` (5 by default) is deleted and
logged as a Warning that names its type and its error. So is a delivery whose type no handler on this instance is
registered for, such as one recorded by a different library version. Integrity traffic is control-plane traffic and
is dropped at its bound rather than dead-lettered: the next checkpoint, audit or repair cycle asks again. A pass that
fails as a whole is logged and leaves every delivery queued for the next pass.

Because the drain handles deliveries on one instance, redelivery reconciles no longer run in parallel.
Bundles for the same streams used to queue on the per-stream advisory locks inside the database, each waiting
session holding a pooled connection that ordinary message work needed.

The table needs no retention in maintenance: the drain deletes every delivery it handles and every delivery it drops.

### Redelivery reconciles run as a batch {#redelivery-reconciles-run-as-a-batch}

{verified: RedeliveryBatchReconcileSqlTests.Batch_RefoldsEachSealedEpochOnce_NotOncePerBundleAsync, RedeliveryBatchReconcileSqlTests.Batch_DrainingASeededBacklog_FoldsEachEpochOnce_WhereTheSingleBundleCallsFoldEveryBundleAsync, RedeliveryBatchReconcileSqlTests.Batch_FillsEverySequence_AsTheSingleBundleCallsWouldAsync, RedeliveryBatchReconcileSqlTests.Batch_AnEventTwoBundlesName_AdoptsOnce_ForTheFirstBundleAsync, RedeliveryBatchReconcileSqlTests.Batch_AFirstHopNamingAnotherService_IsRefused_AndALaterBundleOfThatServiceAdoptsAsync, RedeliveryBatchReconcileSqlTests.Batch_EventsThatAlreadyCarryTheirOrigin_AdoptNothing_AndRefoldNothingAsync, RedeliveryBatchReconcileSqlTests.Batch_UnderAGenericPlan_FindsStoredEventsByKey_NotAStoreScanAsync, RedeliveryReconcileBatchTests.Batch_WithABatchCapableStore_ReconcilesEveryBundleInOneCall_AndConcludesEachAsync, RedeliveryReconcileBatchTests.Batch_WithoutTheBatchCall_ReconcilesEachBundleOnItsOwnAsync, RedeliveryReconcileBatchTests.Batch_ABundleWhoseConclusionFails_IsLogged_AndTheOthersStillConcludeAsync, IntegrityDeliveryWorkerTests.DeliveriesOfABatchedType_AreHandledTogether_AndEachIsCompletedAsync, IntegrityDeliveryWorkerTests.AFailedBatch_HandlesEachDeliveryOnItsOwn_WithAWarningAsync, IntegrityDeliveryWorkerTests.RecordedReconciles_DrainAsOneBatchCall_AndEachIsCompletedAsync, IntegrityDeliveryDeferralTests.TheRedeliveryReconcile_HasABatchHandler_AndTheFirstBatchRegistrationWinsAsync}

A reconciled bundle refolds the sealed [epochs](#epoch-seals-the-substrate) that hold the events it moved. Reconciled
one bundle at a time, every bundle paid for its own refold, even when the bundle before it had refolded the same
epoch. That cost dominates a backlog of small bundles. The usual source of such a backlog is history
[re-attributed to its owner](#the-local-lane-follows-ownership): re-attribution records an event's origin but not its
origin sequence, which only the origin knows, so every redelivered bundle from the owner fills one sequence and
refolds the epoch that sequence falls in. A hundred thousand one-event bundles were a hundred thousand epoch folds,
most of them of the same few epochs.

The drain hands every redelivery reconcile in a lease to one store call, `wh_reconcile_redelivered_bundles`
(migration 335, behind `IWorkCoordinator.ReconcileRedeliveredBundlesAsync`; since migration 454 its counting form,
`wh_reconcile_redelivered_bundles_counting_satisfied`, which also counts the
[copies settled as satisfied](../fundamentals/events/superseding-events#redelivered-copies)):

- each bundle gets what reconciling it alone would give it: the same origin and sequence fills, the same
  [first-hop check](#pre-stamp-history-first-hop), the same counts per bucket;
- every bundle's streams are locked once, in the emit chain's order, before anything is read, so a batch and a
  concurrent append or reconcile queue rather than deadlock;
- an event that two bundles of the batch name adopts once, for the first bundle that can fill it; the other bundle
  counts it present and not adopted, as it would have found it had it run second;
- the fills are one update, keyed by event id, and the digests move lanes in one pass;
- only the sealed epochs that hold a moved event are refolded, each once for the batch, in the origins' lanes by
  origin sequence and in the local lane by local sequence. A local refold advances the
  [origin generation](#origin-generation) once.

Each bundle is then concluded as before: its report, its counters and its [ledger](#unhealable-buckets) marks. A
failure while concluding one bundle is logged for that bundle and the others still conclude.

The batch is as large as the lease, `IntegrityDeliveryBatchSize` (50 by default). A lease holding a single reconcile
runs it alone. A store without the batch call (the interface's default, which the Dapper driver keeps) reconciles each
bundle on its own, as before. If the batch faults, for example because one recorded payload cannot be read, the drain
handles each delivery of that batch on its own, so attempts, backoff and dropping apply to each one and a bad delivery
fails alone.

On a seeded backlog of 1,000 one-event bundles spread over five sealed epochs, reconciling one bundle per call ran
1,000 epoch folds; the batch ran 5.

### When the store cannot queue {#integrity-inline-fallback}

{verified: IntegrityDeliveryDeferralTests.ACoordinatorWithoutTheQueue_RunsTheReceptorInline_AsBeforeAsync, IntegrityDeliveryDeferralTests.AHostWithoutACoordinator_RunsTheReceptorInlineAsync, IntegrityDeliveryDeferralTests.AHostWithoutTheDrain_RunsTheReceptorInline_AndRecordsNothingAsync, RedeliveryReconcileDeferralTests.Reconcile_WithoutTheDrain_RunsInlineAsync}

Recording a delivery that nothing will drain would lose it, so integrity work runs inline, where it arrives, as it did
before, in three cases: the host has no drain registered, there is no work coordinator in scope, or the coordinator
cannot record deliveries (a store without `wh_integrity_deliveries` reports the queue as unsupported). The Dapper
driver never gets here: stream integrity is off on Dapper and refused at startup when configured on (see
[What the Dapper driver refuses at startup](../data/drivers.md#what-dapper-refuses-at-startup)).

### The idle gate, one budget per requester {#integrity-idle-gate}

{verified: IntegrityTimerWorkersOnTheMaintainerTests.TheAudit_OnTheMaintainerOfAQuietService_RunsAndReleasesTheSlotAsync, IntegrityTimerWorkersOnTheMaintainerTests.TheAudit_OnABusyService_WaitsUntilMaxDeferral_ThenIsForcedThroughAsync, IntegrityTimerWorkersOnTheMaintainerTests.TheRepairDrain_OnTheMaintainerOfAQuietService_ClaimsAsync, IntegrityTimerWorkersOnTheMaintainerTests.TheRepairDrain_OnABusyService_WaitsUntilMaxDeferral_ThenIsForcedThroughAsync, IntegrityDeliveryWorkerTests.OnABusyService_ThePassIsDeferred_AndTheSlotIsNotHeldAsync, IntegrityDeliveryWorkerTests.AfterMaxDeferral_ThePassIsForcedThrough_AndDeferredSinceClearsAsync, IntegrityDeliveryWorkerTests.AnUnmeasuredService_DrainsAsBefore_AndTheFailureIsLoggedAsync, IntegrityDeliveryWorkerTests.WithoutTheHousekeepingCoordinator_DrainsUngatedAsync, HousekeepingIntegrityAdmissionTests.Integrity_EachRequesterSpendsAndRearmsItsOwnBudgetAsync}

The drain, the audit and the repair drain each measure the service's settledness and ask the housekeeping coordinator
for the integrity slot under their own name. The rule is the one dead-letter recovery uses, described in
[housekeeping arbitration](../operations/workers/housekeeping-arbitration#integrity-is-idle-gated): deferred while the
service is busy or still cooling down, forced through once deferred for `MaxDeferral`, and still ranked above the
cleanup sweep and below dead-letter recovery.

- **The audit** treats a cycle it could not run like a cycle that reached no origins: it retries on the startup window,
  not a full `AuditIntervalMinutes` later.
- **The repair drain** asks only once it has something to send, so an idle drain does not measure the backlog every
  second. Its tokens keep accruing, up to the burst cap, while it waits.
- **A reading that cannot be taken** is logged as a Warning and admitted unmeasured, and a host without a housekeeping
  coordinator runs integrity work ungated: a gate that cannot measure must never silently disable what it gates.

**Each requester has its own deferral budget.** The three requesters share one slot, but they tick at very different
rates. With one shared budget, whichever requester asked first after the ceiling would take the forced pass and re-arm
the ceiling for all of them, so a requester on a slower tick could be starved for as long as the load lasted. Each
requester's ceiling is measured from its own first deferral and re-armed only by its own completed pass.

### Checkpoints go out on change {#checkpoints-go-out-on-change}

{verified: IntegrityCheckpointWorkerTests.RunCheckpointOnce_AnUnmovedWindow_WaitsForTheHeartbeat_AndAMovedOneGoesAtOnceAsync, IntegrityCheckpointWorkerTests.RunCheckpointOnce_AnOriginQuietForLessThanItsHeartbeat_IsNotStaleAsync, IntegrityCheckpointWorkerTests.Options_CheckpointHeartbeatMinutes_DefaultsTo15Async}

Every `CheckpointIntervalSeconds` the origin advances its checkpoint watermark. A checkpoint is published only when that
advance moved the window (its upper commit sequence is above its lower one), or when `CheckpointHeartbeatMinutes`
(default 15) have passed since the last checkpoint this instance sent. The first cycle after a start always sends. A
heartbeat of 0 sends every cycle, as before.

**Why.** An idle origin used to send a checkpoint every minute to every consumer, each one stored, claimed and recounted
on the consumer. On a measured 16-service deployment that was 1.41 messages a second with nothing written anywhere, two
thirds of all idle inbox traffic, and a cost that grew with time and the number of services. A checkpoint over an
unmoved window counts nothing, so skipping it loses no comparison; the consumer only needs to hear that the origin is
alive, and a slow heartbeat says that. Cost now grows with writes.

**Liveness.** A consumer calls an origin stale once its heartbeat plus two checkpoint intervals have passed without a
checkpoint from it (17 minutes with the defaults), widened by any deferral of the integrity delivery queue as before. A
lost origin is therefore noticed within about 17 minutes rather than 3; a lost *event* is still noticed within one or
two intervals, because a window that moved is sent at once. The one case that waits longer is the two-cycle
confirmation of a deficit when the origin falls idle right after the window that carried it: the confirming checkpoint
is then the next heartbeat, so that gap is confirmed within `CheckpointHeartbeatMinutes` instead of one interval.

**During a rolling deploy.** A consumer still on the previous release calls an origin stale after three intervals, so
while the fleet is mixed it may log the liveness warning for an idle origin that has moved to heartbeats. The warning
is a log line only; it clears once that consumer is upgraded.

**Every cycle still advances.** The watermark advance stays on every interval, because it is what picks one winner per
window among instances and what a moved window is measured against.

### Checkpoints are not idle-gated {#checkpoints-are-not-idle-gated}

{verified: IntegrityTimerWorkersOnTheMaintainerTests.Checkpoints_AreNotIdleGated_BecauseAMissingCheckpointIsTheConsumersLivenessAlarmAsync, IntegrityTimerWorkersOnTheMaintainerTests.TheLivenessCheck_AllowsForTheTimeReceivedCheckpointsWaitedInTheQueueAsync}

Checkpoint publishing runs only on the maintainer (the watermark compare-and-swap still picks one winner per window
when every instance publishes), but it never asks for the integrity slot. A consumer reads a missing checkpoint as its
liveness alarm, so a checkpoint deferred because its origin is busy would make every busy service look dead to its
consumers. Publishing one is a watermark advance and a publish, cheap enough to keep its cadence under any load.

The receiving side is different: a received checkpoint is an integrity delivery and waits in the queue while the idle
gate defers the drain. The stale-origin warning would then report a live origin as silent, so its bound widens by how
long the drain has been deferred. The bound is three checkpoint intervals plus the time since the drain's current run
of deferrals began (`IntegrityDeliveryWorker.DeferredSince`); once a pass is admitted, it returns to three intervals.

### Options {#integrity-delivery-options}

All bound from `Whizbang:StreamIntegrity`, like the rest of `StreamIntegrityOptions`; the full table is in the
[configuration reference](../operations/configuration/configuration-reference#streamintegrityoptions).

| Option | Default | Meaning |
| --- | --- | --- |
| `IntegrityDeliveryIntervalSeconds` | `15` | How often the maintainer's drain runs a pass |
| `IntegrityDeliveryBatchSize` | `50` | Deliveries leased per round trip of the drain |
| `MaxIntegrityDeliveriesPerPass` | `500` | The most deliveries one admitted or forced pass handles; the rest waits for the next pass |
| `IntegrityDeliveryLeaseSeconds` | `300` | How long a leased delivery stays invisible to another drain; covers a maintainer-duty failover that briefly overlaps two drains |
| `MaxIntegrityDeliveryAttempts` | `5` | Attempts before a delivery is dropped with a Warning naming its type and error |
| `IntegrityDeliveryRetryBackoffSeconds` | `30` | The wait before retrying a failed delivery, doubled per further attempt and capped at one hour |

The gate itself is configured under `Whizbang:Housekeeping` (`SettledCooldown`, `MaxDeferral`), shared with
dead-letter recovery and maintenance.

The four `deliveries_*` counters on this page's [meter](#observability) show the queue at work.

## Bounded reconciliation — epochs, negotiated scope, seals

The phases above answer *"do two services hold the same events?"* correctly — but as originally
built, the **cost of asking grew with accumulated history** rather than with the size of the
discrepancy. This layer (designed in the
[bounded-integrity-reconciliation proposal](/proposals/bounded-integrity-reconciliation) after a
live deployment paid a year's history per audit) changes the asymptote: the exchange becomes
proportional to **what is missing**, verified history is **sealed and never re-read on the hot
path**, and the expensive full verification is **scheduled at an idle hour**.

### Epoch seals (the substrate)

Each origin lane's sequence space is partitioned into fixed-width **epochs** (migration 092,
`integrity_epoch_width`, default 100 000). One immutable XOR fold per
`(origin lane, tenant, type, epoch)` bucket lives in `wh_digest_epochs`; a contiguous per-lane
**frontier** records how far closure has advanced, with the width **pinned per lane at first
close** (epoch identity is `floor(seq / width)` — a changed setting must never remap existing
boundaries).

Three deliberate design points:

- **Derived at closure, not on the write path.** The local lane's `commit_sequence` is stamped
  asynchronously after emit, so emit-time epoch assignment is impossible — and the emit chain is
  the hottest path in the system. Closure rides the maintenance cycle
  (`CloseDigestEpochsAsync`, bounded by `MaxEpochClosuresPerMaintenanceCycle`) and recomputes each
  epoch once; the emit chain is byte-identical to before.
- **The redelivery guard.** An epoch closes only when the lane's settled max lies beyond it AND no
  *unsettled* event sits inside its range — redelivery can land a **fresh** event carrying an
  **old** origin sequence, and a settled-max frontier alone would seal over it.
- **One canonical fold.** Close, refold (repair), and verify all read the same SQL function
  (`_wh_epoch_buckets`), so the fold predicates — ephemeral (`flags & 8`) and at-most-once
  (`flags & 32`) excluded, mirroring the emit-chain digest fold — cannot drift apart across consumers.

### Answers come from seals, not scans

Type-level digest answers (`ComputeTypeDigestsAsync` and the windowed variants) compose sealed
epochs by XOR and fold **only the open window** live — O(open window), not O(store). Once sealed,
an epoch is **authoritative for answers**: re-verifying it per answer would re-buy the full-scan
cost the epochs exist to end. Detecting a bad seal is the sweep's job (below), and the regression
suite pins the semantics from both directions — a corrupted seal *must* flow into a
fully-covering answer, and must *not* leak into a partially-covering one (a seal is indivisible;
fringes fold live).

### Negotiated scope and the two-dimensional cursor

A windowed manifest exchange agrees on a **half-open sequence window `[since, until)`** — chosen
half-open so epoch boundaries align exactly and the answer's watermark (`ComputedThrough`, the
exclusive end actually covered, always capped at the origin's settled max) IS the next ask's
`since`. Stream-level answers additionally page by stream id (`MaxDigests` — the *asker's* memory
is the constraint — plus `ResumeAfterStreamId`); pages walk whole streams, and a non-null
returned cursor means the window is incomplete. A **quiet window still answers** (only an answer
can carry the watermark; silence would freeze the asker forever), and an engine that cannot
window falls back to the legacy full answer with **no watermark claimed**.

The consumer records its verified watermark per origin in `wh_integrity_seals` and advances it
only on a window that **provably** passed whole: every bucket matched, `ChunkCount == 1`, no
resume cursor. Chunks carry no assembly protocol, so a multi-chunk window still compares and
repairs — it just never certifies. The seal is GREATEST-monotonic (a replayed stale advance can
never re-open verified history), and steady-state audits ask windowed **from the seal**; the
sweep deliberately asks full history — it is trust-but-verify for exactly the state the seals
assume is fine, and a windowed sweep would be circular trust.

### Unchanged origins are not asked {#unchanged-origins-are-not-asked}

{verified: IntegrityAskMemoSqlTests.AfterAFullMatch_AnUnchangedOrigin_IsSkippedUntilTheBound_ThenAskedAgainAsync, IntegrityAskMemoSqlTests.AnyOfTheFourMoving_AsksAsync, TwoServiceAskSkipTests.AnIdlePair_IsAskedOncePerMaximumSkip_NotOncePerAuditAsync, TwoServiceAskSkipTests.AnEventThatSettlesAfterTheMatch_AndNeverArrived_IsFoundByTheBoundedAskAsync}

The routine audit asks each origin for the window above the seal, and both sides fold that window. In a quiet fleet it
is the same empty window every cycle, and on a measured deployment those comparisons were about 13% of all statement
time (#2349). The window above the seal can change only when the origin emits, when this service receives, or when the
origin rewrites its history. So after a full match the consumer remembers, beside the seal, four values, and skips the
ask while none of them moved:

| Remembered at the last full match | Moves when |
|---|---|
| The seal | a window above it verified, or the generation guard lowered it |
| The origin generation recorded beside the seal | an answer carried a new generation (the origin rewrote history) |
| The origin's last checkpoint position | the origin emitted (any checkpoint after it announces a higher position) |
| The highest position this service holds from the origin | this service received from it, or lost the event at the top |

A full match is a type-level compare of the window above the seal that advanced the seal (every type matched, one chunk,
no resume cursor), or an origin's reply that it has nothing settled above the seal (below). A compare that disagrees
forgets the memo, so the next audit asks again and the repair is verified on the next cycle, not an hour later.

```mermaid{caption="Each audit asks the store whether the origin moved since the last full match; the store answers skip only while all four values are as remembered and the last ask is younger than MaxAskSkipMinutes." tests=["IntegrityAuditWorkerBranchCoverageTests.AnUnchangedOrigin_IsNotAsked_AndTheCycleStillReachedItAsync", "IntegrityAuditWorkerBranchCoverageTests.EveryOtherDecision_Asks_AndTagsTheAskWithItsReasonAsync", "IntegrityManifestReceptorTests.ManifestReceptor_ACleanCompleteWindow_IsRememberedAsAFullMatchAsync", "IntegrityManifestReceptorTests.ManifestReceptor_AWindowThatDisagrees_ForgetsTheMatchAsync"]}
flowchart LR
  A[Audit cycle, per origin] --> D{Memo of a full match?}
  D -->|no| ASK[Ask from the seal]
  D -->|yes| M{Seal, generation, checkpoint, highest held unchanged?}
  M -->|no| ASK
  M -->|yes| B{Last ask younger than MaxAskSkipMinutes?}
  B -->|no| ASK
  B -->|yes| SKIP[Skip; count manifest_asks_skipped]
  ASK --> C{Compare}
  C -->|full match| R[Remember the four values]
  C -->|a type disagrees| F[Forget the memo]
```

**The bound.** An unchanged origin is still asked at least once per `MaxAskSkipMinutes` (default 60, under
`Whizbang:StreamIntegrity`; 0 or less asks every cycle, as before), measured from the last ask on the audit's own clock.
It is what finds the changes none of the four values tracks: an event the origin emitted before the match that was
still inside its settle window then, settles later, and never reached this service (its checkpoint position was
announced before the match, and nothing arrived here); and a rewrite of the origin's history, whose new generation this
service learns only from an answer. The first is also found sooner by the [continuity checkpoints](#phase-b-continuity-checkpoints-fast-drop-detection)
when the gap detector is on. The full-history compare never consults the memo: it re-verifies history below the seal,
which an unchanged open window says nothing about.
{verified: IntegrityAuditWorkerBranchCoverageTests.ABoundOfZero_AsksEveryCycle_WithoutConsultingTheMemoAsync, IntegrityAuditWorkerBranchCoverageTests.TheFullHistoryCompare_AlwaysAsks_WithoutConsultingTheMemoAsync, IntegrityAuditWorkerBranchCoverageTests.Options_MaxAskSkipMinutes_DefaultsToOneHourAsync}

**The origin says so.** An origin with nothing settled at or above the asked start folds nothing (the windowed read takes
the settled head first and returns before the fold), and a type-level ask is now answered with an empty manifest marked
`NothingSettledAbove`, its `ComputedThrough` equal to the start, instead of silence. Silence cannot be told from a lost
answer; the reply is how a consumer whose seal is already at the origin's head records its first full match. A
drill-down page and a ledger re-check stay silent, as before. A consumer that predates the field compares the reply as
a quiet window; an origin that predates it stays silent, and the consumer keeps asking each cycle until the next real
match.
{verified: IntegrityManifestReceptorTests.RequestReceptor_NothingSettledAboveTheStart_SaysSoInTheReply_AndCountsItAsync, IntegrityManifestReceptorTests.RequestReceptor_NothingSettledAboveAStreamLevelStart_StaysSilentAsync, IntegrityManifestReceptorTests.ManifestReceptor_NothingSettledAbove_FoldsNothing_AndIsRememberedAsAFullMatchAsync}

**An empty answer below the announced head is not a match.** "Nothing settled above" counts as a full match only when
the origin's checkpoints announced nothing at or above the window's start. The consumer reads the greatest head the
origin announced, `wh_integrity_known_origins.last_commit_sequence`, through
`IWorkCoordinator.GetIntegrityAnnouncedHeadAsync(originServiceId)`. When that head is at or above the start, the empty
answer shows only that nothing there is settled yet, or, from an origin on a release before
[archived history settled its window](#archived-history-settles-its-window), that its history there lives only in an
archive. It does not show that the window matches: the consumer forgets the memo, heals nothing, and asks again on the
next audit. An origin whose checkpoint was never recorded is treated as before, and so is an empty answer above
everything the origin announced. `GetIntegrityAnnouncedHeadAsync` has a default implementation that returns null, so a
store that records no checkpoints knows of no announced head and keeps the earlier behavior
([#2961](https://github.com/whizbang-lib/whizbang/issues/2961)).
{verified: ThreeServiceArchivedHistoryTests.AnEmptyAnswerBelowAnAnnouncedHead_IsNotRememberedAsAFullMatchAsync, ThreeServiceArchivedHistoryTests.AnEmptyAnswerAboveEverythingAnnounced_IsStillRememberedAsAFullMatchAsync, ThreeServiceArchivedHistoryTests.AnEmptyAnswerFromAnOriginWhoseHeadWasNeverRecorded_IsStillRememberedAsAFullMatchAsync, WorkCoordinatorDefaultsTests.GetIntegrityAnnouncedHeadAsync_WithoutProviderSupport_KnowsNoHeadAsync}

**Design choices.**

- *The memo is kept only while everything held from the origin lies below the seal.* An event held at or above the seal
  is not yet verified (it was still settling when the window was answered); remembering the match would leave it
  unverified until the bound. Such a match is not remembered, and the audit keeps asking until the seal passes it.
  {verified: IntegrityAskMemoSqlTests.AMatch_WhileThisStoreHoldsEventsAtOrAboveTheSeal_IsNotRememberedAsync}
- *A reply that the origin has nothing above a start above the seal is not a match.* The history between the seal and
  that start was not compared. {verified: IntegrityManifestReceptorTests.ManifestReceptor_NothingSettledAbove_AWindowStartingAboveTheSeal_IsNotRememberedAsync}
- *A reply of nothing settled above, below what the origin announced, is not a match either.* The origin's own
  checkpoints say it holds history there; remembering the match would hold the seal below that history until the bound,
  and an origin on an earlier release would hold it there for good. Asking again costs one ask per audit until the
  origin answers the window. {verified: ThreeServiceArchivedHistoryTests.AnEmptyAnswerBelowAnAnnouncedHead_IsNotRememberedAsAFullMatchAsync}
- *The memo lives beside the seal and never creates a seal row.* The seal guard reads a missing row as first contact,
  so a row made by the memo would turn the first answer's generation into a change and discard it. The last ask is kept
  on the origin's checkpoint row instead. {verified: IntegrityAskMemoSqlTests.AnOriginWithNoSeal_IsAlwaysAsked_AndGetsNoRowAsync}
- *The highest position held is read from the origin lane index.* The decision runs once per origin per audit and reads
  the top of one range of `idx_event_store_origin_lane`, never the event store, even under a generic plan.
  {verified: IntegrityAskMemoSqlTests.TheHighestPositionHeld_IsReadThroughTheOriginLaneIndex_UnderAGenericPlanAsync}
- *A skipped origin counts as reached.* A cycle that skipped every origin is not retried on the startup window as if it
  had nobody to ask. {verified: IntegrityAuditWorkerBranchCoverageTests.AnUnchangedOrigin_IsNotAsked_AndTheCycleStillReachedItAsync}
- *Not done: an open-window digest on every checkpoint.* It would let both sides compare without an ask, but it changes
  the checkpoint's wire shape and puts a fold on the origin's checkpoint path for every consumer; the memo needs no
  protocol change.

**With the default cadence.** `AuditIntervalMinutes` defaults to a day, longer than the default bound, so a default
audit always asks; the skip saves work where audits run more often than `MaxAskSkipMinutes` (a shortened interval, the
startup audit and its retries).

**Watching it.** `whizbang.stream_integrity.manifest_asks_skipped{origin}` counts skipped asks;
`whizbang.stream_integrity.manifests_requested` carries `reason` (`nothing_remembered`, `moved`, `bound_reached`,
`every_cycle`, `sweep`, or `stream_starts` for an origin asked because it is due
[stream start questions](#a-lost-first-event-is-told-from-a-cut), which an unchanged origin is asked all the same); on the origin, `whizbang.stream_integrity.manifest_answers_unchanged{level}` counts asks
answered without a fold. Migration 459 adds the memo columns to `wh_integrity_seals` and `last_asked_at` to
`wh_integrity_known_origins`.

### Deficit repairs; mismatch alarms {#deficit-repairs-mismatch-alarms}

Only a **deficit** (`localCount < originCount`) is repairable. Equal counts with differing folds
mean the consumer holds the same *number* of events with different *identity* — redelivery
re-ships what the origin has, dedup drops what the consumer already holds, the fold never moves,
and the repair loop can never converge (observed live as an unbounded redelivery storm). A local
*surplus* cannot be fixed by asking the origin for more, and local history is never auto-deleted
on a remote's say-so. Both still **alarm** (ledger + report + `reason` metric tag:
`deficit | identity_mismatch | local_extra`); neither mints a redelivery request, and the paced
drain never claims their ledger rows ([which rows the drain claims](#drain-claims-deficits-only)). A deficit found
comparing a *windowed* manifest is a deficit **in that window** — the repair request carries the
range, so the origin re-ships a slice, never a stream's whole history.

### Sealing, the seal re-check and the full-history compare {#sealing-and-rechecks}

Sealing verified history and re-checking sealed history are different jobs with different costs, so each has its own
configuration section (#2353):

| Section (`Whizbang:StreamIntegrity:`) | Default | What it does | Cost grows with |
|---|---|---|---|
| `Sealing` | **on** | Closes and seals settled digest epochs on the maintenance cadence | Nothing: one fold per epoch, once |
| `SealRecheck` | **off** | Recomputes sealed epochs from the store and compares each with its seal | Sealed history (bounded by its lookback) |
| `FullHistoryCompare` | **off** | Heals the whole stored digest table and asks each origin for its full history | All history |

Turning a re-check off never stops sealing, and never stops the routine audit, which compares only the open window
above each seal and keeps its windowed heal. Both re-checks are the "suspenders" on the seals' belt: answers trust
sealed epochs without re-verifying them, which is what keeps them cheap, and a re-check is what would catch a seal that
disagrees with what is stored, which only an unaccounted write path produces. Because they grow with history, they are
opt-in and sized by the operator.

```mermaid{caption="Sealing runs every maintenance cycle and the windowed audit every audit; the two opt-in checks run on their own schedules only when enabled." tests=["IntegrityAuditWorkerBranchCoverageTests.ACounterCycle_WithTheDefaults_RunsNeitherCheck_AndStillAsksWindowedAsync", "IntegritySweepSchedulingTests.Start_WithBothChecksOn_RegistersOneScheduleEach_OnItsOwnCronAsync", "MaintenanceWorkerEpochClosureTests.MaintenanceCycle_CountsTheEpochsItSealedAsync"]}
flowchart LR
  M[Maintenance cycle] -->|Sealing on| S[Close settled epochs; record sealed_at per epoch]
  A[Audit cycle] --> W[Windowed compare above each seal, always]
  R[SealRecheck schedule] -->|on| C[Re-check epochs sealed within Lookback, each at most once per RecheckEvery]
  F[FullHistoryCompare schedule] -->|on| H[Heal the whole digest table; ask each origin from 0]
```

#### Sealing {#sealing}
{verified: IntegrityCheckOptionsTests.Sealing_IsOnByDefault_WithTheEpochWidthAndCapItHadAsync, MaintenanceWorkerEpochClosureTests.MaintenanceCycle_ClosesWithTheSealingSection_WidthIncludedAsync, MaintenanceWorkerEpochClosureTests.MaintenanceCycle_CountsTheEpochsItSealedAsync, DigestEpochSqlTests.Coordinator_CloseDigestEpochsAsync_WithAWidth_SetsItForLanesClosedFromNowOnAsync}

| Key | Default | Meaning |
|---|---|---|
| `Sealing:Enabled` | `true` | Close and seal epochs. Off only on engines that serve no integrity manifests |
| `Sealing:EpochWidth` | `100000` | Sequence positions per epoch. Written to the store's `integrity_epoch_width` before each closure pass; a lane pins the width in effect when it is first closed, so a later change affects only lanes met afterwards. Must be at least 1 |
| `Sealing:MaxClosuresPerCycle` | `64` | Epochs closed per maintenance cycle across all lanes. Must be at least 1 |

**Why the width is pinned per lane.** An epoch is `floor(sequence / width)`; a new width would remap every boundary a
lane already sealed and make its folds meaningless. Before #2353 the width had no configuration path at all, only the
`wh_settings` row.

##### What keeps a seal true {#what-keeps-a-seal-true}
{verified: SealedEpochLateWriteSqlTests.ABackfilledEvent_StoredByTheInboxChainInsideASealedEpoch_RefoldsItAsync, SealedEpochLateWriteSqlTests.ADirectInsert_IntoASealedEpochOfAReceivedLane_RefoldsItAsync, SealedEpochLateWriteSqlTests.AReattribution_MovingAPositionedEventBetweenLanes_RefoldsTheSealedEpochsOfBothAsync, SealedEpochLateWriteSqlTests.APositionWrittenByAnUpdate_IntoASealedEpoch_RefoldsItAsync, SealedEpochLateWriteSqlTests.AnEventMovedIntoASealedLocalEpoch_RefoldsIt_AndAdvancesTheOriginGenerationAsync, SealedEpochLateWriteSqlTests.AChangeThatLeavesTheFoldAsItWas_RewritesNothing_AndBumpsNothingAsync, SealedEpochLateWriteSqlTests.AnIneligibleEvent_IntoASealedEpoch_IsNotRecordedAsATouchAsync, SealedEpochLateWriteSqlTests.AnExplicitRefoldAfterTheChange_LeavesNothingForTheCommitAsync, SealedEpochLateWriteSqlTests.ATouchedEpochTheFrontierFellBelow_IsLeftForClosureAsync, SealedEpochLateWriteSqlTests.TwoTransactions_StoringIntoOneSealedEpoch_LeaveItsFoldCountingBothAsync, SealedEpochLateWriteSqlTests.ARefoldAtCommit_HoldsTheEpochsLockUntilItsTransactionEndsAsync}

Answers and audits trust a sealed epoch's fold without re-reading the events behind it, so the fold must change
whenever the events it covers do. Before #2572 each path that wrote into sealed history had to remember to refold what
it touched, and the receive path did not: a backfill or redelivery answer arriving after its epoch was sealed was stored
at its origin's position, inside the sealed range, and the fold stayed short of the store. The windowed audit against
that origin then mismatched on every pass, the drill-down found the live rows equal and opened nothing, and the seal
never advanced past the first such epoch.

Since migration 592 the event store does it, whichever path writes:

- **Every write records the sealed epochs it changes.** An insert into `wh_event_store` is read once per statement (its
  transition table): each digest-eligible row with a position records the epoch it falls in, if that epoch is at or
  below its lane's frontier. An update of `origin_service_id` or `origin_commit_sequence` records both the epoch the row
  left and the one it joined. A row that inherited a superseding slot also records the slot's epoch. The record is one
  row per transaction, lane and epoch in `wh_sealed_epoch_touches`.
- **The commit refolds each recorded epoch once.** A deferred trigger folds them at commit, in lane and epoch order,
  each under its own advisory lock, and rewrites an epoch only when its fold differs from the store. A refold of this
  service's own lane moves its [origin generation](#origin-generation), so its consumers lower their seals as far as
  the rewrite reached.
- **A path that refolds what it changed costs nothing extra.** Folding an epoch clears its record for the transaction,
  so the reconcile, adoption, origin correction, re-attribution, position fill and restore, which refold explicitly,
  leave the commit nothing to do.

| Write path | What it writes into sealed history |
|---|---|
| Receive (inbox emit chain): live, redelivered, backfill and bulk backfill answers | A new event at its origin's position. Refolded by the store since 592; it was not before |
| Redelivery reconcile and the [position fill](#filling-missing-origin-positions) | An origin or origin position filled on a held event. Refolded by the path, and by the store if it missed one |
| Origin adoption, correction and [re-attribution](#re-attribution) | An event moved between lanes. Refolded by the path, and by the store if it missed one |
| Restore of an archived stream | Events back at their positions. Refolded by the path; the store finds the fold unchanged when the cut carried them |
| Any direct `INSERT` or origin `UPDATE` | Whatever it writes. Refolded by the store |

| Choice | Why |
|---|---|
| The store refolds, not each path. | A path written later cannot forget the refold: the least resistant way to write an event is also the one that keeps the seal true. |
| At commit, not at the end of the statement. | A path that writes in several statements (a restore takes back what its cut carried after inserting the events) is folded once, in its final state. |
| Only when the fold differs. | A write that leaves the fold as it was rewrites nothing and moves no generation. |
| A lock per epoch. | Two transactions writing into one sealed epoch fold one after the other, so the later fold counts the earlier one's event. |
| The insert side reads the statement, not each row. | An outbox emit's rows carry no position yet and a received event positioned in an open epoch touches nothing sealed, so the ordinary write pays one scan of the rows it already wrote and nothing else. |

An epoch above its lane's frontier is not sealed: closure folds it when it closes. One window remains: an event that
commits into the very epoch a concurrent closure pass is closing, after that pass read the epoch, is not in its fold.
The [seal re-check](#seal-re-check) is the backstop for it.

##### Healing epochs that drifted {#healing-epochs-that-drifted}
{verified: SealedEpochLateWriteSqlTests.TheUpgradeHeal_QueuesEverySealedReceivedEpochOnce_AndNoLocalOneAsync, SealedEpochLateWriteSqlTests.TheHeal_RefoldsADriftedEpoch_LeavesAnUndriftedOne_AndDrainsTheQueueAsync, SealedEpochLateWriteSqlTests.TheHeal_TakesTheLowestEpochsFirst_WithinItsBudgetAsync, SealedEpochLateWriteSqlTests.TheHeal_DropsAQueuedEpochItsLaneNoLongerSealsAsync, SealedEpochLateWriteSqlTests.Closing_HealsTheQueue_WithTheConfiguredBudget_BesideTheEpochsItClosesAsync}

A database upgraded with drift already in its received lanes heals it once, with nothing to turn on (migration 593):

- the upgrade queues every sealed epoch of every received lane in `wh_digest_epoch_heal_queue`, once per database
  (`integrity_epoch_heal_queued` in `wh_settings`), empty epochs included;
- each maintenance closure pass then re-checks the lowest queued epochs, at most `integrity_epoch_heal_per_cycle`
  (default 8), and refolds those whose fold differs from the store;
- `integrity_epoch_heal_refolded` counts the refolds, and the queue is empty when the heal is done.

| Choice | Why |
|---|---|
| A queue drained by the closure pass, not a refold during the upgrade. | One fold per sealed epoch grows with history; spread over maintenance cycles it never holds a startup. |
| Not the seal re-check. | It is off by default, reaches only epochs sealed within its lookback (the drift sits in the oldest epochs), and skips an epoch holding a recent arrival. |
| Lowest epochs first. | A seal advances only as far as its first drifted epoch, so healing the low ones first frees seals soonest. |
| Received lanes only. | The fault was on the receive path. Every path that rewrites this service's own lane refolds and moves the generation, and a local refold here would make consumers re-verify history with no fault to show for it. |
| Its own budget. | A closure backlog never starves the heal, and the heal never takes the closures' share. |

The heal runs where sealing runs: with `Sealing:Enabled` off, nothing drains the queue.

#### The seal re-check {#seal-re-check}
{verified: IntegrityCheckOptionsTests.SealRecheck_IsOffByDefault_WithTheDocumentedLimitsAsync, SealRecheckRotationSqlTests.Closing_RecordsWhenEachEpochWasSealed_EmptyEpochsIncludedAsync, SealRecheckRotationSqlTests.Recheck_ResumesPastWhatItChecked_NeverRestartingAtTheFirstEpochAsync, SealRecheckRotationSqlTests.VerifyDigestEpochs_RotatesThroughTheEpochs_InsteadOfRestartingAtZeroAsync, SealRecheckRotationSqlTests.Recheck_LeavesEpochsSealedBeforeTheLookbackAloneAsync, SealRecheckRotationSqlTests.Recheck_ChecksAnEpochAtMostOncePerInterval_ThenAgainAsync, SealRecheckRotationSqlTests.Recheck_ADriftedEpoch_IsRefoldedOrOnlyReported_AsAskedAsync, SealRecheckRotationSqlTests.Recheck_AnEpochWithAnUnsettledArrival_IsSkippedAndStaysFirstAsync, SealRecheckRotationSqlTests.TheBackfill_RecordsEpochsSealedBeforeTheRecordExisted_AtTheirFoldTimeAsync}

| Key | Default | Meaning |
|---|---|---|
| `SealRecheck:Enabled` | `false` | Run the re-check |
| `SealRecheck:Schedule` | `"0 3 * * *"` | Cron on the temporal engine, splayed per service when its minute is `0`. Empty: the every-Nth-audit fallback |
| `SealRecheck:Lookback` | `30.00:00:00` | Only epochs sealed within this are re-checked; older ones are trusted as sealed. Must be positive |
| `SealRecheck:RecheckEvery` | `7.00:00:00` | Each epoch is re-checked at most once per interval. Must be positive |
| `SealRecheck:MaxEpochsPerRun` | `10000` | Epochs recomputed per run across all lanes. Must be at least 1 |
| `SealRecheck:OnDrift` | `Refold` | `Refold` rewrites a drifted seal from the store; `ReportOnly` counts and logs it and leaves the seal for an operator |

Each sealed epoch, empty epochs included, records when it was sealed and when it was last re-checked
(`wh_digest_epoch_seals`, migration 450). A run takes the epochs sealed within the lookback that are due, never
re-checked first and then least recently re-checked, up to its cap. An epoch holding an arrival younger than the settle
window is skipped whole, as closure skips it, and stays first in line.

Since #2572 every write into a sealed epoch refolds it ([What keeps a seal true](#what-keeps-a-seal-true)), and the
drift that came before it is healed once without the re-check ([Healing epochs that drifted](#healing-epochs-that-drifted)),
so on a current database a drifted epoch the re-check finds means a write the store did not see: a change made with
its triggers disabled, or the closure window described there. A re-check limited to its lookback never reaches an
epoch sealed before it; set `Lookback` past the oldest seal for a one-off pass over all of them.

**Why a record per epoch, not a cursor.** Before #2353 `verify_digest_epochs` walked every lane from epoch 0 on every
call and stopped at its cap, so past 10,000 epochs the later ones were never re-checked and every run paid again for
the first ones. A single cursor would fix the restart but could not express a lookback by time or a per-epoch interval.
One row per epoch answers both, and is bounded by epochs, never by events. The row is written by a trigger on the
frontier, so the closure function is not copied; it cannot live on `wh_digest_epochs`, because a refold deletes and
rewrites those rows and an empty epoch has none.

**Why the old entry rotates too.** `verify_digest_epochs(now, settle, max)` keeps its arity for any caller still using
it, and is now the re-check over every sealed epoch with no interval: it rotates through the epochs instead of
restarting at 0.

#### The full-history compare {#full-history-compare}
{verified: IntegrityCheckOptionsTests.FullHistoryCompare_IsOffByDefault_OnTheNightlyScheduleAsync, IntegrityAuditWorkerBranchCoverageTests.ACounterCycle_WithTheDefaults_RunsNeitherCheck_AndStillAsksWindowedAsync, IntegrityAuditWorkerBranchCoverageTests.ACounterCycle_WithTheFullHistoryCompareOn_HealsASliceAndAsksFromTheLookbackAsync, IntegrityAuditWorkerBranchCoverageTests.ACounterCycle_WithTheSealRecheckOn_RechecksWithTheConfiguredLimits_AndStaysWindowedAsync, IntegrityAuditWorkerBranchCoverageTests.RunCheckOnce_TheSealRecheck_RechecksOnly_AndAsksNoOriginAsync, IntegrityAuditWorkerBranchCoverageTests.RunCheckOnce_ADisabledCheck_RunsNothingAtAllAsync, IntegrityAuditWorkerBranchCoverageTests.RunSweepOnce_WithBothChecksOff_RunsNothingAtAllAsync}

| Key | Default | Meaning |
|---|---|---|
| `FullHistoryCompare:Enabled` | `false` | Run the compare: heal this service's own digest table against a recompute, and ask each origin for its history below the seal as well as above it |
| `FullHistoryCompare:Schedule` | `"0 3 * * *"` | Cron on the temporal engine, splayed per service. Empty: the every-Nth-audit fallback |
| `FullHistoryCompare:Lookback` | `90.00:00:00` | How far back the compare reaches. The heal covers streams last written within it; the ask starts at the oldest epoch sealed within it |
| `FullHistoryCompare:MaxPerRun` | `10000` | Streams one run heals. The next run resumes after the last of them |

The routine windowed heal and the windowed audit are not gated by this section.

##### Bounded by a lookback, healed in slices {#full-history-compare-slices}
{verified: StreamDigestTableSqlTests.ASlice_HealsAtMostMaxPerRunStreams_AndTheNextResumesAfterItAsync, StreamDigestTableSqlTests.AStreamLastWrittenBeforeTheLookback_IsNotHealedAsync, StreamDigestTableSqlTests.APhantomBucket_OfAStreamTheLedgerDoesNotRecord_IsRemovedAsync, StreamDigestTableSqlTests.TheAsksStart_IsTheOldestEpochSealedWithinTheLookback_NeverAboveTheSealAsync, IntegrityAuditWorkerTests.SweepCycle_AsksFromTheLookback_AndHealsOneSliceAsync, IntegrityAuditWorkerTests.SweepCycle_RecordsTheSlice_AndThePassItCompletesAsync, IntegrityCheckOptionsTests.FullHistoryCompare_IsOffByDefault_OnTheNightlyScheduleAsync}

Until #2361 the compare healed the whole digest table in one statement and asked each origin for its whole history, so
a run grew with the store. Now:

- **The heal works in slices.** One run takes the next `MaxPerRun` stream ids in key order after a cursor stored in
  `wh_settings` (`integrity_full_history_compare_cursor`), read from both the stream lifecycle ledger and the digest
  table, so a phantom bucket of a stream the ledger no longer records is still in a slice. It heals the streams last
  written within `Lookback`, and those the ledger cannot date, then stores where it stopped. A run that reads fewer than
  `MaxPerRun` ids reached the end: the pass is complete and the next run starts again from the first stream.
- **The ask starts at the lookback.** The ask to each origin is windowed from the first sequence of the oldest epoch
  of that origin's lane sealed within `Lookback`, never above the seal, so a clean answer still advances it. With no
  epoch sealed within the lookback the ask is the routine one, from the seal.

| Choice | Why |
|---|---|
| A lookback, not the whole history. | History older than the lookback is sealed: the sealed-history re-check covers it, epoch by epoch, on its own bounded schedule. The compare is for what the seals have not yet proved stable. |
| Slices by stream, resumed from a stored cursor. | A run's cost is bounded by `MaxPerRun` whatever the store's size, so it fits the idle maintenance budget, and a restart loses no progress. Each slice reads at most `MaxPerRun` entries of two key-ordered indexes. |
| The lookback filters the slice; no index on the last write time. | `last_appended_bucket` is written on the outbox emit path, the hottest write in the framework; an index on it would cost every append. A stream outside the lookback still uses one place in its slice. |
| The start is never above the seal. | The comparator advances the seal only for a window that starts at or below it; a start above the seal would verify nothing it could certify. |

What it reports: `whizbang.stream_integrity.compare_streams_covered` (streams the slices took),
`compare_slices` (runs), `compare_passes_completed` and `compare_pass_runs` (a histogram of the runs one pass took).

#### Each check has its own schedule {#integrity-check-schedules}
{verified: IntegritySweepSchedulingTests.Start_WithBothChecksOn_RegistersOneScheduleEach_OnItsOwnCronAsync, IntegritySweepSchedulingTests.Start_WithTheDefaults_RegistersNothing_SoNeitherCheckRunsAsync, IntegritySweepSchedulingTests.Start_WithOnlyTheSealRecheckOn_RegistersOnlyItsScheduleAsync, IntegritySweepSchedulingTests.SweepReceptor_RunsTheCheckTheOccurrenceNamesAsync, IntegritySweepSchedulingTests.SweepReceptor_AnOccurrenceNamingNoCheck_RunsTheFullHistoryCompareAsync, IntegrityAuditWorkerBranchCoverageTests.ACounterCycle_LeavesACheckToItsSchedule_OnceTheScheduleIsRegisteredAsync, IntegrityAuditWorkerBranchCoverageTests.ACounterCycle_RunsEachCheckWhoseScheduleIsNotRegistered_AndOnlyThatOneAsync, IntegritySweepScheduleRemovalTests.Start_ACheckThatWantsNoSchedule_CancelsItsStoredSchedule_AndLogsTheRemovalAsync, IntegritySweepScheduleRemovalTests.Start_WithNoStoredSchedule_CancelsQuietlyAsync, IntegritySweepScheduleRemovalTests.Start_WhenARemovalFails_LogsWhatFailed_AndCarriesOnAsync}

Each enabled check registers its own schedule on the temporal engine: the full-history compare under the key
`wh-integrity-sweep` (the key the sweep always had) and the re-check under `wh-seal-recheck`. Each occurrence names its
check (`ScheduledIntegritySweep.Check`); an occurrence scheduled before #2353 names none and runs the full-history
compare. The default minute `0` is replaced by a stable per-service splay (FNV-1a of the service name), so a fleet
sharing one database server does not run in unison. On a host without the temporal engine, or whose registration
failed, each enabled check runs on every `FullSweepEveryNthAudit`-th audit cycle instead (default 7); once a check's
schedule is registered, the counter stands down for that check only.

A check that is off, or on with an empty `Schedule`, has no schedule: at every start the scheduler cancels the one
stored under its key (`IScheduleManager.CancelByKeyAsync`, #2586) and logs an Information line when one was actually
canceled. Without this, a schedule registered while the check was on a cron kept firing after the check was turned off
(a no-op) or after its `Schedule` was cleared (the check then ran on that schedule and on the every-Nth-audit counter
both). Canceling a key with no active schedule does nothing and logs nothing. A host without the temporal engine has
nothing stored to cancel. A cancel that fails is logged as a warning naming the key, and the start goes on; an
occurrence of a check that is off still runs nothing, so a schedule left behind that way is harmless until the next
start removes it.

**Why one schedule per check.** The re-check is local and bounded by its lookback; the compare asks every origin for
everything. Sharing one cron would tie the cheaper check to the costlier one's timing.

#### What each check reports {#integrity-check-metrics}
{verified: IntegrityAuditWorkerBranchCoverageTests.TheSealRecheck_CountsEpochsAndDrift_AndTimesTheRun_WithNoStreamOrTenantTagsAsync, IntegrityAuditWorkerBranchCoverageTests.TheFullHistoryCompare_CountsDrift_AndTimesTheRunAsync, IntegrityAuditWorkerBranchCoverageTests.TheSealRecheck_WithoutMetrics_StillRunsAndLogsAsync}

Meter `Whizbang.StreamIntegrity`, tagged by `check` (`seal_recheck` or `full_history_compare`) and nothing else:

| Instrument | Kind | Meaning |
|---|---|---|
| `whizbang.stream_integrity.epochs_sealed` | counter | Epochs the maintenance closure pass sealed (untagged) |
| `whizbang.stream_integrity.epochs_rechecked` | counter | Sealed epochs the re-check recomputed |
| `whizbang.stream_integrity.check_drift_found` | counter | Drift a check found: epochs for the re-check, buckets for the compare. Non-zero means an unaccounted write path |
| `whizbang.stream_integrity.check_duration` | histogram (s) | One run of a check, end to end |

A refolded epoch also counts as `digest_drift_healed{kind="epoch-refolded"}`, as before; a report-only drift does not,
because nothing was healed, and it logs that the seal was left as sealed.

#### Configuration aliases {#configuration-aliases}
{verified: IntegrityCheckOptionsTests.TheOldKeys_StillReachTheNewSettingsAsync, IntegrityCheckOptionsTests.ANewKey_WinsOverItsAlias_WhenBothAreSetAsync, IntegrityCheckOptionsTests.TheAliases_ReadAndWriteTheSectionsInCodeAsync, DapperStreamIntegrityRefusalTests.TheOldSealingKey_StillTurnsSealingOn_AndIsRefusedUnderItsNewNameAsync, RepairCloseRatioOptionsTests.TheOldKeys_StillTurnTheGaugeOff_AndStillSetTheWindowAsync, RepairCloseRatioOptionsTests.ANewKey_WinsOverItsAlias_WhenBothAreSetAsync, RepairCloseRatioOptionsTests.TheAliases_ReadAndWriteTheNewSettingsInCodeAsync}

The keys these sections and the renamed completion settings replace keep working for one release. A new key wins
when both are set. The C# properties of the two `RepairProgress*` aliases are `[Obsolete]` and read and write the new
settings.

| Old key | Now |
|---|---|
| `EpochClosureEnabled` | `Sealing:Enabled` |
| `MaxEpochClosuresPerMaintenanceCycle` | `Sealing:MaxClosuresPerCycle` |
| `MaxEpochVerificationsPerSweep` | `SealRecheck:MaxEpochsPerRun` |
| `FullSweepCron` | `FullHistoryCompare:Schedule` and `SealRecheck:Schedule` (the old cron scheduled both) |
| `RepairProgressGaugeEnabled` | `RepairCloseRatioGaugeEnabled` (#2317) |
| `RepairProgressWindowMinutes` | `CompletionWindowMinutes` (#2317) |

**Upgrade.** Both re-checks are now **off by default**. Before #2353 the full sweep (the whole-store heal, the
full-history ask and the seal backstop) ran nightly, or on every seventh audit. A service that wants them back sets
`Whizbang:StreamIntegrity:SealRecheck:Enabled` and `Whizbang:StreamIntegrity:FullHistoryCompare:Enabled` to `true`.

**Upgrade (#2317).** Point dashboards and alerts at `repair_close_ratio_percent` and read it as a direction signal, and
rename `RepairProgressGaugeEnabled` and `RepairProgressWindowMinutes` in configuration. Code that called the renamed
members changes too: `RepairProgressReading` is `RepairRatesReading` (its `ProgressPercent` is `CloseRatioPercent`),
`StreamIntegrityMetrics.UpdateRepairProgress` is `UpdateRepairRates`, and `IntegrityCompletion.RepairProgressPercent`
is `RepairCloseRatioPercent`. The old metric name and the two old keys are removed in the next release.

### Origin generation — seals survive legitimate mutation {#origin-generation}

A close-the-books truncation or a reclassification **legitimately changes** what a fold over
sealed history computes. The two mutation sites (migration 093) now refold the affected sealed
epochs **inline** — the origin's own answers are correct immediately, not next sweep — and bump
the **origin generation** (`integrity_origin_generation`), which rides every manifest. The
consumer-side guard (`integrity_seal_generation_guard`) is one atomic call: an unchanged
generation proceeds; a changed one **resets the seal once**, records the new generation, and
skips that comparison round (its windows were aligned to the old world) — the next audit
re-verifies from the beginning, cheaply, because the origin answers from epochs. Sealed-range
divergence *without* a generation change remains what it always was: damage.

#### A rewrite lowers a seal only as far as it reached {#rewrite-floor}

{verified: OriginRewriteFloorSqlTests.Bump_WithNoRewriteNoted_LeavesTheGenerationAloneAsync, OriginRewriteFloorSqlTests.Bump_AfterARewriteOfAnotherOriginsLaneOnly_LeavesTheGenerationAloneAsync, OriginRewriteFloorSqlTests.Bump_AfterLocalRewrites_RecordsTheLowestPositionTouchedAsync, OriginRewriteFloorSqlTests.Guard_ARewriteAtOrAboveTheSeal_KeepsTheSeal_AndProceedsAsync, OriginRewriteFloorSqlTests.Guard_ARewriteBelowTheSeal_LowersItToTheRewritePoint_NotToZeroAsync, OriginRewriteFloorSqlTests.Guard_FrequentBumpsAboveTheSeal_NeverResetItAsync, OriginRewriteFloorSqlTests.Guard_WithoutAFloor_ResetsAsBeforeAsync, OriginRewriteFloorSqlTests.Guard_AnOlderGeneration_ResetsAsBeforeAsync}

Before migration 396 the generation was one counter per database that thirteen functions bumped: after rewriting
**any** lane (received lanes included, which nothing the origin's manifests answer covers), once per batch of routine
maintenance (the superseding reaper, batched reclassification, every reconciled redelivery batch), and on every archive
and restore whether or not anything fold-relevant moved. A consumer's seal fell to 0 on every change. Busy origins
reached tens of thousands of generations a day, and every consumer re-verified history it had already proven, each
time (#2262).

Now a generation bump says **how far** history was rewritten:

1. **The origin notes the lowest position it rewrote.** Every rewrite path already refolds what it touched before it
   bumps. Those refolds now note, in a transaction-local setting, the lowest position of the origin's **own lane**
   (the lane its manifests answer) that the rewrite touched. Closing a new epoch above the frontier is not a rewrite
   and notes nothing.
2. **The generation moves only with a note.** `_wh_bump_origin_generation` moves the generation only when the
   transaction noted a rewrite, records `(generation, lowest position)` in `wh_integrity_origin_rewrites`, and consumes
   the note. A rewrite of a received lane alone, or an archive or restore that moved nothing fold-relevant, no longer
   moves it.
3. **Every ask names the generation the consumer recorded** (`RequestIntegrityManifest.KnownOriginGeneration`): the
   audit, the idle re-check, and the drill-down, cursor-follow and next-window asks. Null on first contact.
4. **The answer carries the rewrite floor.** The origin reads `wh_integrity_history_rewrite(since)` and stamps
   `IntegrityManifest.RewrittenSinceGeneration` (echoing the asked generation) and `RewrittenFrom`, the lowest
   position any rewrite after it touched (null with a since-generation set means nothing was rewritten). It reads the
   floor after the generation, so a rewrite committed between the two reads is counted: the floor may be lower than
   needed, never higher.
5. **The consumer's guard lowers the seal only to the floor** (`wh_integrity_seal_guard`). A newer generation whose
   floor counts from the recorded generation or an earlier one keeps a seal at or below the floor and proceeds, and
   lowers a seal above it to the floor and skips the round in flight (it was asked from the old seal); the audit's walk
   goes on from the lowered seal at once ([below](#the-audit-that-learns-of-a-rewrite-re-verifies-at-once)). A known
   deficit's ledger row and its first sighting are left alone.

| Case | Seal |
| --- | --- |
| The rewrite reached no lower than the seal | Kept; the comparison proceeds |
| The rewrite reached below the seal | Lowered to the rewrite point, never to 0; this round is skipped |
| No floor: an origin on an earlier release, or a consumer further behind than the origin's rewrite log | Reset to 0, as before |
| A floor counted from a later generation than the recorded one, or a generation that went back | Reset to 0, as before |

**The rewrite log is bounded.** `wh_integrity_origin_rewrites` keeps the last `integrity_origin_rewrite_log_rows`
generations (a `wh_settings` row, default 10,000), and `integrity_origin_rewrite_log_from` records the generation the
log starts at. Since #2354 it also loses generations older than the `RewriteLog` resting period, and its start moves up
with them ([the rewrite log keeps its start honest](../operations/infrastructure/operational-retention#the-rewrite-log-keeps-its-start-honest)). A consumer whose recorded generation is older than either cannot be vouched
for and resets as before. Both are [database-side settings](../operations/configuration/configuration-reference#database-side-settings)
set in SQL only. 093's `integrity_seal_generation_guard` stays with its arity, as the floorless call, so an earlier
release still running during a rolling deploy resolves it and resets as it always did.

{verified: OriginRewriteFloorSqlTests.HistoryRewrite_SinceAGenerationTheLogReaches_IsTheLowestFloorAfterItAsync, OriginRewriteFloorSqlTests.HistoryRewrite_SinceAGenerationOlderThanTheLog_CannotBeVouchedForAsync, OriginRewriteFloorSqlTests.HistoryRewrite_SinceAGenerationFromBeforeTheLogExisted_CannotBeVouchedForAsync, OriginRewriteFloorSqlTests.TheLog_KeepsTheConfiguredNumberOfRewrites_AndTheOldestGoAsync, OriginRewriteFloorSqlTests.Guard_TheFloorlessGuard_ResetsAsBeforeAsync, IntegrityAuditWorkerTests.EveryCycle_NamesTheRecordedOriginGenerationAsync, IntegrityAuditWorkerTests.FirstContact_NamesNoOriginGenerationAsync, LedgerRecheckWorkerTests.RecheckTick_NamesTheRecordedOriginGeneration_ReadOncePerOriginAsync}

**Cost.** The note is a `set_config` per refold call and one frontier lookup per epoch fold of the local lane; the bump
adds one insert and one primary-key range delete; the answer reads the log by primary key. None of it is on the emit
path. Migration 396 is lossy to reverse: the rewrite log, its settings and the new guard are dropped, seals are kept,
and the next generation change resets them as before.

---

#### A rewrite lowers only the seals of the types it touched {#a-rewrite-lowers-only-the-seals-of-the-types-it-touched}
{verified: IntegrityManifestReceptorTests.ManifestReceptor_ARewriteOfATypeItConsumes_LowersTheSealToThatTypesFloorAsync, OriginRewriteTypeScopeSqlTests.ARangeRewrite_IsRecordedWithoutTypes_AndLowersEveryConsumerAsync, OriginRewriteTypeScopeSqlTests.ARewriteRecordedBeforeTypesWereKept_CountsAsARewriteWithoutTypesAsync, IntegrityManifestReceptorTests.ManifestReceptor_AnAnswerWithoutAScope_FromAnOlderOrigin_LowersToTheWholeFloorAsync, OriginRewriteTypeScopeSqlTests.ARefoldThatChangesNoBucket_NamesNoTypeAsync}

The rewrite floor names a position only, so a rewrite of one event type inside a sealed epoch of the origin's own lane
lowered every consumer's seal to that floor, whatever it consumes
([#2964](https://github.com/whizbang-lib/whizbang/issues/2964)). The origin now records, with each generation, which
types its rewrite touched, when it knows them (migration 1172): a sealed epoch refolded because events of it changed
names exactly the types whose bucket digest changed, each at the epoch's first position. Any other rewrite (a range of
history, which may hold any type) is recorded without types. The answer carries both (`IntegrityManifest.RewriteScope`)
beside the floor of all (`RewrittenFrom`). A consumer lowers its seal to the lowest of the floor without types and the
floors of the types it consumes; with none, it adopts the new generation and keeps its seal.

| Choice | Why | Verified |
|---|---|---|
| A consumer of the rewritten type still lowers to the floor. | #2262's guarantee: a seal never covers a rewritten epoch it verified. | {verified: IntegrityManifestReceptorTests.ManifestReceptor_ARewriteOfATypeItConsumes_LowersTheSealToThatTypesFloorAsync} |
| A rewrite without types lowers every consumer. | A range of history may hold any type. Since [#3046](#a-rewrite-records-only-the-types-it-changed), every writer of the origin's own lane names its types; only the two one-time upgrade passes recorded a rewrite without them. | {verified: OriginRewriteTypeScopeSqlTests.ARangeRewrite_IsRecordedWithoutTypes_AndLowersEveryConsumerAsync} |
| A log row recorded before types were kept counts as a rewrite without types. | It may have touched any. | {verified: OriginRewriteTypeScopeSqlTests.ARewriteRecordedBeforeTypesWereKept_CountsAsARewriteWithoutTypesAsync} |
| An answer without the scope (an older origin) counts every rewrite. | An older origin says nothing about types. | {verified: IntegrityManifestReceptorTests.ManifestReceptor_AnAnswerWithoutAScope_FromAnOlderOrigin_LowersToTheWholeFloorAsync} |
| A refold that changes no bucket names no type. | Nothing a consumer verified moved. | {verified: OriginRewriteTypeScopeSqlTests.ARefoldThatChangesNoBucket_NamesNoTypeAsync} |
| A rewrite of a type another service owns lowers no seal ([#3024](https://github.com/whizbang-lib/whizbang/issues/3024)). | The comparison ignores an origin's counts of a type another service owns ([#2032](#ownership-is-exchanged-on-the-checkpoint)), so its rewrite of that type changes nothing the consumer verified against it. An origin that held a few of another service's events in its own lane and rewrote them, one type at a time, lowered a consumer's seal to the epoch's start each time. | {verified: IntegrityManifestReceptorTests.ManifestReceptor_ARewriteOfATypeTheOriginDoesNotOwn_KeepsTheSeal_AndAdoptsTheGenerationAsync, IntegrityManifestReceptorTests.ManifestReceptor_ARewriteOfATypeTheOriginOwns_StillLowersTheSealAsync} |

#### A rewrite re-verifies only the ranges it reached {#a-rewrite-re-verifies-only-the-ranges-it-reached}
{verified: OriginRewriteRangeSqlTests.ASealedEpochRefold_RecordsTheEpochsRange_ForTheTypesItChangedAsync, OriginRewriteRangeSqlTests.ARangeAboveTheSealedEnd_IsRecordedFromItsStartToItsEnd_WithoutTypesAsync, OriginRewriteRangeSqlTests.TheAnswer_MergesTheRangesOfEveryGenerationSince_PerTypeAsync, OriginRewriteRangeSqlTests.ARowRecordedBeforeRangesWereKept_CountsAsItsFloorsWithNoEndAsync, ConvergenceRewriteTests.AnOriginRewritingItsHistoryTwiceADay_LeavesTheConsumersSealAtTheHeadAfterEveryAuditAsync}

The floor says how low a rewrite reached, not where it ended, so a consumer re-verified everything above it, at most
`MaxAuditWindowsPerAudit` x `MaxAuditWindowSequences` positions per audit. An origin that rewrote one epoch near the
start of a long history once per audit interval kept every consumer's seal from ever reaching its head
([#3024](https://github.com/whizbang-lib/whizbang/issues/3024)). Each generation now also records the ranges of the
origin's own lane its rewrites reached, per type (migration 1250, `wh_integrity_origin_rewrites.rewritten_ranges`):

| The rewrite | The range recorded |
|---|---|
| A sealed epoch refolded (`_wh_fold_digest_epoch`) | The epoch, `[epoch x width, (epoch + 1) x width)`, for each type whose bucket changed; none when no bucket changed |
| A range of history (`_wh_refold_epochs_covering`, or `_wh_refold_epochs_covering_types` with the types the caller changed) | Its sealed part through the refold of each epoch it covers (above); only the part above the lane's sealed end, over the range itself, for the types the caller names (none named: unknown types, which [no current writer of the origin's own lane](#a-rewrite-records-only-the-types-it-changed) records) |
| A floor only (an older path's note) | From the floor, with no end known |

The answer since a generation (`wh_integrity_history_rewrite_ranges`) merges the ranges per type, joining overlapping
and adjacent ones, and keeps at most 64 per type: past that a type's ranges become their span, which re-verifies more,
never less. The manifest carries them in `IntegrityRewriteScope.Ranges` beside the floors, which keep their meaning for a
consumer that predates the ranges. A log row recorded before migration 1250 has no ranges: it contributes its floors as
ranges with no end known, so its consumers re-verify from them as they did when it was written.

#### A seal keeps what a rewrite did not reach {#a-seal-keeps-what-a-rewrite-did-not-reach}
{verified: SealKeptRangesSqlTests.ARewriteBelowTheSeal_LowersItToTheRangesStart_AndKeepsWhatLiesAboveAsync, SealKeptRangesSqlTests.OverlappingRewrites_LeaveOnlyWhatNeitherReached_VerifiedAsync, SealKeptRangesSqlTests.ARewriteReachingTheHead_LowersTheSeal_AndKeepsNothingAboveItAsync, SealKeptRangesSqlTests.ARewriteWhileARewriteIsReVerified_TrimsTheKeptRanges_AndProceedsAsync, SealKeptRangesSqlTests.TheFloorGuard_OfAnOlderRelease_DropsEveryKeptRangeAboveTheFloorAsync}

**What the seal means is unchanged:** every position below `sealed_through` was verified against the origin's current
generation. A consumer's guard (migration 1251, `wh_integrity_seal_guard_ranges`) takes the rewritten ranges it counts:
those of a type it compares against the origin, and those of unknown types. It subtracts them from what it verified (the
positions below the seal, and what it kept), so:

1. **The seal falls to the first position a rewrite reached below it**, and to nothing lower. The round in flight is
   skipped, and the audit's walk re-verifies from there at once
   ([below](#the-audit-that-learns-of-a-rewrite-re-verifies-at-once)).
2. **What the rewrites did not reach above that point is kept** (`wh_integrity_seals.verified_above_from` and
   `verified_above_until`): ranges verified against the current generation that are not part of the seal's claim,
   because positions below them must be verified again first.
3. **An advance takes back what was kept** (`wh_integrity_advance_seal`): once the seal reaches a kept range, it moves to
   the range's end, and on through every kept range it then reaches. The walk then goes on from the seal, not from the
   end of the window it compared, so its budget is spent only on what the rewrites reached.
4. **Every later rewrite is subtracted from what is kept too**, so a range a rewrite reached after it was kept is
   verified again before the seal passes it. A rewrite above the seal changes nothing below it: the round in flight
   stands.

| Case | Seal | Kept |
|---|---|---|
| A range of a type the consumer compares reaches below the seal | Falls to the range's start | Whatever lay above, minus every range counted |
| A range with no end known (a floor) | Falls to its start | Nothing above its start |
| Only ranges above the seal | Kept; the round proceeds | Minus those ranges |
| No range the consumer counts | Kept; the generation is adopted | Unchanged |
| No usable answer (no since, a later since, a generation that went back) | Reset to 0, as before | Nothing |

At most 64 ranges are kept per origin; past that the highest go, which re-asks them and never trusts more.

**Mixed releases.** An origin on an earlier release answers without ranges, and an earlier consumer ignores them: either
way the guard is 408's, whose definition is now the ranges guard with one range from the floor with no end, so the seal
falls to the floor as it always did and every range kept above the floor is dropped. A consumer instance on an earlier
release advances its seal with its own statement, which leaves the kept ranges where they are; the next advance on this
release takes them. Nothing is trusted that a peer could not see.

| Choice | Why | Verified |
|---|---|---|
| The seal stays a prefix; kept ranges sit beside it. | Everything that reads the seal (the walk's start, a cut waiting for the seal, the seal a consumer reports to its origin) reads one sound claim; none of them has to learn about ranges. | {verified: SealKeptRangesSqlTests.ARewriteBelowTheSeal_LowersItToTheRangesStart_AndKeepsWhatLiesAboveAsync} |
| A rewrite of what is still being re-verified changes nothing. | Those positions are below no claim yet. | {verified: SealKeptRangesSqlTests.ARewriteWhileARewriteIsReVerified_TrimsTheKeptRanges_AndProceedsAsync} |
| The walk goes on from the seal after an advance took kept ranges. | The kept history is verified against the current generation; asking for it again spends the audit's budget on history no rewrite reached. | {verified: IntegrityManifestReceptorTests.ManifestReceptor_AWalkWhoseSealTookItsKeptRanges_GoesOnFromTheSealAsync} |
| The whole window is re-verified for every consumed type, not only the rewritten one. | The seal is one prefix per origin; a type-level window costs the same whatever types it asks, and a range is small. | {verified: ConvergenceRewriteTests.AnOriginRewritingItsHistoryTwiceADay_LeavesTheConsumersSealAtTheHeadAfterEveryAuditAsync} |
| An answer without ranges is guarded by the floor. | An origin that predates them says nothing about where a rewrite ended. | {verified: IntegrityManifestReceptorTests.ManifestReceptor_AnAnswerWithoutRanges_FromAnOlderOrigin_IsGuardedByTheFloorAsync} |

#### A rewrite records only the types it changed {#a-rewrite-records-only-the-types-it-changed}
{verified: RewriteWriterTypeScopeSqlTests.Reclassification_RecordsOnlyTheTypesItReclassified_AboveTheSealedEndTooAsync, RewriteWriterTypeScopeSqlTests.RetiredTypePurge_RecordsOnlyTheRetiredTypes_AboveTheSealedEndTooAsync, RewriteWriterTypeScopeSqlTests.SealedEpochRefold_OfADriftedFold_RecordsOnlyTheDriftedTypeAsync, RewriteWriterTypeScopeSqlTests.LaneRepair_MovingOneTypesEventIntoASealedEpoch_RecordsOnlyItsTypeAsync, RewriteWriterTypeScopeSqlTests.TypeRename_HealedByTheRefold_RecordsTheOldAndNewNamesOnlyAsync, RewriteWriterTypeScopeSqlTests.ArchiveRestore_OfAStreamArchivedBeforeCutsCarried_RecordsOnlyItsTypes_AboveTheSealedEndTooAsync, RewriteWriterTypeScopeSqlTests.RedeliveryReconcile_AdoptingOneTypesEventsIntoTheirOrigin_RecordsOnlyItsTypeAsync, RewriteWriterTypeScopeSqlTests.Exclusion_AndItsReversal_OfAReceivedType_RecordNoRewriteOfThisServicesLaneAsync, RewriteNotesNameTheirTypesGuardTests.EveryRewriteOfThisServicesLane_NamesTheTypesItChangedAsync, RewriteNotesNameTheirTypesGuardTests.EveryWriterOfThisServicesLane_RecordsWhatItChangedAboveTheSealedEndAsync, RewriteWriterTypeScopeSqlTests.Reattribution_OfEventsAboveTheSealedEnd_RecordsTheirPositionsAndTypeAsync, RewriteWriterTypeScopeSqlTests.ReturnToThisServicesLane_OfEventsAboveTheSealedEnd_RecordsTheirPositionsAndTypeAsync, RewriteWriterTypeScopeSqlTests.SupersedingHistoryWalk_OfEventsAboveTheSealedEnd_RecordsTheirPositionsAndTypeAsync, RewriteWriterTypeScopeSqlTests.RedeliveryReconcile_OfEventsAboveTheSealedEnd_RecordsTheirPositionsAndTypeAsync, ConvergenceRewriteTests.RetiringATypeTheConsumerDoesNotConsume_LeavesItsSealWhereItWasAsync, ConvergenceRewriteTests.ReclassifyingATypeTheConsumerDoesNotConsume_LeavesItsSealWhereItWasAsync, ConvergenceRewriteTests.RestoringAnArchivedStreamOfATypeTheConsumerDoesNotConsume_LeavesItsSealWhereItWasAsync}

Ephemeral reclassification, the retired-type purge and the restore of a stream archived before cuts carried recorded a
rewrite of every type although each knows which types it touched, so every consumer of the origin lowered its seal for
history that had not changed ([#3046](https://github.com/whizbang-lib/whizbang/issues/3046)). Every rewrite of sealed
history now ends in the refold of each epoch it reached, which records exactly the types whose bucket changed; only the
part of a range rewrite above the lane's sealed end, which no epoch fold describes, takes its types from the caller
(migration 1250), and every caller that rewrites the origin's own lane names them (migrations 1252 and 1253). Every writer
of the origin's own history, and how it records:

| Writer | Records |
|---|---|
| A write into a sealed epoch, refolded at commit (an event moved into the local lane, a late stamp) | The epoch, for the types whose bucket changed |
| The drift heal and the seal re-check's refold | The epoch, for the types whose bucket changed |
| Re-attribution (events stored here without an origin, of a type another service owns) and a return of events written here to this service's lane | The sealed epochs they left or joined, through their refold as above; above the sealed end, each position they left or joined, for its type (migration 1254) |
| The superseding history walk (a type declared superseding after its history was stored) | The sealed epochs it stamped, through the commit's refold; above the sealed end, each stamped event's position and its key's other copies', for their types (migration 1254) |
| Origin correction, placement of a carried event, a key's place taken from its origin | Nothing of this service's lane: they change received lanes only |
| Ephemeral reclassification | Sealed part as above; the part above the sealed end for the types it reclassified and those sharing a superseding key with them (migration 1252) |
| The retired-type purge | Sealed part as above; the part above the sealed end for the retired types and those sharing a superseding key with them (migration 1252) |
| An archive cut, a prefix truncate, a stream purge | No range: a cut carries its digest, so no bucket changes. (The prefix truncate was `close_stream` until migration 240.) |
| An archive restore of a stream archived since cuts carried (460) | No range: the restore takes the events back out of what was carried |
| An archive restore of a stream archived before 460 | Sealed part as above; the part above the sealed end for the types restored and those sharing a superseding key with them (migration 1253) |
| The redelivery reconciles (an origin adopting events stored here without one) | The sealed epochs of this service's lane the events left, through their refold as above; above the sealed end, each position they left, for its type (migration 1285) |
| An exclusion and its reversal | Nothing: they change received lanes only, since an exclusion refuses this service's own events |
| A type rename (the rename tool) | Nothing when it runs; the drift heal's refold records the old and the new name over each sealed epoch |
| The one-time upgrade passes: the at-most-once flagging (migration 214) and the mixed-lane recount (988) | For every type, from their lowest position. They stay so: each ran once, called only by its own migration while it applied, with that file's definition, so a later definition would never run |

The stream re-sequence changes stream versions, which no digest reads, and records nothing.

No other writer records a range of unknown types, and none can start to unnoticed: a guard reads every function's latest
definition and fails one that calls the range refold or the floor note without types (`_wh_refold_epochs_covering`,
`_wh_note_origin_rewrite`) unless it is listed with why it never rewrites the origin's own lane that way; the list holds
the redelivery reconciles, the exclusions and the two upgrade passes above. A new writer calls
`_wh_refold_epochs_covering_types` with the types it changed (`_wh_rewritten_types_of` names them from the events).

**Above the sealed end, every change is recorded too.** A window above the origin's sealed epochs is answered from the
events, and no epoch's refold describes it. The writers that refold only the sealed epochs they touch, or leave them to
the commit's refold, recorded nothing for the rest, so a consumer sealed above the change kept a seal over history that
had changed ([#3046](https://github.com/whizbang-lib/whizbang/issues/3046)). Each now notes the rows it moves while they
are in the lane (`_wh_note_local_rows_rewritten`: before they leave it, after they join it): each row the rule counts, and
each row sharing a superseding key with one of them, at its position and its key's place, for its type and slot type, one
position each. A consumer re-verifies exactly those positions of those types and keeps everything else it verified. A
second guard fails a function that refolds sealed epochs itself or writes stored events and records nothing, unless it is
listed with why it changes nothing a window above the sealed end answers: a fold heal, a cut (which carries its digest), a
field no fold reads, an append, a received lane, or a one-time pass.

| Choice | Why | Verified |
|---|---|---|
| One position per changed row, not the span from the first to the last. | A writer can move events far apart (a redelivery of old and new history); the span would re-verify everything between. Ranges merge where they touch, and past 64 per type a type's ranges become their span, which re-verifies more, never less. | {verified: RewriteWriterTypeScopeSqlTests.RedeliveryReconcile_OfEventsAboveTheSealedEnd_RecordsTheirPositionsAndTypeAsync} |
| A key's other copies are recorded with the row. | A key counts once, at its oldest copy's place in the lane, so moving or stamping one copy can move that place to another copy. | {verified: RewriteWriterTypeScopeSqlTests.SupersedingHistoryWalk_OfEventsAboveTheSealedEnd_RecordsTheirPositionsAndTypeAsync} |
| What is sealed, what no fold counts and what is received are left out. | The sealed part is the refold's of each epoch, exactly by type; an ephemeral event is in no window; a received event is another origin's. | {verified: RewriteWriterTypeScopeSqlTests.ALocalRowNote_LeavesOutWhatIsSealed_AndWhatNoFoldCountsAsync} |
| The reconciles this release no longer calls record too. | An instance of an earlier release calls them during a rolling deploy. | {verified: RewriteWriterTypeScopeSqlTests.RedeliveryReconcile_OfEventsAboveTheSealedEnd_RecordsTheirPositionsAndTypeAsync} |
| The note reads the changed rows' keys by primary key, and the rows sharing them in one scan bounded by their streams (migration 1303). | Joined to the event store on stream, group and key, the note read the whole superseding group index once per changed row under a function's generic plan: the history walk fetched 2,520 rows against its bound of 2,000. A scan with the keys' streams as an array is planned with them as its index condition, at the walk's scale and beside 5,000 superseding rows of another type. | {verified: TypeHistoryWalkSqlTests.TheWalk_ReadsTheTypeThroughItsIndex_NeverTheStoreAsync, TypeHistoryWalkSqlTests.TheWalk_AmongThousandsOfOtherSupersedingEvents_ReadsTheTypeThroughItsIndexAsync} |

#### The audit that learns of a rewrite re-verifies at once {#the-audit-that-learns-of-a-rewrite-re-verifies-at-once}
{verified: IntegrityManifestReceptorTests.AnAuditWindowTheGuardSkips_IsAskedAgainFromTheLoweredSeal_InTheSameDeliveryAsync, IntegrityManifestReceptorTests.AnAuditWindowTheGuardSkips_AfterTheBudgetIsSpent_IsNotAskedAgainAsync, IntegrityManifestReceptorTests.ANarrowingOrRecheckAnswerTheGuardSkips_IsNotAskedAgainAsync, ConvergenceRewriteTests.OnceTheOriginStopsRewriting_TheSealReturnsToTheHead_InTheAuditsItsHistoryNeedsAsync}

The answer the guard skips was asked from the old seal, so it compares nothing. Until
[#3024](https://github.com/whizbang-lib/whizbang/issues/3024) that was all the audit did with it: the first audit after
a rewrite only learned of it and lowered the seal, and re-verification started with the next audit, one audit interval
later. A history that needs N audits to re-verify took N + 1.

Now the audit's walk goes on from the lowered seal in the same delivery (owner's decision, 2026-12-10): the skipped
answer's window is charged to the walk's budget, since the origin folded it, and the next window is asked from the seal
the guard just set, naming the generation it adopted, so its answer passes the guard. The walk then runs as any audit's
walk does, through `MaxAuditWindowsPerAudit` windows of `MaxAuditWindowSequences` positions.

| Choice | Why | Verified |
|---|---|---|
| Only the walk's own type-level answer re-asks. | A drill-down, a narrowing or a re-check belongs to a window the walk asks again. | {verified: IntegrityManifestReceptorTests.ANarrowingOrRecheckAnswerTheGuardSkips_IsNotAskedAgainAsync, IntegrityManifestReceptorTests.AStreamLevelAnswerTheGuardSkips_IsNotAskedAgainAsync} |
| The skipped window counts against the budget. | The origin folded it; and an origin that rewrites between every ask and its answer cannot make one audit ask without end. | {verified: IntegrityManifestReceptorTests.AnAuditWindowTheGuardSkips_AfterTheBudgetIsSpent_IsNotAskedAgainAsync, IntegrityManifestReceptorTests.AnAnswerOfAnOriginThatEchoesNoWalk_CountsTheSkippedWindowByNumberAsync} |
| A quiet answer the guard skips charges nothing. | It folded nothing. | {verified: IntegrityManifestReceptorTests.AQuietAnswerTheGuardSkips_IsAskedAgainFromTheLoweredSeal_ChargingNothingAsync} |
| The re-ask asks what the audit asks: the types this service consumes and the namespaces it absorbs; a service with neither asks nothing. | An ask for no type is answered quiet and would seal what nothing compared. | {verified: IntegrityManifestReceptorTests.AnAuditWindowTheGuardSkips_OnAServiceThatConsumesNothing_IsNotAskedAgainAsync, IntegrityManifestReceptorTests.AnAuditWindowTheGuardSkips_OnAServiceThatOnlyAbsorbs_IsAskedAgainAsync} |

The change is on the consumer alone: the ask is the walk's ordinary next-window ask, so an origin on any release
answers it as before.

## Standards compliance (definition of done)

- **Proven by the convergence harness and the era matrix (#3010).** An integrity change merges only when the
  [convergence harness](./integrity-convergence-harness) converges on its scenario set with the change and did not
  without it, and the [era matrix](./integrity-convergence-harness#the-era-matrix) has a row for every historical data
  era the change touches.
- **AOT / zero reflection.** Type sets, consumed-type derivations, and digest scopes come from the
  generated message-type catalog and the fingerprint registries — no runtime reflection anywhere.
  Digest arithmetic is SQL + plain code; new metadata rides existing generated carriers.
- **Strict TDD (red → green).** Every increment starts with a failing test failing for the right
  reason — including the SQL (digest add/remove/recompute parity) and the reconciler diffs.
- **True multi-service integration tests.** The multi-service harness (in-memory wire transport,
  per-service catalogs) is the proving ground: *inject a drop* at one consumer (the harness can
  suppress delivery of selected inner events), then assert detection (checkpoint gap; digest
  mismatch naming the exact stream) and repair (re-delivery → conflict-skip on the healthy
  consumer, inversion-rewind convergence on the damaged one, byte-equal read models afterward).
  Postgres integration covers the emit-chain digest maintenance, deletion subtraction, and the
  recompute self-verification. Multi-tenant isolation gets its own regression locks; the
  expected-vs-unexpected discriminator's lock rides its future implementation (the discriminator
  is not yet built as of a64ba9a).
- **Docs.** This proposal graduates alongside the implementation: behavior + configuration
  reference for `StreamIntegrityOptions`, the integrity event types, the health signal (planned —
  no integrity health source is registered as of a64ba9a), and an
  operations note (reading a mismatch report, running a manual audit, invoking re-delivery).
  Code↔docs↔tests linking per the standard: `<docs>` tags on all new public surface, `<tests>`
  tags where convention needs help, maps regenerated and link-validated.
- **Observability.** Meters: checkpoint gaps detected/confirmed, digest mismatches by class
  (expected/unexpected), events re-delivered, repairs deferred by caps, audit duration, digest
  self-verification drift. A health source that degrades on confirmed-unrepaired divergence is
  planned — not yet registered as of a64ba9a.

## Implementation status

**Every phase is implemented, shipped, and live-validated** on a real multi-service deployment:
continuity checkpoints ride the origin's own event topics with session keys, the incremental
digest table feeds the hierarchical manifest exchange, local coverage gaps rebuild under storm
caps, and repairs converge idempotently. The increments below are kept as the build record —
each amendment callout marks where live validation refined the original sketch.

### Build record

1. **R1** — re-delivery primitive + request command + convergence integration test (drop-injection
   harness scenario end-to-end). Independently valuable on day one.

   :::new
   **R1 is built** (with its R0 prerequisite), in four steps:

   - **R0 — directed messages.** `IMessageEnvelope.Target` (wire key `tgt`, omitted when null =
     broadcast); the transport consumer discards a foreign-targeted message at the receive seam
     (ordinal match against the service's own identity, fail-open when identity is unknown).
   - **R1a — selection.** `RedeliveryRequest`/`RedeliveryEvent` + the coordinator's
     `SelectRedeliveryEventsAsync` (EFCore Postgres, raw SQL, no migration): conjunctive optional
     filters (tenant, event types, streams, commit-sequence window), ordered `(stream, version)`,
     hard `MaxEvents` cap; at-most-once occurrences excluded by delivery guarantee, reaped
     ephemeral bodies excluded structurally by the body join.
   - **R1a2 — identity-preserving composites.** Composite fan-out ordinarily mints fresh child ids;
     `IIdentityPreservingComposite` lets `RedeliveryComposite` stamp the ORIGINAL event ids onto
     its children (strict pairing — a count mismatch dead-letters the bundle). `RedeliveryPump`
     bundles a selection per stream (chunked), rehydrates payloads through the event store's AOT
     path, and publishes wire-only through the envelope-serializer seam with `Target` set.
   - **R1b — the request command.** `RequestRedeliveryCommand` (framework command; auto
     wire-registered) rides directed messaging: the requester stamps `Target` = origin service and
     names itself as `RequesterService` + the reply `Topic`. The origin's built-in receptor
     (driver assembly, runtime-registered) runs the selection and pumps targeted bundles back.
     The origin clamps every request's `MaxEvents` by its configured
     `RedeliveryPumpOptions.MaxEventsPerRequest` — a requester can never raise an origin's cap.
     This command is also the OPERATOR surface: dispatch it in-process on the origin (or targeted
     from anywhere) to trigger a manual repair.
   - **R1c — the convergence proof.** The multi-service harness gained per-consumer delivery-fault
     injection (`SuppressDeliveries`); the flagship test drops deliveries at one consumer,
     re-delivers via a targeted bundle over the real JSON wire, and proves: the healthy consumer
     discards at the receive seam, the damaged consumer's fan-out yields children carrying the
     original event ids and original bodies — convergence is idempotent by identity. The proof
     surfaced and fixed two real defects: the envelope serializer dropped `Target` on conversion,
     and generated JSON contexts bound a composite's inner `IMessage` list to their own assembly's
     options (cross-assembly inner events serialized as empty objects) — now bound to the
     serializing options via cycle-safe lazy registry accessors.
   :::
2. **B** — per-type sequence stamping + checkpoint signal + consumer gap tracker (report-only), then
   the auto-repair hookup behind the ladder.

   :::new
   **Phase B is built** (per the amended windowed-count design above): re-delivery bundles carry
   original origin identity (B0); the origin publishes `IntegrityCheckpoint` windows through a
   multi-instance-safe watermark advance, empty windows included as the liveness beat (B1); the
   consumer verifies windowed receipt counts with two-cycle confirmation, reports
   `IntegrityGapDetected`, and — at `AutoRepairCapped` — sends the scoped, directed, wire-only
   `RequestRedeliveryCommand` back to the origin, storm-capped per checkpoint (B2–B4). Checkpoints
   and gap detection default ON; repair defaulted to `AutoRepairCapped` when this phase shipped. That
   default was later reverted: repair is `ReportOnly` by default, with `AutoRepairCapped` the opt-in
   (see **Default history** above).
   :::
3. **S** — reconciler consumption-set diff + birth lineage + startup backfill orchestration.

   :::new
   **Phase S is built**: the state-only envelope marker (`sto`) with its dispatch-seam gate (S0);
   the consumed-type registry `wh_consumed_types` with Baseline/Pending/Requested lifecycle (S1);
   and the startup `SubscriptionExpansionWorker` — first boot baselines, later-boot additions
   register Pending and repair via one broadcast state-only re-delivery request, with disabled
   mode recording Pending as the audit surface (S2/S3). On by default.
   :::
4. **A1a** — digest table + emit-chain batch maintenance + deletion subtraction + recompute
   self-verification (SQL-first, both Postgres providers).

   :::updated
   **As built (two passes).** Digest algebra: **two-lane 64-bit XOR** of
   `hashtextextended(event_id, seed)` with seeds 0 and 1 — 128-bit-equivalent collision
   resistance, order-independent, self-inverse (a deletion is subtracted by folding the same
   hashes again), pure SQL. Ephemeral (mode-excluded) and at-most-once occurrences are excluded,
   matching Phase B's counts. The first pass shipped digests as COMPUTED on demand (one indexed
   `GROUP BY` at audit time); a scalability review then landed the proposal's original incremental
   design in full — see **A1c** below. The recompute survives as the sweep/verification path.
   :::
5. **A1b** — manifest exchange + comparison protocol (watermarks, two-cycle confirmation,
   catalog anchoring, floors) + drill-down + report pipeline.

   :::updated
   **As built: consumer-driven manifest exchange.** Each consumer's audit worker asks every origin
   it knows (the checkpoint tracker's origin set — an origin that never checkpoints is already a
   liveness alarm) for a manifest: a DIRECTED `RequestIntegrityManifest` command; the origin
   answers with `[Ephemeral]` `IntegrityManifest` events (digest rows, chunked) TARGETED back.
   The consumer compares against its own from-that-origin digests for subscribed types; a
   mismatched (tenant, type, stream) bucket raises `IntegrityDivergenceDetected` (Sourced report)
   and — on the `AutoRepairCapped` rung — a stream-scoped `RequestRedeliveryCommand`. Extras
   (consumer-only streams) are never auto-deleted (taxonomy #5), but they are NOT yet reported
   either: extra detection needs the full manifest set and rides a later increment — as of
   a64ba9a only origin-reported buckets are compared.
   :::

   **A1c** — the incremental digest table + hierarchical exchange (the scale story).

   :::new
   **Built as the proposal originally specified, after a scalability review of the computed-only
   pass.** Growth no longer grows the audit: cost scales with *what changed*, not store size.

   - **`wh_stream_digests`** — one row per (origin, tenant, event type, stream) bucket, PK on
     those four columns; the zero-uuid origin is this service's own lane, a non-zero origin is
     the local copy of events received FROM that origin. Maintained by the write paths
     themselves: both emit-chain functions gain a `digest_folds` CTE (joined to the stored-events
     CTE so idempotent re-stores never double-fold); `wh_truncate_stream_prefix` and
     `reclassify_events_ephemeral` XOR the rows they remove back out — and these two are provably
     the ONLY deletion paths touching audited buckets, because the reaper and pointer-prune act
     exclusively on ephemeral rows, which the mode exclusion keeps out of digests entirely. An
     idempotent backfill seeds buckets from existing history; a ledger replay never clobbers
     maintained values.
   - **Origin identity, live.** The inbox emit chain now stamps
     `wh_event_store.origin_service_id / origin_commit_sequence` from the transport-delivered
     source columns (normalized: a self/zero source is locally-originated and stays NULL). The
     columns' contract predates this proposal but no writer ever populated them — without this
     stamp, every consumer-side origin-keyed comparison (checkpoint counts, consumer digests)
     was inert in production.
   - **Hierarchical exchange.** Scheduled audits request **type-level roll-ups** first (XOR of a
     type's stream buckets — valid because they partition the type's events): O(types) wire cost,
     one comparison proving every stream bucket of the type complete. Mismatched types drill down
     (capped, `MaxDrillDownTypesPerAudit`) to a directed stream-level exchange; only divergent
     buckets ever pay stream-level cost. Table-driven compares **settle-skip** buckets whose
     `updated_at` is inside the settle window on either side — the incremental equivalent of the
     recompute's created-at filter.
   - **Trust-but-verify sweep.** Every `FullSweepEveryNthAudit`-th cycle (default 7 — weekly at
     the daily default), each service reconciles its own table against a full recompute and
     HEALS it (drifted buckets updated, phantoms removed, missing added; non-zero drift is a loud
     alarm — an unaccounted write path), and the manifest exchange runs recompute-to-recompute
     end to end, covering busy buckets that settle-skip on table-driven cycles. Providers without
     the digest table transparently fall back to the recompute.
   :::
6. **L** — local coverage audit + targeted rebuild remediation.

   :::new
   **Phases A and L are built** (per the amendments above): computed two-lane XOR digests, the
   consumer-driven manifest exchange with per-bucket comparison and stream-scoped capped repair,
   and the local coverage audit with capped local rebuilds — all ON by default, daily, ladder at
   `AutoRepairCapped` when these phases shipped (since reverted: `ReportOnly` is the default and
   `AutoRepairCapped` the opt-in, see **Default history** above). With
   R0–R1, B, and S, **every phase of this proposal is implemented**; the
   `ReportOnly` reports double as the dry-run for `AutoRepairCapped`. Graduation of this proposal
   into the behavior/configuration reference rides this PR's merge.
   :::
7. **Ladder completion** — AutoRepairCapped mode, dry-run, storm caps, operations doc.

   :::new
   **Closed**: `AutoRepairCapped` is implemented at every repair site (checkpoint gaps, audit
   divergences, local rebuilds); `ReportOnly` IS the dry-run (every report carries exactly what
   auto-repair would have done); storm caps exist at every rung, in both the per-batch and the
   per-bucket dimension.
   :::

8. **Bounded reconciliation** — epochs, negotiated scope, seals, deficit exchange, scheduled
   sweep, origin generation (the [proposal](/proposals/bounded-integrity-reconciliation),
   motivated by a live deployment whose audits paid a year's history to find nothing wrong).

   :::new
   **Built end to end** (see the *Bounded reconciliation* section above), in six increments:
   the epoch substrate + closure/refold primitives (migration 092, closure on the maintenance
   cadence); epoch-served type answers (sealed-epoch authority, sabotage-tested both
   directions); the negotiated half-open window + two-dimensional resume cursor (origin
   honoring, watermark on every chunk, quiet-window answers); the deficit/alarm taxonomy +
   range-bounded repair (only a deficit can converge under redelivery — the equal-count
   identity mismatch that stormed live now alarms instead of looping); the consumer seal store
   + windowed asking end to end (GREATEST-monotonic seals, single-chunk certification rule);
   the idle-time cron sweep with stable per-service splay + counter fallback, carrying the
   `verify_digest_epochs` seal backstop; and origin generation (migration 093 — the two
   legitimate fold-mutation sites refold sealed epochs inline and bump the generation; the
   consumer guard resets its seal once per change instead of alarming on deliberate history).
   Implementation refined the design in three places worth naming: windows are half-open
   `[since, until)` so epoch boundaries align exactly and the watermark IS the next `since`; a
   receiver certifies only single-chunk windows (chunks carry no assembly protocol, so seeing
   ALL of a window must be provable, not assumed); and mutation sites refold inline rather than
   waiting for the sweep, so an origin never serves stale seals between a close and 3 AM.
   :::

## The origin stamp {#origin-stamp}

Every check on this page attributes a received event to the service that produced it. The producer's
outbox stamps each wire envelope with its service id (`sid`) and commit sequence (`sseq`); the consumer
copies both onto its inbox row, and the inbox emit chain writes them to the stored event as
`wh_event_store.origin_service_id` / `origin_commit_sequence`. A row whose source is empty, or is the
consumer's own id, is stored as **locally originated**: `origin_service_id` stays NULL, and checkpoints,
gap detection and the audit cannot see that traffic at all.

:::updated
**Received events were never stamped.** The typed receive contract the JSON generator emits for
`MessageEnvelope<T>` named only the id, payload, hops, target, state-only flag and priority. It did not
name `sid` or `sseq`, so every ordinary delivery lost the producer's identity at deserialization. The
consumer then stored the row under its own id and the event as locally originated. Only re-delivery
bundles carried an origin, because they set it from their own payload. The contract now carries the
origin pair, the causality pair (`cbid` / `cbseq`), the envelope version (`v`) and the dispatch
context (`dc`). The storage-form conversion and envelope reconstruction keep them too.
:::

**Wire compatibility holds in both directions.** The origin fields were already on the wire, written by
the outbox drain, so an older receiver skips them as unknown properties, exactly as it always has. A
newer receiver reading an older sender's envelope binds the missing fields to their unstamped
defaults (an empty `sid`, `sseq` 0, version 1, the v1 dispatch context). The row stays unstamped and
`origin_service_id` stays NULL, as before.

**The receive path watches for an unstamped stream.** When gap detection or the audit is enabled, the
consumer counts the events it receives with and without an origin. Once per five-minute window in
which any received event lacked one, it logs a warning naming how many. Control-plane traffic is
excluded, since it never carries an origin. The count is two interlocked increments per received event
and needs no query. The usual causes are a producer running a version from before the origin stamp, or
one whose outbox never resolved its service id; the producer logs the second case at startup.

### History received before origins were recorded {#pre-stamp-history}

{verified: RedeliveredOriginAdoptionSqlTests.Adopt_EventsStoredWithoutAnOrigin_TakeTheBundlesOriginAndSequencesAsync, RedeliveredOriginAdoptionSqlTests.Adopt_TheNextCheckpointCountsTheAdoptedEvents_InsteadOfAskingForThemAgainAsync, RedeliveredOriginAdoptionSqlTests.Adopt_AnEventWhoseFirstHopNamesThisService_IsRefusedAndStaysLocalAsync, RedeliveryReconcilerTests.Reconcile_EventsStoredWithoutTheirOrigin_AdoptTheOriginTheBundleCarriesAsync, RedeliveryReconcilerTests.Reconcile_EventsWhoseFirstHopNamesAnotherService_AreCountedAndLoggedOnceAsync}

Migration 087 started writing `origin_service_id` and `origin_commit_sequence` on received events. Events a
service received before it ran 087 have both columns empty, and their digests sit in the local lane, the
lane this service advertises as its own. Origin-keyed verification therefore counts every one of them as
missing: the checkpoint count windows on the origin commit sequence, and the audit compares the origin's
digest lane, which holds none of them.

Only the origin knows those sequences, so the receiver cannot backfill them from its own store. The
redelivery that verification asks for is the source. When a redelivery bundle has committed, the receiver
reconciles it with the events it already holds (`RedeliveryReconciler`, backed by
`wh_reconcile_redelivered_bundle_by_first_hop`, migration 253, which extends 249's `wh_adopt_redelivered_origin`
and also reports the [children the store refused to restore](#remembered-but-missing)).
For each event already stored:

- an empty origin takes the bundle's origin, and an empty origin commit sequence takes the event's
  sequence from the bundle. A recorded origin or sequence is never overwritten, an event recorded under
  another origin is never re-attributed, and a bundle naming this service (or no service) adopts nothing;
- an empty origin is filled only on an event the origin authored: the receiver reads the stored event's
  hops and adopts only when the first hop names the bundle's origin service (see
  [events this service authored](#pre-stamp-history-first-hop) below);
- an event that leaves the local lane takes its digest with it: its hash leaves the local bucket and joins
  the origin's, under the same predicates every digest fold uses, and a local bucket left empty is removed;
- the sealed [epochs](#epoch-seals-the-substrate) either lane holds over the moved events are refolded, and
  when a sealed epoch of the local lane changed, the [origin generation](#origin-generation) advances so
  this service's own consumers re-verify that history instead of alarming on it.

The next checkpoint then counts those events and the next audit finds the origin's digest, so the bucket
heals and its ledger row is deleted. Each piece of pre-087 history costs one redelivery, paced by the
[repair drain](#the-repair-decision-pipeline-as-wired), and then verifies like any other. The
`origins_adopted` counter rises while that happens and stops once the history has been redelivered once;
an Information line per bundle names the origin and how many of its events adopted it.

The reconcile is integrity work, so it runs on the maintainer's
[integrity delivery drain](#integrity-deliveries-are-queued) rather than on the inbox worker that committed the
bundle, and the drain reconciles the bundles of a lease [as a batch](#redelivery-reconciles-run-as-a-batch).

#### Origin fills and sequence fills {#pre-stamp-history-fills}

{verified: RedeliveredOriginAdoptionSqlTests.Adopt_AnEventWithTheOriginButNoSequence_TakesOnlyTheSequenceAsync, RedeliveredOriginAdoptionSqlTests.Adopt_IsSafeToRepeat_ASecondBundleAdoptsNothingAsync, RedeliveredOriginAdoptionSqlTests.Adopt_AnEventAlreadyCarryingTheOrigin_IsPresentButUnchangedAsync, RedeliveryBatchReconcileSqlTests.Batch_ReportsOriginsFilled_ApartFromSequencesFilledAsync, RedeliveryBatchReconcileCoordinatorTests.Reconcile_ReturnsEachBundlesBuckets_AtItsOwnPositionAsync, RedeliveryReconcilerTests.Reconcile_SequenceFills_AreReportedApartFromOriginFillsAsync}

A stored event can be missing either column. History received before origins were recorded is missing both.
History [re-attributed to its owner](#the-local-lane-follows-ownership) already carries its origin, because ownership
names the author, but not its origin sequence: that sequence is the position in the origin's own store, it reached
this service only on the wire, and the inbox row that carried it is long gone. Only a redelivery from the origin can
supply it.

A reconcile therefore fills one of two things. An **origin fill** gives an event with no origin the bundle's origin
(and its sequence, when the bundle has one); the event's digest moves from the local lane to the origin's, so the
count of events stored under that origin grows. A **sequence fill** gives an event that already carries the origin
the sequence it lacked; nothing moves between lanes and the count under that origin does not change, but the event
now falls inside the origin's sealed epochs, which are refolded. Both are one-time changes: a second redelivery of
the same event finds both columns filled and adopts nothing, logs nothing and refolds nothing.

The two are reported apart. A bundle that only filled origins logs, once, that it filled the origin identity of
N of its events; a bundle that filled any sequences logs how many origins and how many sequences alone it filled
(`RedeliveredBucketPresence.OriginsFilled` carries the split). Both count toward `origins_adopted`. A steady run of
sequence fills after re-attribution is the drain working through the reconciles recorded for that history, not the
same events being filled again.

To watch such a catch-up on a receiver, count the events still waiting for their sequence, and the reconciles still
queued:

```sql{title="Origin sequences still to fill" description="Events that carry an origin but not its sequence, per origin" category="Operations" difficulty="INTERMEDIATE" tags=["Stream Integrity", "Sql", "Diagnostics"]}
SELECT origin_service_id, count(*) AS waiting_for_sequence
FROM wh_event_store
WHERE origin_service_id IS NOT NULL AND origin_commit_sequence IS NULL
GROUP BY origin_service_id
ORDER BY 2 DESC;
```

```sql{title="Integrity deliveries still queued" description="The maintainer's drain backlog by delivery type" category="Operations" difficulty="INTERMEDIATE" tags=["Stream Integrity", "Sql", "Diagnostics"]}
SELECT delivery_type, count(*) AS queued, min(queued_at) AS oldest
FROM wh_integrity_deliveries
GROUP BY delivery_type
ORDER BY 2 DESC;
```

The first count falls as the reconciles drain; `whizbang:redelivery-reconcile` in the second is the queue that feeds
it. Both read with the service's own schema on the search path, or qualified by it.

:::updated
**Reconciling a bundle reads only the digests it changes ([#2000](https://github.com/whizbang-lib/whizbang/issues/2000)).**
`wh_stream_digests` holds one row per lane, tenant, type and stream, and its only index was the primary key
`(origin_service_id, scope_tenant, event_type, stream_id)`. A read or delete that names a stream without its tenant
and type could use only the leading column, which matches a whole lane. The reconcile did exactly that when it moved
digests out of the local lane: once per bundle, it read every bucket of this service's local lane, about half the
table on a mature store. During the catch-up that fills in origins on this history, every consumer receives a steady
stream of bundles, and that per-bundle read of the whole local lane held a shared database server's CPU at its
ceiling.

Migration 301 adds `idx_stream_digests_stream` on `(stream_id)`, so every stream-keyed digest read and delete (stream
close, prefix truncation, supersession, fan-out filing and the reconcile) is an index lookup. `stream_id` never changes
after insert, so the per-event digest updates stay heap-only and pay nothing for the index. The reconcile also names
the streams the bundle moved when it subtracts from and deletes emptied local buckets, so the delete matches the full
key and touches only the buckets the bundle changed.
:::

#### Events held without an origin sequence {#events-held-without-an-origin-sequence}

{verified: HeldWithoutOriginSequenceTests.PlacedFoldEqualToTheOrigin_MatchesAsync, HeldWithoutOriginSequenceTests.EventsHeldWithoutASequence_ThatCompleteTheWindow_MatchAsync, HeldWithoutOriginSequenceTests.OnlySequencelessEventsHeld_ThatAreTheWindow_MatchAsync, HeldWithoutOriginSequenceTests.MoreMissingThanTheSequencelessEventsCanCover_IsADeficit_WithTheHeldDigestAsync, HeldWithoutOriginSequenceTests.CountsThatFitButDigestsThatDiffer_AreUndecidedAsync, HeldWithoutOriginSequenceTests.NothingHeldWithoutASequence_ShortPlacedFold_IsADeficitAsBeforeAsync, HeldWithoutOriginSequenceTests.NothingHeldWithoutASequence_EqualOrLargerPlacedFold_DiffersAsBeforeAsync, IntegrityManifestReceptorTests.WindowedStream_EventsHeldWithoutAnOriginSequence_AreNoDeficit_AndTheFalseRowClearsAsync, IntegrityManifestReceptorTests.WindowedStream_AMissingEventBeyondTheHeldOnes_IsStillADeficit_WithTheHeldDigestAsync, IntegrityManifestReceptorTests.WindowedStream_UndecidedBucket_IsNeitherReportedNorRepaired_AndItsRowIsDroppedAsync, IntegrityManifestReceptorTests.WindowedStream_UndecidedBuckets_AreCountedOnTheUnplacedCounterAsync, IntegrityManifestReceptorTests.WindowedStream_MatchingBuckets_NeverAskForHeldEventsAsync, IntegrityManifestReceptorTests.UnwindowedStream_NeverAsksForHeldEventsAsync, IntegrityManifestReceptorTests.WindowedType_HeldEventsCompletingTheWindow_ArePlacedInIt_AndTheSealAdvancesAsync, IntegrityManifestReceptorTests.WindowedType_HeldEventsCompletingTheWindow_ThatNothingPlaces_LeaveTheWindowUnsealedAsync, IntegrityManifestReceptorTests.WindowedType_ADeficitTheHeldEventsMayFill_IsNotBulkBackfilledAsync, IntegrityManifestReceptorTests.WindowedType_ADeficitBeyondTheHeldEvents_IsBulkBackfilledByWhatIsMissingAsync, IntegrityCheckpointReceptorTests.AShortWindow_TheEventsHeldWithoutASequenceCanFill_IsNoGapAsync, IntegrityCheckpointReceptorTests.AFullWindow_NeverAsksForTheEventsHeldWithoutASequenceAsync, IntegrityCheckpointReceptorTests.AWindowShortByMoreThanTheEventsHeldWithoutASequence_IsStillAGapAsync, IntegrityCheckpointReceptorTests.APendingGap_TheEventsHeldWithoutASequenceFillOnTheRecount_HealsAndForgetsTheLaneAsync, UnsequencedReceivedDigestSqlTests.ByStream_FoldsOnlyTheOriginsSequencelessEventsOfTheNamedStreams_AsTheDigestFoldsDoAsync, UnsequencedReceivedDigestSqlTests.ByType_FoldsPerTenantAndType_AcrossStreamsAsync, UnsequencedReceivedDigestSqlTests.ByStream_UnderAGenericPlan_ReadsTheNamedStreamsRows_NotTheOriginsLaneAsync, IntegrityCheckpointReceptorHeldOutsideDigestsTests.AWindow_TheEphemeralEventsHeldWithoutAPositionComplete_IsNoGapAsync, IntegrityCheckpointReceptorHeldOutsideDigestsTests.APendingGap_TheEphemeralEventsHeldWithoutAPositionFillOnTheRecount_HealsAsync, IntegrityCheckpointReceptorHeldOutsideDigestsTests.AWindowShortByMoreThanEveryHeldEvent_IsStillAGap_CountingWhatIsHeldAsync, UnsequencedCountedOutsideDigestsSqlTests.Count_CountsTheHeldEventsTheCheckpointCountsAndNoDigestFolds_OnlyAsync}

Until a redelivery fills it, an event that carries its origin but not the origin's commit sequence (the re-attributed
history above) sits in no window. Windowed comparisons count a consumer's events by that sequence: the checkpoint
counts the window's range, and the windowed stream and type folds take the window's slice of the origin's lane. So
the consumer held every event of the window, and its bucket still read short on every audit. Before #2102 that was
recorded as a deficit, and with repair on it asked the origin for events the consumer already had.

A windowed comparison now also folds the events the consumer holds from that origin **without** a sequence
(`IWorkCoordinator.ComputeUnsequencedReceivedDigestsAsync`, under the same predicates as every digest fold) and places
them by identity with `IntegrityDigestMath.PlaceHeld`:

| Verdict | When | What happens |
| --- | --- | --- |
| `Matches` | The placed fold equals the origin's, or the placed fold XOR the sequence-less fold does: the sequence-less events are the rest of the window | Healed. A false deficit row left by an earlier comparison is cleared. |
| `Deficit` | The origin counts more events than the consumer holds placed and sequence-less together | A deficit, recorded and repaired. Its local digest includes the sequence-less events, so the ledger records what the consumer actually holds. |
| `Undecided` | Sequence-less events are held, the counts fit, and the folds still differ | No ledger row and no repair; counted on `unplaced_buckets` and logged at Information per comparison. |
| `Differs` | Nothing is held without a sequence, and the folds differ with no shortfall | The [taxonomy](#the-divergence-taxonomy) applies as before: identity mismatch or local surplus. |

Where it applies:

- **Windowed stream comparisons** fold the sequence-less events of the streams that disagree, one row per stream. The
  read is paid only when a bucket disagrees, and it is bounded by the chunk's streams.
- **Windowed type comparisons** fold the sequence-less events of the disagreeing types, one row per (tenant, type),
  read from a fold maintained as the rows change ([below](#the-held-fold-is-maintained-as-rows-change)), never from
  the held rows themselves. A bulk backfill
  the type deficit triggers is sized by what is missing beyond the held events, and a deficit the held events may
  fill triggers none.
- **Checkpoint counts**, and the recount that confirms a pending gap, add the held sequence-less events of a type to
  the window's count, read only when a bucket reads short. The held fold is a digest, so it leaves out ephemeral
  events, which the checkpoint counts; a bucket still short after it also adds the held events the checkpoint counts
  and no digest folds (`wh_unsequenced_received_counted_outside_digests`, migration 1260, #3045), reading at most the
  bucket's deficit of them. Before 1260 each ephemeral event published before its origin stamped it read short in every
  window that held one, and the window was CONFIRMED as a gap although it was complete.
- **Full-history comparisons** read nothing more: their folds already include every held event.

Why each choice:

- **Undecided is not a deficit.** When the counts fit but the folds differ, the window cannot tell whether a
  sequence-less event is the one the window lacks or belongs to another window of the same stream. Recording a deficit
  would repeat the false alarm this fixes, and recording a match would hide a real loss. The stream's whole history,
  whose folds include every held event with no window, decides it ([below](#an-undecided-bucket-asks-for-its-whole-stream)),
  so nothing is left unverified; the `unplaced_buckets` counter shows how much is waiting on it.
- **A deficit only when the count proves it.** If the origin counts more events than the consumer holds in any form,
  at least that many are missing whatever the sequence-less events turn out to be, so the deficit is certain.
- **The checkpoint becomes less sensitive, by the held count.** A checkpoint compares counts, not identities, so it
  cannot place an event. A window short by N events of a type is no gap when the consumer holds at least N events of
  that type from the origin without a sequence. A real loss of up to that many events in that window is therefore
  missed by the checkpoint. It is still caught by the digest audit, which compares identities, and the margin shrinks
  to zero as redeliveries fill the sequences. The alternative, a gap on every window while that history waits for its
  sequences, is the false alarm this removes.
- **Paid only on disagreement.** A bucket that matches, or a checkpoint bucket that is not short, never reads the
  sequence-less events, so a healthy comparison costs what it did.

Existing false deficit rows clear on the next comparison of their bucket.

##### An undecided bucket asks for its stream's whole history {#an-undecided-bucket-asks-for-its-whole-stream}

{verified: IntegrityManifestReceptorTests.ManifestReceptor_ABucketUndecidedByHeldEvents_AsksForItsStreamsWholeHistory_OncePerIntervalAsync, IntegrityManifestReceptorTests.ManifestReceptor_ABucketUndecidedByHeldEvents_IsAskedAboutAgain_OnceTheIntervalHasPassedAsync, IntegrityManifestReceptorTests.ManifestReceptor_TheWholeStreamsPace_IsBounded_SoAStreamIsAskedAgainOnceItWasForgottenAsync, IntegrityManifestReceptorTests.ManifestReceptor_ABucketUndecidedByHeldEvents_WithoutTheOriginsAddress_AsksNothingAsync, IntegrityManifestReceptorTests.RequestReceptor_AWholeStreamsAsk_IsNotShortenedByTheWindowCap_OnlyForNamedStreamsAsync, IntegrityManifestReceptorTests.RequestReceptor_AWholeStreamsAskWithAnEnd_ReadsTheNamedStreamsToThatEnd_UncappedAsync, IntegrityManifestReceptorTests.RequestReceptor_AWholeStreamsTypeLevelAsk_IsStillCappedAsync, TwoServiceUndecidedBucketMissingEventTests.AnEventMissingFromABucketTheWindowCannotDecide_IsEventuallyAskedForAndStoredAsync, TwoServiceUndecidedBucketMissingEventTests.AnEventMissingFromAnUndecidedBucket_IsAskedForOnceThePositionFillPlacesTheOthersAsync, TwoServiceUndecidedBucketRealShapeTests.TheLowestPositionedEventMissing_WithOnlyTwoUnplacedEventsFarAbove_IsAskedForRepairedAndSealedPastAsync}

The full-history comparison that was meant to decide an undecided bucket is off by default, so until #2929 nothing was
recorded or repaired for it: a stream genuinely short of an event held the seal until the
[position fill](#filling-missing-origin-positions) placed its other events
([#2929](https://github.com/whizbang-lib/whizbang/issues/2929)).

The consumer now asks the origin, in one stream-level request per comparison, for the whole history of each stream a
window left undecided (`RequestIntegrityManifest.WholeStreams` with the streams named). The origin answers the named
streams over their whole history in one answer, which its [window cap](#audit-window-cap) does not shorten: a fold of
named streams costs their events, not the window's width. The answer is compared with every event held here, placed or
not, and a stream short of the origin's is a deficit, recorded and repaired as any other.

- **Paced.** A stream is asked about at most once per audit interval, tracked in memory per process; a restart merely
  asks once more, and the tracking is bounded, so a forgotten stream is only asked again.
- **Directed or not at all.** Without the origin's request address, a service name or the gap tracker, nothing is
  asked. A re-check's answer asks nothing: the ledger re-check owns what it compares.
- **Only for named streams.** A type-level ask that sets the flag is still capped.

**Rolling deploys.** An origin on an earlier release answers the capped window, which leaves the bucket undecided
again, and the bucket waits for the position fill, as before.

#### The held fold is maintained as rows change {#the-held-fold-is-maintained-as-rows-change}

{verified: TruncateTriggerSqlTests.OneTruncate_NamingTheEventStoreAndTheTablesItsTriggersClear_SucceedsAsync, TruncateTriggerSqlTests.OneTruncate_OfEveryTableInTheSchema_SucceedsAsync, TruncateTriggerSqlTests.ATruncateOfTheEventStoreAlone_StillEmptiesTheTablesItsTriggersClearAsync, TruncateTriggerSqlTests.NoTruncateTrigger_RunsAFunctionThatTruncatesAsync, UnsequencedHeldFoldCostSqlTests.ByType_ALargeHistory_CostsWhatASmallOneDoes_ForTheSameNewWorkAsync, UnsequencedHeldFoldCostSqlTests.ByType_UnderAGenericPlan_ReadsOnlyTheUnsettledRowsOfTheEventStore_NeverItsHistoryAsync, UnsequencedHeldFoldCostSqlTests.EveryKindOfChange_LeavesTheAnswerEqualToAFoldOfTheRowsAsync, UnsequencedHeldFoldCostSqlTests.ABacklogLargerThanOneFold_IsFoldedOverSeveralAnswers_AndEveryAnswerIsExactAsync, UnsequencedHeldFoldCostSqlTests.ARebuild_FoldsTheRowsTheTrackingNeverSaw_AndAnswersAsTheRowsDoAsync, UnsequencedHeldFoldCostSqlTests.ATruncatedEventStore_HoldsNothingWithoutASequenceAsync}

The type-level answer above (one row per tenant and type of the events held from an origin without its sequence) used
to fold the held rows on every call. A service can hold millions of them while it waits for redeliveries, so each call
read all of them, as a parallel scan whose worker time statement statistics do not show. Its cost grew with the held
history, which the integrity cost rule forbids: steady-state integrity work costs what changed, never what is stored.

Since migration 452 the fold is kept up to date as the rows change:

```mermaid{caption="Every write that changes the held set records a change; the next answer folds the changes into the totals and subtracts the rows still inside the settle window." tests=["UnsequencedHeldFoldCostSqlTests.EveryKindOfChange_LeavesTheAnswerEqualToAFoldOfTheRowsAsync", "UnsequencedHeldFoldCostSqlTests.ByType_UnderAGenericPlan_ReadsOnlyTheUnsettledRowsOfTheEventStore_NeverItsHistoryAsync", "UnsequencedHeldFoldCostSqlTests.ABacklogLargerThanOneFold_IsFoldedOverSeveralAnswers_AndEveryAnswerIsExactAsync"]}
flowchart LR
  W[Any write to wh_event_store] -->|row trigger, held rows only| C[(wh_unsequenced_digest_changes)]
  C -->|folded by the next answer| T[(wh_unsequenced_digest_totals)]
  T --> A[wh_unsequenced_received_type_digests]
  C --> A
  R[Held rows younger than the settle window] -->|partial index| A
```

| Piece | What it holds | Cost |
| --- | --- | --- |
| `wh_unsequenced_digest_totals` | One row per (origin, tenant, type): the XOR of the digest lanes and the count of the eligible held events | O(types) to read |
| `wh_unsequenced_digest_changes` | One row each time an eligible event joins (+1) or leaves (-1) the held set | One insert per change |
| `idx_event_store_unsequenced_received` | The held rows only, by (origin, created_at) | Reads only the rows inside the settle window |
| `wh_unsequenced_received_type_digests(origin, types, settle)` | The answer: totals, plus pending changes, minus the held rows younger than `settle` | O(types) + changes since the last answer + unsettled rows |
| `wh_rebuild_unsequenced_digests()` | Recomputes the totals from the rows | Once, in migration 452 |

Measured by the scaling test, with the same 25 new rows on each store:

| Store | Before 452 | After 452 |
| --- | --- | --- |
| 1,000 held rows | 1,025 rows read, 28 blocks | 107 rows read, 120 blocks |
| 20,000 held rows | 20,025 rows read, 545 blocks | 115 rows read, 120 blocks |

The plan-shape test reads 5 event-store rows (the ones inside the settle window) on the 20,000-row store, where the
scan read all 20,000.

Why each choice:

- **Row triggers, not a call in each write path.** Inserts, deletes by every cleanup path, sequence adoption by a
  redelivery, re-attribution, at-most-once flagging, reclassification and rescoping all change the held set. A trigger
  covers every one of them, including paths written later, so no author has to remember to keep the fold right. A
  `WHEN` clause skips every row that is not and was not held, so the ordinary receive path, whose rows carry their
  sequence, pays nothing.
- **An insert-only change log, folded by the reader.** Writers never update a shared totals row, so two writers of the
  same type never wait on each other and cannot deadlock on lock order. The answer folds a bounded batch of the
  origin's changes first, skipping any another answer is folding; whatever is not folded is read as pending, so the
  answer is exact either way.
- **The settle window from the rows, not from the log.** Rows younger than the window are subtracted, read through a
  partial index of held rows by creation time. That keeps the answer exact for any settle window, including the
  checkpoint's zero, without the log having to know which windows callers will ask for.
- **The change log is vacuumed by row count.** Every change row is deleted by the fold that takes it in. Until vacuum
  reclaims them, the next fold walks those dead rows, so autovacuum runs on the log after 1,000 deleted rows instead of
  a fraction of the table.
- **A TRUNCATE empties both tables,** so an emptied store holds nothing without a sequence. The statement trigger
  empties them with `DELETE`, never a nested `TRUNCATE` (migration 880, #2606). A statement trigger fires while its
  statement still holds every table it names open, so a nested `TRUNCATE` failed a reset that names these tables
  together with the event store (`TRUNCATE wh_event_store, ..., wh_unsequenced_digest_totals, ... CASCADE`) with
  55006. The same holds for `wh_origin_position_unknown` and the walk cursors, emptied by the event store's other
  truncate trigger. A test fails the build when any truncate trigger function truncates, so a table emptied this way
  later cannot break such a reset again, and a host or test harness can reset every framework table in one statement.

The by-stream fold is unchanged: it is already bounded by the named streams.

##### The change log stays bounded {#the-change-log-stays-bounded}

{verified: UnsequencedDigestCompactionSqlTests.Compaction_FoldsEveryOriginsChanges_InBoundedBatches_AndLeavesWhatARebuildComputesAsync, UnsequencedDigestCompactionSqlTests.UnderSteadyWritesWithNoAnswerAsked_TheLogNeverHoldsMoreThanOneCyclesChangesAsync, UnsequencedDigestCompactionStepTests.ARun_FoldsAtMostItsBatchesOfChanges_AndTheNextRunTakesTheRestAsync, DapperUnsequencedDigestCompactionStepTests.ARun_FoldsAtMostItsBatchesOfChanges_AndTheNextRunTakesTheRestAsync, DapperUnsequencedDigestCompactionStepTests.AddWhizbangPostgres_RegistersTheStepAsync}

An answer folds only its own origin's changes. An origin that no consumer audits, or one audited rarely, would let its
changes pile up: the log would grow without bound, and the next answer for that origin would begin with the whole
backlog. The maintenance cycle therefore runs `UnsequencedDigestCompactionStep`, which calls
`wh_compact_unsequenced_digest_changes(limit)`: it folds the oldest pending changes of every origin into the totals
and deletes them, at most 10 batches of 10,000 changes per run, stopping early when a batch comes back short.
Both drivers run it: the EF Core driver as `UnsequencedDigestCompactionStep`, the Dapper driver as
`DapperUnsequencedDigestCompactionStep`, and both call the one shared fold (`UnsequencedDigestCompaction`), because the
row triggers that write the log are in the schema whichever driver writes the events. Both tables are classified in the
[operational table registry](../operations/infrastructure/operational-retention#every-table-is-classified): the log is
work in flight, removed by the fold, and the totals are bounded by origins, tenants and types.

- **Oldest first, across origins.** The log's identity orders the changes, so a bounded batch always takes the ones
  that have waited longest, whichever origin they belong to.
- **Shared, never repeated.** Like an answer's fold, the compaction skips changes another fold holds instead of
  waiting for them, so every instance can run it and concurrent runs divide the work.
- **The answer stays exact either way.** What the compaction has not reached yet is read as pending by the next answer,
  exactly as before.

##### What the triggers cost a write {#what-the-triggers-cost-a-write}

{verified: UnsequencedHeldFoldWriteCostSqlTests.AnOrdinaryEvent_WritesNothingMore_AndAHeldEvent_WritesOneChangeRowAsync}

The row triggers are on the event store's write path, so their cost is stated per event written. The same insert runs
with the triggers and without:

| Event written | Change rows | WAL | Time |
| --- | --- | --- | --- |
| With its origin's sequence, or with no origin (the ordinary receive and append paths) | 0 | none measurable (-14 bytes, noise) | none measurable (-0.3 us, noise) |
| Held: from an origin, without its sequence | 1 | about 308 bytes | about 32 us |

An ordinary event is filtered out by the triggers' `WHEN` clause before the trigger function runs, so it writes
nothing. A held event writes one change row (its heap tuple and two index entries), which is what the answer later
folds instead of re-reading the event. Measured over 2,000-event inserts on a shared test server, so the WAL and time
are indicative; the change-row counts are exact and asserted.

##### What was not built, and why {#held-fold-not-built}

- **No bulk backfill of origin sequences for the held rows.** A consumer cannot learn an origin's commit sequence for
  an event it already holds: only a redelivery from the origin carries it, and a redelivery that brings one already
  adopts it into the stored row (which leaves the held set through the triggers). A separate backfill would have to
  ask the origin for every held event, which is what redelivery adoption already does for the events that matter.
  *Superseded by #2544:* redelivery is asked only for buckets a comparison found short, and a window the held events
  leave undecided is never short, so those events were never redelivered and their windows never decided. The
  consumer now asks for the positions alone; see [filling missing origin positions](#filling-missing-origin-positions).
- **No "held rows left" metric.** The held set drains as redeliveries adopt sequences, and the totals already count it
  per origin and type (`wh_unsequenced_digest_totals.event_count`), so a separate gauge would report a number that is
  one query away and would add a scan of its own to produce. *Superseded by #2544:* the position fill publishes that
  number per origin as `origin_positions_unfilled`, read from those same totals, so it adds no scan.

#### Filling missing origin positions {#filling-missing-origin-positions}

{verified: OriginPositionFillE2ETests.UnpositionedHistory_HoldsTheSealAndTheCut_UntilTheFillAsksTheOrigin_ThenTheAuditConfirmsAndTheCutProceedsAsync, OriginPositionFillE2ETests.AnEventTheOriginNoLongerHolds_IsAnsweredUnknown_AndNeverAskedAgainAsync, OriginPositionFillSqlTests.Ask_WalksOneOriginInBoundedBatches_AndRestartsTheLapOnlyAfterThePauseAsync, OriginPositionFillSqlTests.Ask_ServesTheOriginServedLeastRecently_AndLeavesOutUnknownAnswersAsync, OriginPositionFillSqlTests.Ask_OnALargeStore_ReadsOnlyItsBatchOfTheHeldIndexAsync, OriginPositionFillSqlTests.PositionsOf_AnswersStamped_Unstamped_Archived_AndUnknownAsync, OriginPositionFillSqlTests.Fill_FillsOnlyNullPositions_AndNeverOverwritesAsync, OriginPositionFillSqlTests.Fill_RefoldsTheSealedEpochAFilledEventFallsIn_AndTheHeldFoldLetsItGoAsync, OriginPositionFillSqlTests.Fill_RecordsUnknownAnswers_AndTheAskNeverReturnsThemAgainAsync, OriginPositionFillSqlTests.Fill_ThatChangesAStreamsOriginOrder_RewindsItsPerspectivesFromTheStartAsync, OriginPositionFillSqlTests.Fill_ThatReordersTheStream_ButNotAPerspectivesOwnEvents_LeavesThatPerspectiveAndItsSnapshotAsync, OriginPositionFillSqlTests.Fill_ThatKeepsTheStreamsOrder_ButReordersAPerspectivesOwnEvents_RewindsThatPerspectiveAsync, OriginPositionFillSqlTests.Fill_RewindsFromTheFirstChangedVersion_KeepingTheSnapshotsBelowItAsync, OriginPositionFillSqlTests.Fill_RewindsALaggingCursorFromTheFirstChangedVersion_KeepingItsEarlierSnapshotAsync, OriginPositionFillSqlTests.Fill_MergingWithAFlagAlreadySet_KeepsTheLowerTrigger_AndCountsOnlyNewlyFlaggedCursorsAsync, OriginPositionFillSqlTests.FillReaders_NameEachCursorsAssociatedTypes_AndNoneForAPerspectiveWithoutAssociationsAsync, OriginPositionFillSqlTests.Step_AsksEachOriginInBoundedBatches_CountsAndLogsEachAsync, ReceivedStreamOrderTests.FillChangesTheOrder_AFillThatMovesTheEventPastAnother_ChangesTheOrderAsync, ReceivedStreamOrderTests.FirstSlotTheFillChanges_OverEveryArrangement_FillAndTypeSubset_IsWhereThePerspectivesReplayFirstDiffersAsync}

An origin's outbox can publish an event before its commit-order stamper reaches it. The receiver then stores the event
with its origin but no origin position (`origin_commit_sequence` NULL). Such an event is in no audit window. When an
audit window holds some events the consumer has only in that form, the window can be neither confirmed nor called short
(the `Undecided` verdict above), and with every window capped, a large unpositioned history leaves the first window
undecided on every audit: the seal for that origin never advances, the type-level comparison mismatches on every pass,
and with [the cut gate](#a-cut-waits-for-the-seal) on, every stream holding a positioned event from that origin waits
for a seal that never comes.

Only the origin knows the position, so the consumer asks for it (#2544, migration 561):

```mermaid{caption="The consumer asks for the positions it lacks; the origin answers from its store; the fill writes only missing positions." tests=["OriginPositionFillE2ETests.UnpositionedHistory_HoldsTheSealAndTheCut_UntilTheFillAsksTheOrigin_ThenTheAuditConfirmsAndTheCutProceedsAsync"]}
sequenceDiagram
  participant C as Consumer (maintenance cycle)
  participant O as Origin (integrity delivery drain)
  C->>C: wh_origin_position_ask: next batch of one origin's held rows
  C->>O: RequestOriginPositions (event ids), on the origin's announced address
  O->>O: wh_origin_positions_of: store, else its archive (table or object store)
  O->>C: OriginPositionsAnswer (positions, not yet stamped, unknown)
  C->>C: wh_fill_origin_positions: fill NULL only, refold sealed epochs, rewind each reordered perspective
```

1. **The walk.** Each maintenance cycle (idle-gated, on the maintainer) takes up to `MaxBatchesPerCycle` batches of
   `BatchSize` held rows. A batch is one origin's next rows after its durable cursor in
   `idx_event_store_unsequenced_received`, the origin served least recently first, so one origin's long history never
   starves another. A walk that reaches the end pauses for `LapPause` before it starts over.
2. **The request.** Each batch goes to its origin as `RequestOriginPositions`, directed at the address the origin's
   checkpoint announced, like a manifest request. An origin this service does not audit is not asked; its rows wait for
   the next lap. Both messages are [integrity deliveries](#integrity-deliveries-are-queued): they run on the
   maintainer's drain.
3. **The answer.** The origin looks each id up in its own store (`wh_origin_positions_of`): its commit sequence; *not
   stamped yet* while its stamper has not reached the event; the commit sequence its archive kept when the store no
   longer holds the event, whether the archive is the archive table or [an object store](#events-archived-to-an-object-store-keep-their-position);
   or *unknown* (it never wrote the event, or no longer holds it with a sequence).
4. **The fill.** In one transaction the consumer locks the streams the fill touches, fills only positions that are still
   NULL (through the [redelivery reconcile's batch call](#redelivery-reconciles-run-as-a-batch), which refolds each
   sealed epoch that now holds a filled event once), records the unknown ids in `wh_origin_position_unknown` so they are
   not asked again until [`UnknownRecheckAfter`](#an-unknown-answer-is-asked-again) has passed, and rewinds each perspective whose own replay order the fill changed. A not-yet answer changes nothing: the event is
   asked again on the next lap. One Information line per batch on each side says what it did.

**Only events a comparison reads are asked about (#2862, #3045).** The fill asks an origin only about the received
events a count includes: the checkpoint's rule (`__INTEGRITY_COUNTED_V2__`, [the eligibility rule](#one-eligibility-rule)),
so not delivered at most once, not excluded from integrity, and not of an exempt type (the
[audit records](#audit-records-not-digested)). An ephemeral event is asked about: the digests leave it out, but the
checkpoint counts it, so held without its position it read short in every recount until something positioned it, and
once repair's attempts were spent nothing did (migration 1260; before it the fill asked by the digest rule). The
position of any other event decides nothing, so it is never asked about.

**A batch reads past what it does not ask about.** Each request carries up to `BatchSize` events. To fill it, a batch
reads up to `MaxRowsReadPerBatch` held rows (default 2,000) in the walk's order, skipping rows answered unknown within
`UnknownRecheckAfter` and rows no comparison reads; the walk's cursor passes them, so a run of such rows never spends a
request of the cycle's budget.

**What a cycle did.** Each cycle logs one line at Information: how many events it asked about in how many batches, how
many it passed because they were already answered unknown (asked again after the recheck interval), and how many it
passed because no comparison reads them. A cycle with nothing due logs "nothing to fill" at Debug, so repeated unknown
answers never read as an empty backlog. The answer's line likewise counts events newly answered unknown apart from those
answered unknown again.

{verified: OriginPositionFillSqlTests.Ask_AsksEveryEventTheCheckpointCounts_EphemeralOnesToo_AndPassesTheRestUnaskedAsync, UnsequencedCountedOutsideDigestsSqlTests.Count_CountsTheHeldEventsTheCheckpointCountsAndNoDigestFolds_OnlyAsync, UnsequencedCountedOutsideDigestsSqlTests.Count_ReadsNoMoreThanItsLimitAsync, OriginPositionFillSqlTests.Ask_ReadsPastRowsItDoesNotAsk_UpToItsReadBound_SoABatchIsNotSpentOnThemAsync, OriginPositionFillSqlTests.Ask_ABoundReachedBeforeAnyAskableRow_AdvancesPastWhatItReadAsync, OriginPositionFillSqlTests.DropIneligibleUnknowns_ForgetsTheAnswersForEventsNoDigestCounts_AndKeepsTheRestAsync, OriginPositionFillSqlTests.Step_SaysWhatItPassed_SoRepeatedUnknownAnswersReadApartFromNothingToFillAsync, OriginPositionFillSqlTests.AnswerReceptor_SaysHowManyWereAnsweredUnknownAgain_ApartFromTheNewOnesAsync}

What the fill keeps consistent:

- **The digests.** A filled event leaves the held set, so the [held fold](#the-held-fold-is-maintained-as-rows-change)
  drops it from the open window's held count through its triggers, and it joins its positioned window: an open epoch by
  its rows, a sealed epoch by the refold. Its stream digest, keyed by lane and not by position, does not change.
- **The order a perspective applied.** An unpositioned event replays among its origin's events by its id, and the
  position can put it elsewhere. The decision is made per perspective, never per stream (#2571, migration 590): a
  perspective replays only the event types it handles, and the id merge is not stable under taking a subset, so a fill
  can reorder a whole stream while one perspective's events keep their order, or keep the stream's order while one
  perspective's events change theirs. For each cursor of the stream (the collective sink's excepted), the origin's
  events of the types its perspective's association rows name (none when it has none: [it reads nothing](#a-rewind-starts-only-from-an-event-the-perspective-reads))
  are compared before and after the fill by the replay's own rule, in the
  [stream order rule](../fundamentals/event-store/origin-version-order#the-rule-version) in force
  (`ReceivedStreamOrder.FirstSlotTheFillChanges`). When they differ, the cursor is rewound from the first version whose
  slot changed: only that perspective's snapshots at that version or above (or with no version) are deleted, since
  the slots below it fold the same events either way, the cursor is flagged with that trigger and its replay frontier
  cleared, and the trigger is queued. A cursor already flagged from a lower version keeps its trigger. A perspective
  whose own order is unchanged is left alone, so the replay a fill causes is only what its order needs. The rewind never
  starts below [the reap floor](#a-rewind-never-reaches-below-the-reap-floor): a perspective whose changed events were
  all reaped is not rewound at all.
- **Never an overwrite.** A position already recorded is kept, whatever an answer says, and an answer fills only events
  this service holds from the answering origin.

**The fill also carries origin stream versions (#2994).** Within one origin's stream, two events that both carry an
origin stream version are ordered by it, and the commit sequence decides only when either lacks one
([origin version order](../fundamentals/event-store/origin-version-order)). Events received before versions traveled
hold a commit sequence and no version, so the same exchange gives them one (migration 1204):

- **The answer carries the version.** For an event the origin wrote and still holds, in its store or its database
  archive, `wh_origin_positions_of` also answers the stream version it appended the event at
  (`OriginPosition.StreamVersion`), and its answer says that it answers versions
  (`OriginPositionsAnswer.AnswersStreamVersions`). An answer to a position request therefore fills the version of the
  events it positions too.
- **Versions are asked for on a budget of their own.** Once
  [stream order rule 2 is in force](../fundamentals/event-store/origin-version-order#the-rule-version), each cycle also
  sends up to `StreamVersionBatchesPerCycle` requests (default 10) for received events that hold a commit sequence and
  no version (`wh_origin_version_ask`), one origin at a time in the order of that origin's commit sequence, from its
  position in `wh_origin_version_walk`. Each request names up to `BatchSize` events and reads up to
  `MaxRowsReadPerBatch` rows. A backlog of missing positions never starves these requests, and they never spend its
  budget. While rule 1 is in force nothing is asked.
- **The version is written only where the event holds none** (`wh_fill_origin_stream_versions`): never an overwrite,
  only on an event held from the answering origin, and nothing while rule 1 is in force.
- **This fill declares no rewind.** The scheduled
  [received-stream re-sequence](../operations/infrastructure/resequencing-received-streams#on-a-schedule) finds each
  stream whose stored order differs from its version order, stores it and rewinds its perspectives, a capped number per
  pass.
- **Either service can be upgraded first.** An origin of an earlier release answers positions and no versions, and
  its answer does not say it answers them. The asker then sets that origin's walk back to the first named event still
  held with a commit sequence and no version, and holds the walk until now plus `LapPause`
  (`wh_origin_version_ask_again`, kept in `wh_origin_version_walk.next_ask_at`). The same history is asked again at the
  lap pause until the origin is upgraded; until then it is ordered by commit sequence
  ([either service can be upgraded first](../fundamentals/event-store/origin-version-order#either-service-can-be-upgraded-first)).
- **An event an origin of this release answers without a version is not asked about again.** The origin no longer
  holds it (it keeps the event only as a position), and the walk moves on. Setting an origin's `after_sequence` back to
  0 in `wh_origin_version_walk` asks its history again.

Three lines at Information say what happened. Each request: `Asked origin '{name}' ({id}) for the stream versions of
{n} received event(s) stored without one (#2994)`. Each answer that filled any: `Gave {n} received event(s) the origin
stream version '{name}' ({id}) answered (#2994). The received-stream re-sequence stores each stream whose order they
change and rewinds its perspectives`. Each answer from an origin of an earlier release that set a walk back:
`'{name}' ({id}) runs a release that answers no origin stream versions (#2994): its received history is asked for them
again from {time}, and is ordered by commit sequence until it answers`.

{verified: OriginPositionFillSqlTests.Answer_CarriesTheVersionTheOriginAppendedTheEventAt_ForAnEventItWroteAndHoldsAsync, OriginPositionFillSqlTests.Ask_NamesTheReceivedEventsThatHoldASequenceAndNoVersion_InTheOriginsOrder_AndAdvancesPastWhatItReadAsync, OriginPositionFillSqlTests.Ask_WhileRuleOneIsInForce_AsksNothingAsync, OriginPositionFillSqlTests.Fill_WritesTheAnsweredVersion_OnlyWhereTheEventIsHeldFromThatOriginAndHoldsNoneAsync, OriginPositionFillSqlTests.Fill_DeclaresNoRewind_TheResequenceDoesAsync, OriginPositionFillSqlTests.Step_AsksForStreamVersions_WithinItsOwnBudget_AndTheAnswerFillsThemAsync, OriginPositionFillSqlTests.AnAnswerFromAnOriginOfAnEarlierRelease_SetsTheWalkBack_AndWaits_SoItsHistoryIsAskedAgainAsync, OriginPositionFillOptionsTests.OriginPositionFill_IsOnByDefault_WithTheDocumentedBoundsAsync, OriginPositionFillOptionsTests.OriginPositionFill_BindsFromItsSectionAsync}

| Setting (`Whizbang:StreamIntegrity:OriginPositionFill:`) | Default | Meaning |
| --- | --- | --- |
| `Enabled` | `true` | Ask and fill. On by default; the walk costs nothing when nothing is held |
| `BatchSize` | `500` | Held rows one request names |
| `MaxBatchesPerCycle` | `10` | Requests one maintenance cycle sends |
| `LapPause` | `00:30:00` | The wait before a finished walk starts over, and before an origin of an earlier release is asked for its stream versions again |
| `UnknownRecheckAfter` | `1.00:00:00` | How long an unknown answer stands before the event is asked once more; asking again restarts the wait ([why](#an-unknown-answer-is-asked-again)) |
| `UnknownAnswersBeforeResolution` | `3` | Unknown answers after which an event is resolved: excluded by rule, or escalated to an operator once ([why](#an-event-the-origin-never-stored-is-resolved)). At least 1, checked at host start |
| `UnknownRecheckBackoffFactor` | `2` | From the resolution bound on, the wait between asks grows by this factor with each unknown answer ([why](#an-event-the-origin-keeps-answering-unknown-backs-off)). Greater than 1 and finite, checked at host start |
| `MaxRowsReadPerBatch` | `2000` | The most held rows one request's batch reads to fill its `BatchSize`, passing rows it does not ask about. At least 1, checked at host start; never fewer than `BatchSize` |
| `StreamVersionBatchesPerCycle` | `10` | Requests one maintenance cycle sends for the origin stream versions of received events stored without one, beside `MaxBatchesPerCycle` and never out of it. Zero or less asks for none ([history is given its versions](../fundamentals/event-store/origin-version-order#history-is-given-its-versions)) |

| Instrument | Kind | Meaning |
| --- | --- | --- |
| `whizbang.stream_integrity.origin_positions_unfilled` | Gauge, per `origin_service_id` | Digest-eligible events still held without a position, from the maintained totals, plus the events a cut carried without one ([migration 801](#a-cut-waits-for-a-received-events-position)); falls as fills land |
| `whizbang.stream_integrity.origin_positions_requested` | Counter, per `origin` | Events named in requests |
| `whizbang.stream_integrity.origin_positions_filled` | Counter, per `origin` | Positions filled |
| `whizbang.stream_integrity.origin_stream_versions_requested` | Counter, per `origin` | Received events named in requests for their origin stream version (#2994) |
| `whizbang.stream_integrity.origin_stream_versions_filled` | Counter, per `origin` | Received events given the origin stream version an origin's answer carried (#2994) |
| `whizbang.stream_integrity.origin_positions_not_filled` | Counter, per `origin` and `answer` | `not_yet_stamped` (asked again next lap) or `unknown` (asked again after `UnknownRecheckAfter`, [backing off](#an-event-the-origin-keeps-answering-unknown-backs-off) from the resolution bound on) |
| `whizbang.stream_integrity.origin_positions_escalated` | Counter, per `origin` | Events escalated to an operator, each once ([#3015](#an-event-the-origin-keeps-answering-unknown-backs-off)) |
| `whizbang.stream_integrity.origin_positions_awaiting_operator` | Gauge, per `origin_service_id` | Escalated events still held without a position and not placed |
| `whizbang.stream_integrity.duplicate_requests_dropped` | Counter, per `kind` | Asks dropped before they were sent, as repeats of one the same cycle sent ([one request per cycle](#one-request-per-cycle)) |
| `whizbang.stream_integrity.origin_position_rewinds` | Counter | Perspective cursors newly flagged to rewind because a fill changed their own replay order; a cursor already flagged is not counted again |
| `whizbang.stream_integrity.origin_position_rewinds_skipped` | Counter | Rewinds a fill asked for and skipped, because nothing at or after the changed version that the perspective reads still has a body ([the reap floor](#a-rewind-never-reaches-below-the-reap-floor)) |

Why each choice:

- **Positions, not redelivery.** A redelivery ships whole events and is asked only for a bucket a comparison found
  short. A window the held events leave undecided is never short, so it was never asked for, and shipping event bodies
  to learn one number each would cost far more on both sides. The request names ids and the answer carries numbers.
- **The existing exchange.** The request and answer travel as every directed integrity message does (the announced
  address, the integrity time to live, the maintainer's delivery drain), so no new route or transport is involved.
- **Bounded per cycle, and paused per lap.** The walk reads only its batch of the held index (measured: 103
  event-store rows read for a batch of 100 over 20,000 held rows). The maintenance cycle that runs it is idle-gated, so a
  bulk import defers it, and an origin that has not stamped yet is asked once per lap, not once per cycle.
- **Unknown stops the asking.** An event the origin cannot place stays unpositioned. Asking for it every lap would cost
  a request forever and fill nothing. Its window may stay undecided; the
  [full-history compare](#full-history-compare) still decides the stream, and with [the cut gate](#a-cut-waits-for-the-seal)
  an unpositioned event never holds a cut.
- **Independent of the repair mode.** Filling a position records what the origin already says about an event this
  service holds; it changes no event's content and redelivers nothing, so it runs under `ReportOnly` too.
- **On by default.** The stuck seal it clears holds archiving and truncation for every stream it touches, and a service
  that configures nothing should not have to discover that.

To watch a fill on a receiver, the per-origin count still waiting and the events the origin could not place:

```sql{title="Origin positions still to fill" description="Per origin, the events held without a position, and those the origin answered unknown" category="Operations" difficulty="INTERMEDIATE" tags=["Stream Integrity", "Sql", "Diagnostics"]}
SELECT origin_service_id, unfilled FROM wh_origin_positions_unfilled();
SELECT origin_service_id, count(*) AS unknown_to_origin FROM wh_origin_position_unknown GROUP BY 1;
```

##### Catching up a large backlog {#catching-up-a-large-backlog}

{verified: OriginPositionFillSqlTests.Step_AnOriginsBacklogAtTheCatchUpMark_TakesTheCatchUpBudget_AndNeverLessThanTheBaseAsync, OriginPositionFillSqlTests.Step_ACatchingUpCycle_SendsWhatDrainsTheBacklogWithinTheTarget_BetweenTheBaseAndTheCapAsync, OriginPositionFillSqlTests.Step_RunInTheMaintenanceCycle_SizesItsBudgetAtThatCyclesIntervalAsync, OriginPositionFillOptionsTests.OriginPositionFill_IsOnByDefault_WithTheDocumentedBoundsAsync, OriginPositionFillOptionsTests.OriginPositionFill_BindsFromItsSectionAsync, OriginPositionFillOptionsTests.OriginPositionFill_BoundsBelowTheirFloor_FailNamingTheKeyAsync}

The fill shares one budget per maintenance cycle across every origin this service audits: `MaxBatchesPerCycle` requests
(default 10) of `BatchSize` events (default 500), served to the origin asked least recently. That is enough when an
origin publishes nearly every event with its position. It is not enough for a service that consumes a large share of a
busy origin's events while that origin publishes many of them before its commit-order stamper reaches them, for example
under a bulk load whose stamp lags the bounded hold (`Whizbang:Core:SequenceHoldTime`, default 1 second). The origin
then gets one request per cycle, and the backlog grows faster than the cycles drain it
([#2817](https://github.com/whizbang-lib/whizbang/issues/2817)). The root cause, publishing before the stamp, is fixed
for new events by the [origin stream version](../fundamentals/event-store/version-ordering#the-precedence) every event
now carries; the fill still has to place the history.

So a cycle reads the per-origin backlog it already reads for the `whizbang.stream_integrity.origin_positions_unfilled`
gauge. Once one origin still holds at least `CatchUpBacklog` received events without a position (default 10,000, that is
twenty batches), the cycle catches up: it sends the requests that would ask about the whole backlog, every audited
origin's, within `CatchUpTarget` (default 2 hours) at the maintenance interval, never fewer than `MaxBatchesPerCycle` and
never more than `CatchUpMaxBatchesPerCycle` (default 400, #2862; it was 40). A backlog of 1.9 million events at the
10-minute default interval is about 320 requests a cycle, so it drains in a few hours rather than days. The cycle logs
one Information line naming the origin with the largest backlog (`Origin position fill catching up: this cycle sends up
to {Budget} request(s), ...`). Below the mark, the base budget applies.

What does not change, and why it is safe:

- **Each request is still `BatchSize` events**, so each answer's fill locks no more streams and rewinds no more
  perspective cursors than a normal one. A larger batch would have done the opposite: one answer filling thousands of
  positions in one transaction.
- **The origin answers in milliseconds.** It answers a request of 500 events with primary-key probes (measured: about
  4 ms for 500, 33 ms for 5,000). Requests and answers are handled on the maintainer's
  [integrity delivery drain](#the-integrity-delivery-drain), which the housekeeping idle gate defers under load and
  bounds per pass.
- **The step still runs only in the maintenance cycle**, which is idle-gated and deferred under a bulk import; requests
  and answers travel at background priority.
- **Origins are still served least recently first**, so a backlogged origin never starves the others: once the small
  ones end their lap, the rest of the budget goes to the origins with a backlog.

| Key (`Whizbang:StreamIntegrity:OriginPositionFill:`) | Default | Meaning |
|---|---|---|
| `CatchUpBacklog` | `10000` | One origin's unfilled events at which a cycle catches up. At least 1, checked at host start. |
| `CatchUpMaxBatchesPerCycle` | `400` (was `40`) | The most requests one catching-up cycle sends; never fewer than `MaxBatchesPerCycle`. At least 1, checked at host start. Set it to `MaxBatchesPerCycle` to turn catching up off. |
| `CatchUpTarget` | `02:00:00` | The time a catching-up backlog is sized to drain in, at the maintenance interval. Must be positive, checked at host start. |

Watch `origin_positions_unfilled` fall and `origin_positions_requested` rise while a cycle logs that it is catching up.

**The catch-up waits for the rewinds it causes** (#3008). An answer that fills positions and so reorders a stream flags a
rewind, a full replay, for every perspective cursor on that stream, and those rewinds land on the perspective drain,
which is not throttled against the fill. At the catch-up pace a large unpositioned history flagged tens of thousands of
full replays in a few hours, and the drain fell behind. So a catching-up cycle first counts the cursors waiting for a
rewind, up to `CatchUpMaxPendingRewinds` (default 1,000), in one bounded read of the flagged cursors' index; at the
ceiling it sends the base budget (`MaxBatchesPerCycle`) instead and logs one Information line saying so, and it catches
up again once the drain has worked the rewinds down. A cycle that is not catching up reads nothing more. The catch-up is
safe at its default pace; lowering `CatchUpMaxBatchesPerCycle` is no longer the way to recover.
{verified: OriginPositionFillSqlTests.Step_ACatchingUpCycle_KeepsToTheBaseBudget_WhileTheRewindsItCausedWaitAsync}

| Key (`Whizbang:StreamIntegrity:OriginPositionFill:`) | Default | Meaning |
|---|---|---|
| `CatchUpMaxPendingRewinds` | `1000` | The perspective rewinds that may wait before a catching-up cycle keeps to the base budget. At least 1, checked at host start. |

##### Events archived to an object store keep their position {#events-archived-to-an-object-store-keep-their-position}

{verified: ArchivedEventPositionsTests.PositionsOf_AnEventArchivedThroughTheManifest_AnswersItsPositionAndBucketAsync, ArchivedEventPositionsTests.PositionsOf_APrefixArchivedThroughTheManifest_AnswersTheArchivedAndTheHotEventsAsync, ArchivedEventPositionsTests.Restore_AndDelete_ForgetTheArchivedPositions_WithTheirManifestRowsAsync, ArchivedEventPositionsTests.Index_ObjectsArchivedBeforeTheIndex_AreIndexedFromTheObjects_OnceAsync, ArchivedEventPositionsTests.Index_KeepsOnlyEventsWrittenHereWithAPosition_AndMarksTheObjectIndexedAnywayAsync, ArchivedEventPositionsTests.Index_AnObjectRemovedBeforeItIsRecorded_RecordsNothingAsync, ArchivedEventPositionsTests.Index_ReadsOnlyObjectsOfTheConfiguredLocation_AndNothingWhereThisDatabaseNeverWroteAsync, ArchivedEventPositionsTests.Step_IndexesThroughTheRegisteredCoordinator_AndDoesNothingWithTheTableStoreAsync, ArchivedEventPositionsTests.Step_OneCycle_ReadsBatchAfterBatchUntilCaughtUp_AndTheOriginPlacesEveryEventAsync, ArchivedEventPositionsTests.Step_ACycleThatSpentItsBudget_Stops_AndTheNextCycleContinuesFromTheCursorAsync, ArchivedEventPositionsTests.Step_AllUnreadable_EndsTheCycleAfterOnePass_CountingEachOnceAsync, ArchivedEventPositionsTests.Index_AnUnreadableObject_IsCounted_NotMarkedIndexed_DoesNotHoldBackTheRest_AndIsReadAgainNextLapAsync, ArchivedPositionIndexOptionsTests.ArchivedPositionIndex_SpendsAtMostTenSecondsPerCycle_ByDefaultAsync}

An origin whose archive writes to an [object store](/v1.0.0/fundamentals/events/archive-store#object-stores-and-the-coordinator)
moves archived events out of the database: the objects hold them, and the archive manifest lists the objects by stream
and version range. The origin's answer used to look an event up in its store and its archive table only, so it answered
*unknown* for every event it had archived that way, and the consumer recorded the answer and stopped asking: those
events stayed received without a position, and the windows holding them stayed undecided (#2701).

The archive now keeps each archived event's position (migration 800):

- **On write.** In the transaction that lists a stream's new objects, the coordinator records, for each event written
  here that has a commit sequence, its position, tenant, type and stream against the object that holds it
  (`wh_archived_event_positions`). The answer reads it when neither the store nor the archive table holds the event.
- **On restore, delete and purge.** Each removes the manifest rows of the objects, and the positions go with them (a
  cascading foreign key): a restored event is answered from the store again, and an event whose archive was deleted is
  unknown.
- **Objects listed before.** An object an earlier release wrote, or one an instance of the previous release writes during
  a rolling deploy, has no positions recorded. The `archived-position-index` maintenance step reads such objects back
  through the configured object store, `ArchivedPositionIndex:BatchSize` (20 by default) per read, and keeps reading
  within a cycle until nothing is left, it has read every remaining object once, or
  `ArchivedPositionIndex:MaxCycleDuration` (10 seconds by default) is spent; the next cycle continues where it stopped
  (#2708). Each object is checked like any read: the positions of the events written here are recorded, and the object
  is marked indexed so it is read once. An object it cannot read (storage lost or altered it) is logged, counted on
  `whizbang.archive.position_index.unreadable` (meter `Whizbang.Archive.AzureBlob`), never marked indexed, and read
  again on the next pass, so it never holds back the objects after it. The step reads the objects a read can reach:
  those homed in a configured location, and those a configured location holds a copy of
  ([archive replicas](../fundamentals/events/archive-store), #2893), so an object kept only as a copy is read back
  too. Each location is read through its own ordered index range, and the check for objects still waiting reads one
  entry per configured location from a partial index (migration 993), so both stay cheap whatever the archive's size.
  It does nothing when the archive is the table store, which keeps its events in the database already.

**While the read-back runs, "unknown" waits (#2863).** Until the maintenance step has read back every object a read can
reach (homed in a configured location or held there as a copy, #2893) that was written before the archive kept
positions, the origin cannot tell an event it archived into
such an object from one it never wrote. While any such object is left, it answers an event it finds nowhere as *not
placed yet* (the asker asks again on its next lap) instead of *unknown*, which the asker would record, count toward
[resolving the event](#an-event-the-origin-never-stored-is-resolved) and ask again only after `UnknownRecheckAfter`. Once
the read-back is done, an event held nowhere is unknown as before.

{verified: ArchivedEventPositionsTests.PositionsOf_WhileObjectsAwaitTheirPositions_AnEventNotFoundIsNotPlacedYet_NotUnknownAsync, ArchivedEventPositionsTests.PositionsOf_WhileObjectsAwaitTheirPositions_ALegacyChildIdIsStillPlaced_AndOnlyAnEventFoundNowhereWaitsAsync, ObjectArchiveReplicaTests.PositionsOf_AnObjectHomedInAReplica_AwaitingItsReadBack_IsNotPlacedYet_NotUnknownAsync, ObjectArchiveReplicaTests.PositionReadBack_AnObjectHeldOnlyAsACopyInTheConfiguredLocation_IsAwaited_AndReadBackAsync}

| Cost | |
| --- | --- |
| Per archived event | One narrow row (ids, position, tenant, type), a small fraction of the body the archive removed |
| Per asked event | One primary-key probe more in the answer |
| Backfill | Reads only objects not indexed yet, through a partial index that is empty once it caught up; bounded per cycle by `MaxCycleDuration` |

##### Events archived to an object store without a position are placed {#events-archived-to-an-object-store-without-a-position-are-placed}

{verified: ObjectArchivedCarriedEventsTests.Index_AReceivedEventArchivedToAnObjectWithoutItsPosition_IsPlacedInItsClosedWindowOnceTheOriginAnswersAsync, ObjectArchivedCarriedEventsTests.Index_AnObjectWhosePositionsAreKeptAlready_IsReadOnceMoreForItsCarriedEvents_AndNeverAgainAsync, ObjectArchivedCarriedEventsTests.Index_RecordsByTheBucketRule_NotABucketThatCarriedNothing_NorASupersedingOrIneligibleEvent_NorOneHeldAgainAsync, ObjectArchivedCarriedEventsTests.Index_AStreamSpreadOverObjects_IsDecidedOnlyOnceEveryObjectIsRead_EvenPastAnUnreadableOneAsync, ObjectArchivedCarriedEventsTests.Index_AnObjectRemovedBeforeItsCarriedEventsAreRecorded_RecordsNothingAsync, ObjectArchivedCarriedEventsTests.Archive_WrittenNow_IsNeverReadBackForItsCarriedEvents_TheCutRecordedThemAsync, ObjectArchivedCarriedEventsTests.Mark_LeavesToReadOnlyObjectsOfAStreamAReceivedBucketCarriedFor_OnceAsync, ObjectArchivedCarriedEventsTests.Step_ReportsTheObjectsLeftToRead_AndNothingBeforeItMeasuredAsync}

A consumer whose archive writes to an object store moves received events into objects too. One its cuts removed
without its origin position, before cuts recorded what they carry (migration 801), counts only in the open window: its
part sits in the removed row at epoch -1, and every closed window it belongs to reads short by it. Migration 801's
one-time backfill read only the database archive, so these events were never recorded for the
[position fill](#a-cut-waits-for-a-received-events-position) to place, and repair could not heal the gap either: every
repair re-sent them, and the archived stream refused them
([#2727](https://github.com/whizbang-lib/whizbang/issues/2727)).

The same maintenance step that [reads objects back for their positions](#events-archived-to-an-object-store-keep-their-position)
now records them (migration 908):

- **What it reads.** Each manifest row says whether its object still owes its positions (`positions_indexed`) or its
  carried events (`carried_indexed`), and the step walks both, so an object owing both is read once. An object listed
  before 908 owes its carried events, unless no received bucket of its stream ever carried an event (marked once by the
  migration). An object listed from 908 on owes nothing: its cut recorded what it carried before the events were moved.
- **What it records.** From each object, the received events with no origin position that the digest counts and that do
  not supersede (a superseding event's digest counts its key's slot, which the object cannot name). They wait until
  every object of the stream is read; the stream is then decided by 801's rule: each bucket's events are recorded only
  when the bucket carried at least as many events as it would record (with those already recorded), and never one the
  store holds again.
- **What follows.** The recorded events are asked for and placed exactly as those a cut records itself: the position
  fill asks the origin, and each event's part moves from epoch -1 into its position's epoch, so the closed windows
  answer in full and the seal can advance.

An object the step cannot read holds its stream's decision until it can; `whizbang.archive.position_index.remaining`
(meter `Whizbang.Archive.AzureBlob`) reports the objects still to read after each cycle.

| Choice | Reason | Verified |
|---|---|---|
| Decide a stream once all its objects are read, not object by object. | A stream archived in parts on both sides of migration 460 holds events no cut carried; deciding a part against the bucket's whole carried count could record one of them and take from epoch -1 a part that was never there, corrupting the open window. Deciding the stream whole is 801's rule exactly. | {verified: ObjectArchivedCarriedEventsTests.Index_AStreamSpreadOverObjects_IsDecidedOnlyOnceEveryObjectIsRead_EvenPastAnUnreadableOneAsync} |
| One walk for both flags. | An object-store read can be slow and billed; an object that owes both its positions and its carried events is read once. | {verified: ObjectArchivedCarriedEventsTests.Index_AnObjectWhosePositionsAreKeptAlready_IsReadOnceMoreForItsCarriedEvents_AndNeverAgainAsync} |
| New objects start read. | Since 801 a cut records what it carries before the archive moves the events, so reading a new object back would find nothing to record. | {verified: ObjectArchivedCarriedEventsTests.Archive_WrittenNow_IsNeverReadBackForItsCarriedEvents_TheCutRecordedThemAsync} |

| Cost | |
| --- | --- |
| Per object read back | One call more when it owes its carried events; no extra object read |
| Staged events | One narrow row each, only until the stream's last object is read, removed with their object's manifest row |
| Upgrade | One pass over `wh_archive_manifest` and the received buckets of `wh_stream_digests`, marking the objects that owe nothing |
| Remaining gauge | One count per cycle over the walk's partial index, which is empty once caught up |

##### An unknown answer is asked again {#an-unknown-answer-is-asked-again}

{verified: OriginPositionFillSqlTests.Ask_AnUnknownAnswerOlderThanTheRecheck_IsAskedOnceMore_AndWaitsTheIntervalAgainAsync, OriginPositionFillSqlTests.Ask_WithoutARecheck_NeverAsksAnUnknownAnswerAgainAsync, OriginPositionFillOptionsTests.OriginPositionFill_IsOnByDefault_WithTheDocumentedBoundsAsync}

An *unknown* answer is not always final: an origin can come to place an event it could not, as one does once its
maintenance step indexed [an object it archived before](#events-archived-to-an-object-store-keep-their-position). So an
unknown answer stands for `UnknownRecheckAfter` (one day by default), after which the walk asks for the event once more
and restarts the wait. A still-unknown event is therefore asked once per interval, never on every lap, and a consumer
that recorded unknown answers before an origin could place them fills them within a day of the origin catching up. From
the [resolution bound](#an-event-the-origin-never-stored-is-resolved) on, the interval
[grows with each answer](#an-event-the-origin-keeps-answering-unknown-backs-off).

**Design choice: re-ask on an interval, rather than clear the recorded answers on upgrade.** Clearing them once would
re-ask every event at the moment of the upgrade, before the origin's maintenance step has indexed its older objects, and
the origin would answer *unknown* again for all of them; the consumer would then never ask again. An interval re-asks
after the origin has had time to catch up, and keeps doing so for any later reason an origin learns a position. An
instance of the previous release calls the ask without an interval and keeps the old rule (never asked again).

##### An event the origin never stored is resolved {#an-event-the-origin-never-stored-is-resolved}

{verified: OriginPositionFillSqlTests.AnEventAnsweredUnknownPastTheBound_WhoseStreamHoldsTheOriginsCopy_IsExcludedByRuleAsync, OriginPositionFillSqlTests.AnEventAnsweredUnknownPastTheBound_WithNoOriginCopyInItsStream_WaitsForAnOperatorAsync, OriginPositionFillSqlTests.OnlyTheEventsThisAnswerNamed_AreCountedAndResolvedAsync, OriginPositionFillSqlTests.AnAnswerAfterTheBound_ExcludesThePhantomAndRecordsNoUnknownAgain_AndAPhantomWithNoCopyIsReportedAsync, OriginPositionFillSqlTests.AnAnswerOnAHostWithNoOptionsOrName_ResolvesByTheDefaultBound_AndOneWithItsName_PassesItAsync}

An origin answers *unknown* for an event when it holds no event with that id at all, in its store or its archive. The
answer is asked again once per [`UnknownRecheckAfter`](#an-unknown-answer-is-asked-again), because an origin can come to
place an event later. But an event the origin never stored stays unknown for good, and its windows stay undecided on
every audit. When the stream also holds the origin's own copy of the event, positioned, under another id, the unknown
one is a phantom beside it ([#2818](https://github.com/whizbang-lib/whizbang/issues/2818)).

Each repeated unknown answer is now counted (migration 910; an answer recorded before it counts as one). At
`OriginPositionFill:UnknownAnswersBeforeResolution` answers (default 3, at least 1) the event is resolved:

- **Excluded by rule** when its stream holds the origin's copy of it: a positioned event of the same origin and type,
  other than it, with the same body (JSON equality). The event is excluded from integrity through the same mark an
  operator makes ([integrity exclusions](integrity-exclusions#the-past-everything-unresolved-before-a-time)), with `marked_by` `integrity (by rule)` and a reason
  naming the count, and logged at Information (`Excluded {Count} event(s) from integrity by rule: ...`).
- **Reported for an operator** otherwise: a Warning names the origin and the selection to use
  (`OriginServiceId = {id}, Unresolved = UnknownAnswers`), and the event is left as it is. It is reported once, and
  asked again only on a [backoff](#an-event-the-origin-keeps-answering-unknown-backs-off) (#3015).

```mermaid{caption="An event the origin keeps answering unknown is counted; at the bound it is excluded by rule when its stream holds the origin's copy, and reported for an operator otherwise." tests=["OriginPositionFillSqlTests.AnEventAnsweredUnknownPastTheBound_WhoseStreamHoldsTheOriginsCopy_IsExcludedByRuleAsync", "OriginPositionFillSqlTests.AnEventAnsweredUnknownPastTheBound_WithNoOriginCopyInItsStream_WaitsForAnOperatorAsync"]}
flowchart TD
  A[Origin answers unknown] --> B[count one more answer]
  B --> C{answers at least<br/>UnknownAnswersBeforeResolution?}
  C -- no --> D[asked again after UnknownRecheckAfter]
  C -- yes, after this --> H[asked again on a backoff]
  C -- yes --> E{stream holds a positioned event<br/>of the same origin and type<br/>with the same body?}
  E -- yes --> F[excluded by rule<br/>marked_by: integrity by rule]
  E -- no --> G[Warning naming the origin<br/>and the selection, once; left for an operator]
```

The eligibility rule does not change: [version 2](#one-eligibility-rule) already leaves an excluded event out. Only
which events are marked does.

##### An event the origin keeps answering unknown backs off {#an-event-the-origin-keeps-answering-unknown-backs-off}

{verified: OriginPositionUnknownBackoffTests.AnEventTheOriginKeepsAnsweringUnknown_IsAskedOnABackoff_AndEscalatedOnce_FromWhatTheStoreKeepsAsync, OriginPositionFillSqlTests.Ask_PastTheBound_WaitsTheRecheckTimesTheFactorToThePowerOfTheAnswersPastIt_AndWithoutTheBoundAsBeforeAsync, OriginPositionFillSqlTests.Backoff_IsOneBelowTheBound_TheFactorToThePowerPastIt_AndCappedAsync, OriginPositionFillSqlTests.Resolve_EscalatesAnEventLeftForAnOperatorOnce_AndAgainOnlyOnceItsRowIsGoneAsync, OriginPositionFillSqlTests.AnswerReceptor_EscalatesAnEventOnce_WithOneWarningAndOneCount_HoweverOftenItIsAnsweredAsync}

An event [left for an operator](#an-event-the-origin-never-stored-is-resolved) used to be asked of its origin again every
`UnknownRecheckAfter`, without end, and every answer reported it to the operator again
([#3015](https://github.com/whizbang-lib/whizbang/issues/3015)). Since migration 1210, from the resolution bound on:

- **The asks back off exponentially.** An event answered unknown *n* times, *n* at or past
  `UnknownAnswersBeforeResolution`, waits `UnknownRecheckAfter` × `UnknownRecheckBackoffFactor`^(*n* − bound + 1) since it
  was last asked. At the defaults (a day, a bound of 3, a factor of 2) an event first asked on day 1 is asked on days 1,
  2 and 3, then 5, 9, 17, 33: about log2 of the days that pass, never one a day.
- **It is escalated once.** The answer that first leaves the event for an operator escalates it: one Warning
  ([the message](../operations/diagnostics/error-reference#unknown-answers-await-an-operator)), one count on
  `whizbang.stream_integrity.origin_positions_escalated`, and the event joins the
  `whizbang.stream_integrity.origin_positions_awaiting_operator` gauge. Later answers on the backoff report nothing new.
- **It is kept in the store.** The answer count and the escalation (`escalated_at`) are columns of the event's
  `wh_origin_position_unknown` row, so a restart or another instance continues where the last left off, and an audit pass
  touches neither.
- **New information clears it.** A position the origin answers fills the event, and the held set's trigger deletes its
  row; an exclusion, by rule or by an operator, deletes the row too; a [verified placement](#an-event-purged-before-its-position-was-kept-is-placed-by-verification)
  settles the event, which is never asked again and leaves the gauge. An event that comes back after its row went (an
  exclusion reversed) is resolved from scratch, and escalated afresh if it reaches the bound again.

```mermaid{caption="Past the bound, each unknown answer doubles the wait before the next ask; the answer that reaches the bound escalates the event once." tests=["OriginPositionUnknownBackoffTests.AnEventTheOriginKeepsAnsweringUnknown_IsAskedOnABackoff_AndEscalatedOnce_FromWhatTheStoreKeepsAsync", "OriginPositionFillSqlTests.Resolve_EscalatesAnEventLeftForAnOperatorOnce_AndAgainOnlyOnceItsRowIsGoneAsync"]}
flowchart LR
  A[asked] --> B[answered unknown<br/>n times]
  B --> C{n at or past<br/>the bound?}
  C -- no --> D[wait UnknownRecheckAfter]
  C -- yes --> E{escalated_at set?}
  E -- no --> F[escalate once:<br/>Warning, counter, gauge]
  E -- yes --> G[nothing new reported]
  F --> H[wait UnknownRecheckAfter x factor^n-bound+1]
  G --> H
  D --> A
  H --> A
```

| Setting (`Whizbang:StreamIntegrity:OriginPositionFill:`) | Default | Meaning |
| --- | --- | --- |
| `UnknownRecheckBackoffFactor` | `2` | How much the wait between asks grows with each unknown answer from the bound on. Must be a finite number greater than 1 (checked at host start): a factor of 1 would ask every interval without end |

| Instrument | Kind | Meaning |
| --- | --- | --- |
| `whizbang.stream_integrity.origin_positions_escalated` | Counter, per `origin` | Events escalated to an operator; each event once |
| `whizbang.stream_integrity.origin_positions_awaiting_operator` | Gauge, per `origin_service_id` | Escalated events still held without a position and not placed, read each maintenance cycle |

**Design choice: an exponential backoff, rather than a hard limit.** A limit would stop asking for good, so an origin
that comes to know the event later (a newer build that places it, an archive it finished indexing, history an operator
restored) would never be asked again, and the event would wait for an operator although the engine could now settle it.
A doubling wait still asks such an origin, at a cost that grows with the logarithm of the time that passes: over a
year, about nine asks of an event, against 365 before. The escalation, not the asking, is what is bounded to once.

**Mixed fleets.** The backoff lives in the asking service's call: an instance of the previous release calls the ask
without the bound and keeps asking once per `UnknownRecheckAfter`, and reads only the columns of the resolution it knew,
so it keeps reporting as before. The origin's side and the messages are unchanged, so an origin on either release
answers either consumer.

**Existing state.** Migration 1210 counts a row answered more than three times (the default bound) as three, once (a
`wh_settings` marker keeps a re-run from doing it again). Such an event is asked within two days, escalated once by that
answer, and backs off from there, rather than jumping to a wait of years and never being escalated under the new rule.
A deployment with a higher bound counts those rows up to it again before they resolve.

##### A walk with nothing to ask parks {#a-walk-with-nothing-to-ask-parks}

{verified: OriginPositionFillSqlTests.Ask_ALapThatAsksNothing_ParksTheWalk_WhichWritesNothingUntilANewlyHeldEventWakesItAsync, OriginPositionFillSqlTests.Ask_AParkedWalk_WakesWhenThePassedEventsBackoffComesDueAsync, OriginPositionFillSqlTests.Ask_AnOriginWithNothingLeftHeld_ParksItsWalk_AndALaterHeldEventWakesItAsync}

Each origin's walk used to start a new lap after every `LapPause`, even when its last lap asked the origin nothing:
the origin had nothing left held without a position, or every row the lap read was excluded, placed by verification, or
waiting on its [backoff](#an-event-the-origin-keeps-answering-unknown-backs-off). The same rows were read and the walk's
row written on every lap without end ([#3029](https://github.com/whizbang-lib/whizbang/issues/3029)).

Since migration 1211, a lap that ends having asked nothing **parks** the walk. It records the origin's held set as it is
then (the XOR of the digest lanes of its counted events held without a position, and their count, from the maintained
totals and the unplaced carried events) and a wake time: the earliest backoff of an event the lap passed, never sooner
than `LapPause`, or none when nothing waits on one. A parked walk is neither read nor written until either:

- **its origin's held set changes**: an event joins it (newly held without a position, so it is asked at the next ask,
  within one cycle) or leaves it (filled, placed, excluded); or
- **its wake time comes**: the backed-off event is asked.

Parking is one write, by the lap that parks. Waking reads the walk's origin's totals, one row per type and tenant, per
ask. The signature of the ask is unchanged, so an instance of the previous release parks its walks too. The form
without a recheck interval, which releases before migration 800 call, never parks: it cannot say when an unknown answer
falls due, and a walk it parked would keep a later release from rechecking.

**An ephemeral event wakes a parked walk too (#3045).** The fill asks every event the checkpoint counts, ephemeral
events included ([only events a comparison reads are asked about](#filling-missing-origin-positions)), but the held set
a walk parks on is the digests' maintained totals, and a digest leaves an ephemeral event out. So a parked walk also
wakes at the backoff of an ephemeral event it passed, and when the checkpoint's recount finds an ephemeral event held
while the walk is parked, with one primary-key write to the walk's row (migrations 1300 and 1301)
{verified: OriginPositionFillSqlTests.Ask_AParkedWalk_WakesWhenTheBackoffOfAnEphemeralEventItPassedComesDueAsync, OriginPositionFillSqlTests.Count_AnEphemeralEventHeldWhileTheWalkIsParked_WakesTheWalk_WhichAsksItAsync, OriginPositionFillSqlTests.Count_FindingNothing_LeavesAParkedWalkParkedAsync}.

The trade-off is deliberate. Keeping the held set on the maintained totals means the receive path writes nothing more;
counting ephemeral events into it would add a write to every received ephemeral event. The cost is latency: an
ephemeral event held while the walk is parked is asked up to one checkpoint interval later than a durable one, which
wakes the walk at once.

##### One request per cycle {#one-request-per-cycle}

{verified: OriginPositionFillSqlTests.Step_TheSameAskTwiceInOneCycle_IsSentOnce_AndTheRepeatIsDroppedAndCountedAsync, ConvergenceRunnerAskCountTests.OneRequestACycle_BesideTheAuditsManifestAsks_IsNeverReportedAsSentTwiceInACycleAsync}

A maintenance cycle sends a position ask for given events of an origin at most once
([#3016](https://github.com/whizbang-lib/whizbang/issues/3016)). When the walk starts a new lap inside the cycle (a
`LapPause` shorter than the cycle takes) before the origin's answer to its first ask has arrived, its next batch names the
same events again: that batch is dropped before it is sent, counted on
`whizbang.stream_integrity.duplicate_requests_dropped` (tag `kind` `origin_positions`), and the cycle logs how many it
dropped. The repair drain groups each tick's ledger rows by origin, tenant, type, window and kind, so it cannot name the
same request twice in one tick, and needs no guard.

##### A rewind never reaches below the reap floor {#a-rewind-never-reaches-below-the-reap-floor}

{verified: OriginPositionFillSqlTests.Fill_ThatReordersAStreamWhoseBodiesWereAllReaped_QueuesNoReplay_AndLeavesTheCursorAndItsSnapshotAsync, OriginPositionFillSqlTests.Fill_ThatReordersAStreamWhoseEarliestBodiesWereReaped_RewindsFromTheFirstEventWithABodyAsync, OriginPositionFillSqlTests.Rewind_FromAReapedTrigger_WithNothingReadableAfterIt_FlagsDeletesAndQueuesNothingAsync, OriginPositionFillSqlTests.ReapFloor_IsTheFirstEventWithABodyThePerspectiveReads_AtOrAfterTheTriggerAsync, OriginPositionFillSqlTests.AnswerReceptor_CountsAndLogsTheRewindsItSkippedAsync}

The fill decides from the event store's pointer rows alone: each event's version, origin position and type. An
[ephemeral](../fundamentals/events/ephemeral-events#reap-gates) stream keeps those rows after the reap has deleted its
bodies, so a fill can reorder a stream written long ago and name, as the first changed slot, an event nothing can read.
Rewinding from it queued a replay that could never run: the drain's read of that row failed, and before #2591 it failed
every perspective batch the row was leased into.

So a rewind starts no earlier than the **reap floor** (#2591, migration 600, `wh_rewind_reap_floor`): the first event of
the stream at or after the trigger's version that still has a body and that the perspective reads (the types its
association rows name). Since migration 660 the trigger counts only when the perspective reads it, and a perspective with
no association rows reads nothing; see [the next section](#a-rewind-starts-only-from-an-event-the-perspective-reads).

| Case | What the rewind does |
| --- | --- |
| The trigger has a body | Nothing changes: it is its own floor |
| The trigger was reaped, and a later event the perspective reads was not | The rewind starts at that later event. Snapshots below it are kept; those at or above it are deleted, as for any trigger. The replay restores the snapshot below the floor and refolds from there: **the best state available, not a full refold of the reaped history** (see below) |
| Nothing at or after the trigger that the perspective reads has a body | The rewind is **skipped**: the cursor is not flagged, no snapshot is deleted and nothing is queued |

A skipped rewind is counted on `whizbang.stream_integrity.origin_position_rewinds_skipped` and logged once per answer at
Warning (`OriginPositionsAnswerReceptor` EventId 3), naming the count and the first skipped perspective, stream and
trigger. The fill itself still writes the positions.

Why this choice:

- **The order of a reaped event cannot be refolded.** The body is gone, so no replay can apply that event in its new
  slot, whatever is queued. The fold the perspective holds already includes it, in the order it was applied; the
  snapshot the reap kept as the fold's floor is the best state there is, and deleting it would leave nothing to rebuild
  from.
- **A floor that moves up still replays what it can, and no more.** Events after the floor that still have bodies are
  refolded in their new order, from the snapshot below the floor. That snapshot was folded in the old order for the
  reaped slots, and nothing can change that now, so the result is the best state available, not a full refold of the
  reaped history: the reaped events stay folded in the order they were first applied.
- **One rule for every caller.** The floor is applied inside `_wh_rewind_perspectives_from`, so any caller of the rewind
  gets it; the fill also reads the floor itself, before the rewind, only to report what it skipped.
- **What a database already holds is repaired once.** Migration 600 runs `_wh_repair_unreplayable_rewinds` once per
  database (the `rewind_reap_floor_repaired` setting records that it ran and what it did). Every cursor already flagged
  to rewind from a trigger with no floor has its flag, trigger and flag times cleared, since that rewind can never
  complete and a worker starting in [Blocking mode](../fundamentals/perspectives/rewind#startup-modes) would wait on it;
  one whose floor is above its trigger is moved to the floor and the floor queued. The queued rows of those cursors whose
  event has no body are deleted. The migration raises a NOTICE with the three counts. It reads the cursor table once (the
  same pass the startup scan makes), then touches only the flagged cursors' rows by key, so it is safe on a large store.
  Its reversal restores nothing: putting a rewind that cannot complete back would bring back the stall.
  {verified: OriginPositionFillSqlTests.Repair_MovesAReapedTriggerToItsFloor_ClearsOneWithNone_LeavesTheRest_AndRunsOnceAsync, ReapedBodyBatchIsolationTests.Migration600_ClearsARewindThatCanNeverComplete_AndABlockingStartupIsNotHeldAsync}
- **The re-sequence tool needs no floor.** [Re-sequencing a received stream](../operations/infrastructure/resequencing-received-streams)
  leaves streams that hold ephemeral events alone, and a Sourced event's body is never reaped.

##### A rewind starts only from an event the perspective reads {#a-rewind-starts-only-from-an-event-the-perspective-reads}

{verified: OriginPositionFillSqlTests.Rewind_FromAnEventThePerspectiveDoesNotRead_StartsAtTheFirstEventItReads_AndQueuesThatAsync, OriginPositionFillSqlTests.Rewind_ForAPerspectiveWithNoAssociationRows_FlagsDeletesAndQueuesNothingAsync, OriginPositionFillSqlTests.Fill_ThatReordersOnlyEventsAPerspectiveDoesNotRead_RewindsNothingAsync, OriginPositionFillSqlTests.ReapFloor_IsTheFirstEventWithABodyThePerspectiveReads_AtOrAfterTheTriggerAsync, OriginPositionFillSqlTests.Repair_MovesAnUnreadTriggerToTheFirstReadEvent_ClearsOneWithNone_LeavesTheRest_AndRunsOnceAsync}

A flagged rewind is run by the drain for a (stream, perspective) pair, and the drain forms a pair only for an event the
perspective applies. A rewind flagged from an event the perspective does not read therefore never ran: its queued row
was leased on every pass, nothing was recorded against it (so it never dead-lettered), and the cursor stayed flagged,
holding a worker in [Blocking mode](../fundamentals/perspectives/rewind#startup-modes) to the startup cap on every start
(#2601). The first fill (migration 561) rewound every cursor of a stream from its first event, which is how a cursor
came to be flagged from a type its perspective never handles.

Since migration 660 the floor counts only events the perspective reads:

| Rule | Why |
| --- | --- |
| The trigger counts only when the perspective's association rows name its type; otherwise the rewind starts at the first event at or after it that the perspective reads | The events before that one are not the perspective's, so a replay from either folds the same events, and the one it starts from is one a drain pair forms for |
| A perspective with **no association rows reads nothing**: no rewind is raised for it, and the fill never rewinds it | The store queues a perspective only the event types its association rows name (the fan-out joins them), and each service's startup deletes the rows of a perspective it no longer runs. A cursor with none belongs to a perspective nothing in the schema runs, and a rewind of it could only queue a replay no runner takes. Reading it as "every type", as 590 and 600 did, flagged such cursors forever |
| A fill that reorders only events a perspective does not read does not rewind it | Its own events fold in the same order before and after |

What a database already holds is repaired once: migration 660 runs `_wh_repair_rewinds_from_unread_events` once per
database (the `rewind_read_floor_repaired` setting records that it ran and what it did). A flagged cursor whose
perspective reads nothing at or after its trigger has its flag, trigger and flag times cleared; one whose first read
event is above its trigger is moved to that event and the event queued; and those cursors' queued rows that nothing would
apply (an unread type, or no body) are deleted. It raises a NOTICE with the three counts, reads the cursor table once and
touches only the flagged cursors' rows by key. A cursor the repair cannot reach (one flagged after it ran, by an older
instance during a rolling deploy) is still rewound: the worker runs a [flagged rewind with nothing to apply](../fundamentals/perspectives/rewind#a-flagged-rewind-with-nothing-to-apply)
from the stored trigger. The cursors of a perspective no service runs are removed by
[the cleanup step](../fundamentals/perspectives/rewind#perspectives-no-longer-registered).

##### A purged event keeps its position {#a-purged-event-keeps-its-position}
{verified: PurgedEventPositionsSqlTests.Purge_KeepsNoPositionForAReceivedEvent_OrOneWithoutASequenceAsync, PurgedEventPositionsSqlTests.Purge_ByPolicy_KeepsEachOwnEventsPosition_SoTheOriginStillPlacesItAsync, TwoServicePurgedStreamPositionsTests.AConsumerHoldingEventsOfAStreamTheOriginPurgedByPolicy_PlacesThemAtTheOriginsPositionsAsync}

A purge carries the stream's digest: its bucket and the epochs its events sat in still count them. It deleted their
positions, though, so a consumer that held them without the origin's position was answered *unknown* forever, and could
neither place them nor exclude them, since the origin still counts them
([#2967](https://github.com/whizbang-lib/whizbang/issues/2967)). A purge now keeps the position, tenant and type of
each event the service wrote that it removes (`wh_purged_event_positions`, migration 1175), in the same statements that
delete the events, and the origin answers such an event as it answers an archived one.

| Choice | Why | Verified |
|---|---|---|
| The purge keeps positions of events written here only. | A service answers positions only for its own events. | {verified: PurgedEventPositionsSqlTests.Purge_KeepsNoPositionForAReceivedEvent_OrOneWithoutASequenceAsync} |
| The answer is "archived". | A release still running during a rolling deploy reads it as placed. | {verified: PurgedEventPositionsSqlTests.Purge_ByPolicy_KeepsEachOwnEventsPosition_SoTheOriginStillPlacesItAsync} |
| The digest stays carried. | Consumers keep matching what they hold (#2363). | {verified: TwoServicePurgedStreamPositionsTests.AConsumerHoldingEventsOfAStreamTheOriginPurgedByPolicy_PlacesThemAtTheOriginsPositionsAsync} |

Events purged before this change kept no position: the origin still answers them unknown. An operator exclusion does
not settle them, because the origin's carried digest still counts them; the consumer settles them by
[verified placement](#an-event-purged-before-its-position-was-kept-is-placed-by-verification).

##### An event purged before its position was kept is placed by verification {#an-event-purged-before-its-position-was-kept-is-placed-by-verification}

An origin that purged a stream before migration 1175 carried the stream's digest and kept no position for its events. A
consumer holding some of them without the origin's position asks for it and is answered *unknown* for good; after
[`UnknownAnswersBeforeResolution`](#an-event-the-origin-never-stored-is-resolved) answers the events wait for an
operator, and neither the rule exclusion nor an operator's exclusion settles them, because the origin's epochs still
count them. Every audit window holding them stays undecided and holds the seal
([#2979](https://github.com/whizbang-lib/whizbang/issues/2979)).

Since migration 1176 the consumer places such an event in an epoch, on its own side, when three things are proven. No
change to the origin or to the wire is involved.

```mermaid{caption="An event answered unknown for good is placed only when its stream is proven, its neighbors bound it to one epoch, and the origin's digest of that epoch verifies the placement; otherwise nothing is placed and the epoch stays reported." tests=["TwoServiceVerifiedPlacementTests.AStreamTheOriginPurgedBeforeItKeptPositions_IsProvenPlacedAndVerified_AndTheSealPassesItAsync", "TwoServiceVerifiedPlacementTests.AnEpochTheConsumerIsShortIn_IsNotPlaced_AndStaysReportedAsync"]}
flowchart TD
  A[Held event answered unknown to the bound] --> B{Stream proven? its held events fold<br/>exactly to the origin's stored bucket}
  B -- no --> P[Ask the origin's stored buckets of the type:<br/>a table-level stream re-check]
  B -- yes --> C{Positioned neighbors by stream version<br/>both in one epoch?}
  C -- no --> W[Not placed: waits as before]
  C -- yes --> D[Ask the origin's digest of that one epoch]
  D --> E{Epoch fold here with it placed<br/>equals the origin's digest?}
  E -- yes --> F[Placed: recorded with its epoch, reason and time;<br/>counted on events_placed]
  E -- no --> G[Nothing placed: the epoch stays unsettled and reported]
```

1. **The proof.** The maintenance step `VerifiedPlacementStep` asks the origin, once per `UnknownRecheckAfter` per type,
   for its stored stream buckets of each type whose held events sit in an unproven stream: a table-level stream
   re-check, which never leads to a repair. The compare of that answer against this service's stored buckets records
   every bucket that matches and holds an event answered unknown as proven (`wh_verified_placement_proofs`). A proof
   counts only while the stored bucket keeps the digest it was proven at.
2. **The bound.** Within one stream the origin's commit order follows the stream's versions: its stamper numbers each
   stream from its lowest unstamped version, whatever the insert order. So an event's position lies strictly between
   the positions of its positioned neighbors by version: the version the origin appended each at, when the consumer
   holds it ([every event carries it](../fundamentals/event-store/version-ordering#the-precedence)), and otherwise the
   version the consumer stored it at. When both neighbors sit in one epoch of the lane, that epoch is asked about. The
   bound only chooses the epoch: an event placed in an epoch it does not belong to cannot make that epoch's fold equal
   the origin's, so the verification is what proves the placement.
3. **The verification.** For each (tenant, type, epoch) of such events the step asks the origin's digest of exactly that
   epoch: a windowed type-level re-check aligned to the origin's epochs, recorded before it is sent
   (`wh_verified_placement_asks`). The answer, recognized by its request id, places the events only when the epoch's
   fold here with them placed equals the origin's digest exactly. Otherwise nothing is placed: the ask records why, the
   epoch stays unsettled and reported, and it is asked again after `UnknownRecheckAfter`.

What a placement changes:

- **A separate record.** `wh_verified_placements` holds the origin, the event, the epoch, the reason and when it was
  verified. The origin-position column is never written: replay order follows origin positions, and an invented one
  could replay the event ahead of an earlier version or collide with a real position.
- **One reader.** The comparison folds read placements through one helper, `_wh_verified_placed`: the epoch fold (close,
  refold and verify) counts the placements of its epoch, and the windowed type fold counts those of an open epoch it
  holds whole. A sealed epoch is refolded at commit when a placement is made, so it counts them through its own fold.
- **Epoch-aligned windows only.** A placement names an epoch, never a position, so a window holding an epoch in part
  counts none of it. The windowed stream folds read no placement: a purged stream is never named in a windowed stream
  answer, and counting it there would read as a surplus if the origin appended to the stream again.
- **The held totals.** A placed event leaves the held-without-position totals, so no window counts it twice, and the
  position walk passes it: it is not asked about, or reported for an operator, again.
- **It follows its event.** When a placed event changes (its position filled, its origin, flags, type, tenant, stream
  or version changed) or is deleted, the placement is forgotten, the held totals get it back, and its sealed epoch
  refolds.

| Choice | Why | Verified |
|---|---|---|
| Commit order follows stream version within a stream. | It is what makes the neighbors a bound. | {verified: VerifiedPlacementOrderSqlTests.Stamp_WithinOneStream_TheCommitOrderFollowsTheVersion_WhateverTheInsertOrderBatchingAndInterleavingAsync} |
| Only an event of a proven stream, between positioned neighbors of one epoch, answered unknown to the bound, is a candidate. | Each condition rules out a way the event could belong elsewhere. | {verified: VerifiedPlacementSqlTests.Candidates_OfferOnlyAnEventOfAProvenStream_BetweenPositionedNeighboursOfOneEpoch_AnsweredUnknownToTheBoundAsync} |
| A placement counts in the epoch fold and the aligned window, and leaves the held totals. | The window then folds exactly what the origin answers for the epoch. | {verified: VerifiedPlacementSqlTests.Settle_AVerifiedEpoch_PlacesTheEvent_InTheEpochFoldAndTheAlignedWindow_AndOutOfTheHeldTotalsAsync} |
| A verification that fails has no side effects. | A placement that does not verify is not made; the epoch is never sealed over. | {verified: VerifiedPlacementSqlTests.Settle_AnEpochThatDoesNotVerify_ChangesNothing_AndIsReportedAsync} |
| Only an answer over exactly the asked epoch verifies it. | Another window's digest says nothing of the epoch. | {verified: VerifiedPlacementSqlTests.Settle_AnAnswerOverAnotherWindow_IsNotVerified_AndAnUnknownRequestIsNoPlacementAskAsync} |
| A window holding an epoch in part counts none of its placements. | The placement names the epoch, not a position. | {verified: VerifiedPlacementSqlTests.AnOpenEpoch_CountsItsPlacedEvent_OnlyInAWindowThatHoldsTheEpochWholeAsync} |
| A placement follows its event. | The evidence it stood on no longer holds once the event changes. | {verified: VerifiedPlacementSqlTests.APlacedEvent_ThatChanges_IsForgotten_ItsSealedEpochRefolds_AndTheHeldTotalsStayExactAsync} |
| A placed event is not asked about again. | It is settled. | {verified: VerifiedPlacementSqlTests.ThePositionAsk_PassesAPlacedEvent_SoItIsNotReportedForAnOperatorAgainAsync} |

| Setting (`Whizbang:StreamIntegrity:OriginPositionFill:`) | Default | Meaning |
|---|---|---|
| `PlaceVerified` | `true` | Place such events by verification. Off leaves them waiting for an operator, as before |
| `MaxPlacementAsksPerCycle` | `10` | The most proof and verification asks one maintenance cycle sends. At least 1, checked at host start |

| Instrument | Kind | Meaning |
|---|---|---|
| `whizbang.stream_integrity.events_placed` | Counter, per `origin` | Events placed by verification |
| `whizbang.stream_integrity.placement_verifications` | Counter, per `origin` and `outcome` | Verification answers settled: `placed`, `not_verified` (nothing placed; the epoch stays reported), `nothing_left` (no asked event was still placeable) or `elsewhere` (a chunk of a larger answer without the bucket) |

Each placement is logged at Information (`Placed {Count} event(s) held from '{Origin}' ... in epoch {Epoch} ...`), and
each epoch that did not verify at Warning. To audit what was settled this way, and what is still waiting:

```sql{title="Events placed by verification" description="Per origin and epoch, the events placed by verification, and the epochs a verification answer did not settle" category="Operations" difficulty="INTERMEDIATE" tags=["Stream Integrity", "Sql", "Diagnostics"]}
SELECT origin_service_id, epoch_id, event_type, count(*) AS placed, min(verified_at) AS first, max(verified_at) AS last
FROM wh_verified_placements GROUP BY 1, 2, 3 ORDER BY 1, 2;
SELECT origin_service_id, epoch_id, event_type, cardinality(event_ids) AS events, outcome_reason, settled_at
FROM wh_verified_placement_asks WHERE outcome = 'not_verified';
```

**Cost.** Nothing on the emit, claim or inbox path. The trigger that forgets a placement fires only for held rows and
probes one primary key. The candidate, proof and ask reads run in the maintenance cycle and are bounded by the events
their origins answered unknown to the bound, which no purge adds to since 1175. A proof ask costs the origin one read of
its stored buckets of the type, at most once per `UnknownRecheckAfter`.

**Rolling deploys.** The origin is unchanged, so a peer on any release answers as before. A verification ask names two
epochs and hints the width of one, so the origin answers the first as a shortened window. An instance of the previous
release that receives such an answer reads it as a capped type-level re-check: it heals no type lane, because its
window does not reach the origin's head, and at most asks the next window of a walk once. An answer that names no
outstanding ask (answered twice, or replaced by a newer ask) is dropped.

##### A seal never passes an event nobody settled {#a-seal-never-passes-an-event-nobody-settled}
{verified: VerifiedPlacementSqlTests.PlaceWindow_HeldEventsCompletingOneEpoch_ArePlacedThere_AndTheWindowFoldsTheOriginsDigestAsync, IntegrityManifestReceptorTests.WindowedType_HeldEventsCompletingTheWindow_ThatNothingPlaces_LeaveTheWindowUnsealedAsync, ConvergenceScenarioTests.Scenario_NeverSealsPastAnEventNobodySettledAsync}

A windowed type-level compare folds a window by origin position, which leaves out the events held without one, and places
them by identity ([#2102](#events-held-without-an-origin-sequence)): when the window's fold with every such event of the
bucket counted in equals the origin's, they belong in the window. Until
[#3014](https://github.com/whizbang-lib/whizbang/issues/3014) that match sealed the window, and nothing recorded where
those events stood: the seal passed events nobody had positioned, placed or excluded. An event of a stream the origin
purged before it kept positions, whose positioned neighbors sit in two epochs, is one: verified placement cannot choose
an epoch for it, yet the seal went past it.

By the owner's decision (2A), sealing past such an event is sealing over a mismatch. Now a window that matches only with
held events counted in seals only once they are placed in it:

- **A window of one epoch places them.** The match is the proof verified placement records: the epoch's fold here with
  the held events placed equals the origin's digest of the epoch. `wh_verified_placement_place_window` (migration 1220)
  checks it again in one transaction, bucket by bucket, and records the placements with their epoch and reason, as
  [above](#an-event-purged-before-its-position-was-kept-is-placed-by-verification). The window then folds the origin's
  digest on its own evidence and seals.
- **Only events the origin can no longer position.** Every held event of the bucket must have been answered unknown
  `UnknownAnswersBeforeResolution` times. One the origin may still position is left to the origin-position fill, since a
  placement would stop the fill asking for its real position; until then the window waits.
- **All or nothing.** A window wider than one epoch, a bucket that does not verify, or a held set that is not wholly in
  the window places nothing. The window is undecided and [narrows](#a-seal-advances-through-the-proven-prefix)
  toward the epoch the held events complete. Held events spread across epochs that neither this nor verified placement
  can place keep the seal before them, and are reported, until they are positioned, placed or excluded.

| Choice | Why | Verified |
|---|---|---|
| A held-only match seals only once the held events are placed. | A seal never passes an event nobody settled (#3014). | {verified: IntegrityManifestReceptorTests.WindowedType_HeldEventsCompletingTheWindow_ArePlacedInIt_AndTheSealAdvancesAsync, IntegrityManifestReceptorTests.WindowedType_HeldEventsCompletingTheWindow_ThatNothingPlaces_LeaveTheWindowUnsealedAsync} |
| Only a window of one epoch places. | A placement names an epoch. | {verified: VerifiedPlacementSqlTests.PlaceWindow_AWindowWiderThanOneEpoch_PlacesNothingAsync} |
| The origin's digest must equal the epoch's fold with the held set placed. | The proof, checked again where it is recorded. | {verified: VerifiedPlacementSqlTests.PlaceWindow_AnOriginDigestTheHeldEventsDoNotComplete_PlacesNothingAsync, VerifiedPlacementSqlTests.PlaceWindow_ASecondHeldEventOfTheType_MakesTheWindowsProofTooSmall_AndPlacesNothingAsync} |
| An event the origin may still position is not placed. | The fill gives it its real position. | {verified: VerifiedPlacementSqlTests.PlaceWindow_AHeldEventTheOriginMayStillPosition_PlacesNothingAsync} |
| A store that cannot place leaves the window unsealed. | The safe default for any other provider. | {verified: WorkCoordinatorDefaultsTests.IntegrityPlaceHeldInWindowAsync_WithoutProviderSupport_PlacesNothingAsync} |

**Cost.** Nothing on the emit, claim, inbox or apply path. The placement reads the origin's held rows through their
partial index and the one epoch's window fold, and runs only when a window matched with held events counted in.

**Rolling deploys.** One function definition serves every instance. An instance of an earlier release never calls it and
seals a held-only window as before; the origin is not changed.

#### Events this service authored {#pre-stamp-history-first-hop}

{verified: RedeliveredOriginAdoptionSqlTests.Adopt_AnEventWhoseFirstHopNamesTheBundlesOrigin_AdoptsAsync, RedeliveredOriginAdoptionSqlTests.Adopt_AnEventWhoseFirstHopNamesThisService_IsRefusedAndStaysLocalAsync, RedeliveredOriginAdoptionSqlTests.Adopt_AFirstHopWithoutAServiceIdentity_AdoptsAsync, RedeliveredOriginAdoptionSqlTests.Adopt_EmptyHops_AdoptsAsync, RedeliveredOriginAdoptionSqlTests.Adopt_AnEventAlreadyCarryingAnOrigin_IsUntouchedWhateverItsFirstHopNamesAsync, InboxDispatchWorkerCompositeCommitTests.Redelivery_IsReconciledUnderTheServiceNameOfTheBundlesFirstHopAsync, RedeliveredOriginAdoptionSqlTests.Adopt_WithoutTheOriginsName_AdoptsAsBeforeAsync, RedeliveredOriginAdoptionSqlTests.Adopt_ABlankOrUnknownOriginName_AdoptsAsBeforeAsync, RedeliveredOriginAdoptionSqlTests.Adopt_ServiceNamesCompareWithoutCase_AndAnotherServiceInAnyCaseIsRefusedAsync, RedeliveredOriginAdoptionSqlTests.Adopt_TheLegacyLongFormHop_IsReadAndComparedWithoutCaseAsync, RedeliveryReconcilerTests.OriginServiceNameOf_NoHops_IsNullAsync, RedeliveryReconcilerTests.OriginServiceNameOf_AFirstHopWithABlankServiceName_IsNullAsync, RedeliveryReconcilerTests.OriginServiceNameOf_TheUnknownSentinelInAnyCase_IsNullAsync}

Empty origin columns cannot tell an event received before origins were recorded from an event this service
authored: both have none. That matters when the exchange ran both ways before 087. The origin's own store
then holds events it received from this service, filed in its local lane as if it had written them, and its
redelivery names itself as their origin. Adopting that origin would stamp it on events this service wrote.
Nothing is lost if that happens, but the origin then alarms on a surplus it can never repair.

So before an empty origin is filled, the receiver reads the stored event's first hop and compares its service with
the bundle's origin service, the service on the bundle's own publish hop (`RedeliveryReconciler.OriginServiceNameOf`).
The first hop's service is read wherever the event keeps it: the stored row's hops (the `Hops` of
`wh_event_body.metadata`), else the event's route, else its staged full form (see
[events written here stay local](#events-written-here-stay-local)).

| The stored event's first hop | Result |
| --- | --- |
| Names the bundle's origin service, in any case (`OrdersService` matches `ordersservice`) | Adopts the origin, as above. |
| Names another service (this one, or a third), in any case | Refused: the event keeps its empty origin, its digest stays in the local lane, and it is counted as refused. |
| Names `Unknown`, or carries no service identity in a row from before the [slim stored form](../messaging/message-envelopes#stored-form) | Adopts, so that history still converges. |
| A slim row (it carries a route id) whose first hop names no service in the row, its route or its staged form | Refused: it was written here (#2573). |
| No hops, or no stored body | Adopts, for the same reason. |
| The bundle names no service (its envelope has no hop, a blank name, or `Unknown` in any case) | Adopts: there is nothing to compare. |

**Names compare without case.** The transport consumer already compares service names that way, and one
service's name can be configured with different casing on different hosts. A difference in case must not turn
the origin into another service and leave its history refused.

**A bundle that names no service adopts.** With no name there is nothing to compare, and refusing would leave
history received before origins were recorded counted as missing and requested forever, which is the loop this
reconciliation exists to end. A stored first hop without a service identity adopts for the same reason.

An event that already carries an origin is not checked. Its recorded origin already says where it came
from, and the rules above apply to it unchanged.

The check reads one body row per present event whose origin is empty, by primary key. Those events exist only
until the history from before 087 has been redelivered once, so the read happens during that one-time
catch-up and not afterwards.

A refusal is reported once per bundle: a Warning names the origin, its service name and how many of the
bundle's events were refused, and the `origins_refused` counter adds them. A bundle whose present events were
all refused or already stored under their origin also changes nothing, so its buckets are
[marked as ones repair cannot change](#unhealable-buckets) and are not requested again.

```mermaid{caption="A redelivery bundle at the receiver: missing events are stored or restored, history without an origin adopts it, and each refusal or a bundle that changes nothing ends the asking." tests=["RedeliveredOriginAdoptionSqlTests.Adopt_EventsStoredWithoutAnOrigin_TakeTheBundlesOriginAndSequencesAsync", "RedeliveredOriginAdoptionSqlTests.Adopt_AnEventWhoseFirstHopNamesThisService_IsRefusedAndStaysLocalAsync", "RedeliveredMissingEventRestoreSqlTests.ARepairedEvent_DeduplicationRemembers_TheStoreLost_IsRestored_AndTheBucketHealsAsync", "RedeliveredMissingEventRestoreSqlTests.ARepairedEvent_OnAStreamWhoseEarlierHistoryWasTruncated_IsRefused_AndReportedAsync", "RedeliveryReconcilerTests.Reconcile_EveryEventAlreadyPresentAndNothingAdopted_MarksTheBucketUnhealableOnceAsync", "RedeliveryReconcilerTests.Reconcile_EveryPresentEventRefused_MarksTheBucketUnhealable_AndReportsTheRefusalAsync", "RedeliveryReconcilerTests.Reconcile_ARestoreTheStoreRefused_MarksTheBucketUnhealableOnce_NamingTheReasonAsync", "InboxDispatchWorkerCompositeCommitTests.Redelivery_OnceCommitted_IsReconciledWithTheEventsTheStoreAlreadyHoldsAsync"]}
flowchart TD
  A[Verification counts a bucket short] --> B[Repair asks the origin]
  B --> C[Redelivery bundle commits at the receiver]
  C --> D{Child already in the event store?}
  D -- no, its id is new --> E[The bundle stores it]
  D -- no, but deduplication remembers it --> T{Stream's earlier history truncated here?}
  T -- no --> R[Stored again, state only]
  T -- yes --> X[Refused as truncated: stored settled with the reason]
  D -- yes --> F{Empty origin or sequence?}
  F -- yes --> J{First hop names the origin, or no service?}
  J -- yes --> G[Adopts the bundle's origin; digest moves to the origin's lane]
  J -- no --> K[Refused as a foreign origin: stays local; counted and reported once]
  F -- no --> U[Nothing to change]
  E --> H[Next check counts them; the bucket heals]
  R --> H
  G --> H
  X --> I[Bucket marked unhealable; reported once; never asked for again]
  U -- every child --> I
  K -- nothing adopted --> I
```

A redelivered event the receiver already holds still never reaches the inbox emit chain: the inbox
deduplication or the chain's "already stored" test skips it, as before. The reconciliation runs beside the
bundle's commit, not inside the store path, so live delivery pays nothing for it.

### Events deduplication remembers but the store lost {#remembered-but-missing}

{verified: RedeliveredEventJudgedByWhatIsHeldSqlTests.ARepairedEvent_TheStoreHolds_WhoseDeduplicationRowWasPurged_IsADuplicateAsync, RedeliveredEventJudgedByWhatIsHeldSqlTests.ARepairedEvent_ACutMovedIntoTheArchive_IsRefusedAsTruncated_WhateverDeduplicationRemembersAsync, RedeliveredEventJudgedByWhatIsHeldSqlTests.ARepairedEvent_OfAStreamArchivedWhole_KeepsItsOwnPathAsync, MaintenanceTests.PerformMaintenance_PurgesAStuckInboxRowsDeduplicationRow_SoARedeliveryIsStoredAsNewAsync, RedeliveredMissingEventRestoreSqlTests.ARepairedEvent_DeduplicationRemembers_TheStoreLost_IsRestored_AndTheBucketHealsAsync, RedeliveredMissingEventRestoreSqlTests.ADuplicateOfAStoredEvent_IsStillDropped_EvenAsRepairTrafficAsync, RedeliveredMissingEventRestoreSqlTests.ADuplicateOfAStoredEvent_WhoseDeduplicationRowWasPurged_IsStillDropped_AsRepairTrafficAsync, RedeliveredMissingEventRestoreSqlTests.ARepairedEvent_OnAStreamWhoseEarlierHistoryWasTruncated_IsRefused_AndReportedAsync, RedeliveryReconcilerTests.Reconcile_ARestoreTheStoreRefused_MarksTheBucketUnhealableOnce_NamingTheReasonAsync, RedeliveredMissingEventRestoreSqlTests.ARestoredEvent_IsStoredStateOnly_SoTriggerReceptorsThatRanOnItsFirstArrivalDoNotRunAgainAsync, InboxDispatchWorkerCoverageTests.StateOnlyDelivery_IsStored_ButRunsNoTriggerReceptorAsync, InboxDispatchWorkerCoverageTests.OrdinaryDelivery_RunsItsTriggerReceptorsAsync}

Inbox deduplication (`wh_message_deduplication`) records a message id when the message is received. The
event-store row can be lost afterwards: a fan-out that failed or rolled back in an older version, manual
cleanup, or an event store restored from an older backup while the deduplication table survived. Verification
then counts the bucket short and repair asks the origin to redeliver, but deduplication alone would drop every
redelivered copy, the bundle would store nothing, and the bucket would be asked for again on the terminal
cadence forever.

For repair traffic, deduplication is checked against the event store instead of being trusted alone
(migration 252). The children of a redelivery bundle carry `InboxMessage.RestoreIfMissing`, and
`store_inbox_messages` applies these rules to each one:

| The child's id is | The store holds it | The inbox holds it | Outcome |
|---|---|---|---|
| new | no | n/a | Stored, as for any arrival |
| new or remembered | yes | n/a | **Dropped as a duplicate**: deduplication may have forgotten it (#3007, migrations 1230 and 1261) |
| new or remembered | no; a cut moved it into this side's archive | n/a | **Refused** as truncated, stored settled (migration 1261, #3044): an archived event is held, never stored live again |
| remembered | no | yes (still pending) | Left alone: the pending row stores it on its next claim |
| remembered | no | no | **Stored again, state only**, and the bucket heals once it is copied |
| remembered | no | no, and a recorded cut explains the stream's missing start, or its start is still open | **Refused**: stored settled with the reason, reported once ([told from a lost start](#a-lost-first-event-is-told-from-a-cut), migration 1264) |

Deduplication rows are purged after the retention window (`dedup_retention_days`, 30 days by default), so history
older than it arrives as a first observation again. A seal's re-answer for an early range, or a bulk backfill of a whole
window, is exactly that traffic: thousands of events the consumer already stores. Such a child was stored as pending,
dispatchable inbox work, each one claimed and dispatched only to find its event stored, and the held set crowded out
other work. Since migration 1230 a redelivery child whose id the event store holds is dropped as a duplicate whatever
deduplication remembers; the arrival is still counted, so deduplication remembers the id again. The check is one
primary-key probe, made only for a redelivery child on its first observation.

A restored event is stored **state only**: it is appended and projected, but trigger receptors (the PreInbox
and PostInbox stages) do not run. Deduplication remembers the message, so the reactions to it already had their
chance, and repair restores state without running a reaction twice. The caveat is a fan-out that rolled back
before its reactions ran: the event was lost before any reaction ran, and the restore does not run them either.
Repair restores state, not side effects; a reaction that must still happen is the application's to re-drive. Ephemeral and at-most-once events are never restored, because
verification never counts them and their absence is not a gap. Ordinary traffic, meaning anything that is
not a redelivery child, keeps relying on deduplication alone, so a live duplicate is still dropped.

One case is refused. [Truncating a stream prefix](../fundamentals/events/event-streams#truncating-a-stream-prefix)
keeps the truncated events' deduplication rows on purpose, so a redelivered copy is not stored again below the
truncation point. When the stream's lowest stored version is above 1 and a recorded cut explains it, or the stream's
start is still open ([a lost first event is told from a cut](#a-lost-first-event-is-told-from-a-cut)), the child is
stored already settled (processed, never claimed or copied) with
`repair refused: stream prefix truncated` in `wh_inbox_state.error`. The redelivery's reconciliation
(`wh_reconcile_redelivered_bundle_by_first_hop`, migration 253) counts it per bucket as
`RedeliveredBucketPresence.RefusedTruncated`, apart from the [first-hop refusals](#pre-stamp-history-first-hop)
(`RefusedForeignOrigin`), and the bucket
is marked as one [repair cannot change](#unhealable-buckets): one Warning names it and the truncation, and the
`repairs_unhealable` counter counts it once.

The [reconciliation diagram](#pre-stamp-history) shows where a restored or refused child sits beside origin
adoption.

The extra checks run only for a redelivery child, by primary key (the event store's on a first observation, the
archive's for a child the event store lacks) and by the stream's version index; live delivery evaluates one flag.

**A deduplication row never outlives an event the engine never stored (#3044).** A message's deduplication row is
written with its inbox row, in one transaction. An inbox row no claim took for `stuck_inbox_retention_days` is purged
by [maintenance](../operations/infrastructure/maintenance#a-stuck-inbox-row-takes-its-deduplication-row) unprocessed,
and since migration 1262 its deduplication row goes with it, so a redelivery of the message is a first observation,
stored as new work, and its reactions run once, as they never did. Before 1262 the deduplication row stayed for
`dedup_retention_days`: while the row waited, every repair of the event was dropped as a duplicate of a row that never
ran, and afterwards a repair restored it state only, as an event whose reactions had their chance.

### A lost first event is told from a cut {#a-lost-first-event-is-told-from-a-cut}

{verified: StreamStartSettlementSqlTests.ARepair_OfAStreamThatLostItsFirstEvent_WithNoCutRecorded_IsRestoredAsync, StreamStartSettlementSqlTests.ARepair_OfAStreamWhoseStartIsUnknown_IsRefusedUntilSettledAsync, StreamStartSettlementSqlTests.ARepair_IsRefusedOnlyWhenTheRecordedFloorExplainsTheMissingPrefixAsync, StreamStartSettlementSqlTests.Classify_AReceivedStreamWithNoTraceOfACut_IsMarkedUnknown_UnderItsOriginAsync, StreamStartSettlementSqlTests.SettleAnswers_RecordsEachOriginAnswer_AndReportsWhatNoneCanSettleOnceAsync, ConvergenceStreamStartTests.ALostFirstEvent_TheOriginHolds_IsSettledNotTruncated_AndRepairedAsync, ConvergenceStreamStartTests.ACutThatLeftItsArchive_StaysTruncated_FromLocalEvidenceAsync, ConvergenceStreamStartTests.ACutTheOriginMadeToo_IsSettledByTheOriginsFloorAsync, ConvergenceStreamStartTests.ACutNeitherSideRecorded_IsReportedOnce_AndSettledByTheOperatorAsync, ConvergenceStreamStartTests.AnOriginThatPredatesTheQuestion_LeavesTheStartUnknown_AndReportedOnceAsync}

A consumer stream held from a version above 1 is missing its start, and the event store alone cannot say why: a cut
removed it on purpose, or it was lost (a failed write, a cleanup, a store restored apart from its deduplication). Before
#3044 the store read every such stream as truncated, so a repair of a lost first event was refused for good.

Since migration 460 every cut records its floor (`wh_stream_lifecycle.truncated_through_version`). Since migration 1264
the store refuses a repair child deduplication remembers and the store lost only when the stream's recorded floor
reaches the version just below the lowest it holds (lowest <= floor + 1: the cut explains the whole missing start), or
while the stream's start is **open**. With no floor, floor 0, or a floor below the gap, the start was lost, and the
repair is stored again, state only, as any [remembered but missing](#remembered-but-missing) event is.

A cut before 460 recorded no floor. Those streams are settled in three tiers, each through one function,
`wh_settle_stream_start`, so a floor is recorded the same way whoever decides:

| Tier | Who | Settles |
|---|---|---|
| 1 | The upgrade (migration 1263, once) | From local evidence: the archive's or an archive manifest's versions below what is held, the [uncarried cut record](#a-cut-that-carried-nothing-is-announced), a carried digest bucket or the engine's record of removing the first event. With no trace the start is left open, under the origin of the stream's lowest received event. |
| 2 | The origin | The next type-level audit ask carries the open streams (`RequestIntegrityManifest.StreamStartQuestions`, at most 500, and an origin due them is asked even when nothing else moved). The origin answers on every chunk where it holds each from, live or archived, and how far it cut each (`IntegrityManifest.StreamStarts`). The consumer records the answer before it compares: held from version 1 is **not truncated** (floor 0, and the same audit repairs it); a recorded cut is **truncated** at the origin's floor. |
| 3 | An operator | An origin that holds neither, or one that predates the question, leaves the start open; each is reported once with a Warning and settled with [`whizbang streams settle-start`](../operations/infrastructure/settling-stream-starts#runbook). |

Never a guess: an answer without `StreamStarts` (an origin on an older release) leaves every start it was asked about
open and reported, and an open start is asked about again a week later, so an origin upgraded since is heard. An older
consumer never asks, and an older origin ignores the question; both directions of a rolling deploy stay correct.

The upgrade's classification reads each lifecycle row's lowest version once, through the stream index. Measured on a
development fleet of 18 service databases, it found no received durable stream held from above version 1 without a
recorded floor: every such received stream held only ephemeral events (reaped by their time to live, never repaired),
and every local one either recorded its floor or lost its first event to the superseding reaper.

The convergence harness runs each tier through the whole engine (`ConvergenceStreamStartTests`, and the five stream start scenarios of `ConvergenceScenarios`).

**Two rules stay as they are, by decision (#3044).** An ordinary transport redelivery of an id deduplication remembers
is still dropped on deduplication alone; only repair traffic is judged against the store
(`RedeliveredMissingEventRestoreSqlTests.OrdinaryTraffic_DeduplicationRemembers_TheStoreLost_IsDroppedAsBeforeAsync`).
And the digest and checkpoint eligibility rules stay separate by design (an ephemeral event is checkpoint-counted and
never digested); what keeps them honest is that every comparison reads one rule on both sides, never one rule on one
side and the other on the other ([one eligibility rule](#one-eligibility-rule)).

### Repaired events and receptors {#repaired-events-and-receptors}

{verified: RepairReceptorGateTests.ARepairedEventOlderThanTheLookback_NeverRunsReceptors_AndTheLedgerIsNotAskedAsync, RepairReceptorGateTests.ARepairedEventInsideTheLookback_ThatTheLedgerShowsHandled_NeverRunsReceptorsAsync, RepairReceptorGateTests.ARepairedEventInsideTheLookback_AbsentFromTheLedger_RunsItsOptedInReceptorsAsync, RepairReceptorGateTests.ALookbackGrownBeyondTheLedgersCoverage_IsClampedToIt_SoAnIncompleteWindowNeverLooksCompleteAsync, RepairReceptorGateTests.TheLedger_IsAskedOncePerBundle_OnlyForTheEventsTheLookbackAdmitsAsync, ReceptorInvokerRepairTests.ARepairedEvent_RunsOnlyTheReceptorsDeclaredToRunOnRepairAsync, ReceptorInvokerRepairTests.ARepairedEvent_WithNoReceptorDeclaredToRunOnRepair_RunsNothingAsync, InboxDispatchWorkerCompositeCommitTests.Redelivery_ChildrenRunReceptorsOnlyWhenTheLedgerProvesTheyWereNeverHandledAsync}

Repair delivers historical events a receiver is missing, with their original ids. A receiver can be missing an event
it **already reacted to**: a trigger receptor ran, then the stored row was lost or never kept, and with no
deduplication record left the repaired copy ran the receptor a second time. Re-running every receptor for repaired
history repeats side effects that already happened; running none leaves a receptor that converges state (a counter,
a denormalized row kept by a receptor) short forever (#2273).

**A repaired event runs a receptor only when this service can prove it never handled it.** Every child of a redelivery
bundle is stored and projected as usual. It runs a receptor only when all three hold:

1. the receptor is declared `[RunOnRepair]`;
2. the event's origin time (the timestamp of its time-ordered id) is inside
   `Whizbang:StreamIntegrity:RepairReceptorLookback` (a duration, default seven days), clamped to the time the handled
   ledger starts covering;
3. the **handled ledger** (`wh_receptor_handled`) shows this service never handled the event.

Every other repaired event is **state only**: stored and projected, with no receptor and no tag hook run. A child the
gate proves never handled is marked `IMessageEnvelope.Repaired` (wire key `rep`), and for it only the receptors
declared `[RunOnRepair]` run, at every stage, with `ILifecycleContext.IsRepair` true. A bundle that was already asked
for state only (a backfill) stays state only.

```csharp{
title: "A receptor that converges state from repaired events"
description: "[RunOnRepair] opts an idempotent receptor into running for repaired events this service can prove it never handled; every other receptor stays state only for repaired history."
framework: "NET10"
category: "Messaging"
difficulty: "INTERMEDIATE"
tags: ["stream-integrity", "repair", "RunOnRepair", "receptors", "idempotency"]
tests: ["ReceptorInvokerRepairTests.ARepairedEvent_RunsOnlyTheReceptorsDeclaredToRunOnRepairAsync", "ReceptorDiscoveryGeneratorRunOnRepairTests.Generator_WithRunOnRepair_SetsRunOnRepair_OnEveryReceptorShapeAsync"]
}
using Whizbang.Core;
using Whizbang.Core.Messaging;

[RunOnRepair]
public class ProjectInvoiceTotals : IReceptor<InvoiceIssued> {
  public ValueTask HandleAsync(InvoiceIssued message, CancellationToken ct) {
    // Idempotent: keyed by the invoice id, so running it twice changes nothing.
    return ValueTask.CompletedTask;
  }
}
```

A receptor that opts in **must be idempotent**. The ledger proves the event was never handled here, but an effect
outside this service (an email, a webhook) may still have happened through another path.

```mermaid{caption="How each child of a redelivery bundle is decided: only an event inside the lookback that the handled ledger covers and does not hold runs its [RunOnRepair] receptors; every other child is state only." tests=["RepairReceptorGateTests.AStateOnlyBundle_StaysStateOnly_WithoutAskingTheLedgerAsync", "RepairReceptorGateTests.AZeroLookback_TurnsReceptorsOnRepairOff_WithoutAskingTheLedgerAsync", "RepairReceptorGateTests.AnEventWhoseIdCarriesNoTime_IsStateOnlyAsync", "RepairReceptorGateTests.ARepairedEventOlderThanTheLookback_NeverRunsReceptors_AndTheLedgerIsNotAskedAsync", "RepairReceptorGateTests.ALookbackGrownBeyondTheLedgersCoverage_IsClampedToIt_SoAnIncompleteWindowNeverLooksCompleteAsync", "RepairReceptorGateTests.ALedgerThatCannotBeRead_ProvesNothing_SoEveryEventIsStateOnlyAsync", "RepairReceptorGateTests.ARepairedEventInsideTheLookback_ThatTheLedgerShowsHandled_NeverRunsReceptorsAsync", "RepairReceptorGateTests.ARepairedEventInsideTheLookback_AbsentFromTheLedger_RunsItsOptedInReceptorsAsync"]}
flowchart TD
  C[A child of a redelivery bundle] --> S{Bundle asked for state only?}
  S -- yes --> SO1[state only: requested_state_only]
  S -- no --> L{Lookback above zero?}
  L -- no --> SO2[state only: no_lookback]
  L -- yes --> T{Id carries an origin time?}
  T -- no --> SO3[state only: no_origin_time]
  T -- yes --> W{Inside the lookback?}
  W -- no --> SO4[state only: outside_lookback]
  W -- yes --> R{Ledger readable?}
  R -- no --> SO5[state only: ledger_unavailable]
  R -- yes --> V{At or after the ledger's coverage start?}
  V -- no --> SO6[state only: before_ledger_coverage]
  V -- yes --> H{Recorded as handled here?}
  H -- yes --> SO7[state only: already_handled]
  H -- no --> RUN["RunOnRepair receptors run: never_handled"]
  classDef stateonly fill:#e2e3e5,stroke:#6c757d,stroke-width:1px
  classDef runs fill:#d4edda,stroke:#28a745,stroke-width:2px
  class SO1,SO2,SO3,SO4,SO5,SO6,SO7 stateonly
  class RUN runs
```

#### The handled ledger {#handled-ledger}

{verified: HandledLedgerSqlTests.AnEventCompletedAsProcessed_IsRecordedHandledAsync, HandledLedgerSqlTests.ACompletionThatIsNotProcessed_ACommand_AndAnUntimedId_AreNotRecordedAsync, HandledLedgerSqlTests.TheLookup_AnswersTheHandledSubset_AndTheCoverageStartAsync, HandledLedgerSqlTests.TheSweep_MovesCoverageUpToTheCutoff_ThenRemovesOlderRecordsAsync, HandledLedgerSqlTests.AWindowGrownPastTheCoverage_NeverMovesTheCoverageBackAsync, HandledLedgerSqlTests.OncePartitionsAreMaintained_TheSweepClearsOnlyTheDefaultPartitionAsync, HandledLedgerWriteCostScenarioTests.TheHandledRecord_IsAPrimaryKeyInsert_InsideTheCompletionAsync, DapperHandledLedgerTests.Lookup_AndSweep_RunOnTheDapperDriverAsync}

Migration 397 adds the ledger:

| Object | What it is |
| --- | --- |
| `wh_receptor_handled` | One row per event this service completed as processed, keyed by the event id alone. Written by `process_inbox_completions` inside the completion it already runs, so no round trip is added, and an instance on an earlier release records too, because it calls the same function. A command, a completion that is not processed, and an id with no time are not recorded |
| `wh_receptor_handled_coverage` | The moment from which every handled event is recorded. It starts when the migration first runs and only moves forward |
| `wh_receptor_handled_lookup` | The handled subset of a bundle's ids and the coverage start, one call per bundle |
| `wh_receptor_handled_sweep` | Moves the coverage start up to the retention cutoff, then removes the older rows, in one transaction |

The ledger is [range-partitioned by event id](../operations/infrastructure/partitioned-ledgers#what-is-partitioned)
(a version-7 id begins with its origin time), so a lookup is one index probe in one partition, and retention drops
whole partitions once the partition manager keeps the table; until then rows land in the default partition and the
sweep removes them. The maintenance cycle sweeps it to the lookback on every cycle, whether or not integrity is on,
since every driver records handled events. Its cost on the hot path is one primary-key insert (one heap tuple and one
index entry, nothing read) in the completion that already deletes the inbox row.

**Why each choice.**

| Choice | Why |
| --- | --- |
| Opt-in per receptor, default off | Only the receptor's author knows whether running it again is safe. A receptor that sends an email must never run twice; one that converges a counter needs to |
| Proven never handled, not merely absent from the store | A missing stored event says nothing about whether its receptors ran. The ledger records what ran, independently of the event store that lost the row |
| Coverage clamps the lookback | A lookback raised past what the ledger holds would read an event from before the ledger existed as never handled. The lookback in effect grows into the new value as the ledger fills (`before_ledger_coverage` meanwhile) |
| A ledger that cannot be read proves nothing | Every child is then state only, and the bundle still lands: a failed read never repeats a side effect. One Warning names the bundle and its child count |
| The ledger is asked once per bundle | Only for the children the configured lookback admits, so an old repair asks nothing |
| Zero turns it off | `RepairReceptorLookback = 0` makes every repaired event state only without asking the ledger. A negative value fails at host start, naming the key |

**Watching it.** `whizbang.stream_integrity.repaired_events` counts each repaired event when its bundle is expanded
(a child the inbox then drops as a duplicate is counted too), tagged `delivery` (`state_only` or `receptors`) and
`reason`:

| `reason` | `delivery` | Meaning |
| --- | --- | --- |
| `requested_state_only` | `state_only` | The bundle was asked for state only (a backfill) |
| `no_lookback` | `state_only` | `RepairReceptorLookback` is zero |
| `no_origin_time` | `state_only` | The event's id is not time-ordered, so its age cannot be judged |
| `outside_lookback` | `state_only` | The event's origin time is older than the lookback |
| `before_ledger_coverage` | `state_only` | Inside the lookback, but older than the ledger's coverage start |
| `ledger_unavailable` | `state_only` | The ledger could not be read, or this store keeps none |
| `already_handled` | `state_only` | The ledger records the event as handled here |
| `never_handled` | `receptors` | The ledger covers the event and does not hold it: the `[RunOnRepair]` receptors run |

{verified: StreamIntegrityMetricsRepairedEventsTests.RepairedEvents_AreCountedByDeliveryAndReasonAsync, StreamIntegrityMetricsRepairedEventsTests.EveryReason_ExistsAtZero_BeforeAnythingIsRepairedAsync}

:::updated
**Upgrade.** Before this release a repaired event ran every receptor unless deduplication still remembered it. A
receptor that should converge state from repaired events, and is idempotent, adds `[RunOnRepair]`; every other
receptor no longer runs for repaired events. Coverage starts when migration 397 runs, so for the first lookback after
the upgrade a repaired event older than the upgrade is `before_ledger_coverage`.
:::

## The local lane follows ownership {#the-local-lane-follows-ownership}

{verified: OwnedNamespaceMatcherLocalLaneTests.IsLocalEventType_NoOwnedDomains_EveryTypeIsLocalAsync, OwnedNamespaceMatcherLocalLaneTests.IsLocalEventType_TypeInAnOwnedNamespace_IsLocalAsync, OwnedNamespaceMatcherLocalLaneTests.IsLocalEventType_TypeOutsideEveryOwnedNamespace_IsNotLocalAsync, IntegrityCheckpointOwnershipTests.RunCheckpointOnce_OwnedDomainsRegistered_CountsOnlyOwnedTypesAsync, IntegrityCheckpointOwnershipTests.RunCheckpointOnce_NoOwnedDomains_AnnouncesNoneAndKeepsEveryBucketAsync, IntegrityManifestReceptorTests.RequestReceptor_OwnedDomainsRegistered_AdvertisesOnlyOwnedTypesAsync, RedeliveryRequestReceptorTests.Receptor_ShipsOnlyEventsOfOwnedTypes_AndPagesPastTheRestAsync}

A service's **local lane** is the set of events it vouches for as their author: the events its checkpoints
count, its manifests advertise and its redelivery ships under its own identity. It used to be every stored
event with no origin recorded. A store that received other services' events before origins were recorded
holds those events with no origin too, so it advertised them as its own, consumers counted them as surplus,
it redelivered them under its own name, and every receiver refused them (the first hop names the real
author, see [events this service authored](#pre-stamp-history-first-hop)). Repair never converged,
because the side holding the misfiled copy was the side being asked.

The local lane now follows registered ownership. An event whose type's namespace is not in
`RoutingOptions.OwnedDomains` (the `OwnDomains(...)` declaration) is **never** local, whatever its origin
column says:

- **Checkpoints** count only owned types.
- **Manifest answers** advertise only owned types; a store that holds only other services' types answers
  nothing, as an origin with nothing to report does.
- **Redelivery** ships only owned types (see [redelivery ships only what the origin wrote](#redelivery-ships-only-what-the-origin-wrote)).

The namespace rule is the one routing already uses: a type is owned when its namespace equals an owned
domain or is a child of one (the domain followed by a `.`), compared without case. It is one shared helper,
`OwnedNamespaceMatcher`, used by the dispatcher, the receptor invoker, the transport consumer and stream
integrity alike, so the lane and routing can never disagree about who owns a type.

**A service with no owned domains registered keeps the earlier behavior exactly:** every stored event
without an origin is still its own.

### Ownership is exchanged on the checkpoint {#ownership-is-exchanged-on-the-checkpoint}

{verified: IntegrityCheckpointOwnershipTests.RunCheckpointOnce_OwnedDomainsRegistered_AnnouncesThemOnTheCheckpointAsync, IntegrityCheckpointWireSerializationTests.IntegrityCheckpoint_CarriesTheOriginsOwnedDomainsAsync, IntegrityCheckpointWireSerializationTests.IntegrityCheckpoint_FromAnOlderOriginWithoutOwnedDomains_ReadsAsEmptyAsync, IntegrityCheckpointReceptorTests.Checkpoint_RecordsTheOriginsAnnouncedDomainsAsync, IntegrityCheckpointReceptorTests.Checkpoint_AContestedDomain_WarnsAndCountsOncePerPairAsync, IntegrityCheckpointReceptorTests.Checkpoint_ABucketOfATypeAnotherServiceOwns_IsNotVerifiedAgainstThisOriginAsync, IntegrityManifestReceptorTests.ManifestReceptor_DigestsOfATypeAnotherServiceOwns_AreNotComparedAsync, IntegrityDomainClaimsSqlTests.Record_AnAnnouncementReplacesTheOwnersClaimSetAsync, IntegrityDomainClaimsSqlTests.Record_ADomainAnotherOwnerClaims_ComesBackAsAConflictAsync, IntegrityDomainOwnershipTests.FindOwner_ADomainTwoServicesClaim_UsesNeitherAsync, IntegrityDomainOwnershipTests.FindOwner_NestedDomainsClaimedByDifferentServices_TheMostSpecificWinsAsync}

Every service announces the domains it owns on the checkpoint it already sends each minute:
`IntegrityCheckpoint.OwnedDomains`, trimmed and without a trailing dot. The field is additive. A
checkpoint from an origin built before it reads as announcing no domains, and claims nothing.

Each consumer keeps what it hears as **domain claims** (`wh_integrity_domain_claims`, migration 325):

- An announcement **replaces** that origin's claim set. A domain it no longer announces is given up, and an
  empty list gives up all of them.
- Domains key without case. An announcement without a request topic keeps the request address already on
  record, so a restart does not lose where to reach an owner.
- Unchanged claims are not rewritten, so a checkpoint every minute per origin costs nothing on disk.

The claims form a domain to owner map. The owner of a stored event type is the claim of the **most
specific** domain containing its namespace. When **two owners claim one domain**, the consumer logs a
Warning naming both (once per pair and domain), counts it on `ownership_conflicts`, and uses **neither**
for that domain; a parent domain's claim does not stand in for it. The conflict lasts while both claims are
on record, so fix it by correcting one service's `OwnDomains` declaration.

The map is used for three things:

1. **Re-attribution** of the store's own pre-origin history to its author (see [re-attribution](#re-attribution)).
2. **Directing repair and backfill at the owner.** A consumer neither verifies a checkpoint bucket nor
   compares a manifest digest against an origin that does not own the type (another service owns it, or this
   service does): an older origin still advertising a type it received is not authoritative for it, and asking
   it for repair would only ship events every receiver refuses. A pending gap recorded before the owner was known
   is dropped once it is. Every one of these paths asks the same rule,
   [`IsNotAuthoritative`](#one-ownership-judgment).
3. **Answering redelivery only for owned domains**, on the answering side, from the service's own
   declaration.

### One checkpoint copy per consumer {#one-checkpoint-copy-per-consumer}

{verified: IntegrityCheckpointOwnershipTests.RunCheckpointOnce_OwnedDomainsRegistered_RidesOnlyTheOwnedTypesTopicsAsync, IntegrityCheckpointOwnershipTests.RunCheckpointOnce_OwnedDomainsWithNoCatalogType_FallsBackToTheDispatcherAsync, IntegrityCheckpointWorkerBranchCoverageTests.RunCheckpointOnce_RoutingOptionsRegistered_PassesOwnedDomainsCaseInsensitivelyToTheStrategyAsync}

The checkpoint rides the origin's own event topics, one publish per distinct topic, because a
namespace-routed control topic is one no consumer subscribes to. The topic set used to be every type in the
window plus every type in the store's digest lane. Since that lane could include other services' types, a
consumer subscribed to many topics received one copy of the same checkpoint per topic, about 25 a minute,
each paying a broker delivery, deserialization and an inbox upsert before deduplication dropped it.

With owned domains registered, the topic set is the topics of the **catalog event types the service owns**,
read from the message-type catalog, not from a scan of the store. Under domain-topic routing that is one
topic per owned domain, so each consumer of an owned topic gets the liveness beat once per owned domain it
subscribes to. When no owned type resolves to a topic, the checkpoint still goes out through the dispatcher:
the beat is never dropped. With no owned domains registered, the topic set is unchanged.

### Redelivery ships only what the origin wrote {#redelivery-ships-only-what-the-origin-wrote}

{verified: SelectRedeliveryEventsTests.Select_AuthoredBy_ShipsOnlyEventsTheAnsweringServiceWroteAsync, SelectRedeliveryEventsTests.Select_WithoutAuthoredBy_KeepsTheEarlierSelectionAsync, RedeliveryRequestReceptorTests.Receptor_AsksTheSelectionForEventsThisServiceAuthoredAsync, RedeliveryRequestReceptorTests.Receptor_ARequestThisServiceMadeItself_IsIgnoredAsync, RedeliveryRequestReceptorTests.Receptor_ShipsOnlyEventsOfOwnedTypes_AndPagesPastTheRestAsync, SubscriptionExpansionTargetingTests.Backfill_TypesWithAKnownOwner_AreQueuedForThatOwner_AndNothingIsSentAtOnceAsync, SubscriptionExpansionTargetingTests.Backfill_TypesWithNoUsableOwner_AreQueuedAsBroadcastsAsync, SubscriptionExpansionTargetingTests.Backfill_MixedOwnership_QueuesTheOwnedTypeForItsOwnerAndTheRestAsBroadcastAsync, SubscriptionExpansionTargetingTests.Backfill_AnOwnerThatIsThisService_IsNotAskedAsync}

A redelivery bundle names the answering service as its origin, so it may carry only events that service
wrote. Three rules make that hold:

- **The selection filters by author.** `RedeliveryRequest.AuthoredBy` (set by the built-in receptor to its own
  service name) selects only events with **no origin recorded** whose stored first hop names the answering
  service, names no service (or the `Unknown` sentinel), or is absent. Names compare without case. An event
  received from another service, whether it carries that origin or only a first hop naming it, is no longer
  shipped; receivers refused it anyway. Without `AuthoredBy` the selection is unchanged.
- **Only owned types are shipped**, page by page; a page of other services' types still advances the keyset,
  so the owned events behind it are reached.
- **An origin never answers its own request.** The subscription-growth backfill on a shared topic reaches its
  sender too, and answering it re-shipped the sender's own store to itself. A request whose requester is this
  service (compared without case) is ignored and counted on `redelivery_requests_ignored` with
  `reason=own_request`.

**History an earlier release split is returned.** A repair answered before these rules could carry events the asker
had written, named as the origin's, and the asker filed them under the origin. Such a surplus heals on the re-check:
the origin's own-event set proposes which held events go back to the asker's lane, and the origin's digest bucket under
that lane decides, so a real surplus is never moved
([a stream the origin archived proves its split by its bucket](#a-stream-the-origin-archived-proves-its-split-by-its-bucket)).

**Each event carries its origin stream version** ([#2932](https://github.com/whizbang-lib/whizbang/issues/2932)). A
redelivery bundle carries the version each child was appended at in its stream at the origin
(`RedeliveryComposite.InnerStreamVersions`), so a repaired event is stored with its origin stream version as a live
one is, and placed by [the precedence](../fundamentals/event-store/version-ordering#the-precedence) rather than by its
commit sequence or id. A receiver that predates the field ignores it, and a bundle from an origin that predates it
places its events as before.
{verified: TwoServiceRedeliveredEventOriginStreamVersionTests.ARepairedEvent_IsStoredWithTheVersionTheOriginAppendedItAt_AsALiveOneIsAsync, RedeliveryPumpAnswerBundlingTests.PublishAnswer_EachChildCarriesTheStreamVersionItsOriginAppendedItAtAsync, RedeliveryPumpAnswerBundlingTests.InnerStreamVersions_RoundTripOnTheWire_AndAreAbsentFromAnOlderOriginsBundleAsync}

**The backfill asks the owner.** When the consumed-type set grows, the backfill no longer broadcasts one
request every holder answers. Each new type whose owner is known from the domain claims, with a request
address, is queued for that owner alone, and each of its [paced windows](#paced-backfill) is a directed
state-only request on the owner's request topic. Only the types with no usable owner (none known, an owner that
announced no request address, or this service itself) are queued for a broadcast, which the rules above keep
cheap: in practice only the author answers.

### Re-attribution {#re-attribution}

{verified: OriginReattributionWorkerTests.Pass_HandsNonOwnedTypesToTheStoreWithTheirOwner_AndUnclaimedOnesAsUnattributedAsync, OriginReattributionWorkerTests.Pass_RunsBatchesUntilTheWalkCatchesUpAsync, OriginReattributionWorkerTests.Pass_StopsAtTheBatchesPerPassCapAsync, OriginReattributionWorkerTests.Pass_WithNoOwnedDomains_LeavesTheStoreAsItWasAsync, OriginReattributionWorkerTests.Pass_OnAnInstanceThatDoesNotHoldTheMaintainerDuty_DoesNothingAsync, OriginReattributionWorkerTests.Pass_OnABusyService_WaitsUntilMaxDeferral_ThenIsForcedThroughAsync, OriginReattributionSqlTests.Window_IsTheNextBatchByCommitSequence_WithTheTypesThatHaveNoOriginAsync, OriginReattributionSqlTests.Window_WithAChangedFingerprint_RewalksFromTheStartAsync, OriginReattributionSqlTests.Reattribute_ARowAnotherServiceOwns_TakesTheOwnerAsOrigin_AndItsDigestMovesLanesAsync, OriginReattributionSqlTests.Reattribute_AFirstHopNamingAThirdService_IsLeftAndCountedAsync, OriginReattributionSqlTests.Reattribute_ATypeWithNoKnownOwner_IsCountedAsUnattributedAndLeftAsync, OriginReattributionSqlTests.Reattribute_ReArmsTheOwnersLedgerBucketsTheRowsLandIn_AndNoOthersAsync, OriginReattributionSqlTests.Reattribute_IntoASealedLocalEpoch_RefoldsIt_AndAdvancesTheOriginGenerationAsync, OriginReattributionSqlTests.Reattribute_FromAStaleCursor_MovesNothingAndReportsNotAdvancedAsync, OriginReattributionWorkerLoopTests.ExecuteAsync_WhenAPassThrows_KeepsRunningPassesAsync, OriginReattributionWorkerLoopTests.ExecuteAsync_WhenDisabled_ParksWithoutWalkingAsync}

Following ownership stops a store from vouching for other services' history, but the misfiled events are
still in its local digest lane, and consumers' deficits for them still point at the wrong service.
Re-attribution fixes the store's own bookkeeping: it gives each such event its real author as origin. It
changes no event content.

**Where and when.** `OriginReattributionWorker` runs on the instance holding the maintainer duty, under the
housekeeping idle gate like the rest of integrity work (see [the idle gate](#integrity-idle-gate)): it waits
while the service is busy and is forced through after `Whizbang:Housekeeping:MaxDeferral`. A pass runs every
`ReattributionIntervalSeconds`, at most `MaxReattributionBatchesPerPass` batches of `ReattributionBatchSize`
rows. It runs only when the service registered owned domains; with none, it does nothing.

**The walk.** Each batch is the next rows after a durable cursor in commit-sequence order, a bounded range
scan on the commit-sequence index, never a scan of the whole store. The batch's event types that carry no
origin and are not owned here go to the store with their owner from the domain claims. The cursor moves by
compare-and-swap, so a batch overtaken by another pass is discarded whole, and the walk resumes where it
left off after a restart. When the claims map or this service's owned domains change (the **ownership
fingerprint**), the walk starts again from the beginning, so history left unattributed reaches an owner
learned later.

**What each row gets.** For a row with no origin whose type another service owns:

| The row | What happens | Counted on |
| --- | --- | --- |
| The owner is known, and the first hop names the owner, names no service, or is absent (a slim row whose first hop names no service anywhere is the exception below) | The row takes the owner as its origin (the origin's commit sequence stays empty; a later redelivery from the owner fills it, see [history received before origins were recorded](#pre-stamp-history)). Its digest leaves the local lane for the owner's lane, sealed local epochs over it are refolded (advancing the [origin generation](#origin-generation), so consumers re-verify instead of alarming), and the owner's repair-ledger buckets it lands in, per stream and the type lane, have their unhealable and exhausted marks cleared and their attempts and pending answer reset. | `origins_reattributed` |
| The owner is known, but the first hop names a third service | **Ownership is primary, the first hop only a cross-check:** the row is left as it was, and the batch logs a Warning with the count for an operator to inspect. | `reattribution_hop_disagreements` |
| No owner is known (or the domain is contested) | Left as it was, and out of the local lane logically because the lane follows ownership. Each such type is logged once. It moves when an owner announces the domain. | `origins_unattributed` |

Rows of types this service owns are never touched. An ephemeral or at-most-once row takes its owner as origin
without touching any digest, because it folds into none.

#### Events written here stay local {#events-written-here-stay-local}

{verified: EventsWrittenHereStayLocalSqlTests.Reattribute_AnEventWrittenHere_WhoseSlimRowRecordsNoService_StaysLocalAsync, EventsWrittenHereStayLocalSqlTests.Reattribute_AnEventWrittenHere_WhoseStagedFormNamesThisService_IsLeftAsync, EventsWrittenHereStayLocalSqlTests.Reattribute_AnEventWrittenHere_WhoseRouteNamesThisService_IsLeftAsync, EventsWrittenHereStayLocalSqlTests.Reattribute_HistoryWhoseRouteNamesTheOwner_TakesTheOwnerAsync, EventsWrittenHereStayLocalSqlTests.Adopt_AnEventWrittenHere_WhoseSlimRowRecordsNoService_IsRefusedAsync, EventsWrittenHereStayLocalSqlTests.Batch_AnEventWrittenHere_WhoseSlimRowRecordsNoService_IsRefusedAsync, EventsWrittenHereStayLocalSqlTests.FirstHopService_ForASlimRow_ReadsTheStagedForm_ThenTheRouteAsync}

A service does not only write events of the types it owns. A receptor's reaction to a received event (a "succeeded"
event, with an id derived from the event it answers) is often of a type in the domain of the service that sent the
trigger, and it is written here, as a local event with no origin. Re-attribution and the
[redelivery reconcile](#pre-stamp-history-first-hop) must leave such an event local, or the owner is named as the
origin of an event it never wrote: it answers "unknown" when asked for the event's position, and the event can never be
placed in the owner's lane.

The first hop is what tells the two apart, and the [slim stored form](../messaging/message-envelopes#stored-form)
keeps no service on it. So the first hop's service is read wherever the event keeps it:

1. the stored row's first hop (a full row, or a row written before the slim form);
2. else the event's route (`wh_routes`, by the route id the row carries), which keeps each hop's service;
3. else the staged full form (`wh_event_metadata_staging`), until maintenance distills it into the route.

A row that carries a route id was written after origins were recorded, so a received copy of it carries its origin. If
such a row names no service in any of the three, it was written here: re-attribution leaves it in the local lane, and a
redelivery bundle cannot give it an origin (it is counted as refused). A first hop that names this service is a
disagreement or a refusal, as before.

Rows moved before this rule (migration 594) are returned to the local lane by a one-off maintenance step: see
[events written here are returned](#events-written-here-returned).

**Options.**

| Option | Default | Meaning |
| --- | --- | --- |
| `ReattributionEnabled` | `true` | Run re-attribution at all |
| `ReattributionIntervalSeconds` | `60` | Seconds between passes; at least 1 |
| `ReattributionBatchSize` | `5000` | Rows one batch scans; at least 1 |
| `MaxReattributionBatchesPerPass` | `20` | The most batches one pass runs; at least 1 |

All bound from `Whizbang:StreamIntegrity`; a bound below 1 fails at host start naming the key
{verified: StreamIntegrityOptionsValidatorTests.Validate_AReattributionBoundBelowOne_FailsNamingTheKeyAsync}.

#### Events written here are returned {#events-written-here-returned}

{verified: WrittenHereOriginRestorationSqlTests.Restore_AReactionAndAReturn_GoBackToTheLocalLane_AndAReceivedEventStaysAsync, WrittenHereOriginRestorationSqlTests.Restore_CleansTheBookkeepingTheRowsPolluted_AndNoOtherAsync, WrittenHereOriginRestorationSqlTests.Restore_ARowItCannotProve_IsLeftAndCountedAsAmbiguousAsync, WrittenHereOriginRestorationSqlTests.Restore_ReturnsTheSealedEpochItLeft_ToTheStoreAsync, WrittenHereOriginRestorationSqlTests.Step_RestoresInBoundedBatches_LogsAndCountsEach_AndResumesFromItsCursorAsync}

Before the rule above, two kinds of event a service wrote were stored under another service's origin:

| Shape | How it got there | What it cost |
| --- | --- | --- |
| A reaction | Re-attribution moved a reaction of a type another service owns to that owner, with no origin position | The owner answered "unknown" for its position, and the event kept the owner's windows undecided |
| A return | The service's own event, carried back in another service's redelivery bundle, adopted that bundle's origin | The local lane counted it short and the other origin's lane long |

A one-off maintenance step, `written-here-origin-restoration` (migration 599), returns them. It walks the event store
once by commit sequence, up to the highest commit sequence the store held when it began, in batches of
`ReattributionBatchSize` rows and at most `MaxReattributionBatchesPerPass` batches per maintenance cycle, under the
maintainer duty and idle-gated. Each batch is its own transaction under a durable compare-and-swap cursor, so a restart
resumes and a second instance waits.

**The proof.** A row recorded under another origin whose first hop names **this** service was written here: a received
event's first hop is its writer's. The first hop's service is read as above (the row, its route, its staged full form),
and compared with this service's name, trimmed and without case. The store does not record its own name, which is why
this is a maintenance step that knows it rather than part of the migration. Without a service name the step is skipped.

**What a returned row takes with it.** Its origin and origin position are cleared, and in the same transaction:

- its digest leaves its origin's bucket and joins the local lane's, through the [one digest fold](#one-digest-fold);
- the sealed epochs it left and joined are refolded by the store's own triggers ([what keeps a seal true](#what-keeps-a-seal-true)),
  which also advance the origin generation for a local rewrite;
- its origin's recorded "unknown" answer goes, and it leaves its origin's held set, so the windows it kept undecided can
  be decided;
- both lanes' repair-ledger buckets it touched, per stream and the type lane, start their ladder afresh.

Nothing is deleted.

**What it leaves.** A row the evidence does not prove. An unpositioned row whose origin disowned it, or whose first hop
names no service anywhere, is counted as ambiguous (a Warning per origin and batch, and
`whizbang.stream_integrity.written_here_restoration_ambiguous`). The second kind is a slim row with nothing staged and
no route: under the Slim form nothing is distilled, and a route ages out after `route_idle_days`, so a genuinely
received slim row looks the same. Positioned rows with no evidence are ordinary received history and are not counted.
Such a row is not stuck for good: when its bucket reads as a surplus against that origin, the idle re-check asks the
origin for the proof this store lacks, and [an origin's answer returns it](#an-origin-proves-what-was-written-here).

Each restoration is logged at Warning per origin and counted on `whizbang.stream_integrity.written_here_origins_restored`,
tagged `shape` (`reaction` or `return`). Running it again changes nothing: a returned row has no origin and is never a
candidate. A different service name walks again from the start. `ReattributionEnabled` set to `false` turns it off with
the other attribution passes.

#### An origin proves what was written here {#an-origin-proves-what-was-written-here}

{verified: WrittenHereOriginRestorationSqlTests.SurplusCandidates_AreTheEventsUnderTheOrigin_InItsSurplusBucketsOnly_BoundedAsync, WrittenHereOriginRestorationSqlTests.HeldAsReceivedFrom_NamesOnlyTheEventsReceivedFromTheAsker_AmongThoseItAskedAboutAsync, WrittenHereOriginRestorationSqlTests.RestoreProven_ReturnsTheNamedRows_WithTheirBookkeeping_AndNoOtherAsync, WrittenHereOriginRestorationSqlTests.RestoreProven_ARowUnderAnotherOrigin_OrAlreadyLocal_IsLeftAsync, LedgerRecheckWorkerTests.RecheckTick_NamesItsSurplusCandidates_AndItsOwnId_SoTheOriginCanProveThemAsync, LedgerRecheckWorkerTests.RecheckTick_WithNoSurplusCandidates_AsksForNoProofAsync, IntegrityManifestReceptorTests.RequestReceptor_AskedAboutCandidates_NamesThoseItHoldsAsReceivedFromTheAsker_OnEveryChunkAsync, IntegrityManifestReceptorTests.RequestReceptor_ManyCandidates_LooksUpNoMoreThanTheBoundAsync, IntegrityManifestReceptorTests.RequestReceptor_WithoutTheAskersId_OrCandidates_OrAnyHeld_NamesNothingAsync, IntegrityManifestReceptorTests.ManifestReceptor_AnAnswerThatNamesEventsHeldAsReceivedFromHere_ReturnsThemToTheLocalLaneAsync, IntegrityManifestReceptorTests.ManifestReceptor_AnAnswerThatNamesNothing_MovesNothingAsync, TwoServiceWrittenHereProofTests.Recheck_AnEventTheOriginHoldsAsReceivedFromHere_IsReturnedToTheLocalLane_AndTheSurplusClearsAsync, TwoServiceWrittenHereProofTests.Recheck_AnOriginThatNamesNothing_MovesNothingAsync}

The restoration above moves a row only when its own first hop, read here, names this service. A slim row, or a row
whose route aged out, carries no such proof, so it stayed under the other origin. That origin reports only what it
wrote, so every bucket such a row lands in reads as a surplus of exactly the rows misattributed, and repair (which
claims [deficits only](#drain-claims-deficits-only)) never heals a surplus
([#2657](https://github.com/whizbang-lib/whizbang/issues/2657)). The proof exists on the other side: the origin stores
the same events as received from this service, with this service as their origin.

The exchange rides the [idle ledger re-check](#idle-ledger-recheck):

```mermaid{caption="An origin's proof: the asker names its candidates for the surplus buckets, the origin names those it holds as received from the asker, and the asker returns exactly those to its own lane before the answer is compared." tests=["LedgerRecheckWorkerTests.RecheckTick_NamesItsSurplusCandidates_AndItsOwnId_SoTheOriginCanProveThemAsync", "IntegrityManifestReceptorTests.RequestReceptor_AskedAboutCandidates_NamesThoseItHoldsAsReceivedFromTheAsker_OnEveryChunkAsync", "IntegrityManifestReceptorTests.ManifestReceptor_AnAnswerThatNamesEventsHeldAsReceivedFromHere_ReturnsThemToTheLocalLaneAsync", "TwoServiceWrittenHereProofTests.Recheck_AnEventTheOriginHoldsAsReceivedFromHere_IsReturnedToTheLocalLane_AndTheSurplusClearsAsync", "TwoServiceWrittenHereProofTests.Recheck_AnOriginThatNamesNothing_MovesNothingAsync"]}
sequenceDiagram
  participant A as Asker (re-check)
  participant O as Origin
  Note over A: Surplus rows claimed for the origin
  A->>A: Its events under the origin in those buckets (at most 500)
  A->>O: RequestIntegrityManifest (Recheck, RequesterServiceId, WrittenHereCandidates)
  O->>O: Which candidates it holds as received from the asker
  O-->>A: IntegrityManifest chunks, each with ReceivedFromRequester
  A->>A: Return exactly those ids, if still under the origin, to the local lane
  A->>A: Compare the answer, and the bucket heals
  Note over A,O: An origin on an older release names nothing, so nothing moves
```

1. **The asker names its candidates.** For the surplus rows a re-check asks about (not a deficit, with this side
   counting more than the origin reported), the re-check names the events it stores under that origin in those
   buckets, at most 500 (`RequestIntegrityManifest.MAX_WRITTEN_HERE_CANDIDATES`), and sends them as
   `WrittenHereCandidates` with its own service id as `RequesterServiceId` (`wh_integrity_surplus_candidates`).
   With no candidates, the request asks for no proof. The bound keeps one request from growing with the surplus;
   what is left is asked on the next re-check.
2. **The origin answers which it holds as received from the asker.** It looks up no more than the bound, by primary
   key (`wh_integrity_held_as_received_from`), and carries the ids it holds with that service as their origin as
   `ReceivedFromRequester` on every chunk of its answer.
3. **The asker moves exactly those, then compares.** Before any comparison, and whether or not one runs, the asker
   returns those ids to its own lane, but only the ones still stored under that origin
   (`wh_restore_proven_written_here`). The move is the restoration's own (`_wh_return_to_local_lane`, which the
   restoration walk now shares): the same digest, sealed-epoch, held-set and ledger bookkeeping
   [listed above](#events-written-here-returned). The answer's comparison then judges the bucket without them, and
   the bucket heals. Each return is logged at Information with how many of the named events moved.

**Nothing moves without that answer.** The asker never moves a row on its own evidence here, an id the origin did not
name stays, and a row already local or now under another origin is left. Nothing is deleted.

**The proof travels alone when there is nothing else to send.** The proof travels on every answer to a re-check that
named candidates. When the origin has no digest of its own to answer with (none of the type, or nothing settled in the
window) it sends the proof alone, with no digests, no watermark and no cursor; the asker returns the named events to
its own lane and compares nothing. Before, the origin stayed silent in that case and the proof went with the silence
([#2665](https://github.com/whizbang-lib/whizbang/issues/2665)). When nothing is proven either, the origin still sends
nothing. A bucket whose proof never arrives stays on the ledger and is re-checked on the normal schedule.
{verified: IntegrityManifestReceptorTests.RequestReceptor_WithNoDigestsToAnswer_StillSendsTheProof_AloneAsync, IntegrityManifestReceptorTests.RequestReceptor_WithNoDigestsToAnswer_AndNothingProven_StaysSilentAsync, IntegrityManifestReceptorTests.ManifestReceptor_AProofAloneAnswer_ReturnsTheEvents_AndComparesNothingAsync, TwoServiceWrittenHereProofTests.Recheck_TheOriginHasNoDigestsToAnswer_StillReturnsTheNamedEventsAsync, IntegrityTypeLaneWalkSqlTests.Recheck_ASurplusBucketWhoseProofNeverCame_IsReCheckedOnTheNormalScheduleAsync}

**Rolling deploys are safe.** Both fields are optional. A requester on an older release sends no candidates, and an
origin on an older release ignores them and names nothing, so nothing moves until both sides run this release
(migration 792).

##### A stream the origin archived proves its split by its bucket {#a-stream-the-origin-archived-proves-its-split-by-its-bucket}

{verified: LaneSplitProofSqlTests.HeldAsReceivedFrom_NamesAnEventItsDatabaseArchiveHoldsFromTheAskerAsync, LaneSplitProofSqlTests.RequesterLaneDigests_AreTheBucketsUnderTheAskersLane_ForTheNamedStreamsAsync, LaneSplitProofSqlTests.OwnEventIds_AreTheOriginsOwnEventsOfTheBuckets_StoredOrArchivedAsync, LaneSplitProofSqlTests.RestoreByLane_ReturnsTheEventsThatFoldToTheOriginsBucket_AndNoneWhenTheyDoNotAsync, IntegrityManifestReceptorTests.RequestReceptor_AskedAboutStreams_AnswersTheBucketsItHoldsUnderTheAskersLane_AndItsOwnEventsInThemAsync, IntegrityManifestReceptorTests.RequestReceptor_BucketsWhoseOwnEventsPassTheBound_AreLeftForALaterRecheck_WholeAsync, IntegrityManifestReceptorTests.RequestReceptor_NoBucketUnderTheAskersLane_OrNoAsker_AnswersNoneAsync, IntegrityManifestReceptorTests.ManifestReceptor_AnAnswerCarryingBucketsUnderThisLane_ReturnsWhatTheyProve_LeavingOutTheOriginsOwnAsync, TwoServiceLaneSplitRealShapeTests.AStreamArchivedWholeAtTheOrigin_SplitAcrossItsLanes_ReturnsTheConsumersEventsAndHealsAsync, TwoServiceLaneSplitRealShapeTests.AStreamWhosePrefixTheOriginCut_WithItsSplitEventsHeldWithoutAPosition_ReturnsThemAndHealsAsync, TwoServiceLaneSplitRealShapeTests.ARealSurplus_EventsTheOriginNeverHeldUnderEitherLane_IsNotReattributedAsync}

A release before [#2032](https://github.com/whizbang-lib/whizbang/issues/2032) answered a repair with every event it
held of a stream, including events it had received from the asker, all named as its own. The asker filed them under
the origin, while the origin keeps them under the asker's lane, so the asker read them as a surplus no repair resolves.
The proof above read the origin's live store only, and on the streams found split the origin had archived the stream
whole: it named nothing ([#2943](https://github.com/whizbang-lib/whizbang/issues/2943)). Since #2032
[redelivery ships only what the origin wrote](#redelivery-ships-only-what-the-origin-wrote), so no new split arises;
this heals the history an earlier release split.

1. **The archive is read too.** The origin names a candidate its database archive holds with the asker as its origin,
   as well as one it stores live (migration 1036).
2. **The origin answers its buckets under the asker's lane.** A re-check that names candidates also names their
   streams (`RequestIntegrityManifest.WrittenHereStreams`), and the origin answers the digest buckets it keeps under
   the asker's lane for those streams (`IntegrityManifest.RequesterLaneDigests`). Every cut keeps its bucket, and an
   object store keeps no per-event record of a received event's lane, so the bucket is the one exact record of what the
   origin holds as received from the asker, whatever it archived. With them it answers the ids of its **own** events
   in those buckets, stored or archived (`IntegrityManifest.OriginOwnEventIds`), up to 10,000; buckets are answered
   whole or not at all, and the rest on a later re-check.
3. **The asker proposes, the bucket decides.** For each bucket, the asker takes the events it holds under the origin
   in that bucket that are **not** among the origin's own, and returns them to its own lane only when they fold to the
   bucket exactly: both digest lanes, both id lanes and the count (`wh_integrity_restore_written_here_by_lane`). The move
   is the same as above, with the same bookkeeping.

| Choice | Why |
|---|---|
| The origin's own set proposes; its bucket decides. | An event's first hop is no evidence here: the held copies of the history found split name no service. Folding to the bucket exactly proves the set is what the origin holds under the asker's lane, nothing more and nothing less. |
| A real surplus is never moved. | Events the origin never held under either lane fold to something else, so nothing moves, and the surplus stays visible. |
| A set that does not reproduce the bucket moves nothing. | A partial match proves nothing about which events belong. |

**Rolling deploys.** The request and answer fields are new and optional. An origin on an earlier release answers no
bucket, and an asker on one asks for none; both behave as before.

##### Another service's events are never taken for this one's {#another-services-events-are-never-taken-for-this-ones}

{verified: WrittenHereOriginRestorationSqlTests.RestoreProven_AnEventWhoseFirstHopNamesTheOrigin_StaysUnderItAsync, TwoServiceLaneSplitRealShapeTests.CopiesOfTheOriginsEvents_ItHoldsUnderTheConsumersLane_StayUnderTheOriginAsync}

Both proofs above assume that an event the origin holds under the asker's lane was written by the asker. It is not
always so ([#3047](https://github.com/whizbang-lib/whizbang/issues/3047)). A service that is both a consumer and an
origin held another service's events under ids that service never stored as its own (a composite's children under the
ids a receiver derived before [#2266](https://github.com/whizbang-lib/whizbang/issues/2266)), and a release before
#2032 shipped them back, named as its own, so the writer stored the copies under the consumer's lane. The lane return
then took them for the consumer's own: it moved them into the consumer's own lane, beside their siblings held under the
writer, inside epochs the consumer had already sealed. Each move refolded those epochs and recorded a rewrite of the
consumer's history ([a rewrite lowers only the seals of the types it touched](#a-rewrite-lowers-only-the-seals-of-the-types-it-touched)),
one event type per answer, so the consumer's own consumers re-verified from far below the head.

```mermaid{caption="The writer holds copies of its own events under the consumer's lane. The lane return used to take them for the consumer's own and rewrite its sealed history; their first hop names the writer, so they now stay where they are." tests=["WrittenHereOriginRestorationSqlTests.RestoreProven_AnEventWhoseFirstHopNamesTheOrigin_StaysUnderItAsync", "TwoServiceLaneSplitRealShapeTests.CopiesOfTheOriginsEvents_ItHoldsUnderTheConsumersLane_StayUnderTheOriginAsync"]}
graph LR
    subgraph Writer["Writer (the origin)"]
        W1["X1: its own copy"]
        W2["L1: a copy shipped back,<br/>held under the consumer's lane"]
    end
    subgraph Consumer["Consumer (an origin too)"]
        C1["L1 under the writer's lane<br/>(first hop: the writer)"]
        C2["Own lane, sealed epochs"]
    end
    W2 -. "held as received from the consumer" .-> C1
    C1 -- "before: returned, a rewrite per type" --> C2
    C1 -- "now: stays, its first hop names the writer" --> C1
```

**The first hop decides.** The event records who wrote it: its first hop, read wherever it is kept (the row, its
route, its staged form; a fan-out child's only when the composite it derives from caused it), resolved to a known
origin or a service that announced owned domains. An event whose first hop names a known service other than this one
was written there, whatever lane another store keeps a copy in, and the return leaves it where it is
(`wh_restore_proven_written_here`, which both proofs end in; migration 1275). An event whose first hop names this
service, or no known service, is returned as before. A copy left under the writer is a copy of the writer's event,
and is settled with its siblings by [the handling of composite children derived before #2266](#composite-children-derived-before-2266).

##### Another service's events leave the local lane together {#another-services-events-leave-the-local-lane-together}

{verified: WrittenHereOriginRestorationSqlTests.ReturnToWriters_MovesEveryLocalRowItsFirstHopSaysAnotherServiceWrote_InOneRewriteAsync, WrittenHereOriginRestorationSqlTests.ReturnToWriters_ARowWrittenHereOrNamingNoKnownService_StaysAsync, WrittenHereOriginRestorationSqlTests.ReturnToWriters_StopsAtItsLimit_LowestPositionFirstAsync, MisattributedOriginCorrectionSqlTests.Step_ReturnsAnotherServicesEventsFromTheLocalLane_OncePerOwnershipMapAsync, MisattributedOriginCorrectionSqlTests.Step_WithOnlyTheDatabaseRegistered_ReturnsAnotherServicesEventsAsync, ConvergenceLaneSplitTests.OriginEventsAnEarlierReleaseMovedIntoTheConsumersOwnLane_GoBackToTheOrigin_InOneRewriteAsync}

What an earlier release's lane return already moved stays in the local lane until something files it under its writer.
The [re-attribution walk](#re-attribution) would, but it walks forward from a cursor that had passed those rows, and
starts over only when the ownership map changes, then one window of history per transaction: the rows would leave a
few at a time, each window recording a rewrite of its own. Left alone, such rows would also keep the lane return and
the walk taking them back and forth across lanes.

So the [`misattributed-origin-correction` step](#misattributed-origin-correction) returns them together, once per
ownership map:

1. **The candidate types** are the local lane's types (from its closed epochs and its rows above them, or from its
   stream buckets before any epoch closed) that another service owns, by the same rule the walk uses.
2. **The rows** of those types in the local lane whose first hop names a known service other than this one move to
   that service's lane, at most `ReattributionBatchSize` of them, lowest position first, in one transaction
   (`wh_integrity_return_to_writers`, migration 1276), with the walk's bookkeeping: no origin position (the writer fills
   it when asked), digests through the shared fold, a fan-out child marked as moved on its first hop's word, and both
   lanes' ledger buckets re-armed.
3. **One rewrite.** The store refolds each sealed epoch the rows left once, at commit, and records one rewrite of its
   history, naming the moved types.
4. **Once per map.** A pass that moves fewer rows than its bound records the ownership map's fingerprint in
   `wh_settings` (`integrity_returned_to_writers_fingerprint`), and the step does nothing more until the map changes.
   Each return is logged at Warning with its type and writer, and counted with the corrections.

A row whose first hop names this service, or no known service, stays: it was written here, or nothing says otherwise.

### An origin that does not own the type {#an-origin-that-does-not-own-the-type}

Re-attribution fixes events stored with **no** origin. This section is about events stored under the **wrong** one.

**The failure mode.** A redelivery bundle names the service that answered it as every child's origin. Before
[redelivery shipped only what the origin wrote](#redelivery-ships-only-what-the-origin-wrote), a service could answer
a redelivery with events it had only received, and bundles like that can still sit in a consumer's inbox after the
answering side upgrades. The consumer stored those events with the relay recorded as their origin. From then on the
owner's lane on that consumer counted short and the relay's counted long. Repair could never heal the owner's bucket:
the owner's redelivery carries events the consumer already holds, so each one is skipped as a duplicate, and the
bucket stays exactly as divergent as before. The relay's surplus is never repaired either, because surplus is
alarm-only.

```mermaid {caption="A relay answered with events the owner wrote: before, the consumer files them under the relay; after, they are stored under the owner with no origin sequence, and history already misfiled is moved by the correction step" tests=["InboxDispatchWorkerCompositeCommitTests.Redelivery_AChildOfATypeAnotherServiceOwns_IsStoredUnderTheOwner_NotTheAnsweringServiceAsync","MisattributedOriginCorrectionSqlTests.Correct_ARowUnderAnOriginThatDoesNotOwnItsType_TakesTheOwner_AndItsDigestMovesLanesAsync","MisattributedOriginCorrectionSqlTests.Correct_RefoldsTheWrongOriginsSealedEpoch_AndReArmsBothLanesAsync"]}
graph LR
    subgraph Before["Before: the bundle's origin is trusted"]
        O1["Owner<br/>wrote Orders.OrderPlaced"]
        R1["Relay<br/>only received it"]
        C1["Consumer"]
        L1["Owner's lane: short<br/>Relay's lane: long<br/>repair skipped as duplicate"]
        O1 -->|"event"| R1
        R1 -->|"bundle names Relay"| C1
        C1 --> L1
    end
    subgraph After["After: ownership decides"]
        O2["Owner<br/>owns the Orders domain"]
        R2["Relay"]
        C2["Consumer<br/>ownership map from checkpoints"]
        L2["Stored under Owner,<br/>no origin sequence;<br/>Owner's next redelivery fills it"]
        O2 -->|"checkpoint announces Orders"| C2
        R2 -->|"bundle names Relay"| C2
        C2 --> L2
    end
    class O1,O2 layer-core
    class R1,R2 layer-command
    class C1,C2 layer-read
    class L1 layer-event
    class L2 layer-core
```

#### The receive rule {#misattributed-origin-receive-rule}
{verified: InboxDispatchWorkerCompositeCommitTests.Redelivery_AChildOfATypeAnotherServiceOwns_IsStoredUnderTheOwner_NotTheAnsweringServiceAsync, InboxDispatchWorkerCompositeCommitTests.Redelivery_WithoutTheIntegrityMeter_StillStoresTheChildUnderTheOwnerAsync, InboxDispatchWorkerCompositeCommitTests.Redelivery_AChildOfATypeThisServiceOwns_KeepsTheBundlesOriginAsync, InboxDispatchWorkerCompositeCommitTests.Redelivery_WhenTheOwnershipMapCannotBeRead_KeepsTheBundlesOrigin_AndIsReconciledAsync, CompositeInboxFanoutIdentityAndSubscriptionTests.TryExpand_RedeliveryBundle_AChildTheOwnerLookupNames_IsStoredUnderTheOwnerWithNoSequenceAsync, CompositeInboxFanoutIdentityAndSubscriptionTests.TryExpand_RedeliveryBundle_WithoutAnOwnerLookup_KeepsTheBundlesOriginAsync, MisattributedOriginTests.TrueOwner_ATypeAnotherServiceOwns_IsThatOwnerAsync, MisattributedOriginTests.TrueOwner_ATypeTheNamedOriginOwns_StandsAsync, MisattributedOriginTests.TrueOwner_ATypeWithNoKnownOwner_StandsAsync, MisattributedOriginTests.TrueOwner_AContestedDomain_StandsAsync, MisattributedOriginTests.TrueOwner_ATypeThisServiceOwns_StandsAsync, MisattributedOriginTests.ForBundle_WithNoKnownOwner_IsNullAsync, MisattributedOriginTests.ForBundle_AnswersEachChildTypeAgainstTheBundlesOriginAsync}

When a redelivery bundle is expanded, each child's type is checked against this consumer's ownership map (the
[domain claims](#ownership-is-exchanged-on-the-checkpoint) other services announce on their checkpoints), through
`MisattributedOrigin`. A child whose type another known service owns is stored **under that owner**, with **no origin
sequence**: the carried sequence is a position in the relay's lane, not the owner's, so storing it would place the
event wrongly in the owner's lane. The event then counts as
[held without an origin sequence](#events-held-without-an-origin-sequence), and the owner's next redelivery fills the
sequence. Such a child is also left out of the reconcile run under the bundle's origin, so a copy this consumer already
holds never adopts the relay as its origin.

The child keeps the bundle's origin when:

- **its type has no known owner**: there is nothing better to record, and the correction below moves it once an owner
  announces the domain;
- **its domain is contested** by two services: the map uses neither claimant, as everywhere else;
- **this service owns the type**: its own events are not this check's to change;
- or the bundle's origin is the owner.

The map is read once per bundle, which is repair traffic and not the ordinary receive path. If it cannot be read, every
child keeps the bundle's origin, as before, and a Warning says the correction will pick it up later; the bundle is
still stored and reconciled. Each bundle with re-attributed children is logged at Warning with the count and the
bundle's origin, and counted on `redelivered_children_reattributed`.

**Why ownership and not the bundle.** The bundle only says who answered. Ownership is what the
[local lane](#the-local-lane-follows-ownership), checkpoints, manifests and repair targeting already follow, and it is
announced by the owner itself, so one rule decides who vouches for a type everywhere. The same helper answers for the
receive path and the correction, so they can never disagree. Ownership is the fallback, not the first question: a
child whose stored first hop names a known origin keeps that origin
([the first hop names the origin](#the-first-hop-names-the-origin), #2867).

#### Correcting history already stored {#misattributed-origin-correction}
{verified: MisattributedOriginCorrectionSqlTests.Window_IsTheNextBatchByCommitSequence_WithTheTypesRecordedUnderAnOriginAsync, MisattributedOriginCorrectionSqlTests.Window_WithAChangedFingerprint_RewalksFromTheStartAsync, MisattributedOriginCorrectionSqlTests.Correct_ARowUnderAnOriginThatDoesNotOwnItsType_TakesTheOwner_AndItsDigestMovesLanesAsync, MisattributedOriginCorrectionSqlTests.Correct_LeavesTheOwnersRows_AndTypesNotListedAsync, MisattributedOriginCorrectionSqlTests.Correct_AnOwnerThatIsThisService_IsLeftAsync, MisattributedOriginCorrectionSqlTests.Correct_RefoldsTheWrongOriginsSealedEpoch_AndReArmsBothLanesAsync, MisattributedOriginCorrectionSqlTests.Correct_FromAStaleCursor_ChangesNothingAndReportsNotAdvancedAsync, MisattributedOriginCorrectionSqlTests.WindowAndCorrection_UnderAGenericPlan_RangeScanTheCommitSequenceIndexAsync, MisattributedOriginCorrectionSqlTests.Step_CorrectsInBoundedBatches_AndResumesFromItsCursorAsync, MisattributedOriginCorrectionSqlTests.Step_ATypeThisServiceOwns_IsLeft_AndTheWalkStillAdvancesAsync, MisattributedOriginCorrectionSqlTests.Step_WithNoKnownOwner_OrSwitchedOff_TouchesNothingAsync, MisattributedOriginCorrectionSqlTests.ThePostgresDriver_RegistersTheStepAsync, DapperMisattributedOriginCorrectionTests.AnEventUnderAnOriginThatDoesNotOwnItsType_IsReattributedByTheRegisteredStepAsync}

The receive rule stops new misfiling. Events stored under the wrong origin before it are moved by the
`misattributed-origin-correction` [maintenance step](../fundamentals/workers/maintenance-steps#misattributed-origin-correction)
(`MisattributedOriginCorrectionStep`, registered by both Postgres drivers; migration 346).

- **Idle-gated and on the maintainer.** It runs in the maintenance cycle, so it runs only on a settled service, on the
  maintainer turn, and at most `MaxReattributionBatchesPerPass` batches per cycle.
- **Bounded batches.** Each batch is the next `ReattributionBatchSize` rows after a durable cursor by commit sequence
  (`wh_integrity_origin_correction_window`, a range scan on `idx_event_store_commit_sequence`), with the distinct types
  among them recorded under an origin. The step asks the ownership map for each type's owner and passes the ones with
  a different owner to `wh_integrity_correct_origins`. Each batch is its own transaction; the window holds the cursor
  row for it, so a second instance waits instead of repeating the batch, and the cursor moves by compare-and-swap.
- **What a corrected row gets.** It takes the known origin its first hop names, else the owner
  ([the first hop names the origin](#the-first-hop-names-the-origin)), with its origin sequence cleared. Its digest leaves the
  wrong origin's bucket for the owner's through [the shared fold](#one-digest-fold). The wrong origin's sealed epochs
  over its old sequences are refolded, each once; the owner's epochs do not change, because the row holds no sequence
  there yet. The ledger buckets it touched in both lanes, per stream and the type lane, are re-armed: their unhealable
  and exhausted marks, pending answer and attempts are cleared, so the owner's bucket that could never heal is asked
  for again.
- **Never deletes.** The event, its content and its place in this store are untouched; only the origin columns and the
  digests that follow from them change.
- **A changed ownership map rewalks.** The walk records the ownership fingerprint it ran under, and a new one restarts
  it from the beginning, so history misfiled under a type whose owner was learned later is still reached.
- **Visible.** Each correction is logged at Warning per type, wrong origin, owner and commit-sequence range, and counted
  on `misattributed_origins_corrected`.

It shares re-attribution's settings, because it is the same kind of walk over the same store:
`ReattributionEnabled` (off turns off both), `ReattributionBatchSize` and `MaxReattributionBatchesPerPass`. A store
where no service has announced an owned domain costs one read of the claims table per cycle.

:::warning
**A consumer that has never received checkpoints learns no owners.** The ownership map is built only from checkpoints,
so a consumer that has received none (checkpoints off at the origins, or a consumer not subscribed to any topic a
checkpoint rides) neither applies the receive rule nor corrects anything. Nothing is wrong there until it does: the
first checkpoint from each owner adds its domains, the fingerprint changes, and the correction walks the store again.
:::

#### The first hop names the origin {#the-first-hop-names-the-origin}
{verified: OriginFirstHopCorrectionSqlTests.Correct_ARowWhoseFirstHopNamesItsKnownOrigin_KeepsItsOriginAndPositionAsync, OriginFirstHopCorrectionSqlTests.Correct_ARowMovedToTheOwner_ReturnsToTheWriterItsFirstHopNames_AndForgetsTheOwnersUnknownAnswerAsync, OriginFirstHopCorrectionSqlTests.Correct_AFirstHopNamingAThirdKnownOrigin_TakesThatOriginAsync, OriginFirstHopCorrectionSqlTests.Correct_AFirstHopNamingNoKnownOrigin_FallsBackToTheOwnerAsync, OriginFirstHopCorrectionSqlTests.Correct_ANameTwoKnownOriginsShare_FallsBackToTheOwnerAsync, OriginFirstHopCorrectionSqlTests.Correct_AnOwnerAnnouncedOnlyByItsClaim_IsAKnownOriginByNameAsync, OriginFirstHopCorrectionSqlTests.Correct_ACarriedFanOutChild_FollowsTheOwner_ADerivedOneItsFirstHopAsync, OriginFirstHopCorrectionSqlTests.Correct_ACollectiveRow_FollowsTheSameRuleAsync, OriginFirstHopCorrectionSqlTests.Migration950_SendsTheWalkBackToTheStart_Once_AndTheStepReturnsEveryMovedRowToItsWriterAsync, InboxDispatchWorkerCompositeCommitTests.Redelivery_AHeldChildWhoseFirstHopNamesTheBundlesOrigin_KeepsIt_AndIsReconciledAsync, MisattributedOriginTests.ForBundle_AHeldChildsFirstHopOrigin_WinsOverTheNamespacesOwnerAsync, InboxDispatchWorkerCompositeCommitTests.Redelivery_AWritersOwnAnswer_KeepsItsOriginForEveryChild_MarkedAsync, WriterAnsweredOriginSqlTests.Correct_AChildAWriterAnsweredAbout_KeepsTheWriterAsync, WriterAnsweredOriginSqlTests.Correct_AChildItsOwnerDisowned_GoesToTheServiceThatAnsweredIt_MarkedAsync, WriterAnsweredOriginSqlTests.TheAnswerReceptor_ReturnsWhatTheOriginDisowned_ToItsAnswererAsync, WriterAnsweredOriginSqlTests.Migration952_RewalksOnce_ReturningWhatTheOwnerDisownedAsync}

A received event is recorded under the service that wrote it. When a service writes events in another service's
namespace, the namespace's owner is not their origin: the writer is, and only the writer can place them.

Whizbang decides a received event's origin by one rule (#2867):

1. **The first hop wins.** When the event's stored first hop names a service this service knows by name (an origin it
   records checkpoints from, or the owner of an announced domain), that service is the origin. A name two known
   services share names neither.
2. **Ownership is the fallback.** Only when the first hop names no known origin does the owner of the type's namespace
   take the event ([the correction from #2116](#misattributed-origin-correction)).

```mermaid{caption="One rule decides a received event's origin: a first hop that names one known service, else the namespace's owner." tests=["OriginFirstHopCorrectionSqlTests.Correct_ARowWhoseFirstHopNamesItsKnownOrigin_KeepsItsOriginAndPositionAsync","OriginFirstHopCorrectionSqlTests.Correct_AFirstHopNamingNoKnownOrigin_FallsBackToTheOwnerAsync","OriginFirstHopCorrectionSqlTests.Correct_ANameTwoKnownOriginsShare_FallsBackToTheOwnerAsync"]}
flowchart TD
  A[Received event] --> B{First hop names exactly one known service?}
  B -- yes --> C[That service is the origin]
  B -- "no, or two services share the name" --> D{The type's namespace has a known owner?}
  D -- yes --> E[The owner is the origin, with no position]
  D -- no --> F[The recorded origin stands]
  class C layer-core
  class E layer-event
  class F layer-read
```

The rule applies in both places an origin is reassigned:

- **The correction walk** (the `misattributed-origin-correction` maintenance step). An event whose first hop names its
  recorded origin stays where it is, with its position. An event recorded under another origin moves to the one its
  first hop names, with no position (that origin fills it when asked).
- **The redelivery receive path.** A child of a redelivery bundle that this service already holds, under a first hop
  that names the bundle's origin, keeps that origin, and its held copy is reconciled under the bundle, so the position
  the writer carries reaches it.

**A redelivery child and its answerer.** A child stored from a redelivery bundle carries the bundle's lineage hop as its
first hop, which names the service that answered the bundle. Before #2032 an answering service could ship events it had
only received (a relay), so that name alone is no evidence. Two things make it evidence:

- **The writer says so.** Every answer since #2032 selects only events its service wrote, and the bundle says so
  (`AnsweredByWriter`). The receiver keeps that service as every child's origin, with its position, and stores each
  child marked `EventFlags.AnsweredByWriter`, so the correction counts its first hop.
- **The owner disowns it.** A row stored from an older answer cannot say whether its answerer wrote it. But a relay only
  ever shipped events their owner wrote, and the owner places those. When the owner answers a row *unknown*, the service
  its first hop names is the only one left that can have written it: the row goes there (marked the same way) and that
  service is asked for its position. Each such move is logged at Warning
  ([events the owner disowned went to their first hop](../operations/diagnostics/error-reference#disowned-events-returned-to-their-first-hop)).

A composite's own derived children carry the first hop of the service that sent the composite, which wrote them, so
their first hop counts as it is.

**Upgrading.** The release that brings this rule sends the correction walk back to the start of the store, once
(migrations 983 and 985). In its usual idle-gated batches the walk returns every event the earlier rule moved to the
namespace's owner although its first hop named its writer. Leaving the owner forgets the owner's *unknown* answer, so the
[position fill](#filling-missing-origin-positions) asks the writer, which answers with the position. Walking again
changes nothing.

#### Composite children derived before #2266 {#composite-children-derived-before-2266}
{verified: LegacyCompositeChildIdsTests.MatchByCorrespondence_TheNullGapShape_PlacesEachChildAtItsOwnCopy_ByRankAsync, LegacyCompositeChildIdsTests.MatchByCorrespondence_OnlyTheAskedUnknownIdsAreAnswered_AndAnUnheldTypeIsLeftOutOfTheComparisonAsync, LegacyCompositeChildIdsTests.MatchByCorrespondence_AnEventTheReceiverHoldsUnderTheOriginsOwnId_IsLeftOutOfBothSidesAsync, LegacyCompositeChildIdsTests.MatchByCorrespondence_AVersionedNameOnEitherSide_ComparesVersionFreeAsync, LegacyCompositeChildIdsTests.MatchByCorrespondence_AnythingButAnExactCorrespondence_LeavesThePrefixUnknownAsync, LegacyCompositeChildIdsTests.MatchByCorrespondence_APrefixWithNoUnknownIdOrNoCopiesRead_NamesNothingAsync, LegacyCompositeChildIdsTests.MatchByCorrespondence_NullArguments_ThrowAsync, LegacyCompositeChildPositionSqlTests.PositionsOf_TheNullGapShape_PlacesEveryHeldChildAtItsOwnCopy_ByRankAsync, LegacyCompositeChildPositionSqlTests.PositionsOf_AReceiverMissingAChild_LeavesThePrefixUnknownAsync, LegacyCompositeChildPositionSqlTests.PositionsOf_ATypeMismatchAtOneRank_LeavesThePrefixUnknownAsync, LegacyCompositeChildPositionSqlTests.PositionsOf_AnEventTheOriginWroteUnderThePrefixOfAHeldTypeThatTheAskerLacks_LeavesThePrefixUnknownAsync, LegacyCompositeChildPositionSqlTests.PositionsOf_WithoutAHeldSetTheAnswerIsAsBefore_AndWithOneTheCorrespondenceAloneDecidesAsync, LegacyCompositeChildPositionSqlTests.PositionsOf_AnArchivedAndAnUnstampedCopy_AreAnsweredWithTheirStatesAsync, LegacyCompositeChildPositionSqlTests.Copies_AreTheEventsWrittenHereUnderEachPrefix_BeforeTheBoundary_EachReadBoundedAsync, LegacyCompositeChildPositionSqlTests.Copies_VisitAtMostTheBoundPerPrefix_ByPrimaryKeyRange_NeverAScanAsync, LegacyCompositeChildPositionSqlTests.Held_AreTheEventsHeldFromTheOriginUnderThePrefixOfEachUnknownAnswer_EachReadBoundedAsync, LegacyCompositeChildPositionSqlTests.TheRequestReceptor_PlacesTheNullGapShape_WithTheHeldSetTheAskerSentAsync, LegacyChildPlacementE2ETests.TheNullGapShape_AnsweredUnknownThreeTimes_IsPlacedChildByChildOnTheNextDailyAskAsync, LegacyChildPlacementE2ETests.APrefixSplitAcrossAskBatches_IsPlacedInEveryBatchAsync, OriginPositionFillSqlTests.Step_SendsEveryEventHeldFromTheOriginUnderThePrefixOfEachUnknownAnswer_AndLeavesOutAPrefixAtTheBoundAsync, RequestOriginPositionsWireTests.HeldUnderAskedPrefixes_RoundTripOnTheWireAsync, RequestOriginPositionsWireTests.AnAskWithoutTheField_ReadsAsNoTypes_AndAnAskWithAFieldThisBuildDoesNotKnow_StillReadsAsync}

Before #2266, a composite's child id hashed the child's type name exactly as the deriving path rendered it. A receiver's
typed expansion hashed its own assembly-qualified name, version included, while the origin stored the child under an id
of its own. The receiver therefore holds such a child under an id the origin never stored, and its position requests
were answered *unknown* (#2868).

**Placing by exact correspondence** ([#2962](https://github.com/whizbang-lib/whizbang/issues/2962), migration 1160).
Every derived child id keeps the composite's first 80 bits and the child's ordinal, so both sides can find a composite's
children by that prefix without reading a body.

1. **The asker sends what it holds.** When it asks again for ids the origin answered unknown, it sends, under each such
   id's composite prefix, every event it holds from that origin, with its ordinal and its version-free type
   (`RequestOriginPositions.HeldUnderAskedPrefixes`, read by `wh_legacy_held_children`). An event it
   [excluded from integrity](./integrity-exclusions) is left out (migration 1191,
   [#2991](https://github.com/whizbang-lib/whizbang/issues/2991)): an operator's exclusion, or a duplicate child excluded
   by rule because the stream already holds the origin's positioned copy. It is nothing the origin has to place, and
   sent, it made the asker hold one child more than the origin's copies and left every child of the composite unknown.
2. **The origin reads its own copies** under each prefix (`wh_legacy_child_copies`): the events it wrote there before
   the release first ran on it.
3. **It places a prefix's children only by an exact correspondence**, compared over the types the asker holds (a
   partial consumer holds only the types it consumes), with any event both sides hold under the same id left out of
   both: the same count, the same type at each rank, no duplicate ordinals, and the asker's ordinal at every rank at or
   past the origin's, by a lead that never shrinks (a null child only ever adds positions on the receiver's side).
   Then it maps them by rank, answering each asked id with its copy's state and position: placed, not stamped yet, or
   archived.
4. **Anything else leaves the whole prefix unknown**, never placed wrongly.

**The shape the old answer could not place.** A composite `[A, null, B, C]` stored before #2235 numbers its copies 0,
1, 2 at the origin (the non-null children) and 0, 2, 3 at the receiver (nulls included). Mapping by rank places B at B
and C at C. Matching ordinals, as the earlier recompute by hash did, would have put B at C's position.

**Bounds.** At most 64 held events per prefix are sent; a prefix at the bound is left out of the ask and logged by the
fill step at Warning (EventId 7), and its children stay unknown. At most 128 copies per table are read per prefix. Every
read is an ordered primary-key range, never a scan and never a body. A census row answered unknown three or more times
is placed on the next daily re-ask, with no operator exclusion.

| Choice | Why | Verified |
|---|---|---|
| Exact correspondence or nothing. | A partial match could place a child at another child's position, which is worse than unknown: an unknown child waits, a misplaced one is sealed over. | {verified: LegacyCompositeChildIdsTests.MatchByCorrespondence_AnythingButAnExactCorrespondence_LeavesThePrefixUnknownAsync, LegacyCompositeChildPositionSqlTests.PositionsOf_AReceiverMissingAChild_LeavesThePrefixUnknownAsync, LegacyCompositeChildPositionSqlTests.PositionsOf_ATypeMismatchAtOneRank_LeavesThePrefixUnknownAsync} |
| Compared over the types the asker holds. | A partial consumer holds only the types it consumes; a type it never received says nothing about the ones it did. | {verified: LegacyCompositeChildIdsTests.MatchByCorrespondence_OnlyTheAskedUnknownIdsAreAnswered_AndAnUnheldTypeIsLeftOutOfTheComparisonAsync} |
| An event both sides hold under the same id is left out of both. | It is already placed; counting it on one side only would break the correspondence. | {verified: LegacyCompositeChildIdsTests.MatchByCorrespondence_AnEventTheReceiverHoldsUnderTheOriginsOwnId_IsLeftOutOfBothSidesAsync} |
| An event the asker excluded from integrity is not sent. | It is nothing to place, and one more held child than the origin's copies breaks the correspondence for the whole composite. It still counts towards the bound, as the origin's read of its own copies counts every event. | {verified: LegacyCompositeChildPositionSqlTests.Held_LeaveOutAnEventExcludedFromIntegrity_ButStillCountItTowardsTheBoundAsync, LegacyChildPlacementE2ETests.TheNullGapShape_WithAnExcludedDuplicateChild_PlacesTheRemainingChildrenAsync} |
| Types compare version-free. | Either side may hold a versioned rendering from a build no current build renders. | {verified: LegacyCompositeChildIdsTests.MatchByCorrespondence_AVersionedNameOnEitherSide_ComparesVersionFreeAsync} |
| The receiver's ordinal may only lead, by a lead that never shrinks. | A null child adds a position on the receiver's side only; any other pattern is not the null-gap shape. | {verified: LegacyCompositeChildIdsTests.MatchByCorrespondence_TheNullGapShape_PlacesEachChildAtItsOwnCopy_ByRankAsync} |
| Bounded per prefix. | One composite of thousands of children must not make one ask unbounded; a prefix past the bound is named in the log instead. | {verified: OriginPositionFillSqlTests.Step_SendsEveryEventHeldFromTheOriginUnderThePrefixOfEachUnknownAnswer_AndLeavesOutAPrefixAtTheBoundAsync, LegacyCompositeChildPositionSqlTests.Copies_VisitAtMostTheBoundPerPrefix_ByPrimaryKeyRange_NeverAScanAsync} |

**The older-asker path.** An ask without `HeldUnderAskedPrefixes`, from an asker on an earlier release, gets the
earlier answer. For each copy under the asked id's composite, the origin recomputes the pre-#2266 id from the composite
its first hop names, its ordinal (past the 12-bit field's saturation, its rank in commit order) and the type's old
rendering, its own and the asker's (`RequestOriginPositions.TypeRenderings`), and answers the asked id that one
recomputes to. That pass rarely finds a real child: a real origin's copy names the inbound command in its first hop,
never the composite, and the receiver hashed its build's contract version of the time, which no current build renders.
It runs only when the new field is absent; with it, the correspondence alone decides.
{verified: LegacyCompositeChildIdsTests.Match_TheRealShape_TheHashPathPlacesNothingAsync, LegacyCompositeChildPositionSqlTests.PositionsOf_WithoutAHeldSetTheAnswerIsAsBefore_AndWithOneTheCorrespondenceAloneDecidesAsync, LegacyCompositeChildIdsTests.Match_AnAskedLegacyId_NamesTheOriginsCopyAtItsOrdinal_WhateverIdTheOriginGaveItAsync, LegacyCompositeChildPositionSqlTests.PositionsOf_WithTheAskersRendering_PlacesAChildItDerivedUnderAnotherBuildAsync, OriginPositionFillSqlTests.Step_SendsTheAskersOwnRenderingOfTheAskedEventsTypesAsync}

**Rolling deploys.** An origin on an earlier release ignores the field and answers as before; an asker on an earlier
release does not send it and gets the earlier answer.

##### A placed child folds under the origin's id {#a-placed-child-folds-under-the-origins-id}
{verified: PlacedChildOriginIdSqlTests.AFill_ThatNamesTheOriginsId_RecordsIt_AndEveryWindowedFoldFoldsTheOriginsIdAsync, PlacedChildOriginIdSqlTests.AFill_IntoASealedEpoch_RefoldsItUnderTheOriginsId_AtCommitAsync, PlacedChildOriginIdSqlTests.AFill_FromAnOriginThatNamesNoId_RecordsNothing_AndFoldsAsBeforeAsync, PlacedChildOriginIdSqlTests.TheRecord_AndTheFill_AreOneTransactionAsync, PlacedChildOriginIdSqlTests.AnExcludedPurgedArchivedOrRepositionedChild_StopsBeingCorrected_WithNothingToUndoAsync, PlacedChildOriginIdSqlTests.TheFold_IsAFunctionOfTheRows_NotOfHowOftenTheCorrectionIsReadOrRecordedAsync, PlacedChildOriginIdSqlTests.TheStoredStreamDigest_StillHoldsTheLegacyIds_AndIsNeverRewrittenAsync, PlacedChildRefoldChainSqlTests.ADrainWriteIntoASealedEpoch_WritesNothingMore_AndReadsTheRecordAFixedNumberOfTimes_EmptyOrPopulatedAsync, PlacedChildOriginIdReadGuardTests.NoHotWritePath_ReadsThePlacedChildRecordAsync, PlacedChildOriginIdReadGuardTests.TheRecord_IsReadOnlyThroughTheOneHelper_AndEveryWindowedFoldReadsItAsync, LegacyChildPlacementE2ETests.TheNullGapShape_WithAnExcludedDuplicateChild_FoldsTheOriginsIds_AndTheSealPassesThemAsync, LegacyCompositeChildPositionSqlTests.OriginPosition_TheOriginsId_IsOptional_InBothMixedVersionDirectionsAsync}

A child placed by correspondence keeps the legacy id it is held under. Every windowed fold hashes the event id
(`_wh_digest_lane`, combined per bucket by XOR), while the origin folds its own copy's id at that position, so the
receiver's windowed type fold never equaled the origin's and its seal never advanced past a placed child
([#2991](https://github.com/whizbang-lib/whizbang/issues/2991), migration 1192).

**The fix.** The origin answers each child it placed by correspondence (or by the older recompute) with its copy's own
id, `OriginPosition.OriginEventId`. The receiver:

1. **Records it, never re-keys.** The fill writes the position and, in the same transaction, records the legacy id, the
   origin, the origin's id and the answered position in `wh_placed_child_origin_ids`
   (`wh_record_placed_child_origin_ids`). It also touches the sealed epochs those positions sit in, so the commit
   refolds them with the record in place.
2. **Corrects through one helper.** `_wh_placed_child_corrections` reads the record joined to the event row and returns,
   per tenant, type and stream of a range of the lane, the XOR that turns each child's four digest lanes from its legacy
   id into the origin's id, with a count of 0. The epoch fold (`_wh_epoch_buckets`), the epoch-served type fold's open
   window (`compute_type_digests_epoch`), the windowed type fold's live ranges (`compute_type_digests_epoch_window`; its
   sealed run is the epochs' own folds) and both windowed stream folds add it to their own fold.
3. **Derives every removal.** The helper counts a child only while its row is still at the answered position of that
   lane, counts no superseding key and is digest-eligible, under the fold's own type filter, settle cutoff and streams.
   An excluded, purged, archived or moved child stops being corrected with nothing to undo, and a fold is a function of
   the current rows, however often the correction is read or recorded.

```mermaid{caption="A placed composite child: the fill records the origin's id beside its position, and every windowed fold and the epoch refold read the correction, so the window equals the origin's." tests=["PlacedChildOriginIdSqlTests.AFill_ThatNamesTheOriginsId_RecordsIt_AndEveryWindowedFoldFoldsTheOriginsIdAsync", "PlacedChildOriginIdSqlTests.TheRecord_AndTheFill_AreOneTransactionAsync", "PlacedChildOriginIdReadGuardTests.TheRecord_IsReadOnlyThroughTheOneHelper_AndEveryWindowedFoldReadsItAsync"]}
flowchart LR
  A["Origin answers position + its own id"] --> F["Fill: position written"]
  F --> R["Record: legacy id, origin id, position (same transaction)"]
  R --> T["Touch sealed epochs"]
  T --> C["Commit refold reads the helper"]
  R --> W["Windowed folds read the helper"]
  C --> S["Window equals the origin's; the seal passes"]
  W --> S
```

| Choice | Why | Verified |
|---|---|---|
| Record the origin's id beside the position; never re-key the event. | The id the event is stored under is what the inbox's dedup, the perspectives, the archive and every other reader of the row know it by. Re-keying would rewrite all of them; a correction leaves every one as it is. | {verified: PlacedChildOriginIdSqlTests.AFill_ThatNamesTheOriginsId_RecordsIt_AndEveryWindowedFoldFoldsTheOriginsIdAsync} |
| The record and the fill are one transaction. | A position without its origin's id folds the legacy id, and an id recorded for a position never written corrects nothing; neither half may outlive the other. | {verified: PlacedChildOriginIdSqlTests.TheRecord_AndTheFill_AreOneTransactionAsync} |
| A correction derived from the rows, not a bookkept adjustment. | A stored adjustment would have to be undone by every path that excludes, purges, archives or moves the event. Joined to the row on every read, it simply stops applying. | {verified: PlacedChildOriginIdSqlTests.AnExcludedPurgedArchivedOrRepositionedChild_StopsBeingCorrected_WithNothingToUndoAsync, PlacedChildOriginIdSqlTests.TheFold_IsAFunctionOfTheRows_NotOfHowOftenTheCorrectionIsReadOrRecordedAsync} |
| One helper, and every windowed fold reads it. | The folds that hash an event id over a window of origin positions were found by machine; a fold that skipped the correction would disagree with the others. A guard fails if one stops reading it, or if anything else reads the record. | {verified: PlacedChildOriginIdReadGuardTests.TheRecord_IsReadOnlyThroughTheOneHelper_AndEveryWindowedFoldReadsItAsync} |
| The epoch fold reads it, though a drain write can reach the epoch fold. | A write that lands in a sealed epoch refolds that epoch at commit ([what keeps a seal true](#what-keeps-a-seal-true)), and the refold must keep the correction or it would undo it. The read is one range of the record's index, bounded by the lane and the epoch, once per fold of the epoch however many rows the drain stores, and nothing is written: with the record empty or populated the chain writes exactly what it wrote before, and with it empty the refold is the plain fold of the epoch's events. The emit, claim and inbox store paths never read the record. | {verified: PlacedChildRefoldChainSqlTests.ADrainWriteIntoASealedEpoch_WritesNothingMore_AndReadsTheRecordAFixedNumberOfTimes_EmptyOrPopulatedAsync, PlacedChildOriginIdReadGuardTests.NoHotWritePath_ReadsThePlacedChildRecordAsync} |

**Mixed versions.** The field is optional in both directions. An origin on an earlier release answers no id: the
receiver places the child as before, records nothing, and the child folds under its own id, so its window is reported
and never sealed over. A receiver on an earlier release ignores the field.
{verified: PlacedChildOriginIdSqlTests.AFill_FromAnOriginThatNamesNoId_RecordsNothing_AndFoldsAsBeforeAsync, LegacyCompositeChildPositionSqlTests.OriginPosition_TheOriginsId_IsOptional_InBothMixedVersionDirectionsAsync}

**The stored digest.** The stored per-stream digest (`wh_stream_digests`) is kept by the event store's own fold under
the id each event is held under, and is never rewritten: it differs from the origin's by exactly the placed children.
Its readers name that difference as known ([below](#a-stored-digest-differing-only-by-placed-children-is-known)).
{verified: PlacedChildOriginIdSqlTests.TheStoredStreamDigest_StillHoldsTheLegacyIds_AndIsNeverRewrittenAsync}

###### A placed child without its origin's id is asked for it again {#a-placed-child-without-its-origins-id-is-asked-for-it-again}

{verified: PlacedChildReaskSqlTests.Ask_TakesThePlacedChildrenOfAnIdentityStream_AtMostThreeTimes_WithADoublingWaitAsync, PlacedChildReaskSqlTests.Ask_ForgetsAChildOnceItsIdIsRecorded_AndAsksNothingWithoutAnIdentityRowAsync, PlacedChildReaskSqlTests.Ask_AChildTheOriginAnswered_IsNotAskedAgain_AndOneWhoseAnswerWasLostIsAsync, PlacedChildReaskSqlTests.HeldSet_IsWhatTheAskerHoldsUnderTheAskedIdsPrefixesAsync, PlacedChildReaskSqlTests.Release_RemovesOnlyTheIdentityRowsOfTheGivenEventsStreamsAsync, PlacedChildReaskSqlTests.AnIdentityRow_ExplainsItsWindow_AsAnUncomparableRowDoesAsync, PlacedChildReaskSqlTests.Fill_RecordingAPlacedChildsOriginId_ReleasesItsStreamsIdentityRow_AndTheReaskForgetsItAsync, PlacedChildReaskSqlTests.Fill_AnAnswerNamingNoOriginId_LeavesTheIdentityRowAsync, PlacedChildReaskSqlTests.Fill_AnAnswerWithStreamVersions_RecordsItsOriginOnce_AndOnlyThenAreItsChildrenAskedAsync, OriginPositionFillSqlTests.Step_AsksThePlacedChildrenOfAnIdentityStream_WithTheHeldSetOfTheirOwnPrefix_AndOnceAsync, OriginPositionFillSqlTests.Step_AStreamVersionAskOfOnlyReaskedChildren_IsNotSentAsync}
A child placed while either side ran a release that kept no origin id for it (an origin before migration 1192 named
none; an earlier consumer release dropped it) folds under its legacy id, and its stream is recorded as an
[equal-count difference](#an-equal-count-difference-seen-the-same-way-twice). Once both sides run this release, the
position fill asks the origin again (migration 1305):

- **What is asked.** Each event of an origin, held in a stream recorded that way, that shares its composite prefix with
  another held event and has no origin id recorded. The fill sends it with the held set of the asked prefixes, so the
  origin places each child by correspondence and names its own id, which the fill records.
- **Only an origin that answers as this release.** An origin is asked only once it has answered this service as a
  release that names its ids does: a positions answer carrying stream versions (#2994, which came after the ids of
  1192). An origin still on an earlier release, which names no id, is never asked. An origin that answers is
  recorded once (`wh_origin_answers_ids`); a child it answered is not asked again, so only a child whose answer was
  lost is.
- **Bounded.** Each child is asked at most three times, the wait doubling after each ask from
  `OriginPositionFill.UnknownRecheckAfter`. An answer that names no id leaves the identity row in place.
- **Recording the id releases the stream.** Once the fill records origin ids for a stream's children, the stream's
  identity row is removed, so the next audit compares the stream again and finds it equal; the children stop being
  asked. A recorded stream seen the same way again before that is left out of the report without a second warning.

**Cost.** The ask reads the ledger's identity rows (few) and their streams' held events through the stream index, once
per fill cycle; nothing on the emit, claim, inbox or apply path. **Rolling deploys.** An earlier release neither asks
nor records identity rows. An origin rolled back after it answered as this release answers without its ids, and the
child is asked at most three times.

##### A stored digest differing only by placed children is known {#a-stored-digest-differing-only-by-placed-children-is-known}
{verified: PlacedChildStoredDigestSqlTests.TheStoredDigest_DiffersOnlyByThePlacedChildren_AndTheStoredCorrectionSaysExactlyThatAsync, PlacedChildStoredDigestSqlTests.TheStoredDigestHeal_ProvesAStreamExplainedByItsPlacements_AndNeverOneWithAnotherDifferenceAsync, PlacedChildStoredDigestSqlTests.AStreamWithNoPlacement_IsHealedOnlyByItsOwnStoredDigest_AsBeforeAsync, IntegrityPlacementExplanationTests.Explains_OnlyADigestEqualToTheOriginsOnceCorrected_WithTheSameCountAsync, IntegrityPlacementExplanationTests.Record_CountsTheKnownBuckets_ByOriginAndLevel_AndNothingWhenThereAreNoneAsync, IntegrityPlacementExplanationTests.ForAsync_AWholeHistoryAnswer_ReadsTheCorrectionsOfTheBucketsThatDiffer_ByStreamAndByTypeAsync, IntegrityPlacementExplanationTests.ForAsync_AWindowedAnswer_NothingThatDiffers_OrNoStore_ExplainsNothingAsync, LegacyChildPlacementE2ETests.TheNullGapShape_WithAnExcludedDuplicateChild_FoldsTheOriginsIds_AndTheSealPassesThemAsync}

The windowed folds read a placed child under its origin's id, but the stored per-stream digest still folds the legacy
id. Two paths read the stored digest: the comparison of a table-level manifest (the whole-history answer an older peer
asks for, at the type level and the stream level), and the stored-digest heal that closes a ledger row whose bucket the
stored digest proves ([an archived stream is healed by its stored digest](#an-archived-stream-is-healed-by-its-stored-digest),
and its [re-check on a back-off](#a-repair-given-up-on-is-asked-again-on-a-back-off)). Until
[#3035](https://github.com/whizbang-lib/whizbang/issues/3035) (migrations 1240 to 1242) both reported a stream holding
placed children on every pass, and the heal never closed its rows.

**The rule.** The stored digest is not re-keyed and no writer changes: every writer of it runs on the emit or inbox
path. Its readers name the difference instead, exactly:

1. **The correction.** `wh_placed_child_stored_corrections` returns, per bucket (by stream, or per tenant and type under
   the empty stream), the XOR that reads each recorded child of the bucket under its origin's id in all four lanes,
   count unchanged. It counts a child the stored digest still folds: one stored at its answered position, counting no
   superseding key and digest-eligible, and one a cut removed and carried
   ([below](#a-placed-child-archived-after-its-placement)).
2. **Known, explained by placement.** A bucket whose stored digest equals the origin's once the correction is applied,
   in both hash lanes and with the same count, differs from it only by the placements. The table-level comparison
   (`IntegrityPlacementExplanation`) treats it as matched: nothing is reported, no stream is drilled down into, nothing
   asks repair for it, and its ledger row is healed. It logs the buckets at Information and counts them in
   `whizbang.stream_integrity.placement_explained_buckets`, tagged by origin and level.
3. **The heal.** `_wh_integrity_local_matches_origin`, which every ledger heal comparing the stored digest reads, matches
   a bucket whose stored digest equals the origin digest as it is or once the correction is applied, so a row of such a
   stream is closed.

```mermaid{caption="A stored digest compared with the origin's: a difference the placements explain exactly is known and healed, anything else is reported." tests=["PlacedChildStoredDigestSqlTests.TheStoredDigestHeal_ProvesAStreamExplainedByItsPlacements_AndNeverOneWithAnotherDifferenceAsync", "IntegrityPlacementExplanationTests.Explains_OnlyADigestEqualToTheOriginsOnceCorrected_WithTheSameCountAsync"]}
flowchart LR
  O["Origin's stored digest"] --> C{"Equal to mine?"}
  M["My stored digest (legacy ids)"] --> C
  C -- yes --> K["Matched"]
  C -- no --> X["Apply the placements' correction"]
  X --> E{"Equal, lanes and count?"}
  E -- yes --> N["Known, explained by placement: not reported, row healed"]
  E -- no --> D["A difference: reported, repaired"]
```

| Choice | Why | Verified |
|---|---|---|
| Name the difference; never re-key the child or correct the stored digest. | Every writer of the stored digest would need the correction, most of them on the emit and inbox paths, where a per-row read of the record is not allowed, and a persisted correction would have to be undone by every path that excludes, purges, archives or moves the event. The readers are few and off the hot paths. | {verified: PlacedChildOriginIdSqlTests.TheStoredStreamDigest_StillHoldsTheLegacyIds_AndIsNeverRewrittenAsync, PlacedChildOriginIdReadGuardTests.NoHotWritePath_ReadsThePlacedChildRecordAsync} |
| The explanation is exact. | Equality after the correction, in both lanes and with the same count, leaves no room for anything else: a missing event, an extra one or a child the origin no longer counts is still reported. | {verified: PlacedChildStoredDigestSqlTests.TheStoredDigestHeal_ProvesAStreamExplainedByItsPlacements_AndNeverOneWithAnotherDifferenceAsync, IntegrityPlacementExplanationTests.Explains_OnlyADigestEqualToTheOriginsOnceCorrected_WithTheSameCountAsync} |
| Read only when a bucket differs, and only for a whole-history answer. | A comparison where everything matches reads nothing more; a windowed answer needs nothing, since its folds already read each child under the origin's id. | {verified: IntegrityPlacementExplanationTests.ForAsync_AWindowedAnswer_NothingThatDiffers_OrNoStore_ExplainsNothingAsync} |
| Counted and logged, never reported. | An operator can still see that a stream holds placed children, without an alarm or a ledger row that nothing could ever close. | {verified: IntegrityPlacementExplanationTests.Record_CountsTheKnownBuckets_ByOriginAndLevel_AndNothingWhenThereAreNoneAsync, LegacyChildPlacementE2ETests.TheNullGapShape_WithAnExcludedDuplicateChild_FoldsTheOriginsIds_AndTheSealPassesThemAsync} |

**Mixed versions.** The correction is read by this service, against any origin's answer: an older peer's table-level
manifest request is answered as before, and its answer is compared with the correction. An instance of an earlier
release compares without it and reports such a stream, as before.

##### A placed child archived after its placement {#a-placed-child-archived-after-its-placement}
{verified: PlacedChildStoredDigestSqlTests.AChildArchivedAfterPlacement_IsStillKnown_AndEveryEpochRefoldedAfterTheCutFoldsTheOriginsIdAsync, PlacedChildStoredDigestSqlTests.AChildArchivedInAnOpenEpoch_IsReadUnderTheOriginsId_ByTheOpenWindowAndTheWindowedFoldAsync, PlacedChildStoredDigestSqlTests.ARestoredStream_IsCorrectedByItsRowsAgain_AndRefoldsAsBeforeTheCutAsync, PlacedChildRefoldChainSqlTests.ADrainWriteIntoASealedEpoch_WritesNothingMore_AndReadsTheRecordAFixedNumberOfTimes_EmptyOrPopulatedAsync}

A cut ([cuts carry their digest](#cuts-carry-their-digest)) removes a placed child's row and carries its digest under the
id it was held under: the stream's bucket keeps it, and the epoch it sat in records it in `wh_digest_epoch_removed`. The
correction of 1192 is read from the row, which is gone, so an epoch refolded after the cut read the legacy id again and
its window disagreed with the origin's for good.

**The rule** (migration 1240). The record keeps each child's bucket (tenant, type, stream), written by the fill. A child
with a record and no row, its bucket recorded and no exclusion mark, is one a cut carried: a cut carries only
digest-eligible events. `_wh_placed_child_epoch_corrections` corrects it beside the children still stored, in one read
of the record, and the type-level folds read it with the removed rows they count: the epoch fold for its epoch, the
open window for the epochs above the frontier, and the windowed type fold for each removed row its window counts, and
for nothing else. The stored-digest correction counts it too, so the stream stays known. A restore puts the row back
and takes its part out of the removed row, and the child is corrected by its row again, never twice.

**Known limit.** A child archived after migration 1192 and before 1240 has no bucket recorded, so it is not corrected:
its window is reported, never sealed over.

##### A placed child excluded after its placement {#a-placed-child-excluded-after-its-placement}
{verified: PlacedChildStoredDigestSqlTests.AChildExcludedAfterPlacement_LeavesTheOriginsAnswerUnderTheOriginsId_AndIsCorrectedNoMoreAsync}

An exclusion ([integrity exclusions](./integrity-exclusions#cross-service-agreement)) takes the event out of this side's
folds, and the comparison removes the same event from the origin's answer by its lanes. Those were the mark's own id,
the legacy id for a placed child, while the origin counts its copy under its own. The adjusted answer kept the copy and
lost an id the origin never held, so every window holding the child was reported.

**The rule** (migration 1241). `wh_integrity_exclusion_adjustment` removes a mark on a placed child under the origin's
id the record names for the position the mark holds; any other mark under its own id. The excluded child leaves the
stored digest and every fold, and stops being corrected.

#### An origin answers every request {#an-origin-answers-every-request}
{verified: RedeliveryRequestReceptorTests.Receptor_ARequestForATypeItDoesNotOwn_IsAnsweredWithAnEmptyBundleNamingItNotServedAsync, RedeliveryRequestReceptorTests.Receptor_ARequestForOwnedAndUnownedTypes_ShipsTheOwned_AndNamesTheRestOnTheLastBundleAsync, RedeliveryRequestReceptorTests.Receptor_ARequestForOwnedTypesOnly_NamesNothingNotServedAsync, RedeliveryRequestReceptorTests.Receptor_EmptySelection_AnswersWithOneEmptyBundleAsync, RedeliveryRequestReceptorTests.Receptor_AnAnswerThatSelectsNothing_EndsWithOneEmptyBundleAsync, RedeliveryPumpWindowTests.CompleteWhole_AnAnswerThatCarriedNothing_PublishesOneEmptyLastBundleAsync, RedeliveryPumpWindowTests.CompleteWhole_AfterBundles_NamesTheTypesNotServedOnTheLastBundleOnlyAsync, RedeliveryReconcilerNotServedTests.Reconcile_AnAnswerNamingATypeNotServed_ForgetsThatOriginsRowsOfItAloneAsync, RedeliveryReconcilerNotServedTests.NotServedEventTypes_RoundTripsOnTheWire_AndIsAbsentFromAnOlderOriginsBundleAsync}

An origin ships only events of the types it owns, even among the events it wrote
([redelivery ships only what the origin wrote](#redelivery-ships-only-what-the-origin-wrote)). A service can still
write events of a type outside its owned domains, such as the events a saga hook emits, and a consumer's comparison can
then ask that origin for them.

**The failure mode.** The origin selected the events, dropped every one of them as not its own, and, with nothing left
to ship, sent nothing at all. The requester could not tell silence from a slow answer, so it waited out each answer
timeout and asked again until the row's repair budget was spent. The exhausted row then
[held the origin's seal](#an-origin-that-does-not-own-the-type) and the unhealed gauge for good, while every request for
the origin's own types from the same origin was answered
([#2703](https://github.com/whizbang-lib/whizbang/issues/2703)).

**The rule.** Every request the origin serves ends with a bundle:

- An answer that carried events ends as before, with its last bundle.
- An answer that carried nothing ends with **one empty bundle**: no events, the window the request asked for, and its
  place as the answer's only and last bundle.
- The last bundle names the requested types the origin does not serve (`RedeliveryComposite.NotServedEventTypes`),
  each once. A request that named no type, or only types the origin owns, names none.

**What the requester does with it.** On receipt, the requester forgets its repair-ledger rows of the named types
**under that origin only**: no answer from it will ever bring them. Another origin's rows of the same type, and the
origin's rows of every other type, stay. The rows go through the same call the audit's ownership sweep uses
(`IntegrityForgetNonOwnerLedgerRowsAsync`), logged at Information with the count, the origin and the types. If the
ledger cannot be reached, a Warning names the origin and the types, and the rows are left to the
[age-out](#a-type-no-service-owns).

**Older peers in a rolling deploy.** The field is optional and additive. An older requester ignores it and expands the
empty bundle to no events, so nothing changes there. An older origin never sends it, so a newer requester forgets
nothing on its account and relies on the age-out.

##### Design choices {#an-origin-answers-every-request-design-choices}

| Choice | Why | Verified |
|---|---|---|
| An answer that carried nothing is still published, as one empty bundle | Silence is indistinguishable from a slow answer; the requester would spend its whole repair budget waiting | {verified: RedeliveryRequestReceptorTests.Receptor_EmptySelection_AnswersWithOneEmptyBundleAsync} |
| The types not served ride the answer's last bundle only | The last bundle is the one the requester knows ends the answer; earlier bundles stay as they were | {verified: RedeliveryPumpWindowTests.CompleteWhole_AfterBundles_NamesTheTypesNotServedOnTheLastBundleOnlyAsync} |
| The requester forgets the rows rather than marking them unhealable | A row repair gave up on still holds the origin's seal; a forgotten row holds nothing, and a later comparison that still finds a divergence records it afresh | {verified: RedeliveryReconcilerNotServedTests.Reconcile_AnAnswerNamingATypeNotServed_ForgetsThatOriginsRowsOfItAloneAsync} |
| A new optional field, not a new message | An older requester reads the bundle it already handles and ignores the field; no peer needs to upgrade first | {verified: RedeliveryReconcilerNotServedTests.NotServedEventTypes_RoundTripsOnTheWire_AndIsAbsentFromAnOlderOriginsBundleAsync} |

#### Ledger rows filed under an origin that does not own the type {#non-owner-ledger-rows}
{verified: IntegrityLedgerForgetNonOwnerSqlTests.Forget_RemovesEveryRowOfAJudgedPair_AndKeepsTheRestAsync, IntegrityLedgerForgetNonOwnerSqlTests.Forget_WhenNothingIsJudged_RemovesNothingAsync, IntegrityLedgerForgetNonOwnerSqlTests.Forget_AnEmptyPairList_RemovesNothingAsync, IntegrityLedgerForgetNonOwnerSqlTests.Forget_ANullJudge_ThrowsAsync, IntegrityLedgerForgetNonOwnerSqlTests.Forget_ACanceledCall_IsCanceled_NotSwallowedAsync, IntegrityLedgerForgetNonOwnerSqlTests.Forget_ThroughAThroughputGatedCoordinator_ForgetsAsync, IntegrityLedgerForgetNonOwnerSqlTests.Forget_WithTheFunctionsUnavailable_ForgetsNothing_AndDoesNotThrowAsync, IntegrityAuditWorkerBranchCoverageTests.RunAuditOnce_LedgerRowsOfAnOriginThatDoesNotOwnTheType_AreForgottenAsync, IntegrityAuditWorkerBranchCoverageTests.RunAuditOnce_WithNoNonOwnerRows_LogsNothingAboutThemAsync, IntegrityDomainOwnershipTests.IsNotAuthoritative_ATypeAnotherServiceOwns_IsNotTheAdvertisingOriginsAsync, IntegrityDomainOwnershipTests.IsNotAuthoritative_ATypeThisServiceOwns_IsNoOtherOriginsAsync, IntegrityDomainOwnershipTests.IsNotAuthoritative_AnOriginTheMapNamesAsOwner_StandsEvenInADomainThisServiceAlsoOwnsAsync, IntegrityDomainOwnershipTests.IsNotAuthoritative_WithoutTheLocalDomains_ThrowsAsync, IntegrityManifestReceptorTests.ManifestReceptor_DigestsOfATypeThisServiceOwns_AreNotComparedAsync}

The receive rule and the correction fix **events**. A second leftover is in the **repair ledger**. Before comparisons
ignored a non-owner's digests (see [ownership is exchanged on the checkpoint](#ownership-is-exchanged-on-the-checkpoint)),
a service that held events it had only received still reported them as its own, and consumers recorded deficit rows
under that service: for types another service owns, and for types the consumer owns itself. The consumer holds exactly
the events the owner reports; only the row is wrong.

**Why those rows never cleared.** Nothing compares them again:

- An origin's answer now leaves out every type it does not own, so a re-check or a repair answer from the non-owner
  carries nothing for the row's type.
- A comparison only touches the buckets an answer names, and the owner's answers land under the owner's id, not the
  non-owner's.
- The [idle re-check](#idle-ledger-recheck) asks only origins that still send checkpoints, and gets the same answer.

With automatic repair on, the repair stores nothing new, so the row is [marked unhealable](#unhealable-buckets) and
holds `whizbang.stream_integrity.unhealed_buckets` up for good.

**Why a re-arm would not help.** Re-arming clears a row's marks and attempts so it is claimed again, which is right
for a bucket whose events were moved (the correction above does that). For these rows nothing was misfiled: re-armed,
the row is claimed, the non-owner is asked, its answer leaves the type out, and the row is marked unhealable again.
The row itself is the error, so it is forgotten.

**The rule: `IntegrityDomainOwnership.IsNotAuthoritative`.** An origin's count of a type does not stand when:

- the ownership map names **a different owner** for the type; or
- the map names **no owner** and the type is in one of **this service's own owned domains**
  (`RoutingOptions.OwnedDomains`).

The second case closes a self-announcement gap. The map is built from the checkpoints **other** services send; a
service never announces its own domains to itself, so for its own types the map is silent, and without the local
check any older origin reporting them would stand. An origin the map does name as owner **stands even in a domain this
service also owns**: two services claiming one domain is a contest the checkpoint reports
(`ownership_conflicts`), not a verdict either way.

**The sweep.** Each audit cycle, after [rows outside the surface are forgotten](#rows-outside-the-surface-are-forgotten),
the integrity audit:

1. lists the distinct (origin, type) pairs the ledger holds, each with its origin's last report
   (`wh_integrity_ledger_origin_types`, migration 370, given the last report by 372);
2. judges each pair once with `IsNotAuthoritative`, using the domain claims and this service's own owned domains,
   and ages out the pairs of [a type no service owns](#a-type-no-service-owns) whose origin has fallen silent;
3. forgets every row of the judged pairs, in every tenant and stream (`wh_integrity_forget_origin_types`), and logs
   the count at Information.

Ownership is decided in application code, so the SQL never restates the nested-domain rule and the sweep can never
disagree with the comparison. The second statement is skipped when nothing is judged. The sweep is best-effort: if it
cannot reach the ledger it logs a Warning, forgets nothing, and the next cycle tries again. A store with no ledger
forgets nothing.

**The comparisons follow the same rule.** A manifest's digests that are not authoritative under `IsNotAuthoritative`
are not compared, and neither are the checkpoint buckets the gap tracker would count, so an origin that has not
upgraded cannot re-create a row the sweep forgot. See [one ownership judgment](#one-ownership-judgment).

**After upgrading.** Migration 370 adds the two functions and changes no data. The rows already on a ledger are
forgotten on the first audit cycle after the upgrade, so no one-time data step is needed, and nothing is configured.
Expect `whizbang.stream_integrity.unhealed_buckets` (and possibly `oldest_unhealed_age_seconds`) to drop by those rows
on that cycle; the drop is the false backlog leaving, not a heal.

##### Design choices {#non-owner-ledger-rows-design-choices}

Each choice below is locked by the test beside it, which fails if the behavior flips.

| Choice | Why | Verified |
|---|---|---|
| A non-owner's ledger rows are forgotten, not re-armed | Its answers leave the type out, so a re-armed row is asked again, answered with nothing and marked unhealable again | {verified: IntegrityAuditWorkerBranchCoverageTests.RunAuditOnce_LedgerRowsOfAnOriginThatDoesNotOwnTheType_AreForgottenAsync, IntegrityLedgerForgetNonOwnerSqlTests.Forget_RemovesEveryRowOfAJudgedPair_AndKeepsTheRestAsync} |
| A type in this service's own owned domains is no other origin's to report | A service never announces its own domains to itself, so the map alone is silent for its own types | {verified: IntegrityDomainOwnershipTests.IsNotAuthoritative_ATypeThisServiceOwns_IsNoOtherOriginsAsync, IntegrityManifestReceptorTests.ManifestReceptor_DigestsOfATypeThisServiceOwns_AreNotComparedAsync} |
| An origin the map names as owner stands, even in a domain this service also owns | A double claim is a contest to fix in configuration, not a verdict against either claimant | {verified: IntegrityDomainOwnershipTests.IsNotAuthoritative_AnOriginTheMapNamesAsOwner_StandsEvenInADomainThisServiceAlsoOwnsAsync} |
| Ownership is judged in application code; the SQL only lists pairs and deletes the judged ones | One helper decides for the sweep and the comparison, so they cannot disagree and the SQL does not restate the nested-domain rule | {verified: IntegrityLedgerForgetNonOwnerSqlTests.Forget_WhenNothingIsJudged_RemovesNothingAsync, IntegrityAuditWorkerBranchCoverageTests.RunAuditOnce_LedgerRowsOfAnOriginThatDoesNotOwnTheType_AreForgottenAsync} |
| A sweep every audit cycle, no one-time data step | Existing rows go on the first cycle after upgrade, and any row an older origin leaves later goes on the next | {verified: IntegrityAuditWorkerBranchCoverageTests.RunAuditOnce_LedgerRowsOfAnOriginThatDoesNotOwnTheType_AreForgottenAsync} |
| A failed sweep forgets nothing and does not throw | The audit cycle keeps running; the next cycle sweeps | {verified: IntegrityLedgerForgetNonOwnerSqlTests.Forget_WithTheFunctionsUnavailable_ForgetsNothing_AndDoesNotThrowAsync, IntegrityLedgerForgetNonOwnerSqlTests.Forget_ACanceledCall_IsCanceled_NotSwallowedAsync} |

#### A type no service owns {#a-type-no-service-owns}
{verified: IntegrityDomainOwnershipTests.HasNoOwner_ATypeNoClaimAndNoOwnDomainContains_HasNoOwnerAsync, IntegrityDomainOwnershipTests.HasNoOwner_WithoutTheLocalDomains_ThrowsAsync, IntegrityAuditWorkerBranchCoverageTests.RunAuditOnce_UnownedTypeRowsOfAnOriginSilentPastTheThreshold_AreForgottenAsync, IntegrityAuditWorkerBranchCoverageTests.RunAuditOnce_UnownedTypeRowsOfThisServicesOwnDomain_AreForgottenWhateverTheOriginsSilenceAsync, IntegrityLedgerUnownedAgeOutSqlTests.Read_ReportsEachPairsOwnLastReport_NeverTheOriginsCheckpointAsync, IntegrityLedgerUnownedAgeOutSqlTests.Forget_ARowOfAnUnownedTypeReportedTenDaysAgo_GoesThoughItsOriginCheckpointsOtherTypesTodayAsync, IntegrityLedgerUnownedAgeOutSqlTests.Forget_ThePairsTheJudgeAgesOut_GoesWithTheOthersInOneSweepAsync, StreamIntegrityOptionsValidatorTests.UnownedTypeOriginSilence_DefaultsToSevenDaysAsync, StreamIntegrityOptionsValidatorTests.Validate_AnUnownedTypeSilenceBelowOneDay_FailsNamingTheKeyAsync}

The sweep above forgets rows whose origin is **not** the owner. A third case is a type with **no** owner: no claim in
the ownership map contains it (or the most specific one is contested), and it is outside this service's own owned
domains (`IntegrityDomainOwnership.HasNoOwner`). Such a type is compared against the origin that reports it, taking
that origin at its word, so while the origin keeps reporting, its next comparison heals or refreshes the row.

**Why those rows could stay for good.** Once that origin stops reporting (it was retired, renamed, or moved its events
to another service), nothing compares the row again, and there is no owner to repair it. The row holds
`whizbang.stream_integrity.unhealed_buckets` up exactly like a non-owner's row.

**The rule.** In the same sweep, the audit also forgets every row of an (origin, type) pair when the type has no owner
**and** the pair's last report is older than `Whizbang:StreamIntegrity:UnownedTypeOriginSilenceDays` (default **7**).
The pair's last report is the latest report across its rows on the ledger (`last_reported_at`, or `first_seen_at` for a
row never reported again). A comparison that still sights the pair's bucket refreshes it, so a pair its origin still
reports is never silent.

**The origin's checkpoints do not count.** Migration 372 took the later of the origin's last checkpoint and the
pair's report. An origin that checkpoints the types it owns every cycle then never read as silent, however long ago it
last said anything about the unowned type, so that type's rows (asked for until their budget ran out, never answered)
pinned the origin's seal for good. A checkpoint is evidence the origin is alive, not that it still answers for the type.
Migration 799 judges each pair by its own reports only
([#2703](https://github.com/whizbang-lib/whizbang/issues/2703)). An origin that answers a request for such a type now
says so, and the requester forgets the rows at once
([an origin answers every request](#an-origin-answers-every-request)); the age-out covers an origin that predates that
answer.

`last_touched` is deliberately not used: the drain's claims and pending marks move it while the origin says nothing.

`wh_integrity_ledger_origin_types` returns this clock as its third column (the name `origin_last_reported_at` is kept,
so an older application reads the same shape during a rolling deploy). The audit still reads the ledger's pairs once
and judges each once, in application code, and hands every judged pair, non-owner or silent, to the same
`wh_integrity_forget_origin_types` call. The Information line the sweep logs names the silence threshold.

**Why seven days.** A week outlasts a weekend outage or a paused deployment, so an origin that is only down for a while
keeps its rows. An origin that comes back after the rows are forgotten loses nothing: its next audit finds the
divergence again and records it afresh. The threshold must be at least one day; host start fails otherwise, naming the
key, because below a day a pair between two comparisons could read as silent.

Rows filed under an origin that does not own the type are forgotten at once, whatever the threshold says. A type in
this service's own owned domains is never "no one's": a row for it under another origin goes at once, as above.

##### Design choices {#a-type-no-service-owns-design-choices}

| Choice | Why | Verified |
|---|---|---|
| A type no service owns is forgotten only after its origin is silent | While the origin reports, its comparison heals or refreshes the row, and no owner exists to judge it otherwise | {verified: IntegrityAuditWorkerBranchCoverageTests.RunAuditOnce_UnownedTypeRowsOfAnOriginSilentPastTheThreshold_AreForgottenAsync} |
| "No owner" means no claim **and** outside this service's own domains | A service's own types are judged by `IsNotAuthoritative` and go at once, whatever the silence | {verified: IntegrityDomainOwnershipTests.HasNoOwner_ATypeNoClaimAndNoOwnDomainContains_HasNoOwnerAsync, IntegrityAuditWorkerBranchCoverageTests.RunAuditOnce_UnownedTypeRowsOfThisServicesOwnDomain_AreForgottenWhateverTheOriginsSilenceAsync} |
| Silence is the (origin, type) pair's own last report, never the origin's checkpoint | An origin that checkpoints its own types says nothing about one it never answers for; with the checkpoint counted, such rows never aged out (#2703); `last_touched` moves without the origin | {verified: IntegrityLedgerUnownedAgeOutSqlTests.Read_ReportsEachPairsOwnLastReport_NeverTheOriginsCheckpointAsync, IntegrityLedgerUnownedAgeOutSqlTests.Forget_ARowOfAnUnownedTypeReportedTenDaysAgo_GoesThoughItsOriginCheckpointsOtherTypesTodayAsync} |
| Folded into the non-owner sweep, one read and one delete | Ownership stays judged in one place in application code, and the ledger is read once per cycle | {verified: IntegrityLedgerUnownedAgeOutSqlTests.Forget_ThePairsTheJudgeAgesOut_GoesWithTheOthersInOneSweepAsync} |
| Default 7 days, at least 1 | Outlasts a weekend outage; below a day a pair between comparisons would read as silent | {verified: StreamIntegrityOptionsValidatorTests.UnownedTypeOriginSilence_DefaultsToSevenDaysAsync, StreamIntegrityOptionsValidatorTests.Validate_AnUnownedTypeSilenceBelowOneDay_FailsNamingTheKeyAsync} |

#### One ownership judgment {#one-ownership-judgment}
{verified: IntegrityOwnershipRuleSourceGuardTests.ComparisonPaths_JudgeOwnershipOnlyThroughTheSharedRuleAsync, IntegrityOwnershipRuleSourceGuardTests.TheMapOnlyCheck_IsUsedNowhereAsync, IntegrityOwnershipRuleSourceGuardTests.EverySiteThatBuildsTheMap_IsClassifiedAsync, IntegrityOwnershipRuleSourceGuardTests.OnlyAttributionSites_ReadTheOwnerDirectlyAsync, IntegrityCheckpointReceptorTests.Checkpoint_ABucketOfATypeThisServiceOwns_IsNotVerifiedAgainstAnotherOriginAsync, IntegrityCheckpointReceptorTests.Checkpoint_APendingGapOfATypeThisServiceOwns_IsDroppedAsync, IntegrityManifestReceptorTests.ManifestReceptor_DigestsOfATypeThisServiceOwns_AreNotComparedAsync}

Whether an origin's count of a type stands is decided in exactly one place, `IntegrityDomainOwnership.IsNotAuthoritative`.
Three paths ask it, and none judges ownership any other way:

| Path | What a non-authoritative origin means there |
| --- | --- |
| The checkpoint gap tracker | Its checkpoint buckets for the type are not verified, and a pending gap of the type recorded under it is dropped |
| The manifest comparison | Its digests for the type are not compared, so no ledger row is written for them |
| The ledger sweep | Its ledger rows for the type are forgotten |

Before this, the gap tracker used an older, map-only check that knew nothing of this service's own owned domains. A
checkpoint from an older origin that still counted a type this service owns was verified against that origin, so the
gap tracker could report and request repair for a gap the manifest comparison already ignored. Now all three paths
agree for every type.

A source guard reads the integrity engine's source and fails when a comparison path judges ownership another way: when
it does not call the shared rule, when it reads the map's owner by hand, or when any code still calls the map-only
check. Every file that builds the ownership map must be listed either as a comparison path or with the attribution
question it answers instead (who wrote an event, whom to ask for it), so a new comparison path cannot be added
unclassified. Each scan is checked against a fact it must find, so a scan looking in the wrong place fails instead of
passing on nothing.

:::updated
**`IntegrityDomainOwnership.IsOwnedByAnother` is removed ([#2186](https://github.com/whizbang-lib/whizbang/issues/2186)).**
It answered from the ownership map alone. A caller of `IsOwnedByAnother(type, origin)` calls
`IsNotAuthoritative(type, origin, ownedDomains)`, passing this service's own owned domains
(`RoutingOptions.OwnedDomains`). An empty list gives the old answer.
:::

#### A quiet answer is read by the origin's ownership {#a-quiet-answer-is-read-by-the-origins-ownership}
{verified: IntegrityManifestReceptorTests.ManifestReceptor_AQuietWindowHoldingOnlyTypesAnotherServiceOwns_SealsAsync, IntegrityManifestReceptorTests.ManifestReceptor_AQuietWindowHoldingOnlyTypesOutsideTheOriginsAnnouncedDomains_SealsAsync, IntegrityManifestReceptorTests.ManifestReceptor_AQuietWindowHoldingATypeTheOriginOwns_DoesNotSealAsync, IntegrityManifestReceptorTests.ManifestReceptor_AQuietWindow_FromAnOriginThatAnnouncedNoDomains_CountsEveryLocalTypeAsync}

A quiet answer (a windowed type-level answer with no digests, only a watermark) seals its window only when this
service holds nothing there that the origin would have reported. The origin reports only the types in its owned
domains, or every type when it declares none. The consumer used to compare the quiet answer against every type it holds
in the window, so a window whose local events were all shared-namespace types another service emits never sealed, and
the seal stopped at the first such window ([#2814](https://github.com/whizbang-lib/whizbang/issues/2814)).

The consumer now reads its local fold of the window by the same rule the origin answered by, with the domains the
origin [announced on its checkpoint](#ownership-is-exchanged-on-the-checkpoint), and leaves out the types the origin is
not authoritative for. Such a window seals. An origin that announced no domains is read as before: every local type
counts.

## Every category of event {#every-category-of-event}
{verified: IntegrityByEventCategoryTests.ARecheckByStreams_AnswersTheStreamAsThePagedAuditDoes_LockInAsync, IntegrityByEventCategoryTests.AnEventTheStampMarked_ThatTheDrainSentWithoutItsPosition_IsRecordedSo_LockInAsync}

The integrity changes hold for every category of event, and a matrix of tests proves each one per category
(`IntegrityByEventCategoryTests`, beside each change's own category tests):

- **A re-check by streams** ([above](#a-recheck-walks-a-wide-window)) answers every category's stream exactly as the
  paged audit does: the by-stream fold and the paged fold give the same digests. The categories the
  [eligibility rule](#one-eligibility-rule) leaves out of this service's own lane, ephemeral events (never digested) and
  received events (audited in their origin's lane), are absent from both.
- **A sent-without-position record** ([what the flag records](../fundamentals/messaging/sequence-integrity#what-the-flag-records))
  applies to every event written here that the drain sent without its position, whatever its category. A received event
  is sent on with its origin's position, so it never needs one.
- **The one-chunk window, the quiet answer and the consumer seal** act on digest answers (counts per window and type),
  so a category reaches them only through digest eligibility, which the re-check row proves.
- **The unknown resolution and the fill's catch-up** apply only to received events, since an event written here always
  has its own position.
- **Object-store archive windows** apply to received events only; ephemeral events are never counted and a superseding
  event counts its key's slot, which an object cannot name.

The full feature by category table, sequencing included, is on
[stream version ordering](../fundamentals/event-store/version-ordering#every-category-of-event).

## Observability

Everything the reconcile system does is visible on one meter: **`Whizbang.StreamIntegrity`**
(instrument names prefixed `whizbang.stream_integrity.`). The instruments follow three deliberate
patterns worth understanding before building a dashboard:

1. **Backlog is a gauge, not a counter.** A counter ("how many divergences have we ever noticed")
   only ever rises and says nothing about *now*. The backlog gauges read the ledger itself, and a
   heal **deletes** the ledger row — so the gauges fall on their own as repair works. Watch the
   gauge, alert on the counter's *rate* if you want arrival pressure.
2. **The collector rides the maintenance tick, on every instance.** Gauge values are read at the start of every
   maintenance tick (the same scope and cadence the reaper already uses) and swapped atomically into the meter's
   observation callback: no dedicated poller, no extra connections, no half-updated readings. The read runs ahead of
   the maintainer-duty check and the idle gate, so every instance reports the ledger even while the sweep itself is
   deferred or belongs to another instance. Before #2024 it rode the sweep, and an instance that was not the
   maintainer, or a busy service for up to `MaxDeferral` after a restart, reported 0 unhealed: the value of a fully
   healed service.
3. **Only natural measurements.** Every instrument measures work the system already does — a
   stopwatch around an existing handler, a counter at an existing branch, an age read back from a
   row a delete was already destroying. Nothing queries or stores anything *for the metric's sake*,
   so the meter can never become its own load problem.

### Integrity gauges {#integrity-gauges}

{verified: MaintenanceWorkerIntegrityGaugeTests.AnInstanceThatIsNotTheMaintainer_StillPublishesTheLedgerReadingAsync, MaintenanceWorkerIntegrityGaugeTests.ATickTheIdleGateDefers_StillPublishesTheLedgerReadingAsync, IntegrityRepairAnswerSqlTests.Summary_CountsBucketsAwaitingAnAnswer_AnsweredBuckets_AndTheIntegrityDeliveriesWaitingAsync, IntegrityRepairAnswerSqlTests.Summary_WithNoIntegrityDeliveries_ReportsNoneWaitingAsync, StreamIntegrityMetricsCoverageTests.AnswerAndDeliveryGauges_ReportLiveSnapshotValuesAsync, IntegrityLedgerHealRemainingGaugesSqlTests.Summary_SumsTheDeficitOfRepairableBuckets_AndCountsTheUnhealableOnesAsync, IntegrityLedgerHealRemainingGaugesSqlTests.Summary_ABucketWhoseDeficitIsUnknown_AddsNothing_AndAnEmptyLedgerReadsZeroAsync, StreamIntegrityMetricsCoverageTests.HealRemainingGauges_ReportLiveSnapshotValuesAsync}

Every gauge on the `Whizbang.StreamIntegrity` meter except the two [backfill gauges](#watching-a-backfill), which the
backfill worker publishes on the maintainer, and the [repair backlog](#repair-backlog-and-eta) gauges with the
progress and ETA [derived from them](#derived-completion-meters), which only the maintainer reports, is read in one
round trip at the start of every maintenance tick,
on every instance, ahead of the maintainer-duty check and the idle gate (see the collector, above). Every instance of a
service therefore reports the same ledger and the same delivery queue, so read these as one value per service (the
maximum across its instances), never a sum.

**Which number to watch.** `unhealed_buckets` is the headline but a coarse one: it counts ledger rows in every state
(repairable, waiting for an answer, answered and waiting for the next comparison, unhealable, exhausted), and it counts
buckets, not events. `unhealed_deficit_events` is the data left to heal, the number to read when the question is how
much is still missing. Split the headline with `unhealable_buckets` (repair cannot change them),
`repair_answer_pending_buckets` (a request is out), `repair_answered_buckets` (answered, waiting for the next
comparison) and `repair_exhausted_buckets` (out of budget, needs an operator). Read heal throughput from the rate of
the `bucket_heal_seconds` count (buckets proven healed) and from `ledger_rows_recheck_cleared` (rows the
[idle re-check](#idle-ledger-recheck) removed because their bucket now matches). Both gauges come from the same single
read of the ledger as the others, with no extra query and the same plan. A row written under an older comparison rule
keeps the deficit that rule recorded until a comparison or a re-check visits its bucket again, so after an upgrade
that changes the compare rule `unhealed_deficit_events` can read high for rows whose events are already held; it falls
as those rows are re-checked and cleared.

| Instrument | Meaning |
| --- | --- |
| `unhealed_buckets` | Divergent `(origin, tenant, type, stream)` buckets currently tracked by the ledger — **the reconciliation backlog**. Falls as buckets heal (the heal deletes the row). |
| `repair_exhausted_buckets` | Unhealed buckets that spent their repair budget (`MaxRepairAttemptsPerBucket`) and are no longer asked for until a local change or a grown deficit [resets them](#what-resets-the-repair-ladder). These need an operator, not patience: the one number worth an alert. Raising the budget does not lower it. |
| `oldest_unhealed_age_seconds` | Age of the longest-standing unhealed divergence. Distinguishes a transient blip from a stuck bucket. |
| `repair_answer_pending_buckets` | Buckets whose repair request is out and whose answer has not landed. They are not asked for again until the answer lands or `RepairAnswerTimeoutMinutes` passes ([repair waits for its answer](#repair-waits-for-its-answer)). The paced drain claims nothing while this is at `MaxOutstandingRepairAnswers` ([outstanding repair answers are capped](#outstanding-repair-answers-are-capped)). A value that stays high for longer than the timeout means answers are not arriving: the origin is not serving requests (`ReportOnly`, or its own integrity queue is behind) or its bundles are not reaching this service. |
| `repair_answered_buckets` | Buckets a redelivery bundle answered that wait for the next comparison to decide healed or still divergent. Rises after a repair burst and falls at the next audit; a value that never falls means comparisons are not running for those buckets. **Jumps once at the upgrade to the release with migration 375:** existing per-stream deficit rows with no window are [held as answered](#recheck-rows-with-no-window) until a comparison confirms them, then the gauge falls as the idle re-check and the daily audit reach each type. |
| `unhealed_deficit_events` | **The data left to heal**: the missing events, summed, of the deficit buckets repair can still act on (neither [unhealable](#unhealable-buckets) nor exhausted). Each ledger row records its bucket's deficit, so a bucket missing a hundred thousand events weighs a hundred thousand here and one missing a single event weighs one. A bucket whose deficit is unknown adds nothing; 0 when none. |
| `unhealable_buckets` | Ledger rows marked [unhealable](#unhealable-buckets), exhausted or not: buckets a redelivery could not change, which repair no longer asks for. Splits `unhealed_buckets` into repairable and unhealable; each was named once in a Warning when it was marked. |
| `deliveries_pending` | [Integrity deliveries](#integrity-deliveries-are-queued) recorded and waiting for the maintainer's drain: received checkpoints, manifest requests and chunks, redelivery requests and bundle reconciles. Near zero on a healthy service. |
| `oldest_delivery_age_seconds` | How long the oldest waiting integrity delivery has waited (0 when none). Under load the drain is deferred by the idle gate for up to `Whizbang:Housekeeping:MaxDeferral`, so an age above that, or one that keeps climbing, means the drain is not running: check which instance holds the maintainer duty. |
| `sealed_through` (tag `origin_service_id`) | The per-origin **verified watermark** — the exclusive end of the highest window that audited clean and complete. This is the top-level convergence needle: a lane is provably in sync exactly as far as its seal. Each origin is its own series; one aggregated number would hide a stuck lane. |
| `unhealed_buckets_by_kind` (tag `kind`) | `unhealed_buckets` split into `deficit`, `surplus`, `digest_mismatch` and `unknown`; the four add up to it. Only a deficit is one repair heals. See [unhealed buckets by kind](#unhealed-buckets-by-kind). |
| `verified_percent` (tag `origin_service_id`), `verified_percent_all_origins` | `sealed_through` as a percentage of what each origin announced it committed, and all origins weighted by what each committed. Derived; see [derived completion meters](#derived-completion-meters). |

### Repair backlog and ETA {#repair-backlog-and-eta}

{verified: StreamIntegrityBacklogMetricsTests.TheBacklogInstruments_AreCreatedWithTheirNamesAsync, StreamIntegrityBacklogMetricsTests.NoReading_ReportsNoSeries_NeverAZeroAsync, StreamIntegrityBacklogMetricsTests.AReportedReading_IsOneSeriesPerOriginAndState_AndTheQueueDepthAsync, StreamIntegrityBacklogMetricsTests.BucketsMarkedUnhealable_CountAsRepairsUnhealable_AndAsClosedAsync, MaintenanceWorkerIntegrityBacklogTests.TheMaintainer_PublishesTheBacklog_ReadAgainstTheRepairBudgetAsync, MaintenanceWorkerIntegrityBacklogTests.AnInstanceThatIsNotTheMaintainer_NeitherReadsNorReportsTheBacklogAsync, MaintenanceWorkerIntegrityBacklogTests.AnInstanceThatLosesItsTurn_WithdrawsTheBacklogItReportedAsync, MaintenanceWorkerIntegrityBacklogTests.AFailedRead_WithdrawsTheReading_AndTheCycleCarriesOnAsync, IntegrityLedgerBacklogSqlTests.Backlog_CountsEachOriginsBucketsOncePerState_NamesTheOrigin_AndReadsTheQueueDepthAsync, IntegrityLedgerBacklogSqlTests.AHealedBucket_IsClosedOnce_AndLowersTheOpenGaugeAsync, IntegrityLedgerBacklogSqlTests.AnUnhealableBucket_MovesToStateUnhealable_AndIsNotClosedAgainWhenItsRowGoesAsync}

The ledger deletes a row when its bucket heals, so it never holds the starting total and every row still present is
open: a "percent healed" query over it reads 0% everywhere, and the only sign of progress used to be the open count
falling between two samples taken by hand (#2256). Two counters and two gauges make completion and an ETA readable in
any metrics backend:

| Instrument | Type | Meaning |
| --- | --- | --- |
| `ledger_open_buckets` (tags `origin`, `state`) | Gauge | The open buckets of each origin in each state, every known origin in every state (zero when empty, so a healed origin falls to zero instead of going stale). `origin` is the origin's service name, or its id when the name is not known |
| `outbound_deliveries` | Gauge | Integrity deliveries waiting in the queue the maintainer drains |
| `ledger_buckets_opened` (tag `how`) | Counter | Buckets opened: `new` (a row recorded for a bucket the ledger did not hold) or `reopened` (a bucket marked unhealable whose local side changed or whose deficit grew, so repair can act on it again) |
| `ledger_buckets_closed` (tag `how`) | Counter | Buckets closed, each once: `healed` (a comparison removed the row), `forgotten` (removed without a heal: an unconsumed type, a type its origin does not own, the row cap, a purged stream) or `unhealable` (marked as a bucket repair cannot change; a later removal of that row is not counted again) |

**Each bucket is in exactly one state**, decided in this order:

| `state` | The bucket |
| --- | --- |
| `unhealable` | Is marked as one [repair cannot change](#unhealable-buckets) |
| `exhausted` | Spent its repair budget (`MaxRepairAttemptsPerBucket`); repair asks no more |
| `waiting` | Has a repair request out whose answer has not landed |
| `answered` | Was answered, and waits for the next comparison to decide healed or still divergent |
| `open` | Everything else: divergent and waiting its turn in the drain or the next comparison |

**The accounting.** A bucket is opened when its row is recorded, or reopened when an unhealable mark lifts. It is
closed once: when its row is removed, or when it is marked unhealable (counted with `repairs_unhealable`, so the two
cannot disagree). Removing a row already marked unhealable does not close it again. So the rows not marked unhealable
change by exactly `opened - closed`. One exception is documented in the code: the ledger's row-cap trim
(`integrity_ledger_max_entries`) counts every row it removes as `forgotten`, including a row an unhealable mark already
closed; the cap is reached only by a ledger past its row limit, and the open gauge stays exact either way.

**Only the maintainer reports the backlog.** `ledger_open_buckets` and `outbound_deliveries` are read in one grouped
query (`wh_integrity_ledger_backlog`, migration 393) by the instance whose turn it is to do the maintainer's work, ahead
of the idle gate, and by no other. An instance without the turn reports no series at all, never a zero, and an
instance that loses its turn withdraws the reading it had. A **sum across instances therefore counts the backlog
once**. A failed read is logged at Debug and withdraws the reading, since a frozen one would read as progress stopped.
The counters, by contrast, are counted wherever a bucket opens or closes, on every instance: sum them across
instances.

**The batch heal now heals unscoped streams.** Migration 393 keys an unscoped (no tenant) stream's bucket as the empty
scope in the batch heal too, as every report and the single-key heal already did. Before it, the bucket of an unscoped
stream never healed through the batch heal every comparison and re-check uses.

**Older releases keep working during a rolling deploy.** Each ledger function that records or removes rows gets a
counting form under a new name holding the logic, and the existing name becomes a wrapper that answers exactly what it
answered before. The current release calls the counting forms; an older release calls the existing names and reads
the shapes it always read. Migration 393 is reversible.
{verified: IntegrityLedgerBacklogSqlTests.ThePreviousReleasesFunctions_AnswerInTheirOldShapesAsync, IntegrityLedgerBacklogSqlTests.TheReverse_RestoresThePreviousDefinitions_AndDropsTheCountingFormsAsync, IntegrityLedgerBacklogSqlTests.TheBatchHeal_OfAnUnscopedBucket_RemovesItsRowAsync, StreamPurgeTests.Purge_CountsTheLedgerRowsItRemoves_AsForgottenBucketsAsync, MaintenanceWorkerIntegrityBacklogTests.TheLedgerRowCapTrim_CountsItsRowsAsForgottenAsync}

### Unhealed buckets by kind {#unhealed-buckets-by-kind}

{verified: StreamIntegrityBucketKindMetricsTests.BeforeTheFirstReading_EveryKindReadsZeroAsync, StreamIntegrityBucketKindMetricsTests.AReading_ReportsEachKind_AndKeepsTheUntaggedTotalAsync, IntegrityLedgerBucketKindGaugesSqlTests.Summary_SplitsTheUnhealedBucketsByKind_AndTheKindsAddUpToTheTotalAsync, IntegrityLedgerBucketKindGaugesSqlTests.Summary_OfAnEmptyLedger_ReadsZeroForEveryKindAsync, IntegrityLedgerBucketKindGaugesSqlTests.TheReverse_RestoresTheGaugesWithoutTheKindsAsync}

`unhealed_buckets` counts every ledger row, and a comparison writes one for every divergence it reports. Only a
deficit is one a redelivery heals. A service holding many buckets of another kind showed a backlog that redelivery
could never heal, and nothing said so (#2260). `unhealed_buckets_by_kind` splits it, from the same periodic ledger
read, with nothing to configure:

| `kind` | Read from the ledger row | Meaning | Repair |
| --- | --- | --- | --- |
| `deficit` | `is_deficit` | Fewer events here than at the origin: data genuinely missing | Heals it |
| `surplus` | not `is_deficit`, a negative size | More events here than at the origin | Cannot: asking the origin for more adds nothing, and local history is never deleted on a remote's say-so |
| `digest_mismatch` | not `is_deficit`, a size of zero | The same number of events under different ids | Cannot: a redelivery re-ships what is already here |
| `unknown` | anything else | A row no comparison has classified yet (written before kinds were recorded, or by the single-key report) | The next comparison that sights the bucket states its kind |

The four are exclusive and add up to `unhealed_buckets`, which keeps its single untagged series; each kind is always
reported, zero when none, so a healed kind falls to zero. `unhealed_deficit_events` still counts only the events
genuinely missing. A sustained `digest_mismatch` usually means two services derive different ids for the same events
(for example, a [composite's children](../fundamentals/messaging/composite-events#deterministic-child-ids) on two
builds of a contract assembly). Migration 394 adds four columns at the end of `wh_integrity_ledger_gauges`, so a caller
that names the earlier columns reads them unchanged; it is reversible.

### Derived completion meters {#derived-completion-meters}

{verified: IntegrityCompletionTests.VerifiedPercent_IsTheVerifiedSequencesOverTheOriginsLatestAsync, IntegrityCompletionTests.Verified_ReportsEachKnownOrigin_AndAllOriginsWeightedByWhatEachCommittedAsync, IntegrityCompletionTests.RepairCloseRatioPercent_IsClosedOverOpenedAsync, IntegrityCompletionTests.RepairCloseRatioPercent_WithNothingOpened_IsNoMeasurementAsync, IntegrityCompletionTests.BacklogEtaSeconds_IsTheOpenBacklogOverTheNetCloseRateAsync, IntegrityCompletionTests.BacklogEtaSeconds_WhenTheBacklogIsFlatOrGrowing_IsNoMeasurementAsync, IntegrityCompletionTests.RepairableOpenBuckets_SumsEveryStateButUnhealable_AndAnUnreportedBacklogHasNoneAsync, StreamIntegrityCompletionMetricsTests.TheDerivedGauges_AreCreatedWithTheirNamesAsync, StreamIntegrityCompletionMetricsTests.BeforeAnyReading_NoDerivedGaugeReportsASeriesAsync, StreamIntegrityCompletionMetricsTests.TheDeprecatedProgressName_ReportsExactlyTheCloseRatio_AndIsWithdrawnWithItAsync}

Three gauges answer "how complete is it, and when will it be done" directly (#2261). Each is **derived** from the base
meters above with the formula below (`IntegrityCompletion` in `Whizbang.Core.Observability` holds each one), so a team
that drops the derived gauges from its telemetry feed can compute the same numbers itself.

| Gauge | Formula | No measurement when |
| --- | --- | --- |
| `verified_percent` (tag `origin_service_id`) | `100 * min(max(sealed_through - 1, 0), latest) / latest` | The origin's latest commit sequence is not known yet. An origin that committed nothing reads 100 |
| `verified_percent_all_origins` | `100 * sum(min(max(sealed_through - 1, 0), latest)) / sum(latest)` over the origins whose latest is known | No origin's latest is known |
| `repair_close_ratio_percent` | `100 * closed / opened` over the window | Nothing opened in the window |
| `backlog_eta_seconds` | `open / ((closed - opened) / window_seconds)`; 0 when nothing is open | The backlog is flat or growing (`closed - opened <= 0`), or the backlog was not read |

- **`sealed_through` is exclusive**, so a seal of 51 verified sequences up to 50; a seal past the latest is complete.
  `latest` is the highest commit sequence (inclusive) the origin's checkpoints announced, kept in
  `wh_integrity_known_origins.last_commit_sequence` (migration 395), and NULL until a checkpoint announces one.
  `verified_percent` is read on every instance, as `sealed_through` is: read it as one value per service.
- **`open` is the repairable backlog**: `ledger_open_buckets` summed over every state but `unhealable`, whose buckets
  were closed when they were marked.
- **`opened` and `closed` are the window's `ledger_buckets_opened` and `ledger_buckets_closed`**, all `how` values
  summed. The window is `CompletionWindowMinutes` (default 60).
- **The close ratio is a direction signal, not progress.** `repair_close_ratio_percent` is the ratio of two rates: above
  100 the backlog shrank in the window, below 100 it grew, and 100 means it held. It says nothing about how much is
  left: 87% is a backlog growing slowly, not a repair nearly done, and 560% is a backlog shrinking fast, not a bug. How
  much is left is `ledger_open_buckets` (repairable states summed), and when it will be done is `backlog_eta_seconds`.
- **`repair_progress_percent` is the old name, kept for one release (#2317).** It reports exactly the close ratio's
  value and is withdrawn with it; it is deprecated and removed in the next release. Point dashboards and alerts at
  `repair_close_ratio_percent`.
- **No ETA is ever a sentinel.** While the backlog is flat or growing there is no finish time to report, so the gauge
  reports no measurement at all rather than an infinity, a negative or a zero that would read as done.

**Per service, across restarts.** The opened and closed counters are per process and start over on a restart, and a
service runs several instances. The close ratio and ETA are per service: every instance adds what its counters counted since
its last write to one shared per-minute tally (`wh_integrity_ledger_tally`, through `wh_integrity_ledger_tally_add`,
migration 395) on every maintenance tick, ahead of the maintainer check, and only when its counters moved. The
instance that reports the backlog reads the window from it (`wh_integrity_ledger_tally_since`). A write that does not
land is retried on the next tick with the counts it carried, so none are lost while the process lives; the counts of a
process that stops between two ticks are. Each write also removes the minutes before twice the window, so the tally
holds about 120 rows by default and needs no index beyond its primary key. Like the backlog gauges, the close ratio and
ETA are reported by the maintainer only: a sum across instances counts them once.
{verified: MaintenanceWorkerIntegrityCompletionTests.EveryInstance_ReportsTheVerifiedPercent_FromTheSealsItReadsAsync, MaintenanceWorkerIntegrityCompletionTests.EachTick_WritesWhatTheCountersAddedSinceTheLast_OnceAsync, MaintenanceWorkerIntegrityCompletionTests.ATallyNotWritten_IsWrittenOnTheNextTickAsync, MaintenanceWorkerIntegrityCompletionTests.TheMaintainer_ReportsProgressAndEta_OverTheWindowAsync, MaintenanceWorkerIntegrityCompletionTests.AnInstanceThatIsNotTheMaintainer_NeitherReadsTheTallyNorReportsProgress_ButStillWritesItsOwnAsync, MaintenanceWorkerIntegrityCompletionTests.ATallyThatCannotBeRead_WithdrawsTheProgressAsync, IntegrityCompletionSqlTests.TheTally_AddsPerMinute_AndIsSummedOverTheWindowAsync, IntegrityCompletionSqlTests.TheTally_PrunesMinutesOlderThanItKeeps_InTheSameCallAsync, IntegrityCompletionSqlTests.TheSeals_CarryTheLatestCommitSequenceTheOriginsCheckpointsAnnouncedAsync}

**Switching them off.** Each derived gauge has its own switch under `Whizbang:StreamIntegrity`, all on by default. With
both the close ratio and ETA off, no instance writes or reads the tally.

| Option | Default | Switches off |
| --- | --- | --- |
| `VerifiedPercentGaugeEnabled` | `true` | `verified_percent` and `verified_percent_all_origins` |
| `RepairCloseRatioGaugeEnabled` | `true` | `repair_close_ratio_percent` (and its deprecated old name) |
| `BacklogEtaGaugeEnabled` | `true` | `backlog_eta_seconds` |
| `CompletionWindowMinutes` | `60` | (the window both are computed over; at least 1, checked at host start) |

The old keys `RepairProgressGaugeEnabled` and `RepairProgressWindowMinutes` still bind for one release; see
[configuration aliases](#configuration-aliases).

{verified: StreamIntegrityOptionsDefaultsTests.Defaults_TheDerivedCompletionGaugesAreOn_OverAnHourAsync, RepairCloseRatioOptionsTests.Defaults_TheCloseRatioIsOn_OverAnHourAsync, RepairCloseRatioOptionsTests.TheNewKeys_BindAsync, StreamIntegrityOptionsValidatorTests.Validate_ACompletionWindowBelowOneMinute_FailsNamingTheKeyAsync, RepairCloseRatioOptionsTests.Validate_AWindowBelowOneMinute_FailsNamingTheNewKeyAsync, MaintenanceWorkerIntegrityCompletionTests.TheVerifiedPercent_SwitchedOff_IsNotReportedAsync, MaintenanceWorkerIntegrityCompletionTests.EachDerivedGauge_SwitchesOffOnItsOwnAsync, MaintenanceWorkerIntegrityCompletionTests.BothSwitchedOff_NeitherWritesNorReadsTheTallyAsync}

```json{
title: "Drop the derived completion gauges"
description: "Switches off verified_percent, repair_close_ratio_percent and backlog_eta_seconds for a team that computes them from the base meters itself; the base meters are unaffected."
category: "Configuration"
difficulty: "BEGINNER"
tags: ["stream-integrity", "metrics", "derived-gauges", "appsettings"]
tests: ["MaintenanceWorkerIntegrityCompletionTests.EachDerivedGauge_SwitchesOffOnItsOwnAsync", "MaintenanceWorkerIntegrityCompletionTests.BothSwitchedOff_NeitherWritesNorReadsTheTallyAsync"]
}
{
  "Whizbang": {
    "StreamIntegrity": {
      "VerifiedPercentGaugeEnabled": false,
      "RepairCloseRatioGaugeEnabled": false,
      "BacklogEtaGaugeEnabled": false
    }
  }
}
```

**Computing them yourself.** The same numbers from the base meters, in PromQL. The names assume the OpenTelemetry
Prometheus exporter's default translation (dots become underscores, counters gain `_total`), and the queries group by
`service_name`, the OpenTelemetry service resource attribute; adjust both to your pipeline.
`ledger_open_buckets` is reported by one instance, so `sum` counts it once; the counters are summed across every
instance, and `increase` absorbs a pod's restart.

```promql{title="Repair close ratio and backlog ETA from the base meters" description="repair_close_ratio_percent and backlog_eta_seconds computed over a one-hour window from ledger_buckets_opened, ledger_buckets_closed and ledger_open_buckets; the ETA query returns nothing while the backlog is flat or growing" category="Observability" difficulty="INTERMEDIATE" tags=["stream-integrity", "metrics", "promql", "eta"]}
# Repair close ratio over the last hour, per service: a direction signal (above 100 the backlog shrank, below it grew)
100 * sum by (service_name) (increase(whizbang_stream_integrity_ledger_buckets_closed_total[1h]))
    / sum by (service_name) (increase(whizbang_stream_integrity_ledger_buckets_opened_total[1h]))

# Backlog ETA in seconds: the repairable open backlog over the net close rate
  sum by (service_name) (whizbang_stream_integrity_ledger_open_buckets{state!="unhealable"})
/ (
    sum by (service_name) (rate(whizbang_stream_integrity_ledger_buckets_closed_total[1h]))
  - sum by (service_name) (rate(whizbang_stream_integrity_ledger_buckets_opened_total[1h]))
  > 0
)

# Verified percent of one origin (sealed_through is exclusive)
100 * clamp_min(whizbang_stream_integrity_sealed_through - 1, 0)
```

The last query needs the origin's latest commit sequence, which no meter exports; read it from the database, where
every number above is also available. Against the service's schema:

```sql{title="The derived completion meters, read from the database" description="verified percent per origin from the seals and the kept watermark, and the repair close ratio and ETA over the last hour from the shared tally and the backlog read" category="Observability" difficulty="INTERMEDIATE" tags=["stream-integrity", "sql", "verified-percent", "eta"]}
-- Verified percent per origin: the seal is exclusive, the latest inclusive
SELECT s.origin_service_id,
       k.origin_service_name,
       CASE WHEN k.last_commit_sequence IS NULL THEN NULL
            WHEN k.last_commit_sequence <= 0 THEN 100.0
            ELSE 100.0 * LEAST(GREATEST(s.sealed_through - 1, 0), k.last_commit_sequence)
                       / k.last_commit_sequence
       END AS verified_percent
FROM wh_integrity_seals s
JOIN wh_integrity_known_origins k ON k.origin_service_id = s.origin_service_id;

-- Repair close ratio and ETA over the last 60 minutes (8 = MaxRepairAttemptsPerBucket)
WITH window_counts AS (
  SELECT opened, closed FROM wh_integrity_ledger_tally_since(now() - interval '60 minutes')
), backlog AS (
  SELECT COALESCE(SUM(buckets), 0) AS open_buckets
  FROM wh_integrity_ledger_backlog(8)
  WHERE state <> 'unhealable'
)
SELECT CASE WHEN w.opened > 0 THEN 100.0 * w.closed / w.opened END AS repair_close_ratio_percent,
       CASE WHEN b.open_buckets = 0 THEN 0.0
            WHEN w.closed - w.opened > 0 THEN b.open_buckets * 3600.0 / (w.closed - w.opened)
       END AS backlog_eta_seconds
FROM window_counts w, backlog b;
```

:::warning
**`verified_percent` saws to zero on a seal reset.** A seal resets when a new origin generation cannot be vouched for
(an origin on an earlier release, or a consumer further behind than the origin's rewrite log), so `verified_percent`
drops to 0 and climbs again as the audit re-verifies. Since #2262 a [rewrite lowers a seal only as far as it
reached](#rewrite-floor), so routine maintenance no longer resets it; a sawtooth on an upgraded pair of services means
real rewrites below the seal.
:::

### Integrity traces {#integrity-traces}

{verified: TwoServiceIntegrityTraceTests.WithTheDrainOn_TheAuditTheAnswerAndTheRepair_AreStillOneTraceAsync, RepairDrainWorkerTests.DrainTick_ARequestStartsInTheTraceOfTheAuditThatRecordedItsRowAsync, IntegrityRepairAnswerSqlTests.RecordTrace_TheClaimCarriesEachRowsTrace_AndALaterComparisonReplacesItAsync, IntegrityTracingTests.AnAnswer_JoinsTheTraceTheRequestCarried_AndNamesItsRequestAsync, IntegrityTracingTests.ARequest_CarriesItsOwnSpan_SoTheAnswerIsItsChildAsync, IntegrityTracingTests.AMalformedTraceParent_IsIgnored_AndTheSpanStartsUnderTheAmbientOneAsync, IntegrityTracingTests.EverySpanAttribute_IsOnTheBoundedList_AndNoneNamesAStreamOrATenantAsync, TwoServiceIntegrityTraceTests.ALossFoundByAnAudit_IsRepairedInOneTrace_AcrossBothServicesAsync}

Integrity work has its own `ActivitySource`, **`Whizbang.Integrity`** (#2365), so a gap can be followed from the audit
that found it to the repair that stored it, across both services, in one trace. Subscribe it with the turnkey
`AddWhizbangInstrumentation()` on a tracer builder, or with `Whizbang.*`
([collecting activities](../operations/observability/tracing#collecting-activities)).

| Span | Kind | Where | Starts under |
| --- | --- | --- | --- |
| `integrity.audit_cycle` | Internal | consumer: one audit cycle (the manifest asks it sends) | the ambient span |
| `integrity.answer` (kind `manifest`) | Consumer | origin: answers a manifest ask | the ask's trace link |
| `integrity.audit` (kind `manifest` or `checkpoint`) | Internal | consumer: compares a manifest chunk or a checkpoint | the manifest's trace link, or the ambient span |
| `integrity.repair_request` (kind `inline`, `drain` or `operator`) | Producer | consumer: sends a redelivery request | the ambient span (the audit, when the audit sends it) |
| `integrity.answer` (kind `redelivery`) | Consumer | origin: selects and ships the redelivery bundles | the request's trace link |
| `integrity.repair` | Consumer | consumer: applies a redelivery bundle (the reconcile) | the bundle's trace link |
| `integrity.recheck` (check `seal_recheck` or `ledger_recheck`) | Internal | the sealed-history re-check, the idle ledger re-check | the ambient span |

**The trace link rides the message, not only the envelope.** `RequestIntegrityManifest`, `IntegrityManifest`,
`RequestRedeliveryCommand` and `RedeliveryComposite` each carry `RequestId` and `TraceParent` (a W3C
`traceparent`). A request names the span that sent it; an answer echoes the request's id and names the origin's
answer span; the receiver starts its work under that. The payload carries it because integrity messages are often
handled later than they arrive (the maintainer's [integrity delivery drain](#integrity-deliveries-are-queued) runs
them from a durable queue), where no ambient activity from the envelope is in scope. A message from a release that
predates the fields carries neither, and the receiver's span starts as a root; a `traceparent` that does not parse is
ignored the same way, so a bad link never fails the work it describes. The request id is also the way to tie a
bundle to its request in logs.

**The drain path keeps the trace** (migration 491). With the paced [repair drain](#repair-waits-for-its-answer) on
(the default), a comparison records a deficit in the ledger and the drain sends the request later, from another scope.
So the comparison records its own `traceparent` and the manifest ask's id on each deficit row it recorded
(`wh_integrity_ledger.trace_parent`, `trace_request_id`; a later comparison of the bucket replaces them), and the drain
starts each request's span (`integrity.repair_request`, kind `drain`) under the trace of the first row of its group that
has one. The origin's answer and the repair then join it, so one trace still runs from the audit cycle to the repair,
whichever way the request is sent. A comparison with no span records nothing (no extra statement), and its rows' requests
start traces of their own. `TwoServiceIntegrityTraceTests.WithTheDrainOn_TheAuditTheAnswerAndTheRepair_AreStillOneTraceAsync`
locks it; with the drain off the audit sends the request inline, under its own span.

**Spans carry no stream, tenant or event identity.** Their attributes are a bounded list
(`IntegrityTracing.Attributes`): `whizbang.integrity.kind`, `.peer` (the other service), `.request_id`, `.check`, the
counts `.event_types`, `.streams`, `.events` and `.epochs`, and `.outcome` (`clean`, `repair_requested`, `drift`,
`pair_halted`, `declined`). A span says what one service did with another and how much; which tenant's data it touched
stays in the store. `IntegrityTracingTests.EverySpanAttribute_IsOnTheBoundedList_AndNoneNamesAStreamOrATenantAsync`
fails when a span writes any other attribute or the list gains one that names a stream or a tenant.

### Integrity instruments {#integrity-instruments}

{verified: StreamIntegrityObservabilityMetricsTests.BeforeAnyReading_NoSeriesIsReported_NeverAZeroAsync, StreamIntegrityObservabilityMetricsTests.WhetherEachCheckIsOn_IsOneSeriesPerCheckAsync, StreamIntegrityObservabilityMetricsTests.WhenACheckLastRan_IsItsUnixTime_PerCheckAsync, StreamIntegrityObservabilityMetricsTests.ASealReading_IsTheFrontierAndAgePerLane_AndTheRecheckCoverageAsync, StreamIntegrityObservabilityMetricsTests.EveryIntegrityInstrumentsAttribute_IsBounded_NoneNamesAStreamOrATenantAsync, StreamIntegrityObservabilityMetricsTests.SealLowered_AndCarriedCompactions_ExistAtZeroForEveryValue_AndCountByItAsync, IntegritySealReadingSqlTests.TheReading_IsEachLanesFrontierAndAge_AndTheRecheckCoverageAsync, IntegritySealReadingSqlTests.TheReading_CountsEachLanesOpenWindow_ReadsTheGeneration_AndCountsCarriedBucketsAsync, IntegrityManifestReceptorTests.ManifestReceptor_GenerationChanged_CountsTheSealLoweredByTheOriginsReasonAsync, StreamPrefixTruncatorArchiveStoreTests.ACutThatHappened_IsCountedAsACarriedCompaction_ByKind_AndARefusalIsNotAsync, StreamPrefixTruncatorArchiveStoreTests.ACutTheSealHolds_IsRecordedAsAwaitingIt_ByTask_AndAnyOtherAnswerForgetsItAsync, CutsAwaitingSealSqlTests.AStreamHeldByTheSeal_IsCountedPerTask_UntilItsCutAnswersOtherwiseAsync, MaintenanceMetricsEligibleTests.AReading_IsOneSeriesPerTask_WithItsCap_AndAWithdrawnOneIsNoneAsync, MaintenanceMetricsEligibleTests.AReading_IsOneSeriesPerOriginHoldingStreams_WithItsCap_AndAWithdrawnOneIsNoneAsync, CutsAwaitingSealSqlTests.TheReading_CountsTheStreamsEachOriginsSealHolds_UpToTheCap_AndAStreamNoOriginHoldsUnderNoneAsync, IntegrityRepairAnswerSqlTests.ShortAfterAnswer_CountsEachFilledBucketOncePerAnswer_AndNothingElseAsync, IntegrityManifestReceptorTests.ManifestReceptor_DeficitsAfterAnAnswer_AreCountedAsRedeliveredThenReapedAsync, TwoServiceHistoryMovedReasonTests.AHistoryMovedByARuleChange_AndOneMovedByARewrite_AreCountedApartAsync, IntegrityManifestReceptorTests.RequestReceptor_SaysWhyHistoryMoved_SinceTheGenerationTheAskerKnowsAsync, MaintenanceWorkerIntegrityBacklogTests.TheMaintainer_PublishesTheSealReading_OnItsClock_OverTheRecheckWindowAsync, MaintenanceWorkerIntegrityBacklogTests.AnInstanceThatLosesItsTurn_OrFailsTheRead_WithdrawsTheSealReadingAsync}

#2365 adds the instruments the plan's observability section still lacked. Existing names are kept: the pair guard's
(`pair_state`, `pair_halted_seconds`, `pair_halts`, `pair_halt_alerts`, `rule_fingerprint_info`, see
the pair guard, #2362) and the re-checks' counters (`epochs_rechecked`, `check_drift_found`,
`check_duration`) already answer the plan's `recheck_epochs_checked_total`, `recheck_drift_total` and
`recheck_duration`, and an origin's refusals are `redelivery_requests_ignored` by `reason` (`pair_halted`,
`own_request`).

| Instrument (`whizbang.stream_integrity.`) | Attributes | Meaning |
| --- | --- | --- |
| `recheck_enabled` | `check` | 1 when the opt-in check (`seal_recheck`, `full_history_compare`) is on, 0 when off. Every instance, every maintenance tick. Lets an alert tell a check that is off from one that stopped. |
| `recheck_last_run_timestamp` (s) | `check` | Unix time the check last ran in this process. No series until it has run. Read it as `time() - max(...)`. |
| `recheck_coverage_ratio` | `check` | The share of the epochs sealed within `SealRecheck:Lookback` that were re-checked within `SealRecheck:RecheckEvery`. No series when nothing was sealed within the lookback. |
| `epoch_frontier` | `origin_service_id` | Per lane, the sequence below which every digest epoch is sealed. The empty id is the local lane. |
| `seal_age_seconds` | `origin_service_id` | Per lane, seconds since the epoch frontier last advanced. It grows between closures; one that keeps growing while events arrive means sealing stopped. |
| `open_window_events` | `origin_service_id`, `capped` | Per lane, the events above the epoch frontier, waiting to be sealed, counted up to 100,000 (`capped=true`: at least that many). The local lane counts its own events by commit sequence; an origin's lane counts by the origin's sequence. |
| `origin_generation` | none | This service's origin generation: it moves when the service rewrites history its consumers verified (a reclassification, a refold), and each consumer then lowers its seal. One series per service. |
| `carried_streams` | `capped` | Stream digest buckets that still carry the per-stream detail of a cut (#2363: a cut carries its digest), counted up to 100,000. Falls as the resting period rolls the detail off. |
| `seal_lowered` (counter) | `reason` | Seals this service lowered for an origin, by the reason the origin's answer gives (`IntegrityManifest.HistoryMovedReason`): `rule_change` when the origin's eligibility rules changed after the generation this service knew, `rewrite` when its history was rewritten under the same rules, `unknown` when an origin on an older release gives no reason. |
| `redelivered_then_reaped` (counter) | none | Deficit buckets a redelivery answer filled that a later comparison found short again: one turn of the resync loop, where what repair delivered is lost again, usually to this service's own cleanup. Counted once per answer from the ledger (`counted_short_at`, migration 493); a bucket the answer could not change (unhealable) is not counted. Target 0. |
| `carried_compactions` (counter) | `kind` | Cuts that removed events and carried their digest: `truncate` (a prefix truncate) or `archive`. |
| `whizbang.maintenance.eligible_not_yet_deleted` | `task`, `capped` | Streams due for a cut (`truncate` or `archive`) that the seal gate holds: this service's seal, a consumer's when `Sealing:CutWaitsForConsumers` is on, or a received event's missing origin position ([migration 801](#a-cut-waits-for-a-received-events-position)). The truncator, and the end-of-life step for a whole-stream archive (#2529), record a stream when its cut answers `awaiting_seal` and forget it on any other answer (`wh_integrity_cuts_awaiting_seal`, migration 494); the maintainer duty's holder counts it per task, each count stopping at 100,000 index entries. |
| `whizbang.maintenance.eligible_not_yet_deleted_by_origin` | `origin_service_id`, `capped` | The same held streams, per audited origin whose seal holds them (`wh_integrity_cuts_held_by_origin`, migration 796, from the origin the record names, migration 795), counted up to 100,000 each. A stream held only by a lane's open epoch or a consumer's seal is under no origin, so these may add up to less than the per-task counts. Read it beside the same origin's `sealed_through` and `verified_percent`: held streams that grow while the seal stands still point to a [seal a repair gave up on](#a-seal-repair-gave-up-on) (#2667). Reported by the maintainer duty's holder only. |

The coverage and the per-lane gauges, the generation and the carried buckets come from one read,
`wh_integrity_seal_reading` (migrations 490 and 492): one row per lane of the epoch frontier, one pass over the seal
record within the lookback, and bounded counts through `idx_event_store_commit_sequence`,
`idx_event_store_origin_lane` and `idx_stream_digests_carried_at`, each stopping at 100,000 entries. Like the
[repair backlog](#repair-backlog-and-eta), only the instance holding the maintainer duty reads and reports it, and an
instance that loses the duty, or whose read fails, withdraws it: no series, never a zero.

**No instrument carries a per-stream or per-tenant attribute.** A series per stream or tenant grows with the data,
not with the fleet, and a metrics backend pays for every series. Integrity instruments are tagged only by service,
lane, state, reason, check or kind. `StreamIntegrityObservabilityMetricsTests.EveryIntegrityInstrumentsAttribute_IsBounded_NoneNamesAStreamOrATenantAsync`
reads every series the `Whizbang.StreamIntegrity` meter reports, the pair guard's included, and fails on any attribute
outside that set.

**Why history moved rides the answer.** An origin notes its rule fingerprint beside its generation on every manifest
answer (`wh_settings`: `integrity_rules_fingerprint`, and `integrity_rules_changed_generation`, the generation it first
answered with after the fingerprint changed). An answer to an ask that names an earlier generation says `rule_change`
when the rules changed after that generation and `rewrite` otherwise. The field is optional: the rule semantics version
does not change, and an origin that predates it is counted as `unknown`. `TwoServiceHistoryMovedReasonTests` locks both
reasons across two services.

**The cleanup lag of four tasks is not counted.** `whizbang.maintenance.pending_rows` counts only the tasks whose
predicate an index serves, so a reading costs the same however large the backlog is
([pending reclamation](../operations/observability/metrics#pending-reclamation), #2289). The ephemeral body reap, the
superseded reaper, end of life and the version-cap truncate have no such index, and an unbounded count on a sampling
cadence would make the meter the heaviest statement on the database, so they are left out rather than guessed.
`eligible_not_yet_deleted` covers the part of their lag the seal gate holds back.

### Integrity dashboard and alerts {#integrity-dashboard-and-alerts}

{verified: IntegrityDashboardTests.EveryMetricTheDashboardNames_IsDeclaredByAMeterInTheLibraryAsync, IntegrityDashboardTests.EveryMetricTheAlertRulesName_IsDeclaredByAMeterInTheLibraryAsync, IntegrityDashboardTests.TheRules_CoverEveryIntegrityCondition_TheIssueAsksForAsync, IntegrityDashboardTests.TheHaltedPairAlert_FiresOnTheGuardsOwnAlertCounter_WithNoThresholdOfItsOwnAsync, IntegrityDashboardTests.TheRetentionAlert_FiresAtTwiceTheDefaultRestingPeriodAsync}

The repository ships a Grafana dashboard, `dashboards/grafana/whizbang-integrity.json`, beside the
[storage dashboard](../operations/observability/storage-dashboard), and a Prometheus rule file,
`dashboards/prometheus/whizbang-integrity-alerts.yml` (load it with `rule_files:`, or convert it to a
`PrometheusRule`). The dashboard has four rows: service pairs, deficit and repair (with the redelivered-then-lost-again loop), seals and re-checks, and the sweeps (with the cuts the seal holds).
Its data source and service are variables; every query follows `$job`.

| Alert | Fires when | Default threshold |
| --- | --- | --- |
| `WhizbangIntegrityPairHalted` | the pair guard counted a pair halted past `PairGuard:HaltedAlertAfter` in the last hour (`pair_halt_alerts`) | the guard's own setting, 2 hours by default |
| `WhizbangIntegritySustainedDeficit` | `unhealed_deficit_events` above 0 for 2 hours | 0 |
| `WhizbangIntegrityRepairExhausted` | buckets past their repair budget for an hour | 0 |
| `WhizbangIntegrityRecheckDrift` | a check found drift in the last hour | 0 |
| `WhizbangIntegritySealNotAdvancing` | a lane's seal has not moved for a day (info: a quiet lane does this too) | 86400 s |
| `WhizbangIntegrityRecheckBehind` | the seal re-check is on and covered under 90% of its lookback for a day | 0.9 |
| `WhizbangOperationalRetentionBehind` | the oldest operational record is past twice the default resting period: the retention sweep is not keeping up | 28 days |
| `WhizbangArchiveOrphanSweepRefused` | the archive's orphan sweep refused to delete in the last hour | 0 |

**The halted-pair alert follows the service's own setting.** It fires on the pair guard's counter `pair_halt_alerts`,
which the guard adds to once a pair has stayed halted past `PairGuard:HaltedAlertAfter`, so the rule writes no duration
and a service that changes the setting needs no rule edit. It fires for an hour after each count; the dashboard's
halted-pair panel says whether the pair is still halted.
`IntegrityDashboardTests.TheHaltedPairAlert_FiresOnTheGuardsOwnAlertCounter_WithNoThresholdOfItsOwnAsync` fails if the rule
names `pair_halted_seconds` or not the counter. **The retention alert is locked to the default:** it fires at twice
`OperationalRetentionOptions.Default`; a test reads it from the options and fails if the rule file says otherwise, and a
service that changes the resting period changes the rule beside it. **A renamed metric fails the build:**
`IntegrityDashboardTests` derives every metric name the library declares, under the name Prometheus exposes it by, and
fails when the dashboard or a rule names one that does not exist, so a panel can never go silently blank or an alert
silently unfireable.

### Durations (histograms, seconds)

| Instrument | Measures | Why it matters |
| --- | --- | --- |
| `manifest_answer_duration` (tags `level`, `windowed`, `recompute`) | Origin side: receiving a manifest request → last answer chunk published. | Epoch-served answers should be **milliseconds**. A slow answer means the epochs are not serving and the fold fell back to scanning the store. |
| `manifest_compare_duration` (tag `level`) | Consumer side: receiving a manifest chunk → comparison finished (ledger batches and repair sends included). | **The pressure early-warning.** When p99 approaches the manifest arrival interval, chunks queue behind the compare gate — and a queued chunk holds its deserialized payload in memory. This is the observable form of the compare-slower-than-arrival failure that has OOM-killed fleets. |
| `redelivery_build_duration` | Origin side: one redelivery request's select-and-publish, end to end. | What each repair/backfill actually costs the origin. |
| `bucket_heal_seconds` | First sighting of a divergent bucket → its proven heal. | **Per-stream time-to-reconcile.** The age is read from the ledger row the heal's own `DELETE ... RETURNING` destroys — the clock was already there for the oldest-unhealed gauge. An empty reading means "not measured" (single-key fallback), never "instant". |

### Flow (counters)

| Instrument | Counts |
| --- | --- |
| `divergences_detected` (tags `origin`, `event_type`, `reason`) | Divergent buckets per comparison. `reason` carries the taxonomy: `deficit` (repairable), `identity_mismatch` / `local_extra` (alarm-only — see [the divergence taxonomy](#the-divergence-taxonomy)). |
| `repairs_requested` (tags `source`, `origin`) | Directed repair asks. `source=audit` is the per-stream path; `source=bulk` is the threshold-triggered whole-window state-only backfill. |
| `repairs_deferred` (tags `origin`, `reason`) | Deficit buckets a comparison deferred instead of adding to the paced repair drain's ledger: `per_audit_cap` (the comparison already added `MaxRepairDrainAdmissionsPerComparison`; the tag keeps its name since #2931) or `backlog_cap` (the ledger holds `MaxRepairDrainBacklog` rows). Sustained growth means discovery outpaces the drain; raise `RepairDrainRatePerSecond` or accept the pace. See [repair caps](#repair-caps). |
| `repair_drain_holds` | Times the paced repair drain stopped claiming because `MaxOutstandingRepairAnswers` buckets awaited their answer, counted once per hold (each hold is also one Warning when it starts and one Information line when it ends). A rising count means answers lag their requests and the drain is pacing itself to the rate they land at. See [outstanding repair answers are capped](#outstanding-repair-answers-are-capped). |
| `compares_declined` (tag `origin`) | Manifest chunks declined at the non-queueing compare gate. Sustained growth = comparisons losing to arrivals; read alongside `manifest_compare_duration`. |
| `manifest_pages_followed` / `manifest_pages_capped` (tag `origin`) | Windowed stream pages walked via the resume cursor, and follow chains stopped at `MaxManifestPagesPerAudit`. A capped walk keeps its place and the next audit's drill-down resumes there ([a large window is walked across audits](#a-large-window-is-walked-across-audits)), so persistent capping means a window takes several audits per pass. Raise the cap to pass in fewer audits, or accept the pace. |
| `redelivery_events_shipped` | Events selected and shipped in redelivery bundles, as an origin. |
| `origins_adopted` | Stored events whose empty origin columns a redelivery filled: [history received before origins were recorded](#pre-stamp-history), now verifiable. Rises while that history is redelivered once, then stops. |
| `origins_refused` | Stored events with an empty origin that a redelivery did not adopt, because the event's first hop names another service than the bundle's origin: [events this service authored](#pre-stamp-history-first-hop) that the origin's store had filed as its own. Non-zero means an origin is redelivering events it did not author; the Warning logged once per bundle names it. |
| `ownership_conflicts` (tag `domain`) | Domains two services claim on their checkpoints, once per contesting pair and domain; neither claimant is used. Non-zero means two services' `OwnDomains` declarations overlap. See [ownership is exchanged on the checkpoint](#ownership-is-exchanged-on-the-checkpoint). |
| `backfill_windows_requested` / `backfill_events_received` (tag `event_type`), `backfills_ended` (tag `outcome`) | The [paced backfill](#watching-a-backfill): windows asked for, events the answers selected, and backfills that ended `complete` or `unanswered`. |
| `redelivery_answers_capped` (tag `kind`) | Answers an origin stopped at `MaxEventsPerRequest` with more selected: `window` (the next window continues) or `ordinary` (nothing continues; [the request was wider than the cap](#answers-say-where-they-stopped)), or `archive_budget` (the answer reached its [archive read budget](#repair-reads-the-archive-through); the next ask goes on). |
| `redelivery_events_refused` (tag `reason`) | Events an origin left out of an answer: `too_large`, an event alone over the transport's message size limit with no body store to offload it ([a repair answer fits the transport](#a-repair-answer-fits-the-transport)); `archive_unreadable`, an archived event whose object could not be read ([repair reads the archive through](#repair-reads-the-archive-through)). |
| `redelivery_requests_ignored` (tag `reason`) | Redelivery requests an origin declined to answer: `own_request` (its own backfill broadcast came back to it). |
| `origins_reattributed` | Stored events received before origins were recorded that [re-attribution](#re-attribution) gave their owner as origin. Rises while the walk covers that history, then stops. |
| `origins_unattributed` | Stored events of a type this service does not own whose owner is not known. They move once an owner announces the domain. |
| `reattribution_hop_disagreements` | Stored events re-attribution left because their first hop names a service other than the owner of their type. |
| `redelivered_children_reattributed` | Redelivery bundle children stored under their type's owner because the bundle's origin does not own the type; each such bundle is also a Warning. Non-zero means some service still answers redelivery with events it only received, or such bundles were still queued. See [an origin that does not own the type](#misattributed-origin-receive-rule). |
| `misattributed_origins_corrected` | Stored events recorded under an origin that does not own their type, moved to the owner by the [correction step](#misattributed-origin-correction); each batch is also a Warning per type, origin and owner. Rises while the walk covers misfiled history, then stops. |
| `ledger_rows_rechecked` / `ledger_rows_recheck_cleared` (tag `origin`) | Ledger rows the [idle re-check](#idle-ledger-recheck) asked their owner to answer again, and rows a re-check answer removed because their bucket now matches or is undecided. Both rise together after an upgrade that changes the compare rule, then fall to near zero. |
| `deliveries_queued` (tag `type`) | Integrity deliveries recorded for the maintainer's drain. A copy already recorded is not counted again. See [integrity work runs on the maintainer](#integrity-work-runs-on-the-maintainer). |
| `deliveries_processed` (tag `type`) | Integrity deliveries the drain handled. Falling behind `deliveries_queued` for long means the drain is deferred by the idle gate or bounded by `MaxIntegrityDeliveriesPerPass`. |
| `deliveries_failed` (tag `type`) | Failed attempts at an integrity delivery, each retried after a backoff. |
| `deliveries_dropped` (tags `type`, `reason`) | Integrity deliveries dropped: `attempts_exhausted` (spent `MaxIntegrityDeliveryAttempts`) or `no_handler` (no handler for the type on this instance, such as a delivery recorded by another version). Each drop is also a Warning naming the type. |
| `ledger_buckets_opened` (tag `how`) / `ledger_buckets_closed` (tag `how`) | Ledger buckets opened (`new`, `reopened`) and closed, each once (`healed`, `forgotten`, `unhealable`). Completion over a window is `closed / opened`; see [repair backlog and ETA](#repair-backlog-and-eta). |
| `repaired_events` (tags `delivery`, `reason`) | Repaired events by how their receptors were decided: `state_only` or `receptors`, with the reason. See [repaired events and receptors](#repaired-events-and-receptors). |
| `repairs_unhealable` | Buckets a redelivery could not change (every event already stored under its origin, or a child [refused as truncated](#remembered-but-missing)), counted once each. Repair stops asking for them; see [repair that cannot change a bucket](#unhealable-buckets). |
| `manifests_requested`, `manifest_chunks_sent`, `drill_downs_requested`, `backfills_requested`, `redelivery_requests_received` | The exchange itself, hop by hop. |
| `checkpoints_published` / `checkpoints_received`, `gaps_detected`, `coverage_gaps_detected`, `rebuilds_requested` | The continuity-checkpoint and coverage halves of the system. |
| `coverage_gaps_needing_operator` (tags `perspective`, `reason`) | Local coverage gaps reported for an operator and not auto-rebuilt: `state_based` (a rebuild refuses the stream) or `unchanged_after_rebuild` (an earlier auto-rebuild left the gap unchanged and the audit is backing off). See [auto-repair spends its budget on gaps a rebuild can fix](#coverage-gaps-needing-an-operator). |
| `digest_buckets_verified`, `digest_drift_healed` (tag `kind`) | The trust-but-verify sweep: buckets checked, and drift it healed (an unaccounted write path — investigate `kind`). |
| `unplaced_buckets` (tag `origin`) | Windowed stream buckets a comparison left undecided because this service holds some of their events without the origin's commit sequence. None is recorded or repaired; the full-history comparison decides those streams. Falls to zero as redeliveries fill the sequences. See [events held without an origin sequence](#events-held-without-an-origin-sequence). |
| `placement_explained_buckets` (tags `origin`, `level`) | Buckets a whole-history comparison found differing only by composite children placed by correspondence: known, explained by their recorded placements, never reported or kept open. Stays as long as the stored digest holds such children, which is for good. See [a stored digest differing only by placed children is known](#a-stored-digest-differing-only-by-placed-children-is-known). |
| `stream_digest_drift_corrected` (tag `kind`) | Stream digest buckets the [id-lane backfill](#id-lane-backfill) found disagreeing with their events and corrected (`drift_updated`, `drift_removed`, `drift_added`), each also a Warning with both values. Non-zero means a write path changed digests without [the shared fold](#one-digest-fold). |

### Reading a recovery

A deficient service converging looks like: `repairs_requested` active → `redelivery_events_shipped`
climbing at the origin → `unhealed_buckets` and `unhealed_deficit_events` falling (heals deleting rows) with `bucket_heal_seconds`
recording each one → `sealed_through` stepping upward as whole windows certify → everything quiet
except the checkpoint heartbeat. The [completion meters](#derived-completion-meters) say the same in one number each:
`repair_close_ratio_percent` above 100 while the backlog shrinks, `ledger_open_buckets` falling and
`backlog_eta_seconds` counting down, and
`verified_percent` climbing to 100. A backlog that `unhealed_buckets_by_kind` shows as mostly `digest_mismatch` or
`surplus` will not fall under repair: those buckets need their cause found, not more redelivery. After an upgrade from a schema older than 087, `origins_adopted` rises first while
pre-087 history is redelivered once. While repair works, `repair_answer_pending_buckets` rises with each paced batch and
turns into `repair_answered_buckets` as bundles land, and both fall at the next audit. The failure signatures:
`repair_exhausted_buckets` rising (buckets out of budget), `repair_answer_pending_buckets` held high past
`RepairAnswerTimeoutMinutes` (answers not arriving), `oldest_delivery_age_seconds` climbing past `MaxDeferral` (the
maintainer's integrity drain not running), `compares_declined` sustained (compare pressure), `manifest_pages_capped` persistent
(page budget too small for the lane), `deliveries_dropped` non-zero (integrity deliveries that kept failing; each
Warning names the type and error), `repairs_unhealable` non-zero (buckets repair cannot change; each was named
once in a Warning), or `sealed_through` frozen while `unhealed_buckets` is flat
and non-zero (a stuck lane).

## Future work

- ~~**Persist the origin set?**~~ **Done (#2104).** The known origins and the pending gaps are kept in two small
  tables and loaded once by a new process; see [the gap tracker survives a restart](#the-gap-tracker-survives-a-restart).
- **Name more than one missing event.** The id lanes name a missing event only when exactly one is missing. A
  set-reconciliation encoding (an IBLT over the bucket's ids) would name a small set; see
  [one missing event is named](#one-missing-event-is-named).

### Original review questions

1. Digest width: 64-bit XOR is cheapest; 128-bit additive is safer against accidental collision at
   large scale. Default 128?
2. Checkpoint carrier: dedicated signal type on the signal bus (doorbell + fetch) vs. a small
   normal event per (tenant, type) — leaning signal-bus doorbell with a fetchable checkpoint table.
3. ~~Should Phase B sequences live in envelope metadata or as a store column?~~ **Resolved by the
   emit-chain spike:** neither — Phase B introduces no new sequence. The existing
   `SourceCommitSequence` (wire) / `origin_commit_sequence` (store) carry per-event origin order,
   and checkpoints verify per-(tenant, type) COUNTS over commit-sequence windows (see the Phase B
   amendment above).
4. Cross-origin fan-in: a consumer aggregating N origins runs N independent comparisons — any value
   in a combined report beyond per-origin rows?
5. Does the digest table participate in debug mode (retain per-operation digest journal) or stay
   current-state-only?
