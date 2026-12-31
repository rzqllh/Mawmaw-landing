import { Copy } from "@/components/layout/language";
import { ArrowDownRight } from "@phosphor-icons/react/dist/ssr";

type EmptyStateProps = { title: string; description: string; href: string; action: string };

export function EmptyState({ title, description, href, action }: EmptyStateProps) {
  return (
    <div className="studio-ruled pt-7">
      <h2 className="studio-subtitle"><Copy>{title}</Copy></h2>
      <p className="my-5 max-w-xl leading-relaxed text-text-secondary"><Copy>{description}</Copy></p>
      <a className="studio-action" href={href}><Copy>{action}</Copy> <ArrowDownRight aria-hidden size={18} /></a>
    </div>
  );
}
