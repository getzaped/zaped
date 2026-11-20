resource "random_password" "auth" {
  length  = 48
  special = false
}

resource "random_password" "postgres" {
  length  = 32
  special = false
}

resource "random_id" "calendar_token_key" {
  byte_length = 32
}

locals {
  url      = "https://${var.domain}"
  postgres = "postgresql://postgres:${random_password.postgres.result}@postgres:5432"

  parameters = {
    "compose/DOMAIN"                = { value = var.domain, secure = false }
    "compose/POSTGRES_PASSWORD"     = { value = random_password.postgres.result, secure = true }
    "app/NODE_ENV"                  = { value = "production", secure = false }
    "app/TRUST_PROXY"               = { value = "true", secure = false }
    "app/BETTER_AUTH_URL"           = { value = local.url, secure = false }
    "app/CORS_ORIGIN"               = { value = local.url, secure = false }
    "app/BETTER_AUTH_SECRET"        = { value = random_password.auth.result, secure = true }
    "app/DATABASE_URL"              = { value = "${local.postgres}/zaped", secure = true }
    "app/DBOS_SYSTEM_DATABASE_URL"  = { value = "${local.postgres}/zaped_dbos", secure = true }
    "app/CALENDAR_TOKEN_KEY"        = { value = random_id.calendar_token_key.b64_std, secure = true }
    "app/CALENDAR_WEBHOOK_BASE_URL" = { value = local.url, secure = false }
    "app/GOOGLE_CLIENT_ID"          = { value = var.google_client_id, secure = false }
    "app/GOOGLE_CLIENT_SECRET"      = { value = var.google_client_secret, secure = true }
  }
}

resource "aws_ssm_parameter" "app" {
  for_each = nonsensitive(toset(keys(local.parameters)))

  name  = "/zaped/${each.key}"
  type  = local.parameters[each.key].secure ? "SecureString" : "String"
  value = local.parameters[each.key].value
}
