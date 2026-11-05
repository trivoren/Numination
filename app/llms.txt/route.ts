import { NextResponse } from "next/server";

export async function GET() {
  const content = `# Numination
> Workspace de inteligencia artificial para desarrollo de software. Reúne Chat y Coder con contexto de proyectos en un mismo entorno.

## Producto
- [Sitio principal](https://www.numination.app/)
- [Chat](https://www.numination.app/chat)
- [Coder](https://www.numination.app/coder)
- [Planes y créditos](https://www.numination.app/chat?view=plans)
- [Conectores](https://www.numination.app/chat?view=connectors)

## Recursos
- [Documentación](https://docs.numination.app/)
- [Estado del servicio](https://status.numination.app/)
- [Privacidad](https://www.numination.app/privacidad)
- [Términos](https://www.numination.app/terminos)
- [Sitemap](https://www.numination.app/sitemap.xml)

Numination no ofrece módulos independientes de Lesson, Grades ni Classroom. La información de disponibilidad de proveedores, planes y funciones debe consultarse en la aplicación y su documentación oficial.
`;

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
