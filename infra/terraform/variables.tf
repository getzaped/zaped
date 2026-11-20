variable "region" {
  type    = string
  default = "ap-south-1"
}

variable "domain" {
  type = string
}

variable "github_repo" {
  type    = string
  default = "getzaped/zaped"
}

variable "instance_type" {
  type    = string
  default = "t3.small"
}

variable "volume_size" {
  type    = number
  default = 30
}

variable "google_client_id" {
  type = string
}

variable "google_client_secret" {
  type      = string
  sensitive = true
}

variable "deploy_branches" {
  type    = list(string)
  default = ["main", "staging"]
}
