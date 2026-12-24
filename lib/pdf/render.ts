import "server-only";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { renderToBuffer, type Document } from "@react-pdf/renderer";

type AnyElement = ReactElement<{ children?: ReactNode }>;
const isElement = (node: unknown): node is AnyElement => typeof node === "object" && node !== null && "$$typeof" in node;

/**
 * Next.js builds route handlers with its own newer React, whose elements the PDF
 * library (running on the project's React 18) refuses with error #31. This rebuilds
 * the tree as React 18 elements. Our PDF components are plain functions without
 * hooks, so they can simply be called. Remove this once the project is on React 19.
 */
function toReact18(node: ReactNode): ReactNode {
  if (Array.isArray(node)) return node.map(toReact18);
  if (!isElement(node)) return node;
  if (typeof node.type === "function") {
    return toReact18((node.type as (props: unknown) => ReactNode)(node.props));
  }
  if (typeof node.type === "symbol") return toReact18(node.props.children);
  return {
    $$typeof: Symbol.for("react.element"),
    type: node.type,
    key: node.key,
    ref: null,
    props: { ...node.props, children: toReact18(node.props.children) },
    _owner: null,
  } as unknown as ReactElement;
}

export const renderPdf = (element: ReactElement) =>
  renderToBuffer(toReact18(element) as ReactElement<ComponentProps<typeof Document>>);
