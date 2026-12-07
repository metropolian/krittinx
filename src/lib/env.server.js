export function env(key) {
    const v = process.env[key]?.trim();
    return v || undefined;
}
export function isWorkspacePreview() {
    return !env("GROK_PROJECT_ID");
}
