import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

type ImageBannerProps = {
  image: string;
  alt: string;
  title: string;
  description?: string;
  eyebrow?: string;
  variant?: "page" | "feature";
  titleAs?: "h1" | "h2";
  cta?: { label: string; href: "/products" | "/contact" };
  footer?: ReactNode;
};

export function ImageBanner({
  image,
  alt,
  title,
  description,
  eyebrow,
  variant = "feature",
  titleAs = "h2",
  cta,
  footer,
}: ImageBannerProps) {
  const Heading = titleAs;

  return (
    <section className={`site-image-banner site-image-banner--${variant}`}>
      <img className="site-image-banner__image" src={image} alt={alt} />
      <div className="site-image-banner__overlay" aria-hidden="true" />
      <div className="container-site site-image-banner__content">
        {eyebrow && <div className="eyebrow text-electric-glow">{eyebrow}</div>}
        <Heading className="site-image-banner__title mt-3 max-w-2xl font-display text-3xl font-bold md:text-4xl">
          {title}
        </Heading>
        {description && <p className="mt-4 max-w-xl leading-relaxed text-navy-muted">{description}</p>}
        {footer}
        {cta && (
          <Button asChild size="lg" variant="electric" className="mt-7 w-fit">
            <Link to={cta.href}>
              {cta.label} <ArrowRight />
            </Link>
          </Button>
        )}
      </div>
    </section>
  );
}