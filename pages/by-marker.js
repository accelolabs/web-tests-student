export function byMarker(root, name) {
  return root.locator(`[data-marker="${name}"]`);
}
