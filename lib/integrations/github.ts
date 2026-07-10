// GitHub API via Octokit.
// Set GITHUB_TOKEN (Integrations panel → GitHub) — use a fine-grained PAT.
import { Octokit } from 'octokit'

const token = process.env.GITHUB_TOKEN || ''

export const githubConfigured = !!token

export const octokit = new Octokit(token ? { auth: token } : {})
