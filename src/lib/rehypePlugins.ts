/**
 * Custom Rehype Plugin: Trims consecutive newline text nodes between top-level block elements.
 * Prevents rehype-raw from creating 14-32 line break gaps inside whitespace-pre-line containers.
 */
export function rehypeTrimInterBlockWhitespace() {
  return (tree: any) => {
    if (!tree || !Array.isArray(tree.children)) return;
    tree.children = tree.children.filter((child: any) => {
      if (child.type === "text" && typeof child.value === "string" && /^\s+$/.test(child.value)) {
        return false;
      }
      return true;
    });
  };
}
