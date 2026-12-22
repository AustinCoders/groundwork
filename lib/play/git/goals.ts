import { ancestors, currentBranch, owns, resolveRef, subject } from "./repo";
import type { Check, CheckResult, Repo } from "./types";

function historyOf(repo: Repo, ref: string): string[] | null {
  const id = resolveRef(repo, ref);
  return id === null ? null : [...ancestors(repo, id)];
}

function hasMessage(repo: Repo, ref: string, message: string): boolean | null {
  const history = historyOf(repo, ref);
  if (history === null) return null;
  return history.some((id) => subject(repo.commits[id]) === message);
}

export function checkPasses(repo: Repo, check: Check): boolean {
  switch (check.kind) {
    case "head-on":
      return currentBranch(repo) === check.branch && owns(repo.branches, check.branch);
    case "detached":
      return repo.head.kind === "detached";
    case "same-commit": {
      const a = resolveRef(repo, check.a);
      return a !== null && a === resolveRef(repo, check.b);
    }
    case "merge-commit": {
      const id = resolveRef(repo, check.ref);
      return id !== null && repo.commits[id].parents.length > 1;
    }
    case "linear": {
      const history = historyOf(repo, check.ref);
      return history !== null && history.every((id) => repo.commits[id].parents.length < 2);
    }
    case "contains":
      return hasMessage(repo, check.ref, check.message) === true;
    case "lacks":
      return hasMessage(repo, check.ref, check.message) === false;
    case "branch-exists":
      return owns(repo.branches, check.name);
    case "count": {
      const history = historyOf(repo, check.ref);
      return history !== null && history.length >= check.min;
    }
    case "diverged": {
      const a = resolveRef(repo, check.a);
      const b = resolveRef(repo, check.b);
      if (a === null || b === null || a === b) return false;
      return !ancestors(repo, a).has(b) && !ancestors(repo, b).has(a);
    }
    case "parent": {
      const id = resolveRef(repo, check.ref);
      const parent = resolveRef(repo, check.parent);
      return id !== null && parent !== null && repo.commits[id].parents[0] === parent;
    }
    case "descends": {
      const id = resolveRef(repo, check.ref);
      const from = resolveRef(repo, check.from);
      return id !== null && from !== null && id !== from && ancestors(repo, id).has(from);
    }
  }
}

export function describeCheck(check: Check): string {
  if (check.label) return check.label;
  switch (check.kind) {
    case "head-on":
      return `HEAD is on ${check.branch}`;
    case "detached":
      return "HEAD is detached";
    case "same-commit":
      return `${check.a} and ${check.b} point at the same commit`;
    case "merge-commit":
      return `${check.ref} points at a merge commit`;
    case "linear":
      return `${check.ref} has no merge commit in its history`;
    case "contains":
      return `${check.ref} contains "${check.message}"`;
    case "lacks":
      return `${check.ref} no longer contains "${check.message}"`;
    case "branch-exists":
      return `a branch called ${check.name} exists`;
    case "count":
      return `${check.ref} has at least ${check.min} commits`;
    case "diverged":
      return `${check.a} and ${check.b} each have a commit the other lacks`;
    case "parent":
      return `${check.ref} is a new commit on top of ${check.parent}`;
    case "descends":
      return `${check.ref} builds on ${check.from}`;
  }
}

export function evaluate(repo: Repo, checks: Check[]): { results: CheckResult[]; passed: boolean } {
  const results = checks.map((check) => ({ label: describeCheck(check), passed: checkPasses(repo, check) }));
  return { results, passed: results.length > 0 && results.every((result) => result.passed) };
}
