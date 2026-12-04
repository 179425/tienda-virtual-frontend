export type ProductoAdmin = {
  id: number;
  nombre: string;
  categoria: string;
  descripcion: string;
  imagen: string;
  video: string;
  visible: boolean;
  precio: number;
  stock: number;
};

export type AnuncioAdmin = {
  id: number;
  tipo: "imagen" | "video";
  media_url: string;
  link_url: string | null;
  orden: number;
  activo: boolean;
};
