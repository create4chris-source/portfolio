import type { GitHubTarget } from "./storage";

const TEMPLATE = { owner: "create4chris-source", repo: "portfolio" };

/** Accepts "janedoe", "@janedoe" or a pasted github.com/janedoe address. */
export function cleanUser(input: string): string {
  return input.trim().replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "").replace(/^@/, "").split(/[/?#]/)[0]!;
}

/** Every address someone needs to get online, or null while the name can't be a GitHub name. */
export function githubLinks({ user: rawUser, repo: rawRepo }: GitHubTarget) {
  const user = cleanUser(rawUser);
  if (!/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(user)) return null;
  const main = `${user.toLowerCase()}.github.io`;
  const repo = rawRepo.trim() || main;
  if (!/^[\w.-]{1,100}$/.test(repo)) return null;
  const base = `https://github.com/${user}/${repo}`;
  const query = new URLSearchParams({ template_owner: TEMPLATE.owner, template_name: TEMPLATE.repo, owner: user, name: repo, visibility: "public" });
  return {
    repo,
    copy: `https://github.com/new?${query}`,
    pages: `${base}/settings/pages`,
    upload: `${base}/upload/main/public`,
    edit: `${base}/edit/main/portfolio.config.ts`,
    progress: `${base}/actions`,
    site: repo.toLowerCase() === main ? `https://${main}/` : `https://${main}/${repo}/`,
  };
}
