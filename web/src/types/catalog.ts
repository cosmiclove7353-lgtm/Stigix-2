export type Product = {
  slug: string; name: string; key: string; cats: string[]; type: string;
  views: string[]; back: boolean; colours: string[]; spec: string[]; sized: boolean;
};
export type Sub = { slug: string; name: string };
export type Category = { slug: string; name: string; intro: string; image: string; subs: Sub[]; template?: string };
