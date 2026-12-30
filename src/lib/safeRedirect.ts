// Solo rutas internas relativas: empiezan con un único "/" y sin backslashes
// (los navegadores tratan "//sitio" y "/\sitio" como otro dominio). Cualquier
// otra cosa vuelve null. Compartido por Login y Registro.
export function safeInternalPath(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  return value;
}
