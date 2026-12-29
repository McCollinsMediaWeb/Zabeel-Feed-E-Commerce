/** Tells the storefront that admin data changed, so ISR caches and routes refresh without a redeploy. */
export function revalidate(...tags: string[]) {
  void (async () => {
    try {
      const { revalidatePath, revalidateTag } = await import("next/cache");
      for (const t of tags) revalidateTag(t);
      revalidatePath("/", "layout");
    } catch {
      // outside a Next.js request (e.g. CLI scripts): nothing to refresh
    }
  })();
}
