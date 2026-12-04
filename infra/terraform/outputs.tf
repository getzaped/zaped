output "public_ip" {
  value = aws_eip.app.public_ip
}

output "github_variables" {
  value = {
    AWS_REGION        = var.region
    AWS_ROLE_ARN      = aws_iam_role.github.arn
    INSTANCE_ID       = aws_instance.app.id
    WEB_REPOSITORY    = aws_ecr_repository.app["web"].repository_url
    SERVER_REPOSITORY = aws_ecr_repository.app["server"].repository_url
    WORKER_REPOSITORY = aws_ecr_repository.app["worker"].repository_url
    VITE_SERVER_URL   = local.url
  }
}
