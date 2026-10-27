import { queryOptions } from "@tanstack/react-query";
import { getCategory, getProduct, getSettings, getSiteBundle, listProducts } from "./site.functions";

export const settingsQuery = () =>
  queryOptions({ queryKey: ["settings"], queryFn: () => getSettings(), staleTime: 60_000 });

export const bundleQuery = () =>
  queryOptions({ queryKey: ["bundle"], queryFn: () => getSiteBundle(), staleTime: 30_000 });

export const productsQuery = (p: { category?: string; q?: string; sort?: "newest" | "name" | "price_asc" | "price_desc" }) =>
  queryOptions({ queryKey: ["products", p], queryFn: () => listProducts({ data: p }), staleTime: 30_000 });

export const productQuery = (slug: string) =>
  queryOptions({ queryKey: ["product", slug], queryFn: () => getProduct({ data: { slug } }), staleTime: 30_000 });

export const categoryQuery = (slug: string) =>
  queryOptions({ queryKey: ["category", slug], queryFn: () => getCategory({ data: { slug } }), staleTime: 60_000 });
