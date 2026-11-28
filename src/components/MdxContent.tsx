import type { ComponentProps, HTMLAttributes, TableHTMLAttributes } from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import styles from "./MdxContent.module.css";

type MdxComponents = NonNullable<ComponentProps<typeof MDXRemote>["components"]>;

function MdxTable(props: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className={styles.tableWrap}>
      <table {...props} />
    </div>
  );
}

function MdxAnchor(props: HTMLAttributes<HTMLAnchorElement> & { href?: string }) {
  const { href = "", ...rest } = props;
  const isExternal = href.startsWith("https://") || href.startsWith("http://");
  if (isExternal) {
    return <a href={href} target="_blank" rel="noopener noreferrer" {...rest} />;
  }
  return <a href={href} {...rest} />;
}

const mdxComponents: MdxComponents = {
  table: MdxTable,
  a: MdxAnchor,
};

interface MdxContentProps {
  source: string;
}

export function MdxContent({ source }: MdxContentProps) {
  return (
    <div className={styles.prose}>
      <MDXRemote
        source={source}
        components={mdxComponents}
        options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
      />
    </div>
  );
}
