/*
  Pure model for the Binary Tree traversal visualiser (Chapter 7). A fixed
  binary search tree and the four traversal orders over it. Kept free of React
  so the orders are unit-testable; the component animates stepping through an
  order and lays the nodes out in SVG.
*/

interface TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

const TREE: TreeNode = {
  val: 10,
  left: {
    val: 5,
    left: { val: 3, left: { val: 1, left: null, right: null }, right: null },
    right: { val: 7, left: null, right: null },
  },
  right: {
    val: 15,
    left: { val: 12, left: null, right: null },
    right: { val: 20, left: null, right: null },
  },
};

export type TraversalType = "inorder" | "preorder" | "postorder" | "levelorder";

export const TRAVERSAL_LABELS: Record<TraversalType, string> = {
  inorder: "Inorder",
  preorder: "Preorder",
  postorder: "Postorder",
  levelorder: "Level-order",
};

function inorder(node: TreeNode | null, out: number[]): void {
  if (!node) return;
  inorder(node.left, out);
  out.push(node.val);
  inorder(node.right, out);
}

function preorder(node: TreeNode | null, out: number[]): void {
  if (!node) return;
  out.push(node.val);
  preorder(node.left, out);
  preorder(node.right, out);
}

function postorder(node: TreeNode | null, out: number[]): void {
  if (!node) return;
  postorder(node.left, out);
  postorder(node.right, out);
  out.push(node.val);
}

function levelorder(root: TreeNode): number[] {
  const out: number[] = [];
  const queue: TreeNode[] = [root];
  while (queue.length > 0) {
    const node = queue.shift();
    if (!node) break;
    out.push(node.val);
    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }
  return out;
}

export function traversalOrder(type: TraversalType): number[] {
  if (type === "levelorder") return levelorder(TREE);
  const out: number[] = [];
  if (type === "inorder") inorder(TREE, out);
  else if (type === "preorder") preorder(TREE, out);
  else postorder(TREE, out);
  return out;
}
