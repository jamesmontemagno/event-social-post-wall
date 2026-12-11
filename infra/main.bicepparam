using './main.bicep'

param appName = readEnvironmentVariable('EVENTWALL_APP_NAME')
param sqlAdministratorLogin = readEnvironmentVariable('SQL_ADMIN_LOGIN')
param sqlAdministratorPassword = readEnvironmentVariable('SQL_ADMIN_PASSWORD')
param eventSlug = readEnvironmentVariable('EVENT_SLUG', 'communityevent')
param eventName = readEnvironmentVariable('EVENT_NAME', 'Community Event')
param eventHashtag = readEnvironmentVariable('EVENT_HASHTAG', '#communityevent')
param eventTheme = readEnvironmentVariable('EVENT_THEME', 'dotnetconf')
param eventStartsAtUtc = readEnvironmentVariable('EVENT_STARTS_AT_UTC', '')
param eventEndsAtUtc = readEnvironmentVariable('EVENT_ENDS_AT_UTC', '')
param eventCollectionLeadDays = int(readEnvironmentVariable('EVENT_COLLECTION_LEAD_DAYS', '7'))
param eventCollectionTrailDays = int(readEnvironmentVariable('EVENT_COLLECTION_TRAIL_DAYS', '7'))
param includeCopilotDayQuestions = readEnvironmentVariable('INCLUDE_COPILOTDAY_QUESTIONS', 'true') == 'true'
param includeStagingSubmission = readEnvironmentVariable('INCLUDE_STAGING_SUBMISSION', 'true') == 'true'
param includeStaging = true
param productionSecrets = {
  staffPasscode: readEnvironmentVariable('PRODUCTION_STAFF_PASSCODE')
  publicSqlPassword: readEnvironmentVariable('PRODUCTION_PUBLIC_SQL_PASSWORD')
  submissionSqlPassword: readEnvironmentVariable('PRODUCTION_SUBMISSION_SQL_PASSWORD')
  adminSqlPassword: readEnvironmentVariable('PRODUCTION_ADMIN_SQL_PASSWORD')
}
param stagingSecrets = {
  staffPasscode: readEnvironmentVariable('STAGING_STAFF_PASSCODE')
  publicSqlPassword: readEnvironmentVariable('STAGING_PUBLIC_SQL_PASSWORD')
  submissionSqlPassword: readEnvironmentVariable('STAGING_SUBMISSION_SQL_PASSWORD')
  adminSqlPassword: readEnvironmentVariable('STAGING_ADMIN_SQL_PASSWORD')
}
param sqlAllowedIpAddresses = json(readEnvironmentVariable('EVENTWALL_SQL_IPS', '[]'))
param sqlAuditStorageRoleAssignmentName = readEnvironmentVariable('SQL_AUDIT_STORAGE_ROLE_ASSIGNMENT_NAME', '')
